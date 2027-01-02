const {chromium}=require(process.env.PW_PATH||'playwright-core')
const assert=require('node:assert/strict')
const root=process.env.SEO_ROOT||'http://127.0.0.1:4289'
;(async()=>{
  const browser=await chromium.launch({channel:'chrome'})
  try {
    for(const width of [320,390,1440]){
      const p=await browser.newPage({viewport:{width,height:860},reducedMotion:'reduce'})
      const posts=[],errors=[],accept=width!==390
      p.setDefaultTimeout(5500)
      p.on('pageerror',e=>errors.push(e.message))
      await p.route('**/*',r=>{
        const req=r.request()
        if(req.method()==='GET' && req.url().startsWith(root+'/'))return r.continue()
        if(req.method()==='POST' && req.url().startsWith('https://formspree.io/')){
          posts.push(req.postDataBuffer().toString())
          return r.fulfill({status:posts.length===1?500:200,json:{ok:true},headers:{'access-control-allow-origin':'*'}})
        }
        return r.abort()
      })
      await p.goto(root+'/workflow-automation/?utm_source=linkedin&utm_medium=social&utm_campaign=workflow_enquiries&utm_content=personal_handover')
      await p.click(accept?'[data-choice=accept]':'[data-choice=decline]')
      const events=()=>p.evaluate(()=>Array.from(window.dataLayer||[],a=>a[1]))
      for(const [task,word] of [['handover','tracker'],['quotes','declined'],['orders','dispatch']]){
        await p.selectOption('#workflow-task',task)
        await p.click('.compare button:first-child')
        await p.click('.compare button:last-child')
        assert((await p.innerText('.version:visible')).includes(word))
        assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
        await p.click('[data-draft=example]')
        assert((await p.inputValue('textarea')).includes(word))
      }
      await p.fill('.estimate input:first-of-type >> nth=0','9876')
      await p.click('[data-draft=calculator]')
      assert((await p.inputValue('textarea')).includes('cost'))
      await p.fill('textarea','My own words')
      await p.click('[data-draft=example]')
      assert.equal(await p.inputValue('textarea'),'My own words')
      await p.fill('[name=name]','Example')
      await p.fill('[name=email]','test@example.org')
      await p.click('form button')
      await p.waitForSelector('form [role=status]:has-text("retry")')
      assert(!(await events()).includes('generate_lead'))
      await p.click('form button')
      await p.waitForSelector('.received:visible')
      const log=await events()
      for(const key of ['calculator_used','workflow_example','brief_selected','quote_start','generate_lead'])assert.equal(log.includes(key),accept,key)
      assert.equal(log.filter(x=>x==='generate_lead').length,Number(accept))
      assert.equal(posts.length,2)
      assert.equal(posts[1].includes('personal_handover'),accept)
      assert.equal(posts[1].includes('workflow_enquiries'),accept)
      assert(!posts[1].includes('9876'))
      assert(!await p.evaluate(()=>/9876|My own words/.test(JSON.stringify(window.dataLayer||[]))))
      assert.deepEqual(errors,[])
      console.log('PASS workflow',width,accept)
      await p.close()
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
