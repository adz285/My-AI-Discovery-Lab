import {checks,conflicts} from './product.js';
import {money,stockText} from './readability.js';

const normal = s=>String(s).toLowerCase().normalize('NFKC').replace(/[^\p{Letter}\p{Number}.]+/gu,' ').trim();

export function assess(row,rows,{stock,budget,currency,wants}) {
  const facts = checks(row);
  const issues = conflicts(row,rows);
  const result = [];
  const fixes = [];
  const test = (kind,question,state,reason,limit)=>result.push({kind,question,state,reason,limit});
  if (stock) {
    const known = row.typed && !row.aggregate && !issues.includes('stock');
    const state = known && row.stock==='InStock' ? 'yes' :
      known && ['OutOfStock','SoldOut','Discontinued','BackOrder','PreOrder','PreSale'].includes(row.stock) ? 'no' : 'unknown';
    test('stock','In stock now',state,issues.includes('stock')?'Stock records disagree':known && row.stock ? stockText(row.stock) : 'Stock cannot be confirmed');
  }
  if (budget!=='') {
    const known = row.typed && !row.aggregate && row.price && row.currency && row.currency===currency && !issues.includes('price');
    const limit=money(budget,currency) || budget;
    test('budget','Up to '+limit,known ? (+row.price<=+budget?'yes':'no') : 'unknown',
      issues.includes('price')?'Price records disagree': row.currency && row.currency!==currency?'Cannot compare currencies':known?money(row.price,row.currency):'Price cannot be confirmed',limit);
  }
  const phrases = new Set(wants.split(',').map(normal).filter(Boolean));
  const fields = [['specifications',row.attributes],['product name',row.name],['brand',row.brand],
    ...[row.sku,row.gtin,row.mpn].map(value=>['product code',value||''])];
  for (const phrase of phrases) {
    const match = fields.find(([,value])=>{
      const words=' '+normal(value)+' ';
      const at=words.indexOf(' '+phrase+' ');
      return at>=0 && !/\b(no|not|non|without|isn t)$/.test(words.slice(0,at)) &&
        !/^ (free|false|no)\b/.test(words.slice(at+phrase.length+1));
    });
    test('detail','“'+phrase+'”',match?'yes':'unknown',match?'Mentioned in '+match[0]:'Not confirmed');
    if (!match) fixes.push('Check “'+phrase+'” against the actual item. If accurate, add the specific detail to the listing and its structured fields.');
  }
  if (!row.typed) fixes.unshift('Check offers.@type. Attach an individual Offer with a price and stock state to this product.');
  if (row.gtin && row.sku && rows.some(other=>other.gtin===row.gtin && other.sku && other.sku!==row.sku)) {
    fixes.unshift('GTIN '+row.gtin+' appears on different SKUs. Check whether these are distinct variants sharing a parent barcode. Verify each against the manufacturer’s records.');
  }
  if (issues.length) fixes.unshift('Reconcile conflicting '+issues.join(' and ')+' entries for this identifier across sellers, theme and apps.');
  fixes.push(...facts.filter(([,value])=>!value).map(([, ,fix])=>fix));
  const count = result.filter(t=>t.state==='yes').length;
  const failed = result.some(t=>t.state==='no');
  const qualified = count===result.length && count>0;
  return {facts,result,fixes,count,failed,qualified};
}

export function verdict(tests) {
  if (!tests[0].result.length) return 'Choose a requirement to test the listings.';
  const passes = tests.filter(t=>t.qualified);
  if (passes.length===2) return 'Both listings match the brief on the published data.';
  if (passes.length) return (tests.length===1?'This listing':tests[0].qualified?'Listing A':'Listing B')+' matches every check in the brief.';
  if (tests.every(t=>t.failed)) return tests.length===1?'This option misses a requirement.':'Both options miss a requirement.';
  return tests.length===1?'Some requirements are unconfirmed.':'Neither listing has a confirmed match for the whole brief.';
}
