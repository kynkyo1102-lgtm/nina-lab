/* Image order page: reuse the public lab manual's text and the common tutorial engine. */
(() => {
  'use strict';
  const manual=window.guideSteps;
  const step=(i,target,extra={})=>({title:manual[i][0],description:manual[i][1],target,...extra});
  const steps=[
    step(0,'.summary-preset'),
    step(1,'#regMemberIdMain',{tap:'#regFullName, .btn-save-member',open:'.bulk-member-utility'}),
    step(2,'#presetMemberSelect'),
    step(3,'#month'),
    step(4,'#memberIdMain',{tap:'#memberIdSub, #fullName'}),
    step(5,'.item-select',{context:['.bulk-picker-row',' .bulk-products-card']}),
    step(6,'.qty-select',{context:['.bulk-picker-row','.bulk-products-card'],tap:'#addProductPicker',description:manual[6][1]}),
    step(7,'#bulkFooterAdd',{fixed:true,wait:true,description:manual[7][1]+' 会員情報・月度・商品を入力すると押せるようになります。'}),
    step(8,'.order-list-header',{tap:'.bulk-added-order-content',description:manual[8][1]+' 詳細は注文をタップして確認できます。'}),
    step(9,'#bulkGoPayment',{fixed:true,wait:true}),
    step(10,'#paymentMethod',{tap:'#eservicePw, #ninaPoint',disableBack:true,description:manual[10][1]+' labでは実際のパスワードを入力しないでください。'}),
    step(11,'#receiptName'),
    step(12,'#shipName',{tap:'#zip, #address, #phone'}),
    step(13,'.bulk-final-export',{wait:true}),
    step(14,'.btn-card-download',{disableBack:true,description:'完成した注文書を確認し、「注文書を画像で保存」を押します。PNG画像を作成できます。labで作成した画像は送信しないでください。'}),
    step(15,'.bulk-pdf-download',{description:'PDFで保存したい場合は、このボタンから印刷画面を開き、PDF保存を選びます。画像で十分なら「完了」を押してください。'})
  ];
  window.NinaTutorialPage={
    launcher:'[data-tutorial-launch]',topBoundary:'.app-header',bottomBoundary:'.footer-bar',
    steps,
    resumeIndex(index){
      const stage=window.NinaBulkLab.getStage();
      if(stage==='payment')return index>=10&&index<=13?index:10;
      if(stage==='complete')return index>=14&&index<=15?index:14;
      if(index>=10)return window.NinaBulkLab.orderCount()?8:3;
      if(index===8||index===9)return window.NinaBulkLab.orderCount()?index:3;
      return index;
    }
  };
})();
