import {inspect} from '/assets/product.js';
import {assess} from '/assets/brief.js';
import {explain} from '/assets/readability.js';

const lab=document.querySelector('.trial');
const material=lab.querySelector('#material');
const price=lab.querySelector('#limit');

function run(){
  const shoe={
    '@type':'Product',name:'Trail 01',brand:'Ridgeline',sku:'01-OR-8',
    image:'https://example.org/shoe.webp',color:'Orange',size:'UK 8',
    material:material.checked?'Mesh':undefined,
    offers:{'@type':'Offer',price:119,priceCurrency:'GBP',availability:'https://schema.org/InStock',url:'https://example.org/trail-01'}
  };
  const entry=inspect([JSON.stringify(shoe)]);
  const test=assess(entry.rows[0],entry.rows,{stock:true,budget:price.value,currency:'GBP',wants:'orange, mesh'});
  const result=explain(entry.rows[0],entry,test);
  const outcome=lab.querySelector('output');
  outcome.dataset.state=result.state;
  outcome.querySelector('strong').textContent=result.state==='yes'?'All four checks match':result.state==='no'?'Over budget':'Material unknown';
  outcome.querySelector('span').textContent=result.state==='yes'?
    'The data now confirms orange mesh, stock and a price within budget.':result.state==='no'?
    'The £119 price is £9 above budget. Changing the material won’t fix that.':
    'The shoe is orange, in stock and within budget. The listing doesn’t say whether it’s mesh.';
}
lab.addEventListener('change',run);
run();
