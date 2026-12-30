import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {extname} from 'node:path';
import handler from '../api/check.js';

const types={'.svg':'image/svg+xml','.html':'text/html','.css':'text/css','.js':'text/javascript','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.woff2':'font/woff2','.xml':'application/xml','.txt':'text/plain'};
http.createServer(async(req,res)=>{
  try {
    let path=new URL(req.url,'http://localhost').pathname;
    if (path==='/api/check') {
      let body='';
      for await(const data of req) body+=data;
      req.body=JSON.parse(body||'{}');
      res.status=s=>{res.statusCode=s;return res;};
      res.json=o=>{res.setHeader('Content-Type','application/json');res.end(JSON.stringify(o));};
      return await handler(req,res);
    }
    if (path.endsWith('/')) path+='index.html';
    if (!types[extname(path)] || path.includes('..')) throw Error();
    const data=await readFile('.'+path);
    res.setHeader('Content-Type',types[extname(path)]);
    res.end(data);
  } catch { res.writeHead(404).end('Missing'); }
}).listen(4187,'127.0.0.1',()=>console.log('http://127.0.0.1:4187'));
