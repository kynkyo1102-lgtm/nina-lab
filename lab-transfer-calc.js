/* Operable example calculator for the import tutorial. Public lab examples only. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const mode = new URLSearchParams(location.search).get('from') === 'split' ? 'split' : 'pt';
  const destination = new URLSearchParams(location.search).get('to')==='bulk'?'bulk':'text';
  const orderName=destination==='bulk'?'画像注文書':'テキスト注文';
  $('calcOrderLabel').textContent='2. '+orderName; $('openOrder').textContent=orderName+'へ進む ›';
  document.querySelectorAll('a[href^="web-guide-order-tips.html"]').forEach(a=>a.href='web-guide-order-tips.html?to='+destination);
  const data = NinaLabSamples.products, money = n => n.toLocaleString('ja-JP');
  const calcResult = $('calcResult'), copyFeedback = $('copyFeedback');
  let result = null, encoded = '', copied = null, stage = 0;
  const totals = items => items.reduce((t,i)=>{
    const p = data.find(x=>x.name===i.name);
    return {count:t.count+i.qty,price:t.price+p.price*i.qty,points:t.points+p.points*i.qty};
  },{count:0,price:0,points:0});
  function invalidate() {
    if (!result) return;
    result = null; encoded = ''; copied = null; stage = 0;
    calcResult.hidden = true; copyFeedback.hidden = true;
    document.dispatchEvent(new CustomEvent('nina:calc-reset'));
  }
  if (mode === 'split') {
    $('calcTitle').textContent = 'ポイント振り分けメーカー';
    $('robotMessage').textContent = '購入したい商品を教えてください！';
    $('pointConditions').hidden = true; $('splitConditions').hidden = false;
    $('calculate').textContent = 'ロボットに振り分けてもらう ›';
    $('calcCopy').textContent = '左右の注文用データをまとめてコピー';
    data.forEach((p,i)=>{
      const row=document.createElement('div');row.className='lab-qty-row';
      const label=document.createElement('label');label.htmlFor='calcQty'+i;label.textContent=p.name+'（'+money(p.points)+'PT）';
      const input=document.createElement('input');input.type='number';input.inputMode='numeric';input.min='0';input.max='40';input.step='1';input.id='calcQty'+i;input.value=i===0?'2':'0';input.dataset.qty=String(i);
      row.append(label,input);$('splitProducts').append(row);
    });
  } else {
    data.forEach(p=>$('calcPreferred').append(new Option(p.name,p.name)));
  }
  const append = (parent, tag, value, cls) => {
    const el=document.createElement(tag); if(cls) el.className=cls; el.textContent=value; parent.append(el); return el;
  };
  function render(groups) {
    const container=$('calcGroups'); container.replaceChildren();
    const grand=groups.map(g=>totals(g.items)).reduce((t,x)=>({count:t.count+x.count,price:t.price+x.price,points:t.points+x.points}),{count:0,price:0,points:0});
    $('calcResultSummary').textContent='合計 '+grand.count+'点　'+money(grand.price)+'円／'+money(grand.points)+'PT';
    groups.forEach(group=>{
      const card=document.createElement('div');card.className='lab-result-group';
      append(card,'h3',group.label);
      for(const item of group.items){const row=document.createElement('div');row.className='lab-result-item';append(row,'span',item.name);append(row,'span',item.qty+'個');card.append(row);}
      const t=totals(group.items);append(card,'p',money(t.price)+'円／'+money(t.points)+'PT','lab-group-total');
      container.append(card);
    });
    calcResult.hidden=false;copyFeedback.hidden=true;
  }
  function calculate() {
    $('calcError').hidden=true;
    try{
      let groups;
      if(mode==='pt'){
        const target=Number($('calcTarget').value);
        if(!Number.isFinite(target)||target<10000||target>400000||!Number.isInteger(target))throw Error('購入ポイントを10,000〜400,000PTの整数で入力してください。');
        const product=data.find(p=>p.name===$('calcPreferred').value)||[...data].sort((a,b)=>a.price-b.price)[0];
        groups=[{label:'注文',items:[{name:product.name,qty:Math.ceil(target/product.points)}]}];
      } else {
        const quantities=data.map((_,i)=>Number($('calcQty'+i).value));
        if(quantities.some(n=>!Number.isInteger(n)||n<0||n>40)||quantities.reduce((a,b)=>a+b,0)<2)throw Error('各商品0〜40個、合計2個以上にしてください。');
        const sides=[new Map(),new Map()];let turn=0;
        quantities.forEach((qty,i)=>{for(let n=0;n<qty;n++){const m=sides[turn];m.set(data[i].name,(m.get(data[i].name)||0)+1);turn=1-turn;}});
        groups=sides.map((map,i)=>({label:i===0?'左（L）':'右（R）',items:[...map].map(([name,qty])=>({name,qty}))}));
      }
      encoded=NinaLabSamples.encode(groups); NinaLabSamples.parse(encoded);
      result=groups;copied=null;stage=2;render(groups);
      document.dispatchEvent(new CustomEvent('nina:calc-result'));
    }catch(e){$('calcError').textContent=e.message;$('calcError').hidden=false;}
  }
  $('calculate').addEventListener('click',calculate);
  document.querySelector('.lab-calc-panel').addEventListener('input',invalidate);
  document.querySelector('.lab-calc-panel').addEventListener('change',invalidate);
  $('calcCopy').addEventListener('click',async()=>{
    if(!result)return;
    $('copyData').value=encoded;
    try{await navigator.clipboard.writeText(encoded);copied=true;$('copyStatus').textContent='✓ 注文用データをコピーしました。';$('manualCopy').open=false;}
    catch(_){copied=false;$('copyStatus').textContent='自動コピーできませんでした。下のデータを手動でコピーするか、注文画面で検証データを入力できます。';$('manualCopy').open=true;}
    stage=4;copyFeedback.hidden=false;
    document.dispatchEvent(new CustomEvent('nina:calc-copy',{detail:{copied}}));
  });
  $('openOrder').addEventListener('click',()=>{
    if(!result)return;
    try{sessionStorage.setItem(NinaLabSamples.handoffKey,encoded);}catch(_){}
    const q=new URLSearchParams({guide:'transfer',from:mode,calcMonth:$('calcMonth').value,v:'transfer3'});
    location.href=(destination==='bulk'?'bulk.html':'single.html')+'?'+q;
  });
  window.NinaCalcTransfer = {mode,destination,orderName,getStage:()=>stage,wasCopied:()=>copied};
})();
