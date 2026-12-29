(()=>{
const clients=['Codex','Claude Code','WorkBuddy','Antigravity','Cursor','Gemini CLI','其他 AI']
const packName=r=>r.report?r.name+'-v'+r.version+'.zip':r.name+'.zip'
const fmt=n=>n.toLocaleString('en-US')
function install(r,ai){
 const url='https://77studio.art/kits/'+packName(r)
 const target=ai==='Codex'?'.agents/skills/':ai==='Claude Code'?'.claude/skills/':'当前客户端支持的项目级技能目录（先检查本地配置和文档，无法确认就停在临时目录）'
 if(r.report)return '请为 '+ai+' 的当前授权项目安装 Brief 77 v'+r.version+'，用于减少重复输入和重复执行。\n从 '+url+' 下载 ZIP 到新临时目录。核对 SHA-256 等于 '+r.sha+'，不符就停止。\n检查压缩包，拒绝绝对路径、越界路径、链接、重名和异常体积。解压到空目录，审阅 SKILL.md、references/v258.md 和脚本。使用本机 Python 3.13 和 Node 24，在解压后的 brief77/scripts 目录运行 python -B -X utf8 -m unittest -v test_v258。需 10 项全部通过、无跳过、退出码 0。缺少环境时说明缺项并停止。\n自检成功才把整个 brief77 文件夹放入 '+target+'。如果已有同名目录就停止并说明版本差异。安装和自检期间不要覆盖、提权、上传、安装依赖、调用其他模型、配置钩子或修改全局设置。安装后保留原有工程协作权限和测试要求。\n确认 brief77/SKILL.md 可读并在安装目录复测。分别报告安装路径、实际退出码、结果和客户端是否已识别。缺少网络或文件能力就提供手动步骤，未经验证不得声称已加载。'
 const test=r.name==='brief77'?'scripts/brief.py sample.log':'check.py sample.json'
 return '请在 '+ai+' 中安装并试用 77 STUDIO 的 '+r.name+'（'+r.title+'），只限当前授权项目。\n下载 '+url+' 到新临时目录。先验证 SHA-256 与 '+r.sha+' 一致，不一致就停止。\n检查 ZIP 条目，拒绝绝对或越界路径、链接和异常体积；在临时目录解压，检查 SKILL.md 和脚本。不要覆盖已有技能、提权、安装依赖或上传数据。\n确认安全后，把 '+r.name+' 整个目录放入 '+target+'，确认 '+r.name+'/SKILL.md 可读。使用 Python 3.11+ 在技能目录执行 python -X utf8 '+test+'。报告实际位置、退出码、示例结果和技能是否加载。缺少联网、文件操作或加载能力时说明限制，提供手动步骤，不要声称已安装。'
}
const node=(tag,txt,cls)=>{const el=document.createElement(tag);if(txt)el.textContent=txt;if(cls)el.className=cls;return el}
function link(label,href){const el=node('a',label);el.href=href;return el}
function example(report){
 const figure=node('figure',null,'compare77')
 const head=node('figcaption','v20.5 日志回放 · 输入 Token')
 const choices=node('div',null,'sizes77')
 choices.setAttribute('role','group')
 choices.setAttribute('aria-label','切换日志长度')
 const result=node('div',null,'reading77')
 result.setAttribute('aria-live','polite')
 result.setAttribute('aria-atomic','true')
 const note=node('div','索引、分组和回读的三行原文都算在内。用 o200k_base 分词，未计问答、工具请求和重试。','basis77')
 const hints={
  long:'在 2,000 条警告里找到第 1,001 行的缺图错误。',
  short:'只省下少量输入。若只查一次，直接搜索可能更快。',
  tiny:'索引和校验值比原文还长。这种短日志建议直接读。'
 }
 function select(row){
  const {before,after,sample}=row,delta=before-after
  for(const b of choices.children)b.setAttribute('aria-pressed',String(b.dataset.sample===sample))
  function bar(name,value){
   const line=node('div',null,'bar77')
   const scale=node('span')
   scale.setAttribute('aria-hidden','true')
   const ink=node('i')
   ink.style.width=value/Math.max(before,after)*100+'%'
   scale.append(ink)
   line.append(node('span',name),scale,node('strong',fmt(value)))
   return line
  }
  const label=delta>0?'少 '+fmt(delta)+' 个，节省 '+(100*delta/before).toFixed(1)+'%':'多用 '+fmt(-delta)+' 个 Token'
  const conclusion=node('div',null,'difference77')
  conclusion.append(node('strong',label),node('span',hints[sample]))
  result.classList.toggle('costlier77',delta<0)
  result.replaceChildren(bar('原文',before),bar('用索引',after),conclusion)
 }
 for(const row of report.samples){
  const btn=node('button',fmt(row.lines)+' 行')
  btn.type='button'
  btn.dataset.sample=row.sample
  btn.onclick=()=>select(row)
  choices.append(btn)
 }
 head.append(choices)
 select(report.samples[0])
 figure.append(head,result,note)
 return figure
}
function copy(label,get,box){
 const b=node('button',label,'go77')
 b.type='button'
 b.onclick=async()=>{
   box.value=get()
   try{await navigator.clipboard.writeText(box.value); b.textContent='已复制 ✓'}
   catch{if(box.parentElement.tagName==="DETAILS")box.parentElement.open=true;box.hidden=false;box.focus();box.select();b.textContent='已选中，请手动复制'}
   clearTimeout(b.timer);b.timer=setTimeout(()=>b.textContent=label,2200)
 }
 return b
}
let selected='Codex'
function panel(r){
 const wrap=node('div',null,'kit77')
 const film=node('video');film.controls=true;film.playsInline=true;film.preload='none';film.poster='kits/'+r.name+'.jpg';film.src='kits/'+r.name+'.webm'
 if(r.report){film.style.aspectRatio='8/5';film.src+='?v='+r.report.version;film.poster+='?v='+r.report.version}
 film.setAttribute('aria-label',r.title+'，示例操作实录')
 const caption=node('div',null,'cap77');caption.append(node('span',r.report?'v25.8 实录 · 脱敏订单工程 · 固定补丁，无模型调用':'本机录屏 · 随包样例 · 无声'),link('单独看视频 ↗',film.src))
 const form=node('div',null,'form77'),picker=node('select')
 picker.setAttribute('aria-label','使用的 AI 助手')
 for(const ai of clients)picker.add(new Option(ai,ai))
 picker.value=selected
 const detail=node('details'),txt=node('textarea');txt.readOnly=true;txt.rows=9;txt.setAttribute('aria-label','安装指令')
 const refresh=()=>{selected=picker.value;txt.value=install(r,selected)}
 picker.onchange=refresh;refresh()
 const btn=copy('复制安装指令',()=>install(r,picker.value),txt)
 btn.addEventListener('click',()=>{if(!navigator.clipboard)detail.open=true})
 const dl=link('下载 ZIP ↓','kits/'+packName(r));dl.download=packName(r)
 form.append(picker,btn,dl)
 detail.append(node('summary','查看安装指令与校验值'),txt)
 const plain=node('textarea');plain.readOnly=true;plain.hidden=true;plain.rows=5;plain.setAttribute('aria-label','对话提示词')
 const manual=node('div',null,'plain77')
 manual.append(node('span','助手不能操作本机？'),copy('复制对话提示词',()=>r.prompt,plain))
 if(r.report){
  const checksum=node('code',r.sha,'hash77')
  detail.append(node('strong','ZIP · SHA-256'),checksum,link('下载校验文件','kits/'+packName(r)+'.sha256'))
  const help=node('details',null,'starter77')
  help.append(node('summary','手动安装与复测'),node('p','下载并校验 ZIP，检查内容后解压到空目录。先读 SKILL.md、references/v258.md 和测试代码。在 brief77/scripts 目录运行下面的命令。'),
   node('code','python -B -X utf8 -m unittest -v test_v258','hash77'),node('p','核对 10 项全部通过、无跳过。将 brief77 文件夹放到助手支持的项目技能目录，再复测。已有同名目录时保留旧版，先比较差异。安装后单独确认客户端是否识别。'),
   node('p','有可信测试与匹配的 brief77.flow.json 时才能复用交付记录。需求、文件、权限或环境变了，重新检查。没有清单时照常工作。陌生项目请勿直接运行脚本。'))
  const headline=node('div',null,'recipe77')
  headline.append(node('strong','Brief 77　v'+r.version),node('span','实测环境 · Python 3.13 + Node 24'))
  const replay=node('p','订单金额算错了，开发测试却通过了。看独立验收如何拦下它，再看同一补丁重复提交时，为什么不用重跑。')
  const scope=node('details',null,'starter77')
  scope.append(node('summary','多个助手一起改代码，怎么验收？'),
   node('p','Brief 77 的本地脚本不调用模型。是否分工由你和客户端决定。安装包不会开启代理服务或更改全局权限。'),
   node('p','在 Codex 里，普通并行任务优先用原生子 Agent。明确指定 Orca、已有 Orca 调度，或经授权需要跨客户端、跨模型或独立工作区时，再用 Orca。'),
   node('p','例如，一人改订单筛选，一人改金额汇总。合并后，主助手要核对筛选后的总额，补测空订单、退款与舍入误差。即使用 Ponytail 简化实现，也要保留原功能和回归测试。'),
   node('p','v25.8.1 只更新协作与验收说明。下方录屏和耗时来自 v25.8，未测多人协作的速度或费用。'))
  wrap.append(headline,form,node('p','选好助手后，把指令粘贴给它。需要联网下载和项目文件权限，安装前会核对校验值。'),detail,help,manual,plain,scope,replay,film,caption,example(r.report))
 }else{
  wrap.append(film,caption,form,node('p','粘贴到有联网和文件权限的助手中。先核对安装范围，再同意操作。示例需要 Python 3.11+。'),detail,manual,plain)
 }
 return wrap
}
window.skillPanel77=id=>{const r=window.kits.find(x=>x.id===id);return r?panel(r):null}
const rail=document.querySelector('#rail')
if(!rail)return
const focus=document.querySelector('#focus')
function show(){
 const i=Math.max(0,kits.findIndex(r=>r.name===location.hash.slice(1))),r=kits[i]
 if(focus.dataset.skill===r.name)return
 focus.dataset.skill=r.name
 Array.from(rail.children).forEach((a,j)=>a.setAttribute('aria-current',j===i?'true':'false'))
 const current=rail.children[i]
 if(rail.scrollWidth>rail.clientWidth)rail.scrollLeft=current.offsetLeft-rail.offsetLeft
 focus.querySelector('video')?.pause()
 const more=link('阅读用法与复查步骤 ↗','read-'+r.id+'.html')
 focus.replaceChildren(node('h2',r.q),node('p',r.desc),panel(r),more)
 if(r.report)focus.querySelector('.compare77').append(link('看 12 份工程材料与 48 次模型请求的对照 ↗',more.href+'#results'))
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)focus.animate([{opacity:.83,transform:'translateY(4px)'},{opacity:1,transform:'translateY(0)'}],{duration:210,easing:'cubic-bezier(.2,.7,.3,1)'})
}
kits.forEach((r,i)=>{
 const a=link('','#'+r.name)
 a.append(node('span',String(i+1).padStart(2,'0')),node('strong',r.title),node('i','↗'))
 a.onclick=()=>{if(matchMedia('(max-width:800px)').matches)requestAnimationFrame(()=>focus.scrollIntoView({block:'start'}))}
 rail.append(a)
})
window.addEventListener('hashchange',show);show()
})()
