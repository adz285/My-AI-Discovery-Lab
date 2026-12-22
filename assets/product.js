// Shared by the URL reader and the private, in-browser JSON-LD workflow.
const list = x => Array.isArray(x) ? x : x == null ? [] : [x];
const text = x => ['string','number'].includes(typeof x) ? String(x).trim().slice(0,240) : '';
const label = x => text(x?.name ?? x?.['@value'] ?? x);
const types = x => list(x?.['@type']).map(t => text(t).split('/').pop());
const is = (x,t) => types(x).includes(t);
const link = x => {
  try {
    const u = new URL(text(x?.url ?? x?.contentUrl ?? x?.['@id'] ?? x));
    return /^https?:$/.test(u.protocol) && !u.username && !u.password ? u.href : '';
  } catch { return ''; }
};

export function inspect(blocks) {
  let invalid = 0, truncated = blocks.length > 80;
  const nodes = [], ids = new Map();
  for (const raw of blocks.slice(0,80)) {
    let root;
    try { root = JSON.parse(raw.trim()); } catch { invalid++; continue; }
    const pending = [root];
    while (pending.length && nodes.length < 20000) {
      const item = pending.pop();
      if (!item || typeof item !== 'object') continue;
      nodes.push(item);
      const id = text(item['@id']);
      if (id && Object.keys(item).length > 1) ids.set(id,item);
      for (const v of Object.values(item).reverse()) if (v && typeof v === 'object') pending.push(v);
    }
    if (pending.length) truncated = true;
  }
  function ref(x) {
    return x && typeof x === 'object' && Object.keys(x).length === 1 && x['@id'] ? ids.get(x['@id']) || x : x;
  }
  const parents = new Map();
  for (const g of nodes.filter(n => is(n,'ProductGroup'))) {
    for (const child of list(g.hasVariant)) parents.set(ref(child),g);
  }
  const rows = [];
  for (const p of nodes) {
    if (!is(p,'Product') && !is(p,'IndividualProduct') && !is(p,'ProductModel') &&
        !(is(p,'ProductGroup') && !list(p.hasVariant).length)) continue;
    const g = parents.get(p) || ref(p.isVariantOf) || {};
    const offers = list(p.offers);
    if (!offers.length) offers.push({});
    for (const item of offers) {
      if (rows.length >= 100) { truncated = true; break; }
      const o = ref(item) || {};
      const spec = list(o.priceSpecification).map(ref).find(s => s && !s.priceType && s.price != null);
      const price = text(o.price ?? spec?.price);
      const currency = text(o.priceCurrency || spec?.priceCurrency).toUpperCase();
      const stock = text(o.availability?.['@id'] ?? o.availability).split('/').pop();
      const attrs = ['size','color','material','pattern','weight','capacity'].map(k => {
        const v = p[k] ?? g[k];
        const s = label(v) || [text(v?.value),text(v?.unitText)].filter(Boolean).join(' ');
        return s && k + ' = ' + s;
      }).filter(Boolean);
      for (const prop of list(p.additionalProperty ?? g.additionalProperty).slice(0,6)) {
        if (label(prop?.name) && label(prop?.value)) attrs.push(label(prop.name)+' = '+label(prop.value));
      }
      rows.push({
        name: label(p.name || g.name), brand: label(ref(p.brand || g.brand)),
        sku: text(o.sku ?? p.sku),
        gtin: text(o.gtin || o.gtin13 || o.gtin14 || o.gtin12 || o.gtin8 || p.gtin || p.gtin13 || p.gtin14 || p.gtin12 || p.gtin8),
        mpn: text(o.mpn || p.mpn),
        image: link(ref(list(p.image ?? g.image)[0])), url: link(o.url || p.url),
        price: /^\d+(\.\d+)?$/.test(price) && Number.isFinite(+price) ? price : '',
        currency: /^[A-Z]{3}$/.test(currency) ? currency : '',
        stock: /^(InStock|OutOfStock|SoldOut|PreOrder|BackOrder|PreSale|Discontinued|LimitedAvailability|OnlineOnly|InStoreOnly|MadeToOrder|Reserved)$/.test(stock) ? stock : '',
        attributes: attrs.join(', ').slice(0,320),
        aggregate: is(o,'AggregateOffer'), typed: is(o,'Offer')
      });
    }
    if (truncated && rows.length >= 100) break;
  }
  return {rows, invalid, truncated, blocks:blocks.length};
}

export function checks(r) {
  return [
    ['Product name',r.name,'Set Product.name to the visible product title.'],
    ['Price & currency',r.price && r.currency ? r.currency+' '+r.price : '',r.aggregate ?
      'A price range cannot confirm a single price. Publish each purchasable option with its own Offer.' :
      'Add a numeric offers.price and three-letter priceCurrency to this option.'],
    ['Availability',r.stock,'Set offers.availability from stock for this option, for example https://schema.org/OutOfStock.'],
    ['Product link',r.url,'Add an absolute URL that opens this exact option to the Product or Offer.'],
    ['Identifier',[r.sku && 'SKU '+r.sku,r.gtin && 'GTIN '+r.gtin,r.mpn && 'MPN '+r.mpn].filter(Boolean).join(' · '),'Use the real SKU, GTIN or MPN for this option. Never invent an identifier.'],
    ['Brand',r.brand,'Add the brand shown on the page as brand.name, if applicable.'],
    ['Image',r.image,'Supply the public image URL for this product.'],
    ['Specifications',r.attributes,'Publish relevant properties such as size, color, material or additionalProperty.']
  ];
}

export function conflicts(r,rows) {
  const same = rows.filter(v => v!==r && (r.sku ? v.sku===r.sku : r.gtin && v.gtin===r.gtin));
  return ['stock','price'].filter(k => r[k] && same.some(v => v[k] && v[k]!==r[k] &&
    (k!=='price' || (r.currency===v.currency && +r.price!==+v.price))));
}

