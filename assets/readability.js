import {conflicts} from './product.js';

const join = values=>new Intl.ListFormat('en-GB').format(values);
const statusNames={
  InStock:'In stock', OutOfStock:'Out of stock',SoldOut:'Sold out',PreOrder:'Pre-order',
  BackOrder:'Back order',PreSale:'Pre-sale',Discontinued:'Discontinued',LimitedAvailability:'Limited availability',
  OnlineOnly:'Online only',InStoreOnly:'In-store only',MadeToOrder:'Made to order',Reserved:'Reserved'
};
export const stockText = status=>statusNames[status] || 'Stock unknown';
export function money(price,currency) {
  if (!currency || price==='') return '';
  try {
    return new Intl.NumberFormat('en-GB',{style:'currency',currency,maximumFractionDigits:6,
      ...(Number.isInteger(+price)?{minimumFractionDigits:0}:{})}).format(+price);
  } catch {return currency+' '+price;}
}

const labels=['product name','price and currency','stock status','product link','product code','brand','image','specifications'];

// Coverage measures presence only. A conflicting value can be present but unsafe to rely on.
export function explain(row,entry,test) {
  if (!row) return {
    readability:'Unable to assess', clarity:'unknown', coverage:null,
    evidence:'We found no readable product record in the page data we checked. The store may load it later or use another format.',
    match:'Recommendation unknown', state:'unknown',
    reason:'We can’t judge this product from the page source alone. An AI assistant might have other sources.',
    action:'Open the product page in a browser, save it as HTML and try “Use page source”.'
  };
  const {rows,invalid,truncated}=entry;
  const coverage=test.facts.filter(f=>f[1]).length;
  const issues=conflicts(row,rows);
  const missing=labels.filter((_,i)=>!test.facts[i][1]);
  const core=labels.slice(0,4).filter((_,i)=>!test.facts[i][1]);
  const partial=invalid || truncated;
  const clear=!issues.length && row.typed && !row.aggregate && !partial && !core.length;
  const names=join(issues);
  let readability, evidence, action;
  const price=money(row.price,row.currency);
  const availability=stockText(row.stock).toLowerCase();
  if (issues.length) {
    readability='Conflicting details';
    evidence='Records for this product code disagree on '+names+'. A shopper could get different answers for the same option.';
    action='Compare the '+names+' on this page with the checkout. Correct outdated records for the same seller and market.';
  } else if (!row.typed || row.aggregate || core.length) {
    readability=coverage?'Partly readable':'Too little data';
    if (!row.typed || row.aggregate) {
      evidence=row.aggregate?'A price range covers multiple options. It doesn’t establish what one option costs.':
        'The data doesn’t clearly connect this product to a specific offer with a price and stock status.';
      action='Publish an individual offer for each option with its price, currency, stock status and purchase link.';
    } else {
      evidence='We couldn’t confirm the '+join(core)+' for this option. An assistant may need another source for that information.';
      action='Add the '+core[0]+' for this option to the product data and check it against the storefront.';
    }
  } else if (partial) {
    readability='Partial scan';
    evidence=truncated?'We reached the scan limit. Some records were skipped.':'Part of the page’s product data could not be read.';
    action=truncated?'Check just this product by pasting its structured data.':'Ask your developer to check the unreadable data for formatting errors.';
  } else {
    readability='Core details are clear';
    evidence='The listing gives the name, price ('+price+'), availability ('+availability+') and purchase link.'+
      (missing.length?' We couldn’t find the '+join(missing)+'.':'');
    action=missing.length?'Add the '+missing[0]+' for this option if it applies. Check that the information matches the storefront.':
      test.fixes.find(f=>f.startsWith('GTIN ')) || 'Check the price and availability at checkout, then try a real AI search.';
  }
  const missed=test.result.filter(r=>r.state==='no');
  const unknown=test.result.filter(r=>r.state==='unknown');
  const stockOnly=test.result.length===1 && test.result[0].kind==='stock';
  const out=['OutOfStock','SoldOut','Discontinued','PreOrder','PreSale','BackOrder'].includes(row.stock);
  let match,reason,state='unknown';
  if (missed.length) {
    match='No for this search';
    state='no';
    reason=missed.map(r=>r.kind==='stock'?'The shopper wants it now. This option is listed as '+availability+'.':
      'The '+price+' price is above the shopper’s '+r.limit+' budget.').join(' ');
    if (clear) action=missed.some(r=>r.kind==='stock')?
      'If the stock status is correct, try an available option. Update the listing only when stock changes.':
      'Try a lower-priced option or raise the test budget. A price above budget is a genuine mismatch.';
  } else if (!clear) {
    match='Too little reliable evidence';
    reason='Resolve the data issue first. A shopper needs a clear product, price, stock status and link to make a buying decision.';
  } else if (unknown.length) {
    match='Some requirements are unclear';
    const details=unknown.filter(r=>r.kind==='detail');
    reason=details.length?'The listing doesn’t confirm '+join(details.map(r=>r.question))+'. An assistant may skip this option when that detail matters.':
      unknown.map(r=>r.reason+'.').join(' ');
    if (details.length) action='Check '+details[0].question+' against the actual product. If accurate, publish it in the specifications for this option.';
  } else if (!test.result.length) {
    match='Choose a shopper request';
    reason='Set a budget, an essential feature or a stock requirement to see whether this option fits.';
  } else if (out || row.stock!=='InStock') {
    match='Availability needs attention';
    reason='The chosen criteria match, but availability is listed as '+availability+'. A shopper may need to wait or choose another option.';
  } else {
    match=stockOnly?'Possible match based on stock':'Potential match for this shopper';
    state='yes';
    reason=stockOnly?'This option is listed in stock. Add a budget or a feature below to test a more specific request.':
      (test.count===1?'The selected requirement has':'All '+test.count+' requirements have')+' supporting evidence. An assistant could shortlist this option.';
  }
  return {coverage,readability,clarity:clear?'yes':issues.length?'no':'unknown',evidence,match,reason,state,action};
}

// Match only explicit mentions. Never turn a citation or a name into a recommendation.
export function mention(answer,row,source) {
  const normal=s=>s.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  const key=value=>{
    try {
      const u=new URL(value);
      if (!/^https?:$/.test(u.protocol) || u.pathname==='/') return '';
      return u.host.toLowerCase().replace(/^www\./,'')+u.pathname.replace(/\/$/,'');
    } catch {return '';}
  };
  const keys=[key(row.url),key(source)].filter(Boolean);
  for (const link of answer.match(/https?:\/\/[^\s<>"']+/gi)||[]) {
    if (keys.includes(key(link.replace(/[),.;\]]+$/,'')))) return 'A product page link appears in this answer. Check the selected option and whether the assistant actually recommended it.';
  }
  const words=' '+normal(answer)+' ';
  const name=normal(row.name);
  if (name.length>=4 && words.includes(' '+name+' ')) return 'The product name appears in this answer. Check the seller and the wording to confirm a recommendation.';
  return 'No matching page link or exact product name found. The answer may use another name or a different link.';
}
