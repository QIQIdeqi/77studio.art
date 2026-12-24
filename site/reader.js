const $=s=>document.querySelector(s);
const single=window.single77;
const db=window.lessons77, catalog=new Map(db.map(row=>[row.id,row]));
const reader=$('#reader');
let current=null,currentHash='',limit=14;
const prefs={stars:new Set(),large:false};
try{
  const saved=JSON.parse(localStorage.getItem('77.reader.prefs')||'{}');
  prefs.stars=new Set((saved.stars||[]).filter(k=>single||catalog.has(k)));
  prefs.large=!!saved.large;
}catch{}
function persist(){
  try{localStorage.setItem('77.reader.prefs',JSON.stringify({stars:[...prefs.stars],large:prefs.large}))}catch{}
}
function el(tag,text='',cls=''){
  const node=document.createElement(tag);
  if(cls)node.className=cls;
  node.textContent=text;
  return node;
}
function label(k){return k==='Skill'?'AI 技能':k}
function anchor(row,title,cls){
  const link=el('a',title,cls);link.href='#'+row.id;
  if(single){
    link.href='read-'+row.id+'.html';
    return link;
  }
  link.onclick=e=>{if(!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){e.preventDefault();openItem(row)}};
  return link;
}
const kinds=['全部','文章','课程','工具','源码','Skill','收藏'];
const options=new URLSearchParams(location.search);
const known=[...new Set(db.flatMap(r=>r.platform.split(' ')))];
let type=kinds.includes(options.get('type'))?options.get('type'):'全部';
const select=$('#platform'),query=$('#query');
for(const key of known)select.add(new Option(key,key));
if(known.includes(options.get('platform')))select.value=options.get('platform');
const normalized=s=>s.normalize('NFKC').toLowerCase().replace(/\s/g,'')
  .replace(/虚幻引擎|unreal(engine)?|虚幻|ue[45]/g,'ue').replace(/一卡一卡|很卡|掉帧|卡顿/g,'卡顿')
  .replace(/纹理/g,'贴图').replace(/瓦片|地砖/g,'图块').replace(/手感/g,'节奏')
  .replace(/源代码|代码/g,'源码').replace(/(?:ai)?(?:skills?|技能卡?)/g,'技能')
  .replace(/学习路线|入门路线|学习路径/g,'课程').replace(/(?:小白|初学者|零基础|新手|入门)+/g,'入门')
  .replace(/泛油|出油|油腻|油亮|发油|油光|油(?=了|$)/g,'油光');
const aliases={Skill:'技能 提示词',源码:'JavaScript JS',课程:'入门 路线',工具:'练习台'};
const rows=single?[]:db.map(r=>{
  const fn=r.snippet?experiments77.snippets[r.snippet][0].name:'';
  const calc=['budget','duration','lerp','filter'].includes(r.lab)?'计算器 试算':'';
  return {
    item:r,
    title:normalized(r.title),
    description:normalized(r.summary),
    head:[r.title,r.question,r.term,r.platform,r.topic,label(r.kind),fn,calc,aliases[r.kind]].filter(Boolean).map(normalized).join(' '),
    text:[r.summary,r.prompt,r.walkthrough,r.usage,r.demo,r.expected,r.test,...(r.body||[]).map(x=>x[1])].filter(Boolean).map(normalized).join(' ')
  };
});
function match(item,q){
  if(!q)return 1;
  const words=q.toLowerCase().replace(/ai\s+技能/g,'技能').split(/[\s，。！？、,?！]+/).filter(Boolean);
  let points=0;
  for(const term of words){
    const raw=normalized(term);
    const token=raw.replace(/我想知道|请问|怎么让|怎么办|怎么|为什么|看起来|不那么|有一点|有点|感觉|非常|特别|一直|现在|时候|应该|这边|如何/g,'')||raw;
    if(item.title.includes(token)){points+=24;continue}
    if(item.head.includes(token)){points+=20;continue}
    if(item.description.includes(token)){points+=12;continue}
    if(item.text.includes(token)){points+=8;continue}
    if(!/[\u4e00-\u9fa5]/.test(token)||token.length<3)return 0;
    const pairs=[...token].slice(1).map((c,i)=>token[i]+c);
    const score=pairs.reduce((sum,x)=>sum+(item.title.includes(x)?4:item.head.includes(x)?2:item.description.includes(x)?1.5:item.text.includes(x)?1:0),0);
    if(score<2||score/pairs.length<.25)return 0;
    points+=Math.min(7,score*3/pairs.length);
  }
  return points;
}

