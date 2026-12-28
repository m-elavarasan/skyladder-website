const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');
const { createContactHandler } = require('./contact-handler');

const mime = {'.html':'text/html', '.css':'text/css', '.js':'text/javascript', '.json':'application/json', '.txt':'text/plain', '.xml':'application/xml', '.png':'image/png', '.jpg':'image/jpeg', '.jpeg':'image/jpeg', '.webp':'image/webp', '.svg':'image/svg+xml'};
const rootFiles = {'/':'index.html', '/about.html':'about.html', '/contact.html':'contact.html', '/privacy.html':'privacy.html', '/style.css':'style.css', '/mobile.css':'mobile.css', '/app.js':'app.js', '/robots.txt':'public/robots.txt', '/sitemap.xml':'public/sitemap.xml', '/llms.txt':'public/llms.txt', '/.well-known/mcp/server-card.json':'public/server-card.json'};
const assetsDir = path.join(__dirname, 'assets');
const handleContact = createContactHandler();
const siteInfo = {company:'Skyladder Outsource India Private Limited', brand:'FunTech', services:['HR and workforce support', 'Business registrations and licensing assistance', 'Business and operations support', 'Websites, custom software, AI and automation through FunTech'], email:'hi@skyladderindia.com', website:'https://skyladderindia.com/', contact:'https://skyladderindia.com/#contact'};
const tool = {name:'get_services', description:'Get a read-only overview of Skyladder and FunTech services and contact details.', inputSchema:{type:'object', properties:{}, additionalProperties:false}, annotations:{readOnlyHint:true}};

function acceptQuality(header, mimeType) {
  let best = 0;
  for (const part of (header || '').split(',')) {
    const [rawType, ...params] = part.trim().split(';');
    if (rawType.trim().toLowerCase() !== mimeType) continue;
    let q = 1;
    for (const p of params) {
      const match = /^\s*q\s*=\s*([01](?:\.\d+)?)\s*$/i.exec(p);
      if (match) { q = Number(match[1]); break; }
    }
    if (q > best) best = q;
  }
  return best;
}

function sendJson(res, status, value) {
  res.writeHead(status, {'Content-Type':'application/json; charset=utf-8', 'Cache-Control':'no-store'});
  res.end(value === undefined ? undefined : JSON.stringify(value));
}

function handleMcp(req, res) {
  const origin = req.headers.origin;
  const productionOrigins = ['https://skyladderindia.com', 'https://www.skyladderindia.com'];
  const localHost = /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(req.headers.host || '');
  if (origin && !productionOrigins.includes(origin) && !(localHost && origin === `http://${req.headers.host}`)) return sendJson(res, 403, {error:'Origin not allowed'});
  if (req.method !== 'POST') { res.setHeader('Allow','POST'); return sendJson(res,405,{error:'Method not allowed'}); }
  if (!/^application\/json(?:\s*;|$)/i.test(req.headers['content-type'] || '')) return sendJson(res,415,{error:'Expected application/json'});
  let size = 0, body = '', tooLarge = false;
  req.setEncoding('utf8');
  req.on('data', chunk => { size += Buffer.byteLength(chunk); if (size > 16384) { if (!tooLarge) sendJson(res,413,{error:'Request too large'}); tooLarge = true; } else if (!tooLarge) body += chunk; });
  req.on('end', () => {
    if (tooLarge) return;
    let message;
    try { message = JSON.parse(body); } catch (_) { return sendJson(res,400,{jsonrpc:'2.0',id:null,error:{code:-32700,message:'Parse error'}}); }
    if (!message || Array.isArray(message) || message.jsonrpc !== '2.0' || typeof message.method !== 'string') return sendJson(res,400,{jsonrpc:'2.0',id:null,error:{code:-32600,message:'Invalid request'}});
    if (!Object.prototype.hasOwnProperty.call(message,'id')) return sendJson(res,202);
    const answer = result => sendJson(res,200,{jsonrpc:'2.0',id:message.id,result});
    const error = (code, text) => sendJson(res,200,{jsonrpc:'2.0',id:message.id,error:{code,message:text}});
    if (message.method === 'initialize') return answer({protocolVersion:'2025-06-18',capabilities:{tools:{listChanged:false}},serverInfo:{name:'skyladder-service-information',version:'1.0.0'}});
    if (message.method === 'ping') return answer({});
    if (message.method === 'tools/list') return answer({tools:[tool]});
    if (message.method === 'tools/call') {
      if (message.params?.name !== 'get_services') return error(-32602,'Unknown tool');
      const args = message.params?.arguments ?? {};
      if (!args || typeof args !== 'object' || Array.isArray(args) || Object.keys(args).length) return error(-32602,'This tool takes no arguments');
      return answer({content:[{type:'text',text:JSON.stringify(siteInfo)}]});
    }
    return error(-32601,'Method not found');
  });
}

