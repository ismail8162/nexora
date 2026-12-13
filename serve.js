// Tiny static server for local testing of app/ (node serve.js)
const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'app'),T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.ttf':'font/ttf','.json':'application/json','.wasm':'application/wasm','.png':'image/png','.svg':'image/svg+xml'};
http.createServer((q,s)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';const f=p.startsWith('/__test/')?path.join(__dirname,'test',p.slice(8)):p.startsWith('/__web/')?path.join(__dirname,'web',p.slice(7)):path.join(root,p);
if(!f.startsWith(__dirname))return s.writeHead(403).end();fs.readFile(f,(e,d)=>{if(e)return s.writeHead(404).end('nf');s.writeHead(200,{'Content-Type':T[path.extname(f)]||'application/octet-stream','Cache-Control':'no-store'});s.end(d);});}).listen(8765,'127.0.0.1');
