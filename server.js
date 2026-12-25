const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const mime = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml' };
const rootFiles = { '/': 'index.html', '/style.css': 'style.css', '/mobile.css': 'mobile.css', '/app.js': 'app.js' };
const assetsDir = path.join(__dirname, 'assets');
http.createServer((req, res) => {
  const pathname = new URL(req.url, 'http://localhost').pathname;
  res.setHeader('X-Content-Type-Options', 'nosniff');
  if (pathname === '/contact.php') { res.writeHead(501, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); return res.end(JSON.stringify({ok:false,message:'Email is unavailable in the local preview.'})); }
  if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405, { Allow: 'GET, HEAD' }); return res.end('Method not allowed'); }
  let target = rootFiles[pathname] ? path.join(__dirname, rootFiles[pathname]) : null;
  if (!target && pathname.startsWith('/assets/')) {
    const safeName = path.basename(pathname);
    if ('/assets/' + safeName === pathname) target = path.join(assetsDir, safeName);
  }
  if (!target) { res.writeHead(404); return res.end('Not found'); }
  const type = mime[path.extname(target).toLowerCase()] || 'application/octet-stream';
  fs.readFile(target, (err, data) => {
    if (err) { res.writeHead(err.code === 'ENOENT' ? 404 : 500); return res.end(err.code === 'ENOENT' ? 'Not found' : 'Server error'); }
    res.writeHead(200, { 'Content-Type': `${type}; charset=utf-8` }); res.end(data);
  });
}).listen(Number(process.env.PORT) || 3000, () => console.log('Skyladder running at http://localhost:' + (Number(process.env.PORT) || 3000)));
