const $=s=>document.querySelector(s);
const items=[
 ['UE5 角色光照拆解','face','角色皮肤像塑料时，我先在脸旁边放一颗灰球，把灯光和材质的变化分开看。练习里可以直接拖动滑块，观察高光边界。','first-light','跟着做角色光照实验'],
 ['群智工坊 NexusCrew','knot','我用群智工坊把一段开发工作分给多个 AI 成员。一个整理现象，一个制作最小复现，另一个按事先写好的标准验收。用同一份记录核对结果，方便看出谁还缺证据。','skill-debug','查看最小复现提示词'],
 ['冒牌炼金术士','game','我的独立游戏项目。每次开局重新生成地块和物件，设计时控制数量和密度。遇到资源重叠时，先固定种子重放，再逐步找到第一次出现差异的位置。','random','练习复现随机关卡'],
 ['森林湖泊 · 场景渲染','forest','先让水纹流向正确，再处理水面与岸边的硬交线，最后观察低视角下的反射。每次只动一项，能看出哪一个改动真的在起作用。','first-water','跟着做水面实验'],
 ['关于 77','','我是一名技术美术，也在做独立游戏。这里收录了我排查画面问题时用的方法、最小实验和工具。你可以从遇到的症状找文章，或把卡住的步骤告诉助教。','first-frame','从第一个实验开始']
];
const project=$('#project');
$('#close').onclick=()=>project.close();
function show(i){
  const [name,art,text,target,label]=items[i];
  $('#title').textContent=name;
  $('#cover').className='art '+art;
  $('#cover').hidden=!art;
  const box=$('#body'),p=document.createElement('p'),link=document.createElement('a');
  p.textContent=text;
  link.href='library.html#'+target; link.className='reading';link.textContent=label+' ↗';
  box.replaceChildren(p,link);
  if(i===1){
    const action=document.createElement('p');
    action.className='product';
    action.dataset.product='';box.append(action);
    window.studioAccess?.product(action);
  }
  project.showModal();project.scrollTop=0;
}
