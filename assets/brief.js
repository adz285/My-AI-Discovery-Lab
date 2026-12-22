import {checks,conflicts} from './product.js';

const normal = s=>String(s).toLowerCase().normalize('NFKC').replace(/[^\p{Letter}\p{Number}.]+/gu,' ').trim();

export function assess(row,rows,{stock,budget,currency,wants}) {
  const facts = checks(row);
  const issues = conflicts(row,rows);
  const result = [];
  const fixes = [];
  const test = (question,state,reason)=>result.push({question,state,reason});
  if (stock) {
    const known = row.typed && !issues.includes('stock');
    const state = known && row.stock==='InStock' ? 'yes' :
      known && ['OutOfStock','SoldOut','Discontinued','BackOrder','PreOrder','PreSale'].includes(row.stock) ? 'no' : 'unknown';
    test('In stock now',state,issues.includes('stock')?'Conflicting records':known && row.stock || 'Unconfirmed');
  }
  if (budget!=='') {
    const known = row.typed && row.price && row.currency && row.currency===currency && !issues.includes('price');
    test('Up to '+currency+' '+budget,known ? (+row.price<=+budget?'yes':'no') : 'unknown',
      issues.includes('price')?'Conflicting prices': row.currency && row.currency!==currency?'Different currency':known?facts[1][1]:'Unconfirmed');
  }
  const phrases = new Set(wants.split(',').map(normal).filter(Boolean));
  const fields = [facts[7],facts[0],facts[5],facts[4]];
  for (const phrase of phrases) {
    const match = fields.find(([,value])=>(' '+normal(value)+' ').includes(' '+phrase+' '));
    test('“'+phrase+'”',match?'yes':'unknown',match?'Mentioned in '+match[0].toLowerCase():'No mention');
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
