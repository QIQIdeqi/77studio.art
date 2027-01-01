'use strict';
const m=window.AsyncAcceptance77,el=id=>document.getElementById(id);let s=null,draft='';
const hints={'通过':'保存与重开均观察到同一任务运行，人工图和位置未变，B 确实采用新结果。','保存时已完成':'最终画面可能正确，但并非生成期间编辑；这里是验收假阳性。','人工修改丢失':'晚到结果覆盖人工图或位置。','未应用新结果':'只保护 A 也不够：B 没有收到新结果。','任务不匹配':'旧任务被拒绝且不应改变当前工程；不能把它当作当前任务完成。','重开时已完成':'重开时不再是目标运行状态。'};
function render(){const p=s?.phase;el('save').disabled=p!=='running';el('reopen').disabled=p!=='saved';el('release').disabled=p!=='reopened';if(!s)return;
 for(const key of ['left','right']){const a=el(key);a.textContent=s.doc[key];a.className='art '+(s.doc[key].startsWith('人工')?'manual':s.doc[key].startsWith('生成')?'fresh':'');}
 el('left').style.transform='translateX('+s.doc.x+'px)';el('position').textContent='位置偏移 '+s.doc.x+' px';el('task').textContent='job-1 · '+(p==='finished'?'本轮已送达':s.provider);
 el('events').replaceChildren(...s.events.map(x=>{const li=document.createElement('li');li.textContent=x;return li;}));const v=m.verdict(s);el('verdict').textContent=v;el('gate').classList.toggle('pass',v==='通过');el('explain').textContent=hints[v]||'依次保存、重开并送达结果。';}
el('start').onclick=()=>{s=m.start(el('mode').value);draft='';render();};el('save').onclick=()=>{s=m.save(s);draft=m.snapshot(s);render();};el('reopen').onclick=()=>{s=m.reopen(draft);render();};el('release').onclick=()=>{s=m.release(s);render();};render();