function showList(reset=true){
  if(reset)limit=14;
  const term=query.value.trim();
  // With the same relevance score, prefer a general lesson for a broad query.
  const priority=r=>Number(['文章','课程'].includes(r.kind))*2+Number(r.platform==='通用');
  const results=rows.filter(({item:r})=>
    (type==='全部'||(type==='收藏'?prefs.stars.has(r.id):type===r.kind))&&
    (!select.value||r.platform.split(' ').includes(select.value)))
    .map(item=>[item.item,match(item,term)]).filter(([_,s])=>s>0)
    .sort((a,b)=>b[1]-a[1]||(term?priority(b[0])-priority(a[0]):0));
  $('#types').querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',String(type===kinds[i])));
  $('#count').textContent=(term?'找到 ':'共 ')+results.length+' 项'+(type==='收藏'?'收藏':'');
  $('#askSearch').hidden=!term;
  $('#reset').hidden=!term&&!select.value&&type==='全部';
  const list=$('#list');
  list.replaceChildren();
  for(const [row] of results.slice(0,limit)){
    const card=anchor(row,'','result');
    const body=el('div');
    body.append(el('strong',row.question||row.title),el('p',row.summary));
    card.append(el('span',label(row.kind),'kind'),body,el('small',row.platform+'　'+row.topic),el('span','↗','arrow'));
    list.append(card);
  }
  if(!results.length)list.append(el('p',type==='收藏'&&!term?'阅读文章时点「收藏」，就能在这里找回来。':'没有找到匹配的资料。试试「粒子」「高光」这样的关键词，或清除软件筛选。','nothing'));
  $('#moreItems').hidden=results.length<=limit;
  const url=new URL(location.href);
  for(const [key,v] of [['type',type==='全部'?'':type],['platform',select.value]]){
    if(v)url.searchParams.set(key,v);else url.searchParams.delete(key);
  }
  if(url.href!==location.href)history.replaceState(history.state,'',url);
}
function reveal(){ $('#all').scrollIntoView({block:'start'}); }
function clear(){
  query.value='';type='全部';select.value='';showList();
}
for(const k of kinds){
  const tab=el('button',label(k));
  tab.onclick=()=>{type=k;showList()};
  $('#types').append(tab);
}
$('#quick').querySelectorAll('button').forEach(b=>b.onclick=()=>{
  clear();query.value=b.textContent;showList();reveal();
});
$('#courses').onclick=()=>{clear();type='课程';showList();reveal()};
$('#moreItems').onclick=()=>{limit+=18;showList(false)};
$('#reset').onclick=clear;
$('#searchForm').onsubmit=e=>{e.preventDefault();showList();reveal()};
query.oninput=()=>showList();
select.onchange=()=>showList();

function star(){
  const on=prefs.stars.has(current.id);
  $('#star').setAttribute('aria-pressed',String(on));
  $('#star').textContent=on?'已收藏':'收藏';
}
$('#star').onclick=()=>{
  if(!current)return;
  if(prefs.stars.has(current.id))prefs.stars.delete(current.id);else prefs.stars.add(current.id);
  persist();star();if(!single)showList(false);
};
function font(){
  reader.classList.toggle('large',prefs.large);
  $('#font').setAttribute('aria-pressed',String(prefs.large));
}
$('#font').onclick=()=>{prefs.large=!prefs.large;persist();font();progress()};
function progress(){
  const edge=reader.scrollHeight-reader.clientHeight;
  $('progress').value=edge>0?reader.scrollTop/edge:1;
  const top=reader.getBoundingClientRect().top+125;
  const i=Math.max(0,[...$('#content').children].findLastIndex(part=>part.getBoundingClientRect().top<=top));
  const active=$('#outline').children[i];
  if(active&&!active.classList.contains('selected')){
    $('#outline .selected')?.classList.remove('selected');
    active.classList.add('selected');
  }
}
reader.onscroll=progress;
$('#start').onclick=()=>reader.scrollTop=0;
function copyButton(text,reference,label){
  const b=el('button',label,'outline copy');
  b.onclick=async()=>{
    try{await navigator.clipboard.writeText(text);b.textContent='已复制'}
    catch{
      const range=document.createRange();
      range.selectNodeContents(reference);
      const selection=getSelection();
      selection.removeAllRanges();selection.addRange(range);
      b.textContent='已选中，请手动复制';
    }
  };
  return b;
}
function section(title){
  const part=el('section','','part');
  const head=el('h3',title);
  const btn=el('button',title);
  head.tabIndex=-1;
  btn.onclick=()=>{
    head.scrollIntoView({block:'start'});
    head.focus({preventScroll:true});
  };
  part.append(head);
  $('#outline').append(btn);
  $('#content').append(part);
  return part;
}

