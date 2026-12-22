import https from 'node:https';
import {resolve4} from 'node:dns/promises';
import ipaddr from 'ipaddr.js';
import {parse} from 'parse5';
import {inspect} from '../assets/product.js';

const counters = new Map();
function limited(ip) {
  const now = Date.now();
  let entry = counters.get(ip);
  if (!entry || entry.until < now) {
    if (counters.size >= 3000) counters.clear();
    counters.set(ip,entry={until:now+60000,hits:0});
  }
  return ++entry.hits > 12;
}

export function publicPage(input) {
  const url = new URL(input);
  if (url.protocol!=='https:' || url.port || url.username || url.password ||
      !/^[a-z0-9.-]+\.[a-z]{2,63}$/i.test(url.hostname) ||
      /\.(local|internal|localhost|home|arpa|test|invalid)$/.test(url.hostname) ||
      url.href.length>2048 || /^(token|secret|signature|password|access_token|key|preview_key)$/im.test([...url.searchParams.keys()].join('\n'))) throw Error();
  url.hash = '';
  return url;
}

export const publicIP = ip => ipaddr.IPv4.isValid(ip) && ipaddr.parse(ip).range()==='unicast';

async function read(url,signal,depth=0) {
  // Pin the vetted address for the connection, keeping TLS verification on the requested host.
  const addresses = await resolve4(url.hostname);
  if (!addresses.length || !addresses.every(publicIP)) throw Error();
  const response = await new Promise((resolve,reject)=>{
    https.get(url,{
      agent:false, family:4, signal,
      lookup: (_,opts,cb) => cb(null,addresses[0],4),
      headers:{'User-Agent':'MyAIDiscoveryLab/1.0 (+https://www.myaidiscoverylab.com/)',
               Accept:'text/html, application/xhtml+xml','Accept-Encoding':'identity'}
    },resolve).on('error',reject);
  });
  const code = response.statusCode, headers = response.headers;
  if ([301,302,303,307,308].includes(code) && headers.location && depth<3) {
    response.destroy();
    return read(publicPage(new URL(headers.location,url)),signal,depth+1);
  }
  if (code!==200 || !/^(text\/html|application\/xhtml\+xml)\b/i.test(headers['content-type']) ||
      +headers['content-length']>3500000) {
    response.destroy(); throw Error();
  }
  const chunks = [];
  let bytes = 0;
  for await (const chunk of response) {
    bytes += chunk.length;
    if (bytes>3500000) throw Error();
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString('utf8');
}

export function extract(html) {
  const todo = [parse(html)], blocks = [];
  while (todo.length) {
    const node = todo.pop();
    if (node.tagName==='script' && node.attrs.some(a=>a.name==='type' && /^application\/ld\+json(?:;|$)/i.test(a.value.trim()))) {
      blocks.push(node.childNodes[0]?.value || '');
    }
    for (let i=(node.childNodes?.length || 0)-1;i>=0;i--) todo.push(node.childNodes[i]);
  }
  return inspect(blocks);
}

export default async function handler(req,res) {
  res.setHeader('Cache-Control','private, no-store');
  res.setHeader('X-Content-Type-Options','nosniff');
  const fail = (status,error) => res.status(status).json({error});
  if (req.method!=='POST') return fail(405,'Use the product checker form.');
  if (!/^application\/json\b/i.test(req.headers['content-type']) ||
      (req.headers.origin && req.headers.origin!=='https://'+req.headers.host && req.headers.origin!=='http://'+req.headers.host))
    return fail(403,'Open the checker on My AI Discovery Lab.');
  if (limited(req.headers['x-real-ip'] || req.socket?.remoteAddress)) return fail(429,'Please wait a minute before checking again.');
  let url;
  try {
    if (typeof req.body?.url!=='string') throw Error();
    url = publicPage(req.body.url);
  } catch { return fail(400,'Enter a public HTTPS product page without login details or private tokens.'); }
  try {
    const html = await read(url, AbortSignal.timeout(8500));
    res.status(200).json(extract(html));
  } catch {
    fail(422,'We couldn’t read this page. Some shops block automated visits or send very large pages. Check the URL or paste the product JSON-LD below.');
  }
}
