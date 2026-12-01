import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
const root = process.cwd();
const files = new Set(['index.html','style.css','app.js','core.js','demo.js','NOTICE.md','README.md','examples/baseline.csv','examples/candidate.csv']);
const types = {'.html':'text/html','.js':'text/javascript','.css':'text/css','.md':'text/plain','.csv':'text/csv'};
http.createServer((req,res) => {
  const file = new URL(req.url,'http://localhost').pathname.slice(1) || 'index.html';
  if (!files.has(file) || !fs.existsSync(path.join(root,file))) {res.writeHead(404);res.end();return;}
  res.setHeader('Content-Type', types[path.extname(file)]+'; charset=utf-8');
  fs.createReadStream(path.join(root,file)).pipe(res);
}).listen(4173,'127.0.0.1',()=>console.log('FlipScope at http://127.0.0.1:4173'));
