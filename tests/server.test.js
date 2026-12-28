const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const path = require('node:path');
const port = 43287;
const base = `http://127.0.0.1:${port}`;
let server;

before(async () => {
 server = spawn(process.execPath, ['server.js'], { cwd:path.join(__dirname,'..'), env:{...process.env,PORT:String(port)}, stdio:['ignore','pipe','pipe'] });
 await new Promise((resolve,reject) => {
  const timer = setTimeout(() => reject(new Error('Server did not start')), 10000);
  server.stdout.once('data', () => {clearTimeout(timer);resolve()});
  server.once('exit', code => {clearTimeout(timer);reject(new Error(`Server exited: ${code}`))});
 });
});
after(() => server?.kill());

test('homepage offers HTML and a cache-safe Markdown alternative', async () => {
 const html = await fetch(base+'/');
 assert.equal(html.status,200);
 assert.match(html.headers.get('content-type'),/^text\/html/);
 assert.match(html.headers.get('link'),/llms\.txt/);
 assert.match(html.headers.get('vary'),/Accept/);
 const page = await html.text();
 assert.match(page, /rel="canonical" href="https:\/\/skyladderindia\.com\/"/);
 const schema = JSON.parse(page.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1]);
 assert.deepEqual(schema['@graph'].map(item => item['@type']),['Organization','WebSite','WebPage']);
 assert.equal(schema['@graph'][0].address.addressLocality,'Coimbatore');
 const markdown = await fetch(base+'/', {headers:{Accept:'text/markdown'}});
 assert.match(markdown.headers.get('content-type'),/^text\/markdown/);
 assert.match(await markdown.text(),/^# Sky Ladder/);
 const declined = await fetch(base+'/', {headers:{Accept:'text/markdown;q=0, text/html'}});
 assert.match(declined.headers.get('content-type'),/^text\/html/);
 const browserAccept = await fetch(base+'/', {headers:{Accept:'text/html,application/xhtml+xml,text/markdown;q=0.8,*/*;q=0.8'}});
 assert.match(browserAccept.headers.get('content-type'),/^text\/html/);
});

test('discovery files, privacy page, caching, and unknown URLs', async () => {
 for (const route of ['/robots.txt','/sitemap.xml','/llms.txt','/.well-known/mcp/server-card.json','/about.html','/contact.html','/privacy.html']) assert.equal((await fetch(base+route)).status,200,route);
 assert.match((await fetch(base+'/app.js?v=test')).headers.get('cache-control'),/max-age=604800/);
 assert.match((await fetch(base+'/assets/hero-funtech-mobile.webp')).headers.get('cache-control'),/max-age=2592000/);
 assert.equal((await fetch(base+'/not-a-real-page')).status,404);
 assert.equal((await fetch(base+'/contact.php')).status,405);
});

test('MCP endpoint exposes a functioning read-only service tool', async () => {
 const post = (message,origin) => fetch(base+'/mcp',{method:'POST',headers:{'Content-Type':'application/json',...(origin?{Origin:origin}:{})},body:JSON.stringify(message)});
 const call = (id,method,params={}) => ({jsonrpc:'2.0',id,method,params});
 const init = await (await post(call(1,'initialize'))).json();
 assert.equal(init.result.protocolVersion,'2025-06-18');
 const list = await (await post(call(2,'tools/list'))).json();
 assert.equal(list.result.tools[0].name,'get_services');
 const result = await (await post(call(3,'tools/call',{name:'get_services',arguments:{}}))).json();
 assert.match(result.result.content[0].text,/FunTech/);
 assert.equal((await post(call(4,'tools/list'),'https://untrusted.example')).status,403);
 assert.equal((await fetch(base+'/mcp')).status,405);
});
