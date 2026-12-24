function menu(open){
  $('nav').classList.toggle('open',open);
  $('#menu').setAttribute('aria-expanded',open);
}
document.addEventListener('click',e=>{
  if(e.target.closest('#menu')) return menu(!$('nav').classList.contains('open'));
  menu(false);
  const btn=e.target.closest('[data-open]');
  if(btn) show(Number(btn.dataset.open));
  if(e.target===$('dialog')) $('dialog').close();
});
const slides=[['tod-sunset','峡谷日落'],['waterfall-crest-after','瀑口分流'],['tod-noon','正午光照']];
$('#projects .grid').innerHTML=[3,0].map(i=>{
  const [name,art]=items[i];
  return '<button class="card" data-open="'+i+'"><span class="thumb"><span class="art '+art+'"></span></span><span class="label">'+name+'</span></button>';
}).join('');
let current=0;
function slide(step){
  current=(current+step+slides.length)%slides.length;
  const [file,label]=slides[current];
  $('#scene').innerHTML='<img class="photo77" src="library/learn/media/'+file+'.webp" alt="">';
  $('#caption').textContent='0'+(current+1)+'  /  03　 '+ '林间浅湖实拍 · '+label;
  $('#caption').dataset.open=3;
}
slide(0);
$('#next').onclick=()=>slide(1);
$('#prev').onclick=()=>slide(-1);
document.onkeydown=e=>{
  if(e.key==='Escape') menu(false);
  if($('#ta').hidden || document.querySelector('dialog[open]') || e.target.matches('input') || scrollY>$('#home').offsetHeight) return;
  if(e.key==='ArrowLeft') slide(-1);
  if(e.key==='ArrowRight') slide(1);
};
function openModule77(){
  const hash=location.hash.slice(1);
  const id=['game','tools'].includes(hash)?hash:
    hash.startsWith('track-')||['ta','tracks','trialLab','projects','library'].includes(hash)?'ta':'start77';
  for(const name of ['start77','ta','game','tools'])document.getElementById(name).hidden=name!==id;
  document.body.classList.toggle('module77',id!=='start77');
  document.body.classList.toggle('landing77',id==='start77');
  document.querySelectorAll('#nav a').forEach(a=>a.classList.toggle('active',a.hash==='#'+id));
  const target=document.getElementById(hash);
  if(id==='ta'&&target&&hash!=='ta')target.scrollIntoView({behavior:'instant'});
  else window.scrollTo({top:0,behavior:'instant'});
}

// Keep chapter labels in sync with the covers on the front page.
for(const cover of document.querySelectorAll('.doors77 a')){
  const page=document.querySelector(cover.hash);
  const head=document.createElement('div');
  head.className='chapter77';
  const title=document.createElement('h1');
  title.textContent=cover.querySelector('h2').textContent;
  head.append(cover.querySelector('small').cloneNode(true),title);
  if(page.id==='tools')page.querySelector('.row h2').replaceWith(head);
  else page.prepend(head);
}

// Three line studies: cooperating orbits, stacked planes, a sequence of operations.
document.querySelectorAll('#tools .grid>*').forEach((card,i)=>{
  const curves=Array.from({length:36},(_,n)=>{
    const t=n/35;
    const stroke=n>=22&&n<=27?'#caff23':'#f1e9d7';
    const path=[
      '<ellipse rx="119" ry="53" transform="rotate('+n*5+')"/>',
      '<path d="M-136 0 0 -63 136 0 0 63Z" transform="translate(0 '+(t*112-56)+') rotate('+(t*18-9)+')"/>',
      '<ellipse rx="40" ry="84" transform="translate('+(t*226-113)+' '+(Math.sin(t*Math.PI*2)*36)+') rotate('+(t*165-82)+')"/>'
    ][i];
    return '<g stroke="'+stroke+'">'+path+'</g>';
  });
  card.insertAdjacentHTML('afterbegin','<svg aria-hidden="true" viewBox="-190 -144 380 288" fill="none" stroke-width="1.15">'+curves.join('')+'</svg>');
});

window.addEventListener('hashchange',openModule77);
openModule77();


const directory77=[...document.querySelectorAll('.doors77 a')];
directory77.forEach((link,index)=>link.addEventListener('keydown',event=>{
 const step={ArrowUp:-1,ArrowLeft:-1,ArrowRight:1,ArrowDown:1}[event.key];
 if(!step)return;
 event.preventDefault();
 directory77[(index+step+directory77.length)%directory77.length].focus();
}));