http.createServer((req, res) => {
  let pathname;
  try { pathname = new URL(req.url, 'http://localhost').pathname; } catch (_) { res.writeHead(400); return res.end('Bad request'); }
  res.setHeader('X-Content-Type-Options', 'nosniff');
  if (pathname === '/mcp') return handleMcp(req, res);
  if (pathname === '/contact.php') return handleContact(req, res);
  if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405, {Allow:'GET, HEAD'}); return res.end('Method not allowed'); }
  let target = rootFiles[pathname] ? path.join(__dirname, rootFiles[pathname]) : null;
  let markdown = false;
  if (pathname === '/') {
    res.setHeader('Vary','Accept, Accept-Encoding');
    res.setHeader('Link','</llms.txt>; rel="alternate"; type="text/markdown"');
    const acceptsMarkdown = acceptQuality(req.headers.accept, 'text/markdown') > acceptQuality(req.headers.accept, 'text/html');
    if (acceptsMarkdown) { target = path.join(__dirname,'public/llms.txt'); markdown = true; }
  }
  if (!target && pathname.startsWith('/assets/')) {
    const safeName = path.basename(pathname);
    if ('/assets/' + safeName === pathname) target = path.join(assetsDir, safeName);
  }
  if (!target) { res.writeHead(404); return res.end('Not found'); }
  const type = markdown || pathname === '/llms.txt' ? 'text/markdown' : (mime[path.extname(target).toLowerCase()] || 'application/octet-stream');
  fs.readFile(target, (err, data) => {
    if (err) { res.writeHead(err.code === 'ENOENT' ? 404 : 500); return res.end(err.code === 'ENOENT' ? 'Not found' : 'Server error'); }
    const textType = /^(text\/|application\/(json|xml))/.test(type);
    res.setHeader('Content-Type', type + (textType ? '; charset=utf-8' : ''));
    res.setHeader('Cache-Control', pathname.startsWith('/assets/') ? 'public, max-age=2592000' : /\.(css|js)$/.test(pathname) ? 'public, max-age=604800' : 'no-cache');
    const acceptsGzip = (req.headers['accept-encoding'] || '').split(',').some(item => /^\s*gzip\s*(?:;\s*(?!q=0(?:\.0*)?(?:;|$))[^,]*)?$/i.test(item));
    if (textType && acceptsGzip) {
      res.setHeader('Vary', pathname === '/' ? 'Accept, Accept-Encoding' : 'Accept-Encoding');
      return zlib.gzip(data, (gzipError, compressed) => { if (!gzipError) { res.setHeader('Content-Encoding','gzip'); data = compressed; } res.writeHead(200); res.end(req.method === 'HEAD' ? undefined : data); });
    }
    res.writeHead(200); res.end(req.method === 'HEAD' ? undefined : data);
  });
}).listen(Number(process.env.PORT) || 3000, () => console.log('Skyladder running on port ' + (Number(process.env.PORT) || 3000)));
