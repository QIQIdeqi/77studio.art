(function(root){
  const ids=['look','move','shop'];
  const valid = item => item && item.action==='increment';
  const initial=()=>({passed:{},pending:[...ids],requests:0,steps:0,lastRequested:[]});
  const firstReply=()=>[{id:'look',action:'increment'},{id:'move',action:''},{id:'shop',action:'increment'}];
  function accept(state,reply){
    if(!Array.isArray(reply))throw Error('invalid reply');
    const requested=[...state.pending],seen=new Set(),passed={...state.passed};
    for(const item of reply){
      if(!item||!requested.includes(item.id)||seen.has(item.id))throw Error('unknown or duplicate ID');
      seen.add(item.id);if(valid(item))passed[item.id]='increment';
    }
    return {...state,passed,pending:ids.filter(id=>!Object.hasOwn(passed,id)),requests:state.requests+1,lastRequested:requested};
  }
  function oldAccept(reply){const state=accept(initial(),reply);return {preview:state.pending.length===0};}
  const save=state=>JSON.stringify(state);
  function open(text){const s=JSON.parse(text);if(!s||!s.passed||typeof s.passed!=='object'||Array.isArray(s.passed)||!Array.isArray(s.pending)||!Array.isArray(s.lastRequested)||Object.keys(s).sort().join()!=='lastRequested,passed,pending,requests,steps')throw Error('invalid draft');
    if(Object.entries(s.passed).some(([id,a])=>!ids.includes(id)||a!=='increment')||s.pending.join()!==ids.filter(id=>!Object.hasOwn(s.passed,id)).join()||s.lastRequested.some(id=>!ids.includes(id))||new Set(s.lastRequested).size!==s.lastRequested.length||![s.requests,s.steps].every(n=>Number.isSafeInteger(n)&&n>=0))throw Error('invalid draft');return s;}
  const retry=s=>s.pending.length?accept(s,s.pending.map(id=>({id,action:'increment'}))):s;
  const click=(s,id)=>Object.hasOwn(s.passed,id)?{...s,steps:s.steps+1}:s;
  const api={initial,firstReply,accept,oldAccept,save,open,retry,click};
  if(typeof module==='object'&&module.exports)module.exports=api;else root.PartialBatch77=api;
})(globalThis);
