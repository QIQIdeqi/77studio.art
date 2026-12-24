// Browser-only public edition. Show excerpts with direct links, never send questions.
(()=>{
const $=s=>document.querySelector(s);
const all=window.lessons77, byId=new Map(all.map(x=>[x.id,x]));
const make=(tag,text,cls)=>{const el=document.createElement(tag);el.textContent=text;if(cls)el.className=cls;return el};
const home=$('#start77');
const panel=make('dialog','');panel.id='assistant';panel.setAttribute('aria-label','资料助教');
panel.innerHTML='<div class="aihead"><strong>77 / 资料助教</strong><button id="clearChat">新对话</button><button id="dismiss" aria-label="收起对话">×</button></div><div id="thread" role="log"></div><div class="compose"><div id="context"></div><form id="question"><textarea maxlength="300" aria-label="你的问题" rows="2" placeholder="输入问题，查找站内资料…" required></textarea><button class="primary">发送 ↑</button></form><small>浏览器内匹配站内原文，不调用生成模型。请勿输入敏感信息。</small></div>';
document.body.append(panel);
const thread=$('#thread'),input=$('#question textarea');
let last=null,focus=null,draft;
function clear(){
 last=null;input.value='';thread.replaceChildren(make('h3','想解决什么问题？'),make('p','我会从公开资料中找出相关段落。你也可以接着问“怎么操作”或“怎么验证”。'));
 for(const q of ['Niagara 火花每次回放都不一样','UE 画面卡顿先查什么','水面和岸边有硬线']){
  const b=make('button',q,'sample');b.onclick=()=>answer(q);thread.append(b);
 }
}
function open(row=null){
 if(row!==focus){focus=row;clear()}
 $('#context').textContent=focus?'正在阅读 · '+focus.title:'资料检索 · '+all.length+' 条公开资料';
 if(home&&!home.hidden){home.append(panel);panel.show();panel.scrollIntoView({block:'nearest',behavior:'instant'})}
 else panel.showModal();
 input.focus();
}
function tokens(str){
 const words=str.normalize('NFKC').toLowerCase().replace(/虚幻引擎|虚幻|ue[45]|unreal engine/g,' ue ').replace(/一卡一卡|掉帧|很卡|卡顿/g,'卡顿').replace(/纹理/g,'贴图').replace(/油腻|出油/g,'油光').replace(/如何|怎么|为什么|什么|能不能|请问|我想|这个|一下|怎样|问题|帮我|可以|出现|需要|有没有|应该|解决|请用|告诉我/g,' ').match(/[a-z][a-z0-9]+|[\u4e00-\u9fff]+/g)||[];
 return [...new Set(words.flatMap(w=>/^[a-z]/.test(w)?[w]:[...w].slice(1).map((c,i)=>w[i]+c)))];
}
const index=all.map(r=>[r,new Set(tokens([r.title,r.question,r.term,r.topic].join(' '))),new Set(tokens([r.summary,r.platform,r.kind,...(r.body||[]).map(x=>x[1])].join(' ')))]);
function answer(raw){
 const q=raw.trim();if(!q)return;
 if(!thread.querySelector('.prompt'))thread.replaceChildren();
 input.value='';if(draft)draft.value='';
 const question=make('div',q,'prompt');thread.append(question);
 const prev=last||focus;
 const follow=prev&&/^(那|再|然后|具体|接下来|我该|要|请|这|能|怎么|如何|还有|不行|失败|源码|代码|第一步|下一步|验证|工具|解释|看|没|操作|配套|读)/.test(q);
 const words=tokens(q);
 const ranked=index.map(([r,head,body])=>{
  const points=words.reduce((a,w)=>a+(head.has(w)?6:body.has(w)?1:0),0);
  return [r,points+(points&&r.kind==='文章'?1:0)];
 }).filter(([r,s])=>s>=6||s>=4&&words.length<=6).sort((a,b)=>b[1]-a[1]);
 let row=follow&&(!ranked.length||ranked[0][1]<10)?prev:ranked[0]?.[0];
 if(!row&&focus&&/本篇|解释|本文|这篇/.test(q))row=focus;
 const box=make('div','','reply');thread.append(box);
 if(!row){
  box.append(make('p','暂时没有足够匹配的资料。请加上软件名和画面现象，例如“UE 水面交界有硬线”。'));
 }else{
  last=row;
  box.append(make('div',row.question||row.title,'takeaway'),make('div',row.summary));
  const parts=row.body||[];
  const pick=/失败|不行|没成功/.test(q)?3:/验证|验收|检查|成功/.test(q)?2:/准备|第一步/.test(q)?0:1;
  const selected=parts[pick]||parts[0];
  if(selected){
   const lesson=make('div','','lesson');lesson.append(make('b',selected[0]),make('div',selected[1]));box.append(lesson);
  }
  const links=make('div','','citations');
  const ids=new Set([row.id,...row.related,...ranked.slice(1,3).map(x=>x[0].id)]);
  for(const id of [...ids].slice(0,7)){
   const ref=byId.get(id);if(!ref)continue;
   const link=make('a','');link.href='library.html#'+id;
   link.append(make('b',ref.kind==='Skill'?'AI 技能':ref.kind),make('span',ref.title),make('span','↗'));
   if($('#reader'))link.onclick=e=>{if(e.ctrlKey||e.metaKey)return;e.preventDefault();panel.close();openItem(ref)};
   links.append(link);
  }
  box.append(links);
 }
 thread.scrollTop=question.offsetTop;input.focus();
}
clear();
$('#clearChat').onclick=()=>{clear();input.focus()};
$('#dismiss').onclick=()=>panel.close();
$('#question').onsubmit=e=>{e.preventDefault();answer(input.value)};
const typing=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();e.target.form.requestSubmit()}};
input.onkeydown=typing;
if(home){
 const bar=make('form','');bar.id='homeChat';
 bar.innerHTML='<button type="button" data-tutor>资料助教</button><textarea rows="1" required maxlength="300" aria-label="向资料助教提问" placeholder="想了解什么？"></textarea><button aria-label="发送问题">↑</button>';
 home.append(bar);draft=bar.querySelector('textarea');draft.onkeydown=typing;
 draft.oninput=()=>input.value=draft.value;
 bar.onsubmit=e=>{e.preventDefault();if(draft.value.trim()){open();answer(draft.value)}};
 panel.onclose=()=>{draft.value=input.value};
 panel.onkeydown=e=>{if(e.key==='Escape'&&!e.isComposing)panel.close()};
 window.addEventListener('hashchange',()=>{if(home.hidden&&panel.parentElement===home){panel.close();document.body.append(panel)}});
 $('#heroAsk').onsubmit=e=>{e.preventDefault();open();answer($('#heroAsk input').value);e.target.reset()};
}
document.querySelectorAll('[data-tutor]').forEach(b=>b.onclick=()=>{open();if(b.hasAttribute('data-search'))input.value=$('#query').value});
if($('#ask')){$('#ask').disabled=false;$('#ask').onclick=()=>open(byId.get(location.hash.slice(1).split('~')[0]))}
})();
