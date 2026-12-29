const {chromium}=require('playwright-core'), assert=require('node:assert/strict');
const fs=require('node:fs'),crypto=require('node:crypto');
// The production route can return the homepage with a 200 for an unlisted file.
async function checkDownloads(request,base){
 const kit=JSON.parse(fs.readFileSync('site/kits.js','utf8').replace(/^window\.kits=/,'').trim().replace(/;$/,'')).find(k=>k.name==='brief77');
 const stem='brief77-v'+kit.version;
 for(const name of [stem+'.zip',stem+'.zip.sha256','brief77-v'+kit.report.version+'-results.json','brief77.zip']){
   const path='kits/'+name,url=new URL(path,base);
   let body;
   if(url.protocol==='file:') body=fs.readFileSync(url);
   else {
     const res=await request.get(url.href,{maxRedirects:0});
     assert.equal(res.status(),200,path);
     body=await res.body();
   }
   const hash=crypto.createHash('sha256').update(body).digest('hex');
   const expected=name.endsWith('.zip')?kit.sha:crypto.createHash('sha256').update(fs.readFileSync('site/'+path)).digest('hex');
   assert.equal(hash,expected,path+' content differs from the release');
 }
}
(async()=>{
 const b=await chromium.launch({channel:'msedge'});
 try {
 const base=process.argv[2]||require('node:url').pathToFileURL(process.cwd()+'/dist/').href;
 const client=await b.newContext();
 try {await checkDownloads(client.request,base)}finally{await client.close()}
 for(const width of [390,1440]){
 const p=await b.newPage({viewport:{width,height:850}});
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
 await p.goto(base+'index.html');await p.locator('a[href="#tools"]:visible').first().click({timeout:5000});
 await p.locator('#tools a[href="skills.html"]').click({timeout:6000});
 const scope=p.locator('#focus details').filter({hasText:'多个助手一起改代码'})
 await scope.locator('summary').click()
 for(const word of ['原生子 Agent','Orca','Ponytail','回归测试'])assert((await scope.innerText()).includes(word))
 await scope.locator('summary').click()
 const calc=p.locator('#focus .compare77');
 for(const [name,raw,after] of [['short','249','165'],['tiny','27','154'],['long','6,009','184']]){
   await calc.locator('[data-sample='+name+']').click();
   assert.deepEqual(await calc.locator('.bar77 strong').allTextContents(),[raw,after]);
   assert.equal(await calc.locator('.costlier77').count(),Number(name==='tiny'));
 }
 await calc.locator('a').click();
 await p.locator('#reader[open] #results').waitFor();
 await p.waitForFunction(()=>document.querySelector('#results h3').getBoundingClientRect().top<innerHeight/2);
 assert(await p.evaluate(()=>!performance.getEntriesByType('resource').some(r=>/\/(art\.png|wall\.webp)$/.test(r.name))));
 assert.equal(await p.locator('#reader .numbers77').count(),5);
 assert((await p.locator('#results table').innerText()).includes('99,429'));
 assert((await p.locator('#reader .numbers77').nth(3).innerText()).includes('0 / 6'));
 await p.goBack();
 await p.locator('#focus>a').click();await p.locator('#reader[open]').waitFor({timeout:6000});
 assert(await p.locator('#title').innerText().then(x=>x.includes('Codex')));
 assert(await p.evaluate(()=>document.querySelector('#reader').scrollWidth<=document.querySelector('#reader').clientWidth+1));
 const [dl]=await Promise.all([p.waitForEvent('download',{timeout:8000}),p.locator('a[download]').first().click()]);
 const hash=crypto.createHash('sha256').update(fs.readFileSync(await dl.path())).digest('hex');
 assert.equal(hash,crypto.createHash('sha256').update(fs.readFileSync('site/kits/brief77.zip')).digest('hex'));
 await p.locator('a[href="skills.html#brief77"]').first().click();
 await p.locator('header a[href^="library"]').click();await p.waitForSelector('#list a',{timeout:5000});
 assert((await p.locator('#list a').first().innerText()).includes('Codex'));
 assert.deepEqual(errors,[]);console.log(width,'PASS',hash.slice(0,10));await p.close();
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