function displayCode(area,name){
  const [fn,call,note]=experiments77.snippets[name];
  const source=fn.toString().replace(/^  /gm,'')+'\n\nconsole.log('+call+');';
  const block=el('pre');
  block.tabIndex=0;
  block.setAttribute('aria-label','JavaScript 源码');
  const code=el('code');
  for(const line of source.split('\n')){
    const lineNode=el('span','','sourceLine');
    for(const token of line.split(/(\/\/.*$|'[^'\n]*'|\b(?:function|const|return|let|if|else|throw|new|Math|Number|Error|console)\b|\b\d+(?:\.\d+)?\b)/g)){
      const cls=token.startsWith('//')?'comment':token.startsWith("'")?'quoted':/^\d/.test(token)?'literal':/^\w+$/.test(token)?'keyword':'';
      lineNode.append(el('span',token,cls));
    }
    code.append(lineNode,document.createTextNode('\n'));
  }
  block.append(code);
  const bar=el('div','','codebar');
  const wrap=el('button','取消换行');
  block.classList.add('wrapped');
  wrap.setAttribute('aria-pressed','true');
  wrap.onclick=()=>{
    const on=block.classList.toggle('wrapped');
    wrap.setAttribute('aria-pressed',String(on));
    wrap.textContent=on?'取消换行':'自动换行';
  };
  bar.append(el('span','JS  /  '+code.children.length+' 行'),wrap,copyButton(source,code,'复制源码'));
  area.append(el('p','下方是练习台实际使用的 JavaScript 函数。复制到自己的测试文件后可用 Node.js 运行。'),bar,block,el('p','核对结果　'+note,'check'));
}

function draw(row){
  current=row;currentHash=location.hash;
  reader.classList.toggle('coding',row.kind==='源码');
  $('#title').textContent=row.question||row.title;
  $('#meta').textContent=[label(row.kind),row.platform,row.question?row.title:row.topic].join('　/　');
  const exercise=row.kind==='工具'||row.kind==='源码';
  const sentences=row.summary.split(/(?<=。)\s*/).filter(Boolean);
  $('#lede').textContent=exercise?sentences.shift():row.summary;
  for(const sel of ['#content','#outline','#related','#sideLinks'])$(sel).replaceChildren();
  if(row.kind==='文章'){
    for(const [title,text] of row.body){
      const area=section(title);
      if(title==='操作'){
        const steps=el('ol');
        for(const s of text.split(/(?<=。)/).filter(Boolean))steps.append(el('li',s));
        area.append(steps);
        const lab=row.related.map(id=>catalog.get(id)).find(x=>x.kind==='工具');
        if(lab)area.append(anchor(lab,lab.title+'　→','tryLab'));
      }else if(text.includes('\n')){
        for(const para of text.split('\n'))if(para.trim())area.append(el('p',para))
      }else area.append(el('p',text,title==='怎样算成功'?'check':''));
    }
    if(row.test)section('已做过的验证').append(el('p',row.test,'verified'));
    if(row.id==='godot-tile'){
      const area=section('实测对照 · 接缝会漏吗');
      area.append(el('p','同一片地砖，换个起点就能站住吗？下图标出释放位置，选项切换的是 Godot 4.8 实测记录。'));
      experiments77.mount(area,'seams');
      const setup=el('details');
      setup.append(el('summary','查看复现条件'),el('p','三块 32 × 32 的实心地砖排在第 4 行（从 0 开始），列号为 −1、0、1，砖面 Y = 128，物理分区大小为 16。锁定 10 × 10 刚体的旋转，从 Y = 12 静止释放，未启用连续碰撞检测。经过约 0.92 秒记录中心高度，Y 越大越靠下。'));
      area.append(setup);
    }
    if(row.url){
      const area=section('查阅原始资料');
      const a=el('a',row.term+'　↗','citation');
      a.href=row.url;a.target='_blank';a.rel='noreferrer noopener';
      area.append(a);
      for(const source of [row.reference,...(row.supplements||[])].filter(Boolean)){
        const extra=el('a',source[0]+'　↗','citation');
        extra.href=source[1];extra.target='_blank';extra.rel='noreferrer noopener';
        area.append(document.createTextNode('　'),extra);
      }
      area.append(el('small',new URL(row.url).hostname+'　文档用于核对原理，实验步骤由本站整理。'));
    }
  }else if(row.kind==='工具'){
    const labArea=section('动手试一试');
    experiments77.mount(labArea,row.lab,currentHash.split('~')[1]);
    window.trial77?.(row.lab,labArea);
    const compare=section('动手后核对');
    compare.append(el('p',row.demo),el('p',row.expected,'check'));
    if(sentences.length)compare.append(el('p',sentences.join('')));
  }else if(row.kind==='源码'){
    displayCode(section('函数与最小示例'),row.snippet);
    const notes=section('读懂这段代码');
    notes.append(el('p',row.usage));
    if(sentences.length)notes.append(el('p',sentences.join('')));
  }else if(row.kind==='Skill'){
    const area=section('交给 AI 的任务说明');
    if(row.walkthrough)area.append(el('h2','先做一个小实验'),el('p',row.walkthrough),el('h2','带着观察结果提问'));
    const block=el('blockquote',row.prompt);
    area.append(el('p','这是一张中文技能卡。把方括号换成项目条件，可以交给你常用的 AI。分享前先去掉项目名和保密信息。'),block,copyButton(row.prompt,block,'复制提示词'));
    section('拿到答复以后').append(el('p','检查它有没有分开写明假设、操作和可观察的结果。要求它标出未经实测的部分，再用副本验证。'));
  }else if(row.kind==='课程'){
    const area=section('按顺序练习');
    const path=el('ol','','route');
    for(const key of row.related){
      const target=catalog.get(key);
      const line=el('li');
      line.append(anchor(target,target.question||target.title,'citation'),el('small',target.platform+'　'+target.title));
      path.append(line);
    }
    area.append(path);
    section('完成这条路线').append(el('p',row.id==='first-start'?'把起点和终点换一换，猜猜四分之一处的数字。再把取样点移过中线，解释为什么一幅图突然跳色，另一幅变化很小。':'从自己的工程中挑一处相似现象，保留改动前、改动后和恢复设置后的记录。写下哪一个结果可以推翻最初的判断。'));
  }
  const course=row.kind==='课程';
  $('#nextSteps').hidden=course;
  if(!course){
    for(const id of row.related){
      const r=catalog.get(id);
      const a=anchor(r,'','related');
      a.append(el('span',label(r.kind)),el('strong',r.title));
      $('#related').append(a);
    }
    for(const id of row.related.slice(0,3)){
      const r=catalog.get(id);
      $('#sideLinks').append(anchor(r,label(r.kind)+'　'+r.title,''));
    }
  }
  if(!single){
    const direct=el('a','单独打开本篇 ↗','citation');
    direct.href='read-'+row.id+'.html';
    $('#content').prepend(direct);
  }
  $('#previous').hidden=!history.state?.depth;
  $('#jump').open=false;
  const compact=$('#jump div');
  compact.replaceChildren();
  for(const source of $('#outline').children){
    const item=el('button',source.textContent);
    item.onclick=()=>{$('#jump').open=false;source.click()};
    compact.append(item);
  }
  if(!course)for(const ref of row.related.slice(0,3)){
    const linked=catalog.get(ref);
    compact.append(anchor(linked,label(linked.kind)+'　'+linked.title));
  }
  window.showTrack77?.(row.id);
  reader.scrollTop=0;
  star();font();
  if(!reader.open)reader.showModal();
  $('#title').focus({preventScroll:true});
  requestAnimationFrame(progress);
}
function openItem(row,values=''){
  const target='#'+row.id+values;
  if(target!==currentHash){
    // A deep link can be the first entry. Preserve a list destination when following it.
    if(current&&!history.state?.depth){
      history.replaceState(null,'',location.pathname+location.search);
      history.pushState({depth:1},'',currentHash);
    }
    history.pushState({depth:(history.state?.depth||0)+1},'',target);
  }
  draw(row);
}
function follow(row){openItem(row)}
function route(){
  if(single){draw(catalog.get(single));return}
  const row=catalog.get(location.hash.slice(1).split('~')[0]);
  if(row){
    if(location.hash!==currentHash||!reader.open)draw(row);
    return;
  }
  current=null;currentHash='';
  if(reader.open)reader.close();
}
function leave(){
  if(single){location.href='library.html';return}
  if(!current)return;
  const depth=history.state?.depth||0;
  if(depth&&depth<history.length){history.go(-depth);return}
  history.replaceState(null,'',location.pathname+location.search);route();
}
reader.oncancel=e=>{e.preventDefault();leave()};
$('#dismissReader').onclick=leave;
$('#previous').onclick=()=>history.back();
reader.onclick=e=>{
  if(e.target!==reader)return;
  const rect=reader.getBoundingClientRect();
  if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)leave();
};
window.addEventListener('popstate',route);
window.addEventListener('hashchange',route);
window.addEventListener('resize',progress);
document.querySelectorAll('.mast a,.paths a').forEach(a=>a.onclick=e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  const row=catalog.get(a.hash.slice(1));
  if(row){e.preventDefault();openItem(row)}
});
if(!single)showList();
route();
