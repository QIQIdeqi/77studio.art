(()=>{const M=PartialBatch77,$=id=>document.getElementById(id);let state=M.initial(),started=false;
function render(message){$('status').textContent=message;$('pending').textContent='通过 '+Object.keys(state.passed).length+' / 3；待补：'+(state.pending.join('、')||'无');$('request').textContent='模拟请求数：'+state.requests+'；最近请求：'+(state.lastRequested.join('、')||'无');$('steps').textContent=state.steps;$('save').disabled=!started;$('reopen').disabled=!$('draft').value;$('retry').disabled=!started||!state.pending.length;for(const id of ['look','move','shop'])$(id).disabled=!Object.hasOwn(state.passed,id);}
$('old-run').onclick=()=>{$('old').textContent=M.oldAccept(M.firstReply()).preview?'可预览':'整组拒绝：缺少移动操作，即使另两项有效也无法预览'};
$('start').onclick=()=>{state=M.accept(M.initial(),M.firstReply());started=true;$('draft').value='';render('已保存两个有效操作，缺项明确保留')};
$('save').onclick=()=>{$('draft').value=M.save(state);render('草稿已序列化，没有新增请求')};
$('reopen').onclick=()=>{state=M.open($('draft').value);started=true;render('草稿已重新校验，没有新增请求')};
$('retry').onclick=()=>{state=M.retry(state);render('仅补充待补控件，原通过项不变')};
for(const id of ['look','move','shop'])$(id).onclick=()=>{state=M.click(state,id);render('操作成功：'+id)};render('等待固定回复');})();
