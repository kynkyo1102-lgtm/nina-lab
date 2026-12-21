/* Calculation half of the cross-page guide. */
(() => {
  'use strict';
  const flow=window.NinaCalcTransfer, split=flow.mode==='split';
  const steps=[
    {target:split?'#splitProducts input':'#calcTarget',title:split?'購入商品と個数を選ぶ':'目標ポイントを入力する',
     description:split?'欲しい商品ごとに購入する個数を入力します。対象月度を選び、合計2個以上にしましょう。':'対象月度と目標ポイントを選びます。必要なら優先する商品も指定できます。'},
    {target:'#calculate',title:'計算する',description:split?'ロボットに振り分けてもらうボタンを押します。':'ロボットに計算してもらうボタンを押します。',wait:true},
    {target:'#calcResultSummary',title:'計算結果を確認する',description:split?'左右の商品・個数と金額・ポイントを確認しましょう。':'選ばれた商品・個数と金額・ポイントを確認しましょう。'},
    {target:'#calcCopy',title:'注文用データをコピーする',description:split?'左右の注文用データをまとめてコピーします。商品と個数だけがコピーされます。':'「この組み合わせを注文用にコピー」を押します。商品と個数だけがコピーされます。',wait:true},
    {target:'#openOrders',title:'注文画面へ',description:'注文画面の取り込み欄に貼り付けます。開いている注文画面に戻るか、必要な注文書を選んでください。'}
  ];
  const guide=window.NinaTutorial.mount({
    mode:'transfer-calc',label:'計算ガイド',launcher:'[data-tutorial-launch]',topBoundary:'.app-header',bottomBoundary:'.lab-calc-footer',
    steps,followTaps:false,resumeIndex:()=>flow.getStage()
  });
  document.addEventListener('nina:calc-result',()=>guide.jump(2));
  document.addEventListener('nina:calc-copy',e=>{
    steps[4].description=e.detail.copied
      ? 'コピーできました。注文画面の取り込み欄に貼り付けます。必要な注文書を開くと取り込みガイドが続きます。'
      : '自動コピーできなかった場合は、表示されたデータを手動でコピーします。注文画面でも検証データを入力できます。';
    guide.jump(4);
  });
  document.addEventListener('nina:calc-reset',()=>guide.jump(0));
  if(new URLSearchParams(location.search).get('guide')==='1')requestAnimationFrame(()=>guide.start());
})();
