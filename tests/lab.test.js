import test from 'node:test';
import assert from 'node:assert/strict';
import {extract,publicIP,publicPage} from '../api/check.js';
import {assess,verdict} from '../assets/brief.js';
import {inspect,conflicts} from '../assets/product.js';
import {explain,mention} from '../assets/readability.js';

const offer={'@type':'Offer',price:105,priceCurrency:'GBP',availability:'https://schema.org/InStock'};
const p={'@type':'Product',name:'Orange boot',offers:offer};
const brief={budget:120,wants:'orange,mesh',stock:true,currency:'GBP'};
const read=obj=>inspect([JSON.stringify(obj)]).rows;
const full={...p,brand:'Hill',sku:'BT-1',image:'https://shop.example.com/image',url:'https://shop.example.com/boot',color:'Orange'};
function report(obj,options=brief,flags={}) {
  const rows=read(obj);
  return explain(rows[0],{rows,...flags},assess(rows[0],rows,options));
}

test('a complete field count can still leave an essential detail unconfirmed',()=>{
  const r=report(full);
  assert.equal(r.coverage,8);
  assert.equal(r.clarity,'yes');
  assert.equal(r.state,'unknown');
  assert.match(r.action,/mesh/);
  assert.equal(report({...full,material:'Mesh'}).state,'yes');
  assert.equal(report({...full,name:'Orange boot without mesh'}).state,'unknown');
});

test('readable but unsuitable options remain readable',()=>{
  for (const change of [{availability:'OutOfStock'},{price:130}]) {
    const r=report({...full,offers:{...offer,...change}});
    assert.equal(r.clarity,'yes');
    assert.equal(r.state,'no');
  }
});

test('a stock check never overrides missing, conflicting or partial data',()=>{
  const options={stock:true,wants:'',budget:'',currency:'GBP'};
  for (const obj of [p,{...full,offers:{...offer,price:null}},{...full,offers:[offer,{...offer,price:110}]}]) {
    assert.equal(report(obj,options).state,'unknown');
  }
  assert.equal(report(full,options,{truncated:true}).state,'unknown');
  assert.equal(report(full,options,{invalid:1}).state,'unknown');
  assert.equal(explain(undefined,{rows:[]},{}).coverage,null);
  assert.equal(report(full,{...options,stock:false}).state,'unknown');
});

test('an AI answer can contain a link or name without recommending the item',()=>{
  assert.match(mention('Avoid the orange boot.',full,''),/wording/);
  assert.match(mention('See https://shop.example.com/boot?source=test',full,''),/page link/);
  assert.match(mention('See https://other.example.com/boot',full,''),/No matching/);
  assert.match(mention('Orange booties',full,''),/No matching/);
});

test('multiple scripts, grouped variants, graph references, no stock leakage',()=>{
  const group={'@graph':[{'@type':'ProductGroup',brand:{name:'Hill'},hasVariant:[{'@id':'#a'},{...p,offers:{...offer,availability:'OutOfStock'}}]},
    {...p,'@id':'#a',offers:{'@id':'#offer'}},{...offer,'@id':'#offer'}]};
  const data=extract('<script type="application/ld+json">oops</script><script type="application/ld+json">'+JSON.stringify(group)+'</script>');
  assert.equal(data.invalid,1);
  assert.equal(data.rows.length,2);
  assert.deepEqual(data.rows.map(r=>r.brand),['Hill','Hill']);
  assert.deepEqual(data.rows.map(r=>r.stock).sort(),['InStock','OutOfStock']);
});
test('clashing records stay unconfirmed',()=>{
  const rows=read({...p,sku:'x',offers:[offer,{...offer,availability:'SoldOut',price:102}]});
  assert.deepEqual(conflicts(rows[0],rows),['stock','price']);
  assert.deepEqual(assess(rows[0],rows,brief).result.slice(0,2).map(r=>r.state),['unknown','unknown']);
});
test('distinguish missing evidence, direct misses, exact phrase and mixed currency',()=>{
  const rows=read([p,{...p,material:'mesh'},{...p,offers:{...offer,price:125}},{...p,offers:{...offer,priceCurrency:'EUR'}}]);
  const tests=rows.map(row=>assess(row,rows,brief));
  assert.match(verdict(tests.slice(0,2)),/Listing B/);
  assert.equal(tests[0].failed,false);
  assert.equal(tests[2].failed,true);
  assert.equal(tests[3].result[1].state,'unknown');
  assert.equal(assess(rows[1],rows,{...brief,wants:'me'}).qualified,false);
});
test('invalid JSON-LD, absent fields, aggregate offer and zero price',()=>{
  assert.equal(inspect(['bad']).invalid,1);
  assert.equal(extract('<html></html>').rows.length,0);
  const rows=read([{...p,offers:{'@type':'AggregateOffer',lowPrice:100}}, {...p,offers:{...offer,price:0}}]);
  assert.equal(rows[0].price,'');
  assert.equal(rows[1].price,'0');
});
test('offer barcodes take priority and a shared parent barcode warrants a review',()=>{
  const rows=read({...p,gtin:'123',offers:[{...offer,sku:'a',gtin13:'456'},{...offer,sku:'b'},{...offer,sku:'c'}]});
  assert.equal(rows[0].gtin,'456');
  assert.ok(assess(rows[1],rows,brief).fixes.some(s=>s.includes('different SKUs')));
});
test('restrict to public HTTPS and ordinary public IPv4 addresses',()=>{
  for(const url of ['http://shop.com','https://localhost','https://127.0.0.1/','https://[::1]','https://x:y@shop.com','https://shop.com:8080']) assert.throws(()=>publicPage(url));
  for(const ip of ['0.0.0.0','127.0.0.1','10.0.0.1','169.254.169.254','192.168.1.1','172.16.1.1','::1','100.64.0.1']) assert.equal(publicIP(ip),false);
  assert.equal(publicPage('https://store.example.com/a#foo').href,'https://store.example.com/a');
  assert.equal(publicIP('8.8.8.8'),true);
});
