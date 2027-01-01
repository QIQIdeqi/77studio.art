const assert=require('node:assert/strict'),m=require('./async-acceptance-model.js');
const cases=[['merge','通过'],['early','保存时已完成'],['blind','人工修改丢失'],['position','人工修改丢失'],['skip','未应用新结果'],['wrong','任务不匹配']];
let checks=0;
for(let i=0;i<50;i++)for(const [mode,expected] of cases){
 let s=m.start(mode); s=m.save(s); let stored=m.snapshot(s); s=m.reopen(stored); let before=s.doc; s=m.release(s);
 assert.equal(m.verdict(s),expected); if(mode==='wrong')assert.deepEqual(s.doc,before); checks++;
}
let s=m.start('merge');assert.throws(()=>m.release(s));assert.throws(()=>m.reopen('{}'));assert.throws(()=>m.save(m.save(s)));assert.throws(()=>m.reopen(JSON.stringify({...m.save(s),job:'wrong'})));console.log('PASS '+checks+' scenario checks + 4 invalid transitions');
