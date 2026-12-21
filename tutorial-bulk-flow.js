/* Advance the explanation only after an observed real form action. */
(() => {
  'use strict';
  const guide=window.NinaTutorial?.controller, i=window.NinaBulkGuideIndices;
  if(!guide)return;
  const jump=key=>{if(guide.isActive()&&guide.getMode()==='basic')guide.jump(i[key]);};
  const count=()=>window.NinaBulkLab.orderCount();
  document.addEventListener('nina:bulk-member-saved',()=>jump('preset'));
  document.addEventListener('nina:bulk-order-added',()=>jump('review'));
  document.addEventListener('nina:bulk-order-deleted',()=>{if(!count()&&window.NinaBulkLab.getStage()==='orders')jump('month');});
  document.addEventListener('nina:bulk-stage',e=>{
    const stage=e.detail.stage;
    jump(stage==='payment'?'payment':stage==='complete'?'preview':count()?'review':'month');
  });
  document.addEventListener('nina:bulk-image-created',()=>jump('pdf'));
  document.addEventListener('nina:bulk-pdf',()=>{if(guide.isActive())guide.stop();});
  // After editing, move to the next field rather than leaving the bubble over it.
  // Do not scroll while another text input is focused.
  const seq={
    regMemberIdMain:{from:i.regCode,to:'regName',valid:x=>/^\d{3,12}$/.test(x)},
    regFullName:{from:i.regCode,last:i.regName,to:'regSave',valid:x=>!!x},
    memberIdMain:{from:i.code,to:'name',valid:x=>/^\d{3,12}$/.test(x)},
    fullName:{from:i.code,last:i.name,to:'transfer',valid:x=>!!x}
  };
  document.addEventListener('focusout',e=>{
    const entry=seq[e.target.id];if(!entry||!entry.valid(e.target.value.trim()))return;
    requestAnimationFrame(()=>{
      if(!guide.isActive()||guide.getMode()!=='basic')return;
      const current=guide.getIndex();if(current<entry.from||current>(entry.last??entry.from))return;
      const active=document.activeElement;
      if(active?.matches('input:not([type=button]):not([type=checkbox]):not([type=radio]), textarea'))return;
      jump(entry.to);
    });
  });
  document.getElementById('presetMemberSelect').addEventListener('change',e=>{
    if(guide.isActive()&&guide.getMode()==='basic'&&guide.getIndex()===i.preset&&e.target.value)jump(count()?'code':'month');
  });
  if(new URLSearchParams(location.search).get('guide')==='1')requestAnimationFrame(()=>guide.start());
})();
