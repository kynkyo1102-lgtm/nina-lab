/* Purpose-specific order guide: same live order page, separate step sequence. */
(() => {
  'use strict';
  const guide = window.NinaTutorial?.controller;
  if (!guide) return;
  const detail = document.querySelector('.nina-transfer-details');
  const query = new URLSearchParams(location.search);
  const month = ['11月度','12月度'].includes(query.get('calcMonth')) ? query.get('calcMonth') : '';
  const isPurpose = () => guide.isActive() && guide.getMode() === 'transfer-order';
  const paste = document.getElementById('transferPaste');
  const fallback = document.getElementById('transferFromCalc');
  let steps;
  function start() {
    steps = [
      {target:'.nina-transfer-details > summary', title:'取り込み欄を開く',
       description:'会員番号ごとの注文にある「計算サポートツールからの取り込み」をタップして開きます。', wait:true},
      {target:'#transferPaste', open:'.nina-transfer-details', title:'コピーしたデータを貼り付ける',
       description:'枠を長押しして「貼り付け」。入力後はキーボードを閉じると次の案内に進みます。',
       action:!fallback.hidden ? {label:'検証データで試す',run:()=>fallback.click()} : undefined},
      {target:'#transferImport', open:'.nina-transfer-details', title:'商品を取り込む',
       description:'「② 商品を取り込む」を押すと、取り込める商品グループが表示されます。', wait:true},
      {target:'.nina-transfer-target', open:'.nina-transfer-details', title:'取り込み先を選ぶ',
       description:'取り込み先の注文ポジションを選びます。変更しない場合は「次へ」を押してください。'},
      {target:'[data-transfer-group="0"]', open:'.nina-transfer-details', title:'商品をポジションに反映する',
       description:'取り込みボタンを押すと、選択したポジションに商品と個数が反映されます。',wait:true},
      {target:'#total_summary_text', fixed:true, title:'商品と個数を確認する',
       description:'商品と個数が注文欄に反映されました。各ポジションの商品・金額・ポイントを確認し、月度と会員情報を入力・確認してから注文書を作成しましょう。'+(month?' 計算した月度は'+month+'です。':'')}
    ];
    guide.setMode({mode:'transfer-order',label:'取り込みガイド',steps,followTaps:false,
      resumeIndex:i=>i,
      onEnd:() => {
        if (query.get('guide') === 'transfer') {
          const url = new URL(location.href);
          ['guide','from','calcMonth'].forEach(key=>url.searchParams.delete(key));
          history.replaceState(null,'',url.href);
        }
      }
    }, detail.open ? 1 : 0);
  }
  window.NinaTransferGuide = { start };
  document.getElementById('transferGuideStart').addEventListener('click', start);
  detail.addEventListener('toggle', () => {
    if (isPurpose() && detail.open && guide.getIndex() === 0) guide.jump(1);
  });
  function proceedAfterPaste() {
    if (!isPurpose() || guide.getIndex() !== 1) return;
    try { NinaLabSamples.parse(paste.value); } catch (_) { return; }
    if (document.activeElement === paste) return;
    guide.jump(2);
  }
  paste.addEventListener('input', proceedAfterPaste);
  paste.addEventListener('focusout', () => requestAnimationFrame(proceedAfterPaste));
  document.addEventListener('change', e => {
    if (isPurpose() && guide.getIndex() === 3 && e.target.matches('.nina-transfer-target')) guide.jump(4);
  });
  document.addEventListener('nina:transfer-parsed', e => {
    if (!isPurpose()) return;
    const count = e.detail.count;
    steps[3].title = '取り込み先を選ぶ';
    steps[3].description = count > 1
      ? e.detail.labels[0]+'の取り込み先を選びます。変更しない場合は「次へ」を押します。'
      : '取り込み先のポジションを選びます。変更しない場合は「次へ」を押します。';
    steps[4].target = '[data-transfer-group="0"]';
    steps[4].description = e.detail.labels[0]+'の取り込みボタンを押します。入力済みの商品がある場合は上書きの確認が出ます。';
    guide.jump(3);
  });
  document.addEventListener('nina:transfer-applied', e => {
    if (!isPurpose()) return;
    const remaining = e.detail.remaining;
    if (!remaining.length) { guide.jump(5); return; }
    steps[3].title = '残りの商品も取り込む';
    steps[3].description = remaining[0].label+'は別のポジションに入れます。「＋ 新しいポジションを追加」も選べます。';
    steps[4].target = '[data-transfer-group="'+remaining[0].index+'"]';
    steps[4].description = remaining[0].label+'の取り込みボタンを押しましょう。';
    guide.jump(3);
  });
  if (query.get('guide') === 'transfer') requestAnimationFrame(start);
})();
