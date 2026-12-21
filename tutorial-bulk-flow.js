/* Advance the explanation only after an observed real form action. */
(() => {
  'use strict';
  const guide=window.NinaTutorial?.controller;
  if(!guide)return;
  const jump=i=>{if(guide.isActive())guide.jump(i);};
  document.addEventListener('nina:bulk-member-saved',()=>jump(2));
  document.addEventListener('nina:bulk-order-added',()=>jump(8));
  document.addEventListener('nina:bulk-order-deleted',()=>{if(!window.NinaBulkLab.orderCount()&&window.NinaBulkLab.getStage()==='orders')jump(3);});
  document.addEventListener('nina:bulk-stage',e=>{
    const stage=e.detail.stage;
    jump(stage==='payment'?10:stage==='complete'?14:window.NinaBulkLab.orderCount()?8:3);
  });
  document.addEventListener('nina:bulk-image-created',()=>jump(15));
  // The optional PDF button opens the system print dialog; the guide can be completed manually.
  document.addEventListener('nina:bulk-pdf',()=>{if(guide.isActive())guide.stop();});
  if(new URLSearchParams(location.search).get('guide')==='1')requestAnimationFrame(()=>guide.start());
})();
