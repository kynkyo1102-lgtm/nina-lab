/* Image order: guide actual paste, group application, and member-by-member confirmation. */
(() => {
  'use strict';
  const guide=window.NinaTutorial?.controller, $=id=>document.getElementById(id);
  if(!guide)return;
  const panel=document.querySelector('.nina-transfer-details'), paste=$('transferPaste');
  const active=()=>guide.isActive()&&guide.getMode()==='transfer-bulk';
  let steps;
  const step=(target,title,description,extra={})=>({target,title,description,...extra});
  const open='.nina-transfer-details';
  function groupStep(remaining){
    if(!remaining.length){guide.jump(7);return;}
    steps[3].target='[data-transfer-group="'+remaining[0].index+'"]';
    steps[3].description=remaining[0].label+'の商品を取り込みます。1会員分ずつ確定しましょう。';
    guide.jump(3);
  }
  function memberStep(){
    if(!$('month').value){guide.jump(4);return;}
    guide.jump(5);
  }
  function start(){
    if(window.NinaBulkLab.getStage()!=='orders')return;
    steps=[
      step(open+' > summary','取り込み欄を開く','「計算サポートツールからの取り込み」をタップします。',{wait:true}),
      step('#transferPaste','コピーしたデータを貼り付ける','枠を長押しして貼り付けます。貼り付けたらキーボードを閉じましょう。',{open,action:!$('transferFromCalc').hidden?{label:'検証データで試す',run:()=>$('transferFromCalc').click()}:undefined}),
      step('#transferImport','商品を取り込む','② 商品を取り込む、を押すと商品グループが表示されます。',{open,wait:true}),
      step('[data-transfer-group="0"]','取り込むグループを選ぶ','商品と個数を入力中の会員に反映します。',{open,wait:true}),
      step('#month','対象月度を確認する','計算した月度と今回の発注月度が同じか確認します。'),
      step('#memberIdMain','購入会員番号と氏名を入力','会員番号・ポジション・氏名を入力するか、保存済み会員を選びます。'),
      step('#bulkFooterAdd','この会員の注文を確定する','商品と個数、金額・ポイントを確認して注文を確定します。振り分けた場合も1会員ずつ確定します。',{fixed:true,wait:true}),
      step('#bulkOrdersGrandTotal','確定済みの注文を確認する','追加済み注文の内容と全体の合計を確認し、お支払い・お届け先へ進みましょう。',{action:{label:'通常の使い方へ',run:()=>{guide.stop();guide.start(window.NinaBulkGuideIndices.payNext);}}})
    ];
    guide.setMode({mode:'transfer-bulk',label:'取り込みガイド',steps,followTaps:false,resumeIndex:i=>i,onEnd:()=>{
      const u=new URL(location.href);if(u.searchParams.get('guide')==='transfer'){['guide','from','calcMonth'].forEach(k=>u.searchParams.delete(k));history.replaceState(null,'',u.href);}
    }},panel.open?1:0);
    if(window.NinaBulkLab.pendingGroup()!==null)memberStep();
    else if(window.NinaBulkLab.remainingGroups().length)groupStep(window.NinaBulkLab.remainingGroups());
  }
  window.NinaBulkTransferGuide={start};
  $('transferGuideStart').addEventListener('click',start);
  panel.addEventListener('toggle',()=>{if(active()&&panel.open&&guide.getIndex()===0)guide.jump(1);});
  function afterPaste(){if(!active()||guide.getIndex()!==1||document.activeElement===paste)return;try{NinaLabSamples.parse(paste.value);guide.jump(2);}catch(_){}}
  paste.addEventListener('input',afterPaste);paste.addEventListener('focusout',()=>requestAnimationFrame(afterPaste));
  document.addEventListener('nina:bulk-transfer-parsed',e=>{if(active())groupStep(e.detail.remaining);});
  document.addEventListener('nina:bulk-transfer-applied',()=>{if(active())memberStep();});
  $('month').addEventListener('change',()=>{if(active()&&guide.getIndex()===4&&$('month').value)guide.jump(5);});
  document.addEventListener('focusout',e=>{if(active()&&guide.getIndex()===5&&['fullName','memberIdMain'].includes(e.target.id))requestAnimationFrame(()=>{if(active()&&guide.getIndex()===5&&$('fullName').value.trim()&&$('memberIdMain').value.trim()&&!document.activeElement?.matches('input,textarea'))guide.jump(6);});});
  document.addEventListener('nina:bulk-order-added',e=>{if(active()&&e.detail.imported!==null)groupStep(e.detail.remaining);});
  document.addEventListener('nina:bulk-stage',e=>{if(active()&&e.detail.stage!=='orders'){guide.stop();guide.start(window.NinaBulkGuideIndices.payment);}});
  if(new URLSearchParams(location.search).get('guide')==='transfer')requestAnimationFrame(start);
})();
