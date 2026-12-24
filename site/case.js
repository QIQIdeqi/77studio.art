const projection77=[[[125.3, 70.7], [43.0, 379.0], [75.1, 169.7], [-140.1, 304.5], [3.9, 334.8], [-114.5, 134.3], [-14.1, 146.1], [184.5, 28.1], [-217.6, 181.9], [2.2, -66.8], [119.5, 31.5], [-56.1, 349.0], [61.7, 127.7], [-38.8, 102.0], [20.5, 238.0], [-12.7, 70.1], [-162.8, 186.2], [-64.4, 190.6], [-116.3, 271.3], [-64.9, 231.6], [-38.4, 226.5], [-15.9, -7.7], [-17.5, 194.5], [-6.7, 353.2], [-22.1, 231.9], [59.8, 340.1], [-12.0, 107.1], [51.3, 139.2], [-145.0, 377.8], [52.3, 311.5], [40.4, -15.6], [35.3, 62.5]], [[-79.8, 237.7], [-109.1, 171.6], [105.9, 120.1], [-10.6, 162.1], [-97.1, -5.4], [-109.1, 161.9], [-80.0, 40.4], [163.1, 40.8], [-38.6, 78.4], [-99.1, 233.1], [111.8, 37.9], [-37.7, 275.7], [-90.2, 235.0], [-117.0, 279.2], [-147.2, 233.7], [59.6, 6.5], [-104.5, 164.5], [-70.0, 27.6], [48.8, 127.7], [-106.7, 204.7], [130.1, 8.4], [-81.8, 202.8], [-141.8, 375.6], [230.8, 336.9], [108.9, 352.8], [-111.2, 87.4], [-1.0, 261.5], [104.0, -18.2], [-53.7, 348.6], [-107.2, 47.0], [-41.9, -37.6], [-31.3, 192.9]]];
// TA12 第 60 步。只展示取整到 0.1 cm 的 XZ 投影，三维统计取自原始记录。
function plot77(canvas,changed){
 const ctx=canvas.getContext('2d');
 ctx.clearRect(0,0,920,600);
 ctx.strokeStyle='#284143';ctx.lineWidth=1;
 for(let j=0;j<=920;j+=50){ctx.beginPath();ctx.moveTo(j,0);ctx.lineTo(j,600);ctx.moveTo(0,j);ctx.lineTo(920,j);ctx.stroke()}
 ctx.fillStyle='#93b4b9';ctx.font='22px monospace';ctx.fillText('Z ↑',25,44);ctx.fillText('X →',830,568);
 [0,Number(changed)].forEach((k,n)=>{
  for(const [x,z] of projection77[k]){
   ctx.beginPath();ctx.arc(460+x*1.17,487-z*1.17,n?5:10,0,Math.PI*2);
   if(n){ctx.fillStyle='#ffae56';ctx.fill()}else{ctx.lineWidth=3;ctx.strokeStyle='#73e4eb';ctx.stroke()}
  }
 })
}
const diagram=document.querySelector('#records canvas');
if(diagram){
 const buttons=document.querySelectorAll('#records button');
 function compare(n){
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',i===n));
  plot77(diagram,n);
  document.querySelector('#other77').textContent=n?'● 对照 B · 第 1 轮':'● 对照 A · 第 2 轮';
  document.querySelector('#reading77').textContent=(n?'0':'32')+' / 32 个位置重合　·　平均高度 181.296 / '+(n?'155.984':'181.296')+' cm';
 }
 buttons.forEach((b,i)=>b.onclick=()=>compare(i));compare(0);
}else{
 plot77(document.querySelector('.sample77 canvas'),true);
 document.querySelectorAll('.pair77').forEach(box=>{
  const buttons=box.querySelectorAll('button'),photos=box.querySelectorAll('img');
  buttons.forEach((btn,i)=>btn.onclick=()=>{
   buttons.forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
   photos.forEach((p,j)=>p.hidden=i!==j);
   box.querySelector('figcaption').textContent=photos[i].alt;
  });
 });
}
