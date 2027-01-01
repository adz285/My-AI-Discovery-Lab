const {chromium} = require(process.env.PW_PATH || 'playwright-core')
const assert = require('node:assert/strict')
const root = process.env.SEO_ROOT || 'http://127.0.0.1:4289'
const guides = [
  ['website-cost-lancashire', '19', '12', /£307/, ['Website design','Website design','Ecommerce website design']],
  ['whatsapp-automation', 'won', 'yes', /Cancel the quote reminder/, ['WhatsApp automation','Business automation','AI integration']],
  ['stock-and-order-integration', 'new', '1', /Orders awaiting stock: 1/, ['API integration','Ecommerce automation','Custom business software']]
]
;(async()=>{
  const b = await chromium.launch({channel:'chrome'})
  try {
    for(const width of [320, 390, 1440]) {
      const page = await b.newPage({viewport:{width,height:840},reducedMotion:'reduce'})
      page.setDefaultTimeout(5000)
      const errors=[], posts=[]
      page.on('pageerror',e=>errors.push(e.message))
      await page.route('**/*', r=>{
        const req = r.request()
        if(req.url().startsWith(root+'/') && req.method()==='GET') return r.continue()
        if(req.url()==='https://formspree.io/f/xdaldprq' && req.method()==='POST'){
          posts.push(req.postDataBuffer().toString())
          return r.fulfill({status:200,json:{ok:true},headers:{'access-control-allow-origin':'*'}})
        }
        return r.abort()
      })
      for(const [slug,first,second,expected,services] of guides){
        for(const [i,service] of services.entries()){
          await page.goto(root+'/insights/'+slug+'.html?utm_source=linkedin&utm_medium=social&utm_campaign=lab_launch')
          if(await page.isVisible('[data-choice=accept]')) await page.click('[data-choice=accept]')
          assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
          const controls=page.locator('[data-example] select')
          const output=page.locator('[data-example] output')
          await controls.first().selectOption(first)
          await controls.last().selectOption(second)
          assert.match(await output.innerText(),expected)
          if(slug==='whatsapp-automation'){
            await controls.last().selectOption('stop')
            assert.match(await output.innerText(),/^Stop/)
          }
          const selected=await page.selectOption('[data-planner] select',{index:i})
          const text=await page.innerText('[data-planner] output')
          await page.click('[data-planner] a')
          await page.waitForURL('**#contact')
          assert.equal(await page.inputValue('#service'),service)
          assert.equal(await page.inputValue('[name=message]'),text)
          assert.equal(await page.inputValue('[name=entry]'),'guide-'+selected[0])
          assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
          assert.equal(posts.length,i)
          await page.fill('[name=name]','Example')
          await page.fill('[name=email]','test@example.org')
          await page.fill('[name=message]',text+' My edited brief.')
          await page.click('form button')
          await page.waitForSelector('.received:visible')
          assert(posts[i].includes(service) && posts[i].includes('My edited brief.') && posts[i].includes('lab_launch'))
          const events=await page.evaluate(()=>window.dataLayer.filter(e=>e[1]==='generate_lead').map(e=>e[2].service_name))
          assert.deepEqual(events,[service])
        }
        posts.length=0
      }
      assert.deepEqual(errors,[])
      console.log('PASS',width,'9 guide routes with intercepted submissions')
      await page.close()
    }
  } finally {await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
