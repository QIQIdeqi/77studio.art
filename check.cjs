const {chromium}=require('playwright-core');
const fs=require('node:fs'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({channel:'msedge'});
 try{
 const p=await b.newPage({viewport:{width:390,height:844}});
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));p.on('requestfailed',r=>errors.push(r.url()));
 const base=require('node:url').pathToFileURL(process.cwd()+'/dist/').href;
 for(const key of JSON.parse(fs.readFileSync('content/index.json'))){
 const r=JSON.parse(fs.readFileSync('content/'+key+'.json'));
 await p.goto(base+'read-'+r.id+'.html');
 if(errors.length)throw Error(key+errors);
 assert(await p.locator('#reader').isVisible(),key);
 assert.equal(await p.locator('#title').textContent(),r.question||r.title);
 assert(await p.evaluate(()=>window.lessons77.slice(1).every(x=>!x.body&&!x.prompt&&!x.summary)&&!performance.getEntriesByType('resource').some(x=>x.name.includes('library-data.js'))));
 }
 await p.goto(base+'read-channels.html');
 await p.locator('#related a').first().click({force:true});
 await p.waitForURL(/read-lab-sheet/,{timeout:2500});
 await p.locator('#dismissReader').click();
 await p.waitForURL(/library.html$/,{timeout:2500});
 await p.goto(base+'library.html#channels');
 await p.waitForSelector('#reader[open]',{timeout:2000});
 assert.equal(await p.evaluate(()=>window.lessons77.length),JSON.parse(fs.readFileSync('content/index.json')).length);
 await p.locator('#content a[href="read-channels.html"]').click();
 await p.waitForURL(/read-channels/,{timeout:2500});
 assert.deepEqual(errors,[]);console.log('PASS all pages + links');
 }finally{await b.close()}
})()
