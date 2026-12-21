/* Image order page: reuse the public lab manual's text and the common tutorial engine. */
(() => {
  'use strict';
  const manual=window.guideSteps, indices={}, steps=[];
  function step(key,i,target,extra={}){indices[key]=steps.length;steps.push({title:manual[i][0],description:manual[i][1],target,...extra});}
  const jump=key=>window.NinaTutorial?.controller?.jump(indices[key]);
  const open='.bulk-member-utility';
  step('register',0,'.summary-preset',{description:'よく注文する会員を登録すると便利です。',action:{label:'登録せずに進む',run:()=>jump('preset')}});
  step('regCode',1,'#regMemberIdMain',{open,title:'登録する会員番号',description:'ポジション（00・01など）を除いた会員番号を入力します。'});
  step('regName',1,'#regFullName',{open,title:'登録する氏名',description:'会員の氏名を入力します。'});
  step('regSave',1,'.btn-save-member',{open,description:'「この会員情報を保存する」を押すと、次回から登録した会員を選べます。登録しない場合は次へ進みます。'});
  step('preset',2,'#presetMemberSelect');
  step('month',3,'#month',{description:'今回注文する月度を選びます。最初の会員の注文を確定すると、発注月度は全員共通になります。'});
  step('code',4,'#memberIdMain',{tap:'#memberIdSub',description:'購入する会員番号とポジション（00・01など）を入力します。保存済み会員を選んだ場合も内容を確認しましょう。'});
  step('name',4,'#fullName',{title:'購入会員の氏名',description:'注文する方の氏名を入力・確認します。'});
  step('transfer',5,'.nina-transfer-details > summary',{title:'計算結果を取り込む（任意）',description:'計算サポートツールでコピーした商品と個数を入力できます。直接商品を選ぶ場合は次へ進みます。',action:{label:'取り込みの使い方',run:()=>window.NinaBulkTransferGuide.start()}});
  step('product',5,'.item-select',{context:['.bulk-picker-row','.bulk-products-card']});
  step('qty',6,'.qty-select',{context:['.bulk-picker-row','.bulk-products-card'],tap:'#addProductPicker',description:'数量を選びます。別の商品は「＋ 商品を追加」で入力し、合計金額とポイントを確認しましょう。'});
  step('confirm',7,'#bulkFooterAdd',{fixed:true,wait:true,description:'会員情報・月度・商品を入力すると押せるようになります。内容を確認し、この会員の注文を確定します。'});
  step('review',8,'.bulk-added-order-name',{tap:'.bulk-added-order-content',description:'確定した注文がここに追加されます。内容を確認し、別の会員分もまとめる場合は下のボタンから進めます。',action:{label:'別の会員を入力する',run:()=>jump('preset')}});
  step('payNext',9,'#bulkGoPayment',{fixed:true,wait:true});
  step('payment',10,'#paymentMethod',{tap:'#eservicePw, #ninaPoint',disableBack:true,description:'全会員に共通する支払い方法を選択します。方法によって追加入力欄が表示されます。labでは実際のパスワードは入力しないでください。'});
  step('receipt',11,'#receiptName');
  step('ship',12,'#shipName',{tap:'#zip, #address, #phone'});
  step('create',13,'.bulk-final-export',{wait:true});
  step('preview',13,'.order-image-heading',{disableBack:true,title:'作成された注文書を確認する',description:'会員ごとの商品と数量・合計金額・ポイント、お支払いとお届け先を確認しましょう。下へスクロールして全体を見られます。'});
  step('image',14,'.btn-card-download',{description:'「注文書を画像で保存」を押すとPNG画像を作成できます。labで作成した画像は送信しないでください。'});
  step('pdf',15,'.bulk-pdf-download',{description:'PDFで保存したい場合は、このボタンから印刷画面を開き、PDF保存を選びます。画像で十分なら「完了」を押してください。'});
  window.NinaBulkGuideIndices=indices;
  window.NinaTutorialPage={
    launcher:'[data-tutorial-launch]',topBoundary:'.app-header',bottomBoundary:'.footer-bar',
    steps,
    resumeIndex(index){
      const stage=window.NinaBulkLab.getStage();
      if(stage==='payment')return index>=indices.payment&&index<=indices.create?index:indices.payment;
      if(stage==='complete')return index>=indices.preview&&index<=indices.pdf?index:indices.preview;
      if(index>=indices.payment)return window.NinaBulkLab.orderCount()?indices.review:indices.month;
      if(index>=indices.review)return window.NinaBulkLab.orderCount()?index:indices.month;
      return index;
    }
  };
})();
