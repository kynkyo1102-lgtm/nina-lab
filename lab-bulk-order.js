/* Interactive lab-only image-order example. Uses only the published lab catalog. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id), one = (s,r=document)=>r.querySelector(s);
  const productData = NinaLabSamples.products, yen = n => '¥'+n.toLocaleString('ja-JP'), pt = n => n.toLocaleString('ja-JP')+'PT';
  const values = id => $(id).value.trim(), rows = () => [...document.querySelectorAll('.bulk-picker-row')];
  const orders = [], savedKey = 'ninaLabBulkExampleMembersV1';
  let importGroups=[], pendingGroup=null, generation=0;
  let members = [], stage = 'orders', imageUrl = null;
  const el = (tag, text, cls) => {const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n;};
  const add = (target,tag,text,cls) => {const n=el(tag,text,cls);target.append(n);return n;};
  const fire = (name,detail={})=>document.dispatchEvent(new CustomEvent('nina:bulk-'+name,{detail}));
  const toggle=(id,yes)=>$(id).classList.toggle('display-none',!yes);
  const validCode = code => /^\d{3,12}$/.test(code);
  const money = items => items.reduce((a,item)=>{
    const p=productData.find(p=>p.name===item.name);
    if(p){a.count+=item.qty;a.price+=p.price*item.qty;a.points+=p.points*item.qty;}
    return a;
  },{count:0,price:0,points:0});
  const total = () => money(orders.flatMap(o=>o.items));
  const current = () => ({
    code:values('memberIdMain'),pos:values('memberIdSub'),name:values('fullName'),
    items: rows().filter(row=>one('.item-select',row).value).map(row=>({name:one('.item-select',row).value,qty:Number(one('.qty-select',row).value)}))
  });
  const hasDraft = () => {const o=current();return !!(o.code||o.name||o.items.length);};
  function draftValid(){const o=current();return !!values('month')&&validCode(o.code)&&o.name&&o.items.length>0&&orders.length<12;}
  function scrollTo(el){el?.scrollIntoView({block:'start',behavior:'instant'});}
  function writeMembers(){try{localStorage.setItem(savedKey,JSON.stringify(members));}catch(_){}}
  try{
    const raw=JSON.parse(localStorage.getItem(savedKey)||'[]');
    if(Array.isArray(raw))members=raw.filter(m=>m&&typeof m.code==='string'&&validCode(m.code)&&typeof m.name==='string'&&m.name.trim()&&m.name.length<=40).slice(0,40);
  }catch(_){}
  function renderMembers(){
    const list=$('registeredMembersList'),select=$('presetMemberSelect'),old=select.value;
    list.replaceChildren();select.replaceChildren(new Option('-- 登録リストから選択 --',''));
    members.forEach(m=>{
      select.append(new Option(m.code+' '+m.name,m.code));
      const row=add(list,'div',null,'lab-bulk-member-entry');
      add(row,'span',m.code+'　'+m.name);
      const button=add(row,'button','削除');button.type='button';button.setAttribute('aria-label',m.name+'の登録を削除');
      button.addEventListener('click',()=>{if(!confirm('この検証用会員を削除しますか？'))return;members=members.filter(x=>x.code!==m.code);writeMembers();renderMembers();});
    });
    if(members.some(m=>m.code===old))select.value=old;
  }
  one('.btn-save-member').addEventListener('click',()=>{
    const code=values('regMemberIdMain'),name=values('regFullName');
    if(!validCode(code)||!name){alert('会員番号（数字3〜12桁）と氏名を入力してください。');return;}
    if(!members.some(m=>m.code===code)&&members.length>=40){alert('検証用会員は40件まで登録できます。');return;}
    members=members.filter(m=>m.code!==code);members.push({code,name});writeMembers();renderMembers();
    $('regMemberIdMain').value='';$('regFullName').value='';
    fire('member-saved');
  });
  $('presetMemberSelect').addEventListener('change',()=>{const m=members.find(m=>m.code===$('presetMemberSelect').value);if(m){$('memberIdMain').value=m.code;$('fullName').value=m.name;}update();});
  ['12月度','11月度'].forEach(m=>$('month').append(new Option(m,m)));
  for(let i=0;i<=10;i++){const v=String(i).padStart(2,'0');$('memberIdSub').append(new Option(v,v));}
  function addRow(item={}){
    const row=el('div',null,'bulk-picker-row'),product=el('select',null,'item-select'),qty=el('select',null,'qty-select'),remove=el('button','×','bulk-picker-remove');
    product.setAttribute('aria-label','購入商品');qty.setAttribute('aria-label','数量');remove.type='button';remove.setAttribute('aria-label','この商品を削除');
    product.append(new Option('商品を選択してください',''));productData.forEach(p=>product.append(new Option(p.name,p.name)));
    for(let i=1;i<=40;i++)qty.append(new Option(i+'個',String(i)));
    product.value=item.name||'';qty.value=String(item.qty||1);
    remove.addEventListener('click',()=>{row.remove();if(!rows().length)addRow();update();});
    row.append(product,qty,remove);$('productPickerRows').append(row);update();return row;
  }
  $('addProductPicker').addEventListener('click',()=>{if(rows().length>=12){alert('検証用の商品欄は12件まで追加できます。');return;}const row=addRow();fire('row-added',{row});});
  function resetDraft(){
    $('presetMemberSelect').value='';$('memberIdMain').value='';$('fullName').value='';$('memberIdSub').value='00';
    $('productPickerRows').replaceChildren();addRow();update();
  }
  function update(){
    const o=current(),confirmed=orders.length>0&&!hasDraft(),t=confirmed?total():money(o.items);
    $('displayTotalLabel').textContent=confirmed?'確定済み合計':'入力中の合計';
    $('displayPrice').textContent=yen(t.price);$('displayPt').textContent=pt(t.points);$('displaySubtotal').textContent=yen(t.price);
    $('bulkFooterAdd').disabled=!draftValid();
    toggle('bulkGoPayment',orders.length>0);
    $('month').disabled=orders.length>0;
    $('bulkFlowHint').textContent=draftValid()?'入力した会員の注文を確定しましょう':orders.length&&!hasDraft()?orders.length+'件確定済み。次の会員を入力するか、お支払いへ進んでください':orders.length>=12?'検証用の上限12件に達しています':'まず会員情報と商品を入力してください';
  }
  $('orderForm').addEventListener('submit',e=>e.preventDefault());
  $('orderForm').addEventListener('input',update);
  $('orderForm').addEventListener('change',update);
  function lineText(item){
    const p=productData.find(x=>x.name===item.name);
    return item.name+' × '+item.qty+'　'+yen(p.price*item.qty)+'／'+pt(p.points*item.qty);
  }
  function fillReview(order){
    const target=$('bulkReviewDetails');target.replaceChildren();
    const panel=add(target,'div',null,'lab-bulk-review-scroll');
    add(panel,'h3',order.name);add(panel,'p',order.code+'-'+order.pos+'　'+values('month'));
    order.items.forEach(item=>add(panel,'p',lineText(item)));
    const t=money(order.items);add(panel,'strong',t.count+'点　'+yen(t.price)+'（'+pt(t.points)+'）');
    $('bulkOrderReviewDialog').showModal();
  }
  one('.bulk-review-close').addEventListener('click',()=>$('bulkOrderReviewDialog').close());
  function renderOrders(){
    const list=$('addedOrdersList');list.replaceChildren();
    orders.forEach((order,i)=>{
      const t=money(order.items);
      const row=add(list,'div',null,'bulk-added-order');
      const info=add(row,'div',null,'bulk-added-order-content');info.tabIndex=0;info.setAttribute('role','button');info.setAttribute('aria-label',order.name+'の注文詳細');
      add(info,'strong',(i+1)+'. '+order.name,'bulk-added-order-name');
      add(info,'div',order.code+'-'+order.pos,'bulk-added-order-member');
      add(info,'div',order.items.map(x=>x.name+' × '+x.qty).join('・'),'lab-bulk-confirmed-lines');
      add(info,'div',t.count+'点　'+yen(t.price)+'（'+pt(t.points)+'）','bulk-added-order-total');
      info.addEventListener('click',()=>fillReview(order));info.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();fillReview(order);}});
      const del=add(row,'button','削除','bulk-added-order-delete');del.type='button';del.setAttribute('aria-label',order.name+'の注文を削除');
      del.addEventListener('click',()=>{if(!confirm('この会員の確定済み注文を削除しますか？'))return;orders.splice(i,1);renderTransfer();renderOrders();if(!orders.length&&stage==='payment')setStage('orders');update();fire('order-deleted');});
    });
    const t=total();$('orderCount').textContent=String(orders.length);
    $('bulkOrdersGrandTotal').textContent='全体の合計 '+t.count+'点　'+yen(t.price)+'（'+pt(t.points)+'）';toggle('orderListContainer',orders.length>0);
    update();
  }
  function setStage(next){
    stage=next;document.body.classList.toggle('bulk-final-step',next==='payment');
    $('formSection').hidden=next==='complete';toggle('bulkFinalStage',next==='payment');toggle('completeSection',next==='complete');
    $('bulkFinalError').hidden=true;
    if(next==='payment')scrollTo(one('.bulk-stage-back'));
    if(next==='orders')scrollTo($('topOfForm'));
    if(next==='complete')scrollTo($('completeSection'));
    fire('stage',{stage:next});
  }
  $('bulkFooterAdd').addEventListener('click',()=>{
    if(!draftValid())return;
    const order=current();
    if(pendingGroup!==null) order.transfer={generation,index:pendingGroup};
    orders.push(order);
    const imported=pendingGroup;pendingGroup=null;renderTransfer();
    $('bulkOrderAddedNotice').textContent=order.name+'の注文を追加しました。';
    resetDraft();renderOrders();scrollTo($('orderListContainer'));fire('order-added',{index:orders.length-1,imported,remaining:remainingGroups()});
  });
  $('bulkGoPayment').addEventListener('click',()=>{
    if(!orders.length)return;
    if(hasDraft()){alert('入力途中の会員注文が残っています。「この会員の注文を確定する」を押すか、入力欄を空にしてから進んでください。');return;}
    setStage('payment');
  });
  one('.bulk-stage-back button').addEventListener('click',()=>setStage('orders'));
  function payment(){
    const method=values('paymentMethod'),hasExtra=method==='ニナファームカード'||method==='クレジットカード';
    toggle('eservicePwGroup',hasExtra);toggle('ninaPointGroup',method==='ニナファームカード');
    if(!hasExtra)$('eservicePw').value='';
    if(method!=='ニナファームカード')$('ninaPoint').value='';
  }
  $('paymentMethod').addEventListener('change',payment);
  one('.bulk-reset-payment').addEventListener('click',()=>{$('paymentMethod').value='現金';$('eservicePw').value='';$('ninaPoint').value='';$('receiptName').value='';payment();});
  $('zip').addEventListener('input',()=>{if(values('zip')==='1000001')$('address').value='東京都千代田区千代田（検証例）';});
  const orderData=()=>({month:values('month'),method:values('paymentMethod'),receipt:values('receiptName'),point:Number(values('ninaPoint')||0),shipName:values('shipName'),zip:values('zip'),address:values('address'),phone:values('phone'),hasDummyPw:!!values('eservicePw'),orders:orders.map(o=>({...o,items:o.items.map(item=>({...item}))})),total:total()});
  let completed=null;
  function info(section,label,text){if(!text)return;const row=add(section,'div',null,'bulk-combined-info-row');add(row,'span',label);add(row,'strong',text);}
  function buildReceipt(data){
    const wrap=$('receiptsWrapper');wrap.replaceChildren();
    const sheet=add(wrap,'div',null,'receipt-box target-card order-image-sheet');
    add(sheet,'div','lab検証用・送信不可','lab-bulk-watermark');
    const head=add(sheet,'div',null,'order-image-heading');
    add(head,'h3','商品購入注文書');add(head,'span',data.month,'order-image-date');
    const payment=add(sheet,'section',null,'order-image-section');add(payment,'h4','お支払い情報（全会員共通）');
    const fields=add(payment,'div',null,'bulk-combined-info');info(fields,'お支払い方法',data.method);info(fields,'領収書の宛名',data.receipt);if(data.point)info(fields,'ニナポイント利用',data.point.toLocaleString('ja-JP')+'円（検証例）');if(data.hasDummyPw)info(fields,'E-Service PW','検証用（画像には含めません）');
    if(data.shipName||data.zip||data.address||data.phone){
      const ship=add(sheet,'section',null,'order-image-section');add(ship,'h4','共通のお届け先');const fields=add(ship,'div',null,'bulk-combined-info');
      info(fields,'お名前',data.shipName);info(fields,'郵便番号',data.zip);info(fields,'住所',data.address);info(fields,'電話番号',data.phone);
    }
    const section=add(sheet,'section',null,'order-image-section');add(section,'h4','会員ごとの注文');
    data.orders.forEach((order,i)=>{
      const member=add(section,'div',null,'bulk-combined-member');
      add(member,'div',(i+1)+'. '+order.name+'（'+order.code+'-'+order.pos+'）','bulk-combined-member-head');
      const items=add(member,'div',null,'bulk-combined-member-items');
      order.items.forEach(item=>{const row=add(items,'div');add(row,'span',item.name+' × '+item.qty);add(row,'span',yen(productData.find(p=>p.name===item.name).price*item.qty));});
      const t=money(order.items);add(member,'div','小計 '+t.count+'点　'+yen(t.price)+'（'+pt(t.points)+'）','bulk-combined-member-total');
    });
    add(sheet,'div','総合計 '+data.total.count+'点　'+yen(data.total.price)+'（'+pt(data.total.points)+'）','bulk-combined-summary');
    if(data.point)add(sheet,'p','ポイント利用後の支払例 '+yen(data.total.price-data.point));
    const img=add(wrap,'button','注文書を画像で保存','btn-card-download');img.type='button';img.addEventListener('click',saveImage);
    const pdf=add(wrap,'button','PDFで保存（印刷画面）','bulk-pdf-download');pdf.type='button';pdf.addEventListener('click',()=>{fire('pdf');window.print();});
  }
  one('.bulk-final-export').addEventListener('click',()=>{
    if(!orders.length)return;
    const data=orderData();
    const error=$('bulkFinalError');error.hidden=true;
    if(!Number.isInteger(data.point)||data.point<0||data.point>data.total.price){error.textContent='利用ポイントは0〜合計金額の範囲で入力してください。';error.hidden=false;return;}
    if(data.zip&&!/^\d{7}$/.test(data.zip)){error.textContent='郵便番号はハイフンなしの7桁で入力してください。';error.hidden=false;return;}
    if(imageUrl){URL.revokeObjectURL(imageUrl);imageUrl=null;}
    $('bulkImagePreview').hidden=true;$('bulkExportStatus').textContent='';completed=data;buildReceipt(data);setStage('complete');
  });
  one('.bulk-revise-order').addEventListener('click',()=>setStage('payment'));
  /* Canvas output: independent of network, images include the lab watermark. */
  async function saveImage(){
    if(!completed)return;
    const btn=one('.btn-card-download');btn.disabled=true;
    const data=completed, canvas=document.createElement('canvas'), width=1000, pad=54;
    const ctx=canvas.getContext('2d');if(!ctx){btn.disabled=false;return;}
    const lines=[];
    function addLine(text,{size=26,bold=false,color='#25332b',gap=12}={}){
      ctx.font=(bold?'700':'400')+' '+size+'px "Noto Sans JP", sans-serif';
      const max=width-pad*2;let line='';
      for(const char of String(text)){
        if(char==='\n'){lines.push({text:line,size,bold,color,gap});line='';continue;}
        if(line&&ctx.measureText(line+char).width>max){lines.push({text:line,size,bold,color,gap:4});line=char;}else line+=char;
      }
      lines.push({text:line,size,bold,color,gap});
    }
    addLine('lab検証用・送信不可',{size:28,bold:true,color:'#964b2d',gap:20});
    addLine('商品購入注文書　'+data.month,{size:38,bold:true,color:'#315b43',gap:26});
    addLine('お支払い情報（全会員共通）',{size:29,bold:true,color:'#315b43'});
    addLine('お支払い方法：'+data.method);
    if(data.receipt)addLine('領収書の宛名：'+data.receipt);
    if(data.point)addLine('ニナポイント利用：'+data.point.toLocaleString('ja-JP')+'円（検証例）');
    if(data.hasDummyPw)addLine('E-Service PW：検証用（画像には含めません）');
    if(data.shipName||data.zip||data.address||data.phone){
      addLine('共通のお届け先',{size:29,bold:true,color:'#315b43',gap:8});
      for(const [k,v] of [['お名前',data.shipName],['郵便番号',data.zip],['住所',data.address],['電話番号',data.phone]])if(v)addLine(k+'：'+v);
    }
    addLine('会員ごとの注文',{size:29,bold:true,color:'#315b43',gap:15});
    data.orders.forEach((o,i)=>{
      addLine((i+1)+'. '+o.name+'（'+o.code+'-'+o.pos+'）',{size:28,bold:true});
      o.items.forEach(item=>addLine('　'+lineText(item),{size:25,gap:7}));
      const t=money(o.items);addLine('小計 '+t.count+'点　'+yen(t.price)+'（'+pt(t.points)+'）',{size:26,bold:true,gap:22});
    });
    addLine('総合計 '+data.total.count+'点　'+yen(data.total.price)+'（'+pt(data.total.points)+'）',{size:31,bold:true,color:'#315b43'});
    if(data.point)addLine('ポイント利用後の支払例 '+yen(data.total.price-data.point),{bold:true});
    const h=pad*2+lines.reduce((sum,l)=>sum+Math.ceil(l.size*1.4)+l.gap,0);
    canvas.width=width;canvas.height=h;
    ctx.fillStyle='#fff';ctx.fillRect(0,0,width,h);ctx.textBaseline='top';
    let y=pad;for(const l of lines){ctx.font=(l.bold?'700':'400')+' '+l.size+'px "Noto Sans JP", sans-serif';ctx.fillStyle=l.color;ctx.fillText(l.text,pad,y);y+=Math.ceil(l.size*1.4)+l.gap;}
    try{
      const blob=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('画像生成に失敗しました')),'image/png'));
      if(imageUrl)URL.revokeObjectURL(imageUrl);imageUrl=URL.createObjectURL(blob);
      const link=$('bulkImagePreview');link.href=imageUrl;link.hidden=false;
      const a=el('a');a.href=imageUrl;a.download='lab-order-'+data.month+'.png';document.body.append(a);a.click();a.remove();
      $('bulkExportStatus').textContent='PNG画像を作成しました。ダウンロード先をご確認ください（lab検証用・送信不可）。';
      fire('image-created');
    }catch(e){$('bulkExportStatus').textContent='画像を生成できませんでした。PDF（印刷画面）でも確認できます。';}
    finally{btn.disabled=false;}
  }
  function remainingGroups(){
    return importGroups.map((g,index)=>({index,label:g.label})).filter(g=>!orders.some(o=>o.transfer?.generation===generation&&o.transfer.index===g.index));
  }
  function renderTransfer(){
    const root=$('transferOptions');root.replaceChildren();
    const remaining=remainingGroups();
    importGroups.forEach((g,index)=>{
      const b=add(root,'button',g.label+'（'+g.items.reduce((n,x)=>n+x.qty,0)+'個）を取り込む','sub-btn');
      b.type='button';b.dataset.transferGroup=String(index);
      if(!remaining.some(x=>x.index===index)){b.textContent+=' ✓ 確定済み';b.disabled=true;}
      if(pendingGroup===index)b.textContent+='・入力中';
      b.addEventListener('click',()=>{
        if(pendingGroup!==null&&pendingGroup!==index&&current().items.length){$('transferStatus').textContent='先に入力中の会員の注文を確定してください。';return;}
        if(current().items.length&&!confirm('現在入力中の商品を、この結果の商品と個数に置き換えますか？'))return;
        $('productPickerRows').replaceChildren();g.items.forEach(item=>addRow(item));pendingGroup=index;renderTransfer();update();
        $('transferStatus').textContent=g.label+'の商品を入力しました。会員番号・氏名・月度を確認し、注文を確定しましょう。';
        fire('transfer-applied',{index,label:g.label});
      });
    });
  }
  $('transferImport').addEventListener('click',()=>{
    try{
      const parsed=NinaLabSamples.parse($('transferPaste').value);
      if(pendingGroup!==null&&current().items.length){$('transferStatus').textContent='先に入力中の会員の注文を確定してください。';return;}
      importGroups=parsed.groups.map(g=>({label:String(g.label||'注文'),items:g.items}));generation++;pendingGroup=null;renderTransfer();
      $('transferStatus').textContent='取り込む商品を選んでください。';
      fire('transfer-parsed',{remaining:remainingGroups()});
    }catch(e){$('transferStatus').textContent=e.message;}
  });
  let payload='';
  if(new URLSearchParams(location.search).get('guide')==='transfer'){
    try{payload=sessionStorage.getItem(NinaLabSamples.handoffKey)||'';NinaLabSamples.parse(payload);sessionStorage.removeItem(NinaLabSamples.handoffKey);$('transferFromCalc').hidden=false;}catch(_){payload='';}
  }
  $('transferFromCalc').addEventListener('click',()=>{if(!payload)return;$('transferPaste').value=payload;$('transferPaste').dispatchEvent(new Event('input',{bubbles:true}));});
  const menu=one('.app-menu-toggle');menu.addEventListener('click',()=>{const nav=$('app-site-menu');nav.hidden=!nav.hidden;menu.setAttribute('aria-expanded',String(!nav.hidden));});
  renderMembers();addRow();renderOrders();payment();
  window.NinaBulkLab={getStage:()=>stage,orderCount:()=>orders.length,remainingGroups,pendingGroup:()=>pendingGroup};
})();
