(function(root){
'use strict';
const modes=['merge','early','blind','position','skip','wrong'], job='job-1';
function apply(s,id){if(id!==job||s.mode==='skip')return s.doc;return {...s.doc,left:s.mode==='blind'||!s.doc.manual?'生成 A':s.doc.left,right:'生成 B',x:s.mode==='position'?0:s.doc.x};}
function start(mode){if(!modes.includes(mode))throw Error('mode');let s={mode,phase:'running',job,doc:{left:'初稿 A',right:'初稿 B',x:0,manual:false},events:['提交任务 job-1'],provider:'running'};if(mode==='early')s={...s,doc:apply(s,job),provider:'done',events:[...s.events,'生成提前完成']};return s;}
function save(s){if(s.phase!=='running')throw Error('phase');return {...s,phase:'saved',observedSave:s.provider,doc:{...s.doc,left:'人工 A',x:24,manual:true},events:[...s.events,'保存人工图和位置；任务 '+s.provider]};}
function snapshot(s){if(s.phase!=='saved')throw Error('phase');return JSON.stringify(s);}
function reopen(raw){const s=JSON.parse(raw);if(!s||s.job!==job||s.phase!=='saved'||!modes.includes(s.mode)||!['done','running'].includes(s.provider)||s.observedSave!==s.provider||!s.doc||s.doc.left!=='人工 A'||s.doc.x!==24||s.doc.manual!==true||!Array.isArray(s.events)||(s.provider==='running'&&s.doc.right!=='初稿 B')||(s.provider==='done'&&s.doc.right!=='生成 B'))throw Error('draft');return {...s,phase:'reopened',observedReopen:s.provider,beforeRight:s.doc.right,events:[...s.events,'重开并查询同一任务；状态 '+s.provider]};}
function release(s){if(s.phase!=='reopened')throw Error('phase');const replyId=s.mode==='wrong'?'old-job':job;return {...s,phase:'finished',replyId,doc:s.mode==='early'?s.doc:apply(s,replyId),events:[...s.events,'结果送达 '+replyId]};}
function verdict(s){if(s.phase!=='finished')return '待验收';if(s.observedSave!=='running')return '保存时已完成';if(s.observedReopen!=='running')return '重开时已完成';if(s.replyId!==s.job)return '任务不匹配';if(s.doc.left!=='人工 A'||s.doc.x!==24)return '人工修改丢失';if(s.beforeRight!=='初稿 B'||s.doc.right!=='生成 B')return '未应用新结果';return '通过';}
const api={start,save,snapshot,reopen,release,verdict};if(typeof module==='object')module.exports=api;else root.AsyncAcceptance77=api;
})(globalThis);
