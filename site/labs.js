(() => {
  // The reader displays these exact functions. No pasted or downloaded code is executed.
  function mixAt(start, end, t) {
    // 本练习只在两端之间取值，t 表示走完全程的比例。
    if (![start,end,t].every(Number.isFinite) || t < 0 || t > 1) {
      throw Error('起点和终点都要填数字，进度应在 0 到 1 之间。');
    }
    const result = start + (end - start) * t;
    if (!Number.isFinite(result)) throw Error('数值过大，请缩小起终点的范围。');
    return result;
  }

  function sampleGrid(x, y) {
    // 四个角按行是 0、1 和 1、0。从左上角开始，等距时最近邻取右侧和下侧。
    if (![x,y].every(v => Number.isFinite(v) && v >= 0 && v <= 1)) {
      throw Error('两个位置都要在 0 到 1 之间。');
    }
    const nearest = (x >= 0.5) === (y >= 0.5) ? 0 : 1;
    const top = x, bottom = 1 - x;
    return {nearest, linear: top * (1 - y) + bottom * y};
  }

  function highlight(dotNH, roughness) {
    // 仅用于对照的亮斑模型。dotNH 是单位法线和半角向量的点积。
    const r = Math.max(0, Math.min(1, roughness));
    const exponent = 6 + 180 * (1 - r) ** 2;
    return Math.max(0, Math.min(1, dotNH)) ** exponent;
  }

  function compareFrames(before, enabled, restored) {
    function median(values) {
      if (values.length < 3 || !values.every(x => Number.isFinite(x) && x > 0)) {
        throw Error('每组至少填写三个大于零的毫秒数。');
      }
      const sorted = [...values].sort((a,b) => a-b);
      const i = Math.floor(sorted.length / 2);
      return (sorted[i] + sorted[sorted.length - 1 - i]) / 2;
    }
    const [a,b,c] = [before,enabled,restored].map(median);
    const delta = b - (a + c) / 2;
    const spread = Math.max(Math.abs(c - a), ...[before,enabled,restored].map(
      values => Math.max(...values) - Math.min(...values)
    ));
    return {a,b,c,delta,spread};
  }

  function visibleTime(first, absent, fps, point = 0) {
    if (point !== 0 && point !== 1) throw Error('请选择要换算的时间。');
    if (point && first !== 0 && first !== 1) throw Error('首帧编号只能填 0 或 1。');
    if (![first,absent].every(Number.isSafeInteger) || first < 0 || absent > 9999999 || absent < first || (!point && absent === first)) {
      if (point) throw Error('目标帧号须为不小于首帧编号的整数，最多七位。');
      throw Error('请填入非负整数帧号，消失帧要晚于出现帧。');
    }
    if (!(fps >= .1 && fps <= 1000) || !Number.isFinite(fps)) throw Error('录制帧率应在 0.1 到 1000 之间。');
    const frames = absent - first;
    return {frames, seconds: frames / fps};
  }

  function sampleUV(u, speed, seconds) {
    // 沿一个方向移动采样坐标，负速度也保持在 [0,1)。
    const moved = u + speed * seconds;
    return moved - Math.floor(moved);
  }

  function seesLayer(selected, target) {
    // 演示单向检测。层号从 1 开始，本练习使用 32 层。
    const all = [...selected,target];
    if (!all.every(x => Number.isInteger(x) && x >= 1 && x <= 32)) {
      throw Error('可用层号为 1 至 32。');
    }
    const mask = selected.reduce((bits, layer) => bits | (1 << (layer-1)), 0);
    return (mask & (1 << (target-1))) !== 0;
  }

  function experimentRecord(before, change, restore) {
    const rows = [before,change,restore].map(s => s.trim());
    if (rows.some(s => !s)) throw Error('请先写全三次观察。');
    const names = ['初始记录','改变一项','恢复设置'];
    return rows.map((s,i) => names[i] + '　' + s).join('\n');
  }

  const snippets={
    lerp:[mixAt,'mixAt(20, 80, 0.25)','结果为 35。再把起点和终点交换，得到 65。'],
    sample:[sampleGrid,'sampleGrid(0.49, 0.25)','最近邻是 0，双线性是 0.495。将横向位置改成 0.51 再比较。'],
    light:[highlight,'highlight(0.95, 0.6)','点积固定为 0.95。增大第二项再算一次，同一点的亮度应上升。'],
    budget:[compareFrames,'compareFrames([12,12,13],[15,16,15],[12,12,12])','三次中位数分别是 12、15、12 毫秒，改动增加约 3 毫秒。'],
    duration:[visibleTime,'visibleTime(4, 34, 60)','从第 4 帧看到第 33 帧，共 30 帧。第 34 帧已经消失，结果为 0.5 秒。'],
    pan:[sampleUV,'sampleUV(0.1, -0.25, 1)','向负方向移过零点，环绕后得到 0.85。'],
    filter:[seesLayer,'seesLayer([1,3], 2)','掩码只选第一层和第三层。第二层被排除，返回 false。'],
    sheet:[experimentRecord,"experimentRecord('未焊接', '移除两个点', '撤销后恢复')",'会返回三行实验记录。缺少任一项时会提示先补全观察。']
  };
  function el(tag,text,cls){
    const node=document.createElement(tag);
    if(text!==undefined)node.textContent=text;
    if(cls)node.className=cls;
    return node;
  }
  function mount(parent,name,initial){
    const form=el('form',undefined,'lab '+name);
    const content=el('div',undefined,'lab-controls');
    const out=el('output');out.setAttribute('aria-live','polite');
    const reset=el('button','恢复示例','resetLab');reset.type='reset';
    const help=el('p');
    const controls=[];
    function field(label,initial,attrs={}){
      const line=el('label');
      const input=el('input');
      input.defaultValue=String(initial);
      Object.assign(input,{maxLength:160,autocomplete:'off',...attrs});
      input.value=String(initial);
      const num=el('span');
      const title=el('span',label);
      line.append(title,input);
      if(attrs.type==='range')title.append(num);
      content.append(line);controls.push({input,num});
      return input;
    }
    function choice(title,items){
      const label=el('label'),select=el('select');
      items.forEach(([value,text])=>select.add(new Option(text,value)));
      label.append(el('span',title),select);content.append(label);
      return select;
    }
    let compute,paint,moreLayers,setPoint;
    if(name==='seams'){
      // Read-only Godot 4.8 observations. seam_ui.cjs checks each choice against engine logs.
      const x=choice('方块起点',[[0,'左缝 · X = 0'],[2,'右移 2 像素 · X = 2'],[16,'砖心 · X = 16'],[32,'右缝 · X = 32']]);
      const rate=choice('物理更新',[[60,'每秒 60 次'],[120,'改为每秒 120 次'],[60,'恢复每秒 60 次']]);
      const canvas=el('canvas');
      canvas.width=720;canvas.height=190;
      canvas.setAttribute('aria-hidden','true');form.append(canvas);
      const ctx=canvas.getContext('2d');
      paint=()=>{
        const px=240+Number(x.value)*7.5;
        ctx.fillStyle='#0d171b';ctx.fillRect(0,0,720,190);
        for(let i=0;i<3;i++){
          ctx.fillStyle=i===1?'#295553':'#244146';ctx.fillRect(2+i*240,126,236,64);
        }
        ctx.fillStyle='#d4efeb';ctx.textAlign='center';ctx.font='25px sans-serif';
        ['左缝','砖心','右缝'].forEach((t,i)=>ctx.fillText(t,240+120*i,167));
        ctx.fillStyle='#8feac2';ctx.fillRect(px-37.5,10,75,75);ctx.fillRect(px-2,90,4,33);
      };
      compute=()=>{
        const passThrough=x.value==='0'&&rate.value==='60';
        return 'X = '+x.value+'　'+rate.options[rate.selectedIndex].text+'\n'+
          (passThrough?'穿过地砖，中心 Y = 421.05。':'停在砖面，中心 Y = 123.30。')+
          '\n从上往下的射线都能碰到砖面。';
      };
      help.textContent='先选左缝，把频率从 60 改到 120 再恢复。再把起点向右移 2 像素，重复一次。比较两轮，能看到落点和时间步长都可能影响结果。';
    }else if(name==='lerp'||name==='sample'){
      const steps={type:'range',min:0,max:1,step:.01};
      function stops(input,marks,label){
        const group=el('div',undefined,'marks');
        for(const [v,text] of marks){
          const b=el('button',text);
          b.type='button';b.setAttribute('aria-label',label+'设为 '+text);
          b.onclick=()=>{input.value=v;input.dispatchEvent(new Event('input',{bubbles:true}))};
          group.append(b);
        }
        content.append(group);
      }
      const canvas=el('canvas');
      canvas.width=760;canvas.height=name==='lerp'?204:396;
      canvas.setAttribute('role','img');
      canvas.setAttribute('aria-label',name==='lerp'?'沿数轴从起点到终点所走的比例':'左侧最近邻，右侧双线性。圆环标出相同取样位置。');
      form.append(canvas);
      const ctx=canvas.getContext('2d',{alpha:false});
      ctx.textAlign='center';ctx.font='bold 33px system-ui';
      // Dragging either diagram drives the same native inputs as the keyboard.
      // Keep the starting panel fixed while crossing the gap between the grids.
      function drag(updatePoint){
        let side=0;
        canvas.classList.add('draggable');
        if(name==='lerp')canvas.classList.add('horizontal');
        const unit=n=>Math.max(0,Math.min(1,n));
        function move(e){
          if(!canvas.hasPointerCapture(e.pointerId))return;
          const box=canvas.getBoundingClientRect();
          const x=(e.clientX-box.left)*canvas.width/box.width;
          const y=(e.clientY-box.top)*canvas.height/box.height;
          updatePoint(x,y,side,unit);
          form.dispatchEvent(new Event('input',{bubbles:true}));
        }
        canvas.addEventListener('pointerdown',e=>{
          if(!e.isPrimary||e.button!==0)return;
          const box=canvas.getBoundingClientRect();
          side=e.clientX<box.left+box.width/2?0:1;
          canvas.setPointerCapture(e.pointerId);
          move(e);
        });
        canvas.addEventListener('pointermove',move);
        canvas.addEventListener('pointerup',move);
      }
      if(name==='lerp'){
        const a=field('起点',20,{type:'number',step:'any'});
        const b=field('终点',80,{type:'number',step:'any'});
        const t=field('进度',.25,{...steps,step:.0001});
        stops(t,[[0,'0%'],[.25,'25%'],[.5,'50%'],[1,'100%']],'进度');
        drag((x,_y,_side,unit)=>{t.value=unit((x-84)/592).toFixed(4)});
        help.textContent='拖动数轴上的圆点，或用下面的滑杆。从左端往右走。交换起点与终点，看看相同进度对应的数字怎样变。试着把进度拖到一半。';
        compute=()=>{
          ctx.fillStyle='#0c1617';ctx.fillRect(0,0,760,204);
          const start=a.valueAsNumber,end=b.valueAsNumber,f=t.valueAsNumber;
          const value=mixAt(start,end,f);
          const x=84+592*f;
          ctx.fillStyle='#728484';ctx.fillRect(84,95,592,8);
          ctx.fillStyle='#caff23';ctx.fillRect(84,95,x-84,8);
          ctx.fillStyle='#bfd1cf';
          for(let i=0;i<=4;i++)ctx.fillRect(82+i*148,81,4,36);
          ctx.fillText(String(start),84,163,148);ctx.fillText(String(end),676,163,148);
          ctx.fillStyle='#caff23';ctx.beginPath();ctx.arc(x,99,17,0,2*Math.PI);ctx.fill();
          ctx.fillText(Number((100*f).toFixed(2))+'% · '+Number(value.toPrecision(7)),Math.max(153,Math.min(607,x)),56,300);
          return start+' + ('+end+' − '+(start<0?'('+start+')':start)+') × '+f+' ≈ '+Number(value.toPrecision(12));
        };
      }else{
        const x=field('横向位置',.49,steps);
        stops(x,[[.49,'0.49'],[.5,'0.50'],[.51,'0.51']],'横向位置');
        const y=field('纵向位置',.25,steps);
        drag((u,v,side,unit)=>{
          x.value=unit((u-(side?416:36))/size).toFixed(2);
          y.value=unit((v-16)/size).toFixed(2);
        });
        help.textContent='拖动任一图里的圆点，两边一起变化。四角按行是黑、白和白、黑。保持纵向 0.25，把横向从 0.49 拖到 0.51。等距时左图优先取右侧和下侧。';
        const size=308;
        ctx.fillStyle='#0c1617';ctx.fillRect(0,0,760,396);
        ctx.fillStyle='#d5e4e3';ctx.fillText('最近邻',190,366);ctx.fillText('双线性',570,366);
        const img=ctx.getImageData(0,0,760,396);
        for(let v=0;v<=size;v++)for(let u=0;u<=size;u++){
          const {nearest,linear}=sampleGrid(u/size,v/size);
          const at=4*(760*(v+16)+u+36);
          img.data.fill(255*nearest,at,at+3);img.data.fill(255*linear,at+1520,at+1523);
        }
        compute=()=>{
          const u=x.valueAsNumber,v=y.valueAsNumber;
          const {nearest,linear}=sampleGrid(u,v);
          ctx.putImageData(img,0,0);
          for(const left of [36,416]){
            ctx.beginPath();ctx.arc(left+size*u,16+size*v,12,0,2*Math.PI);
            ctx.lineWidth=10;ctx.strokeStyle='#173235';ctx.stroke();
            ctx.lineWidth=5;ctx.strokeStyle='#caff23';ctx.stroke();
          }
          return '最近邻　'+nearest+'\n双线性　'+Number(linear.toFixed(4));
        };
      }
    }else if(name==='light'||name==='pan'){
      const canvas=document.createElement('canvas');
      canvas.width=760;canvas.height=name==='light'?312:196;
      canvas.setAttribute('role','img');
      canvas.setAttribute('aria-label',name==='light'?'左边为固定粗糙度，右边为当前粗糙度的对照球':'上方为初始图案，下方为偏移结果');
      form.append(canvas);
      const ctx=canvas.getContext('2d',{alpha:false});
      if(name==='light'){
        const rough=field('粗糙度',.64,{type:'range',min:0,max:1,step:.01});
        const direction=field('灯光方位（度）',-37,{type:'range',min:-70,max:70,step:1});
        help.textContent='左球始终是 0.28。把右球调到相同值，再逐渐调高，观察亮斑的宽度。这里用简化光照示意，高光峰值与材质颜色保持固定，不代表引擎的精确输出。';
        paint=()=>{
          const rad=Number(direction.value)*Math.PI/180;
          const lx=Math.sin(rad)*.866, ly=.5,lz=Math.cos(rad)*.866;
          const mag=Math.hypot(lx,ly,lz+1);
          const im=ctx.createImageData(760,312);
          for(let y=0;y<312;y++)for(let x=0;x<760;x++){
            const nx=(x%380-190)/117,ny=(133-y)/117,d=nx*nx+ny*ny;
            const i=(y*760+x)*4;
            let v=23+13*y/312,s=0;
            if(d<=1){
              const z=Math.sqrt(1-d),nd=nx*lx+ny*ly+z*lz;
              s=highlight((nd+z)/mag,x<380?.28:Number(rough.value));
              v=36+100*Math.max(0,nd)+15*(ny+1)+22*(1-z)**2;
            }else v-=21*Math.exp(-2.6*nx*nx-110*(ny+1.05)**2);
            im.data[i]=v*.96+103*s;im.data[i+1]=v*1.04+104*s;
            im.data[i+2]=v*1.08+103*s;im.data[i+3]=255;
          }
          ctx.putImageData(im,0,0);ctx.font='600 23px sans-serif';ctx.textAlign='center';
          ctx.fillStyle='#ebf4f6';ctx.fillText('参照  0.28',190,289);
          ctx.fillStyle='#caff23';ctx.fillText('当前  '+Number(rough.value).toFixed(2),570,289);
        };
        compute=()=>Number(rough.value)===.28?'两颗球参数相同。':Number(rough.value)>.28?'右球亮斑更宽，边界更柔和。':'右球亮斑更窄，反射更集中。';
      }else{
        const speed=field('速度（每秒重复次数）',.25,{type:'range',min:-1,max:1,step:.05});
        const seconds=field('时间（秒）',1,{type:'range',min:0,max:4,step:.05});
        paint=()=>{
          ctx.fillStyle='#101a20';ctx.fillRect(0,0,760,196);
          for(let i=0;i<2;i++){
            const top=15+i*92;
            ctx.fillStyle='#d1dde0';ctx.font='20px sans-serif';ctx.fillText(i?'偏移':'原图',16,top+38);
            for(let x=0;x<660;x++){
              const u=sampleUV(x/220,Number(speed.value),i*Number(seconds.value));
              ctx.fillStyle=u<.025?'#fcfbda':u<.12?'#72e6f2':u<.28?'#479eae':u<.6?'#2a5c6c':'#1a394c';
              ctx.fillRect(80+x,top,1,65);
            }
            ctx.fillStyle='#caff23';ctx.fillRect(300,top-6,2,77);
          }
        };
        compute=()=>'绿色线处的 U 从 0 变为 '+sampleUV(0,Number(speed.value),Number(seconds.value)).toFixed(2)+'。'+(Number(speed.value)===0?'速度为零时图案静止。':Number(speed.value)>0?'时间增加时图案往左走。':'时间增加时图案往右走。');
        help.textContent='慢慢拖动时间。图案采用重复寻址，每个白条代表一个周期的起点。偏移整整一圈时，两行会重合。';
      }
    }else if(name==='filter'){
      const labels=['角色','敌人','墙体','道具',...Array.from({length:28},(_,i)=>'第 '+(i+5)+' 层')];
      moreLayers=el('details');
      const extra=el('div',undefined,'layerTray');
      moreLayers.append(el('summary','更多碰撞层（5 至 32）'),extra);
      const toggles=labels.map((name,i)=>{
        const input=field(i<4?'第 '+(i+1)+' 层　'+name:name,i+1,{type:'checkbox'});
        if(i>=4)extra.append(input.parentNode);
        input.defaultChecked=i===0||i===3;
        return input;
      });
      content.append(moreLayers);
      compute=()=>{
        const selected=toggles.filter(c=>c.checked).map(c=>Number(c.value));
        const visible=labels.filter((_,i)=>seesLayer(selected,i+1));
        // Summing exact powers keeps layer 32 unsigned in JavaScript.
        const mask=selected.reduce((bits,layer)=>bits+2**(layer-1),0);
        return '当前能检测到　'+(visible.join('、')||'无')+'\n掩码值　'+mask;
      };
      help.textContent='前四层用的是示例名称。层号从 1 开始。只勾第 1 层和第 3 层，掩码值是 1 + 4 = 5。取消它们，再单独勾第 5 层，数值就是 16。这里只检查主动方的掩码，实际触发还要看碰撞形状和位置。';
    }else if(name==='budget'){
      const chart=el('canvas');
      chart.width=960;chart.height=438;
      chart.setAttribute('role','img');
      chart.setAttribute('aria-label','三组帧耗对照');
      const legend=el('p','从左到右是连续采样，每组一行。白线标出单帧预算，橙色柱表示超出预算。','plotHelp');
      const plot=el('div',undefined,'framePlot');
      plot.append(chart,legend);form.append(plot);
      const ctx=chart.getContext('2d');
      function drawTimes(data,budget){
        const limit=Math.max(budget,...data.flat())*1.16;
        const names=['关闭','开启','恢复'];
        const summary=[];
        ctx.clearRect(0,0,chart.width,chart.height);
        ctx.fillStyle='#0b1517';ctx.fillRect(0,0,chart.width,chart.height);
        data.forEach((group,i)=>{
          const bottom=132+i*146;
          const width=766/group.length;
          const high=Math.max(...group);
          const count=group.filter(value=>value>budget).length;
          summary.push(names[i]+'组最高 '+high+' 毫秒，'+count+' 帧超预算。');
          ctx.textAlign='left';ctx.fillStyle='#d9eee7';ctx.font='bold 36px sans-serif';
          ctx.fillText(names[i],22,bottom-67);
          ctx.font='31px sans-serif';ctx.fillStyle=count?'#ffbf81':'#a4b8bb';
          ctx.fillText('超 '+count+' 帧',22,bottom-16,143);
          for(let j=0;j<group.length;j++){
            const h=group[j]/limit*115;
            const w=Math.min(96,width*.78);
            ctx.fillStyle=group[j]>budget?'#ffb173':'#67c5b8';
            ctx.fillRect(175+(j+.5)*width-w/2,bottom-h,w,h);
          }
          ctx.fillStyle='#365055';ctx.fillRect(175,bottom,766,2);
          ctx.fillStyle='#ecf5ea';ctx.fillRect(175,bottom-115*budget/limit,766,3);
        });
        chart.setAttribute('aria-label',summary.join(''));
        plot.hidden=false;
      }
      const vals=[field('关闭（毫秒）','12.0, 12.3, 12.1'),field('开启（毫秒）','14.6, 14.4, 14.5'),field('恢复（毫秒）','12.1, 12.0, 12.2')];
      const rate=field('目标帧率（帧/秒）',60,{type:'number',min:.1,max:1000,step:'any'});
      compute=()=>{
        plot.hidden=true;
        const fps=rate.valueAsNumber;
        if(!(fps>=.1&&fps<=1000))throw Error('目标帧率应在 0.1 到 1000 之间。');
        const data=vals.map(v=>v.value.trim().split(/[，,\s]+/).map(x=>/^\d+(\.\d+)?$/.test(x)&&+x<=60000?Number(x):NaN));
        const {a,b,c,delta,spread}=compareFrames(...data);
        drawTimes(data,1000/fps);
        return '每帧预算　'+Number((1000/fps).toFixed(3))+' 毫秒\n中位数　'+[a,b,c].map(n=>n.toFixed(2)).join(' / ')+' 毫秒\n变化　'+(delta>0?'+':'')+delta.toFixed(2)+' 毫秒　最大波动 '+spread.toFixed(2)+' 毫秒\n'+(Math.abs(delta)>spread?'差值超过这几组的波动，换个顺序再测一轮。':'差值没有超出波动，暂时不能下结论。');
      };
      help.textContent='帧预算是 1000 除以目标帧率，三组数据默认是示例。只比较同一指标，每组至少三个数，用逗号分开。用开启组中位数减去另外两组中位数的平均值。最大波动取各组极差和两组关闭值中位数之差的最大值。这个对照不能替代统计检验。';
    }else if(name==='duration'){
      const mode=choice('换算目标',[[0,'一段画面的可见时长'],[1,'某一帧从几秒开始']]);
      const vals=[field('首个出现帧',4,{type:'number',min:0,max:9999999}),field('首个消失帧',34,{type:'number',min:1,max:9999999}),field('录制帧率',60,{type:'number',min:.1,max:1000,step:'any'})];
      // Remember what was typed separately for both modes, even after a failed check.
      let last=Number(mode.value);
      const saved=[[4,34],[1,50]];
      setPoint=()=>{mode.value='1';last=1};
      mode.onchange=()=>{
        const next=Number(mode.value);
        if(last===next)return;
        saved[last]=vals.slice(0,2).map(field=>field.value);
        saved[next].forEach((value,i)=>{vals[i].value=value});
        last=next;
        note.hidden=true;
        update();
      };
      form.addEventListener('reset',()=>{last=0;saved[0]=[4,34];saved[1]=[1,50]});
      compute=()=>{
        const point=Number(mode.value);
        vals[0].previousElementSibling.textContent=point?'首帧编号（0 或 1）':'首个出现帧';
        vals[1].previousElementSibling.textContent=point?'目标帧号':'首个消失帧';
        vals[0].max=point?1:9999999;vals[1].min=point?0:1;
        help.textContent=point?'按固定帧率、片头 0 秒计算。若视频从 1 开始编号，第 1 帧从 0 秒开始。这里计算帧的起点，变速片段请查看原时间码。':'按固定帧率录制。消失帧是第一张已经完全看不到目标的画面，不计入可见帧。';
        const [start,end,rate]=vals.map(x=>x.valueAsNumber);
        const {frames,seconds}=visibleTime(start,end,rate,point);
        if(point)return '第 '+end+' 帧从约 '+Number(seconds.toFixed(4))+' 秒开始。\n在它之前已播放 '+frames+' 帧。';
        return '共 '+frames+' 帧，可见时长约 '+Number(seconds.toFixed(4))+' 秒。';
      };
    }else if(name==='sheet'){
      const vals=[field('原来的状态',''),field('只改了一项之后',''),field('恢复原设置之后','')];
      compute=()=>experimentRecord(...vals.map(v=>v.value));
      help.textContent='在副本里完成三次观察。记录保留在本页，离开前可选中结果复制。';
      reset.textContent='清空记录';
    }else throw Error('unknown lab');
    let supplied=false;
    if(initial&&initial.length<40&&/^-?\d+(?:\.\d+)?(?:,-?\d+(?:\.\d+)?){0,3}$/.test(initial)){
      const values=initial.split(',').map(Number);
      const [a,b,c]=values;
      if(name==='lerp'&&values.length===3&&[a,b].every(v=>Math.abs(v)<=9999999)&&c>=0&&c<=1&&values.every(v=>Number(v.toFixed(4))===v)){
        values.forEach((v,i)=>{controls[i].input.value=String(v)});supplied=true;
      }
      if(name==='duration'&&values.length===4&&values[3]===1&&(a===0||a===1)&&Number.isInteger(b)&&b>=a&&b<=9999999&&c>=.1&&c<=1000){
        setPoint();
        values.slice(0,3).forEach((v,i)=>{controls[i].input.value=String(v)});supplied=true;
      }
      if(name==='duration'&&values.length===3&&[a,b].every(Number.isInteger)&&a>=0&&a<b&&b<=9999999&&c>=.1&&c<=1000){
        values.forEach((v,i)=>{controls[i].input.value=String(v)});supplied=true;
      }
      if(name==='budget'&&values.length===1&&a>=.1&&a<=1000){
        controls[3].input.value=String(a);supplied=true;
      }
      if(name==='filter'&&values.length===2&&values.every(Number.isInteger)&&a>=0&&a<=4294967295&&b>=1&&b<=32){
        moreLayers.open=a>15||b>4;
        controls.forEach(({input},i)=>{input.checked=!!(a&(1<<i))});supplied=true;
        const summarize=compute;
        compute=()=>summarize()+'\n第 '+b+' 层'+(controls[b-1].input.checked?'通过筛选。':'不会通过筛选。');
      }
    }
    const note=el('p',supplied?'已带入问答里的数字。修改数值可复测，恢复示例后使用默认值。':'链接中的数值无效，已改用练习示例。','worked');
    note.hidden=!initial;
    let scheduled=0;
    function update(){
      scheduled=0;
      for(const {input,num} of controls)num.textContent='  '+input.value;
      try{
        paint?.();out.textContent=compute();out.classList.remove('hint');
      }catch(err){out.textContent=err.message;out.classList.add('hint')}
    }
    form.oninput=()=>{if(!scheduled)scheduled=requestAnimationFrame(update)};
    form.onsubmit=e=>e.preventDefault();form.onreset=()=>{note.hidden=true;if(moreLayers)moreLayers.open=false;requestAnimationFrame(update)};
    form.append(note,content,out,help,reset);parent.append(form);update();
  }
  window.experiments77={mount,snippets};
})();
