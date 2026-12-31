import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {extname} from 'node:path';
import handler from '../api/check.js';

const config=JSON.parse(await readFile('vercel.json','utf8'));
const types={'.svg':'image/svg+xml','.html':'text/html','.css':'text/css','.js':'text/javascript','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.woff2':'font/woff2','.xml':'application/xml','.txt':'text/plain'};
http.createServer(async(req,res)=>{
  try {
    let path=new URL(req.url,'http://localhost').pathname;
    if(path==='/preview-only'){res.setHeader('content-type','application/json');return res.end('{"ok":true}')}
    const clean=path.replace(/\/$/,'');
    const redirect=config.redirects.find(r=>r.source===clean);
    if(redirect)return res.writeHead(308,{Location:redirect.destination}).end();
    const route=config.rewrites.find(r=>r.source===clean);
    if(route || /^\/api\/(?:[a-z-]+-outreach|outreach|yearend|website-image)$/.test(path)){
      const target=new URL(route?.destination||req.url,'http://localhost');
      req.query=Object.fromEntries(target.searchParams);
      res.status=s=>{res.statusCode=s;return res};
      res.send=x=>res.end(x);
      res.redirect=(status,location)=>res.writeHead(status,{location}).end();
      return await (await import('..'+target.pathname+'.js')).default(req,res);
    }
    if (path==='/api/check') {
      let body='';
      for await(const data of req) body+=data;
      req.body=JSON.parse(body||'{}');
      res.status=s=>{res.statusCode=s;return res;};
      res.json=o=>{res.setHeader('Content-Type','application/json');res.end(JSON.stringify(o));};
      return await handler(req,res);
    }
    if (path!=='/' && !extname(path) && !path.endsWith('/'))return res.writeHead(308,{Location:path+'/'}).end();
    if (path.endsWith('/')) path+='index.html';
    if (!types[extname(path)] || path.includes('..')) throw Error();
    const data=await readFile('.'+path);
    res.setHeader('Content-Type',types[extname(path)]);
    if(path.endsWith('.html')&&data.includes('partner.css')){
      res.end(data.toString().replace('https://formspree.io/f/xdaldprq','/preview-only').replace('Send enquiry','Preview enquiry').replace('Your enquiry has been sent. We’ll reply to the email address you provided.', 'Preview only. No message was sent.').replace('<head>','<head><meta name="robots" content="noindex"><script>window.previewOnly=true;</script>'));
    }else res.end(data);
  } catch { res.writeHead(404).end('Missing'); }
}).listen(4296,'127.0.0.1',()=>console.log('http://127.0.0.1:4296'));
