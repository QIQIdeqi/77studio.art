(()=>{
 const home=document.querySelector('#tracks');
 const info=[
  ['niagara','Niagara 特效','同一团火花，为什么每次回放都不同？','在 UE 中固定种子与步长重播，再只换种子。网页工具可以换算火花可见时长，轨迹需要回到引擎里核对。','能分清粒子轨迹变了，还是取样时刻变了。','火花每次回放都不一样，如何记录并比较同一帧？'],
  ['water','水体渲染','水纹流反了，岸边还有一条硬线？','展开配套资料，先读「淡化水岸硬交线」。主线工具继续练水纹方向，改速度时保持时间不变。','能解释采样方向与图案移动方向的关系，并单独检查交界处。','水纹方向反了，怎么确认是 UV 采样导致的？'],
  ['performance','技术美术性能分析','开一个特效，到底多花几毫秒？','固定设备和镜头，分别记录关闭、开启、再次关闭时的帧耗时。','能给出耗时差值和复测条件，不凭一次掉帧判定瓶颈。','同一场景开关特效，怎样对照记录帧耗时？']
 ];
 const resources=window.localTracks77||[
  [['niagara','固定随机种子与重播条件'],['lab-duration','用出现帧和消失帧算可见时长'],['code-duration','读懂可见帧数的换算函数'],['skill-motion','生成逐帧对照清单'],['lab-sheet','工具','记录三轮实验'],['arcs','文章','运动弧线和逐帧间距'],['skill-debug','AI 技能','建立最小复现']],
  [['panner','沿 UV 方向移动水纹'],['lab-pan','调节速度，对照两条水纹'],['code-pan','计算偏移和环绕后的坐标'],['skill-shader','核对采样坐标与输入'],['first-water','课程','从纹理到岸线'],['depth-fade','文章','淡化水岸硬交线'],['fresnel','文章','用视角控制边缘亮度'],['lab-sample','工具','放大观察纹素插值']],
  [['fps','找到发生卡顿的那一帧'],['lab-budget','比较三组帧耗时的中位数'],['code-budget','中位数与开关前后的差值'],['skill-measure','整理性能记录与复测条件'],['first-frame','课程','从帧耗时定位瓶颈'],['ue-frame','文章','UE 单项改动对照'],['gpu-memory','文章','分项核对 GPU 驻留资源'],['overdraw','文章','透明叠加与重复绘制'],['unity-profiler','文章','Unity 性能测量'],['godot-profiler','文章','Godot 卡顿帧定位']]
 ];
 if(window.localTracks77){
  info[0][3]='先锁定机位与步长，再打开三维对照。选 A 组复跑，看轨迹能否重合，再切到 A / B 比较种子偏移。';
  info[1].splice(2,4,'水面贴着岸边，为什么像剪出来的？','先读文章里的水岸交界实验。下方工具练的是另一个现象，调节光在水中走过的距离，观察哪种颜色衰减最快。','能分别指出水岸硬边和深水变暗该检查哪一项。','UE 水面与岸边交接生硬，如何对照深度过渡？');
  info[2].splice(2,4,'镜头一转就卡，先查哪一帧？','固定设备和路线，采集两次帧耗时。找出最慢帧和 P95（95% 的帧耗时不超过这个值），再回看对应镜头。','能区分偶发尖峰与持续变慢，给出复测条件。','开放世界转动镜头时卡顿，怎样区分渲染压力与加载尖峰？');
 }
 const kinds=['文章','工具','源码','AI 技能'];
 const make=(tag,label,cls)=>{
  const x=document.createElement(tag);if(label)x.textContent=label;if(cls)x.className=cls;return x;
 };
 const link=(label,href,cls)=>{const a=make('a',label,cls);a.href=href;return a};
 const stats=(i,n)=>window.localTracks77&&i===2&&n===2;
 const url=(i,id,n)=>'library.html?track='+info[i][0]+(stats(i,n)?'&part=stats':'')+'#'+encodeURIComponent(id);
 const hash=i=>'#track-'+info[i][0];
 const getTrack=()=>info.findIndex(t=>t[0]===new URLSearchParams(location.search).get('track'));
 if(!home){
  const all=make('div','','trackIndex');
  const selected=getTrack();
  all.append(make('span','核心专题'));
  info.forEach((t,i)=>all.append(link(t[1],'./'+hash(i))));
  document.querySelector('.mast').after(all);
  window.showTrack77=id=>{
   document.querySelector('.trackReturn')?.remove();
   const matches=resources.map(rows=>rows.some(r=>r[0]===id));
   const i=matches[selected]?selected:matches.includes(true)?matches.indexOf(true):selected;
   if(i<0)return;
   const bar=make('div','','trackReturn');
   bar.append(link('← '+info[i][1]+'专题','./'+hash(i)));
   const group=make('div');
   resources[i].slice(0,4).forEach(([key,title],j)=>{
    const active=key===id&&(!window.localTracks77||i!==2||![1,2].includes(j)||(j===2)===(new URLSearchParams(location.search).get('part')==='stats'));
    const node=active?make('span',kinds[j]):link(kinds[j],url(i,key,j));
    node.title=title;group.append(node);
   });
   if(window.localTracks77&&i===2&&id===resources[2][1][0]&&new URLSearchParams(location.search).get('part')==='stats'){
    const body=document.getElementById('read'),pre=make('pre');
    document.querySelector('#title').textContent='帧时间复核 · 统计函数';
    document.querySelector('#meta').textContent='源码　/　技术美术性能分析　/　JavaScript';
    body.replaceChildren(make('p','取自帧时间工具的 stats 函数。输入毫秒序列、跳过帧数和超时阈值，返回帧率、分位数、峰值与超时次数。'),pre,make('p','用 [10, 12, 20]，跳过 0 帧，阈值设为 16 毫秒。峰值应在第 3 帧，超时 1 次，P95 为 20 毫秒。'));
    codeView(pre,window.frameStats77,'javascript',false);
    body.dataset.stats='yes';
   }
   bar.append(group);document.querySelector('#meta').before(bar);
  };
  return;
 }
 const lessons=[
  ['同一团火花，为什么每次回放都不同？','每个亮点代表一颗火花。种子就是随机数的起点。这里固定镜头和播放时刻，青色圆圈标出原位置，橙点是这次的位置。','只换种子，数一数还有几颗落在原来的圈里。','只换种子','还有几颗重合？',['0 颗','8 颗'],0,'橙点已经移出青圈。重置后看同一种子的结果。','只换种子就能改变分布。排查回放差异时，先把种子和播放时刻都固定。'],
  ['水面贴着岸边，为什么像剪出来的？','左边是沙岸，右边是半透明水面。两者相交时，水色突然出现就会显出硬边。让水色从岸边逐渐变浓，这种做法叫深度淡化。','打开淡化，对比水深 5 厘米和 20 厘米的水色。','打开深度淡化','哪里的水色变淡了？',['远处 20 厘米','近岸 5 厘米'],1,'远处已经超过过渡范围，对照上方两处百分比。','近岸的水色从 100% 降到 25%，远处不变。这里模拟交界过渡，和水下光线吸收是两件事。'],
  ['镜头一转就卡，先查哪一帧？','游戏像翻页书，每张画面叫一帧。画一帧花的时间越长，柱子就越高。这里把超过 20 毫秒的帧标成橙色。','切换到第二组数据，找出超过虚线的那一帧。','切到第二组','应该先回看哪一帧？',['第 2 帧','第 4 帧'],1,'从左往右数，找超过 20 毫秒虚线的橙色柱子。','第 4 帧耗时 48 毫秒。先回看这一帧发生了什么，仅凭耗时还不能断定原因。']
 ];
 const passed=new Set();
 function practice(i,lead){
  const [,read,task,action,question,choices,right,hint,why]=lessons[i];
  lead.append(make('p',read));
  const step=make('p',task,'trackGoal');step.prepend(make('strong','动手试试　'));lead.append(step);
  const lab=make('div','','mini77'),cv=make('canvas'),result=make('div'),run=make('button',action),quiz=make('div'),feedback=make('p'),next=make('button');
  cv.width=960;cv.height=206;cv.setAttribute('aria-hidden','true');
  result.setAttribute('role','status');feedback.setAttribute('role','status');
  quiz.append(make('strong',question));quiz.hidden=next.hidden=true;
  lab.append(cv,result,run,quiz,feedback,next);
  function draw(on){
   const c=cv.getContext('2d'),aqua='#85e8ee',orange='#ffab59';
   c.clearRect(0,0,960,206);
   if(i===0){
    let count=0;
    const heights=seed=>()=>29+Math.round((seed=seed*16807%2147483647)/2147483647*148);
    const original=heights(77),current=heights(on?40109:77);
    for(let j=0;j<8;j++){
     const x=60+j*120,y=original(),v=current();
     if(Math.abs(y-v)<16)count++;
     c.strokeStyle=aqua;c.lineWidth=4;c.beginPath();c.arc(x,y,16,0,Math.PI*2);c.stroke();
     c.fillStyle=orange;c.beginPath();c.arc(x,v,10,0,Math.PI*2);c.fill();
    }
    result.textContent='种子 '+(on?'40109':'77')+'　·　重合 '+count+' / 8 颗';
   }else if(i===1){
    const fade=d=>on?Math.min(1,d/20):1;
    c.fillStyle='#d4b985';c.fillRect(0,0,960,206);
    for(let x=160;x<960;x++){
     c.fillStyle='rgba(5,112,151,'+fade((x-160)/32)+')';c.fillRect(x,0,1,206);
    }
    c.fillStyle='white';for(const x of [320,800])c.fillRect(x,0,5,56);
    result.textContent='水色　5 厘米 · '+fade(5)*100+'%　 20 厘米 · '+fade(20)*100+'%';
   }else{
    const frames=[12,16,14,on?48:13,12,15];
    c.fillStyle='#436068';c.fillRect(0,192,960,2);
    frames.forEach((v,j)=>{c.fillStyle=v>20?orange:aqua;c.fillRect(36+160*j,192-v*3,88,v*3);c.font='32px sans-serif';c.fillText(v,60+160*j,183-v*3)});
    c.strokeStyle='#fff';c.lineWidth=3;c.setLineDash([10,8]);c.beginPath();c.moveTo(0,132);c.lineTo(960,132);c.stroke();
    result.textContent=(on?'第二组':'第一组')+'　·　耗时（毫秒） '+frames.join(' / ');
   }
  }
  draw(false);
  run.onclick=()=>{
   const on=quiz.hidden;draw(on);quiz.hidden=!on;run.textContent=on?'重置对比':action;
   feedback.textContent='';next.hidden=true;
   quiz.querySelectorAll('button').forEach(b=>b.disabled=false);
  };
  choices.forEach((label,n)=>{
   const b=make('button',label);quiz.append(b);
   b.onclick=()=>{
    if(n!==right){feedback.textContent='再看一次。'+hint;return}
    passed.add(i);quiz.querySelectorAll('button').forEach(btn=>btn.disabled=true);
    feedback.textContent='答对了！'+why;
    const remaining=lessons.findIndex((_,j)=>!passed.has(j));
    next.hidden=false;next.textContent=remaining<0?'已完成 3 / 3 · 看配套资料 ↓':'已完成 '+passed.size+' / 3 · 继续学'+info[remaining][1]+' →';
    next.onclick=()=>{if(remaining<0)panel.querySelector('.trackFlow').scrollIntoView({block:'center'});else location.hash=hash(remaining)};
   };
  });
  return lab;
 }
 lessons.forEach(([q],i)=>info[i][2]=q);
 const tabs=make('div','','trackTabs'),panel=make('div','','trackPanel');
 const top=make('div','','row');
 top.append(make('h2','核心专题'),link('全部资料 ↗','library.html'));
 home.append(top,tabs,panel);
 const buttons=info.map(([key,title,question],i)=>{
  const a=link('',hash(i),'trackTile');
  const cv=make('canvas');cv.width=960;cv.height=344;cv.setAttribute('aria-hidden','true');
  a.append(cv,make('small','0'+(i+1)+'　/　0'+resources.length),make('strong',title),make('span',question));
  tabs.append(a);paint(cv,i);return a;
 });
 function render(i){
  buttons.forEach((a,n)=>a.setAttribute('aria-current',n===i?'true':'false'));
  const [,title,question,how,done]=info[i],rows=resources[i];
  const lead=make('div','','trackLead');
  lead.append(make('small','入门实验　/　'+title+'　·　网页示意'),make('h3',question));
  const lab=practice(i,lead);
  const ask=make('button','带着这个问题问助教 ↗');
  ask.onclick=()=>{const t=document.querySelector('#assistant textarea');
   if(t&&!t.value.trim())t.value=question+' 请用新手能懂的话解释，并告诉我怎么验证。';
   document.querySelector('[data-tutor]')?.click();t?.focus()};
  lead.append(ask);
  const flow=make('div','','trackFlow');
  rows.slice(0,4).forEach(([id,label],n)=>{
   const a=link('',url(i,id,n));a.append(make('small','0'+(n+1)+'　'+kinds[n]),make('span',label),make('b','↗'));flow.append(a);
  });
  const more=make('details','','trackMore');
  more.append(make('summary','展开配套资料　'+(rows.length-4)+' 项'));
  const grid=make('div');
  for(const [id,kind,label] of rows.slice(4)){
   const a=link('',url(i,id));a.append(make('small',kind),make('span',label+' ↗'));grid.append(a);
  }
  more.append(grid);
  more.ontoggle=()=>{more.firstChild.textContent=(more.open?'收起':'展开')+'配套资料　'+(rows.length-4)+' 项'};
  const deep=make('div','','trackLead');
  deep.append(make('small','进阶阅读与完整工具'),make('p',how),make('p','练完检查　'+done,'trackGoal'));
  panel.replaceChildren(lead,lab,deep,flow,more);
 }
 function select(){
  const i=info.findIndex((t,n)=>hash(n)===location.hash);
  if(i>=0){render(i);home.scrollIntoView({block:'start',behavior:'instant'})}
  else if(!panel.childElementCount||location.hash==='#tracks')render(0);
 }
 buttons.forEach((a,i)=>a.onclick=()=>{if(location.hash===hash(i))select()});
 window.addEventListener('hashchange',select);
 select();
 function paint(canvas,i){
  const c=canvas.getContext('2d');if(!c)return;
  let seed=77;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  const bg=c.createLinearGradient(0,0,960,300);
  bg.addColorStop(0,'#10191d');bg.addColorStop(1,['#49261b','#093c4b','#193526'][i]);
  c.fillStyle=bg;c.fillRect(0,0,960,344);
  if(i===0){
   c.globalCompositeOperation='lighter';
   for(let j=0;j<870;j++){
    const x=620+rand()*105,y=155+rand()*48,dx=(rand()-.49)*800,dy=-(rand()**2*560+65);
    const t=rand(),p=u=>[x+dx*u,y+dy*u+265*u*u];
    c.beginPath();c.moveTo(...p(t));c.lineTo(...p(t+rand()*.12));
    c.strokeStyle='rgba(249,105,32,'+(.28+rand()*.7)+')';c.lineWidth=1.2+rand()*2.6;c.stroke();
    c.fillStyle=rand()>.5?'#ffb858':'#ff6529';c.fillRect(...p(t),rand()*5,rand()*4);
   }
  }else if(i===1){
   for(let y=0;y<420;y+=4){
    c.beginPath();
    for(let x=0;x<=960;x+=3)c.lineTo(x,y+19*Math.sin(x/68+y/42)+12*Math.sin(x/39-y/46)+6*Math.cos(x/18+y/38));
    c.strokeStyle='rgba(105,227,238,'+(.28+.25*Math.sin(y/7))+')';c.lineWidth=2;c.stroke()
   }
  }else{
   c.fillStyle='#87c4ae23';for(let x=0;x<960;x+=48)c.fillRect(x,0,1,344);
   for(let y=0;y<344;y+=48)c.fillRect(0,y,960,1);
   for(let x=0;x<960;x+=10){const h=64+rand()*39+Math.sin(x/50)*18+(x>530&&x<730?51:0)+(x===670?135:x===790?160:0);
    c.fillStyle=h>180?'#ffb66a':h>110?'#caff23':'#52b5a0';c.fillRect(x,282-h,6,h)}
   c.setLineDash([12,8]);c.strokeStyle='#fff9';c.lineWidth=2;c.beginPath();c.moveTo(0,161);c.lineTo(960,161);c.stroke();
  }
 }
})();
