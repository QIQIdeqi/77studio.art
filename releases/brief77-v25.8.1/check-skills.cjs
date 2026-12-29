const {chromium}=require('playwright-core'),fs=require('fs'),assert=require('assert/strict'),crypto=require('crypto')
const base=process.argv[2]||require('node:url').pathToFileURL(process.cwd()+'/dist/').href
const names=JSON.parse(fs.readFileSync('site/kits.js','utf8').split('window.kits=')[1].trim().slice(0,-1))
;(async()=>{
const b=await chromium.launch({channel:'msedge'})
try{
for(const width of [390,1440]){
 const p=await b.newPage({viewport:{width,height:940},permissions:['clipboard-write','clipboard-read']})
 p.setDefaultTimeout(10000)
 await p.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async value=>{window.lastCopied=value}}}))
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(base+'index.html')
 await p.locator('.skill-link77').click()
 await p.waitForSelector('#focus h2')
 const fits=()=>p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)
 assert(await fits())
 for(const [n,r] of names.entries()){
 await p.locator('#rail a').nth(n).click()
 await p.waitForFunction(id=>document.querySelector('video')?.src.includes(id+'.webm'),r.name)
 const v=p.locator('video')
 await v.evaluate(async v=>{await v.play();v.pause();if(v.duration<6||!v.videoWidth)throw Error('invalid video')})
 assert(await fits(),r.name)
 const s=p.locator('.kit77 select')
 for(const opt of await s.locator('option').allTextContents()){
 await s.selectOption(opt)
 const txt=await p.locator('.kit77 details textarea').inputValue()
 await p.locator('.form77 button').evaluate(b=>b.click())
 assert.equal(await p.evaluate(()=>window.lastCopied),txt)
 const filename=r.report?r.name+'-v'+r.version+'.zip':r.name+'.zip'
 assert(txt.includes(opt)&&txt.includes(r.sha)&&txt.includes('https://77studio.art/kits/'+filename))
 assert.equal(await p.locator('.form77 a').getAttribute('href'),'kits/'+filename)
 }
 if(r.report){
   await p.locator('.plain77 button').click()
   assert.equal(await p.evaluate(()=>window.lastCopied),r.prompt)
   assert(r.prompt.includes('按现有授权决定是否分工'))
 }
 if(width===1440 && base.startsWith('https:')){
 const response=await p.request.get('https://77studio.art/kits/'+r.name+'.zip').catch(()=>null)
 if(base.startsWith('https:'))assert.equal(crypto.createHash('sha256').update(await response.body()).digest('hex'),r.sha)
 }
 }
 await p.goto(base+'read-skill-measure.html')
 await p.waitForSelector('#reader[open] .kit77')
 assert(await p.evaluate(()=>document.querySelector('#reader').scrollWidth<=document.querySelector('#reader').clientWidth+1))
 assert.deepEqual(errors,[]);console.log(width,names.length,'PASS')
 await p.close()
}
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
