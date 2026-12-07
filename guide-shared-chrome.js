/* Shared guide header, navigation, footer and shortcuts */
(()=>{'use strict';
// Reset scroll only for ordinary document navigation. Hash targets (including
// guided steps and procedure selections) keep their native/custom positioning.
if('scrollRestoration' in history)history.scrollRestoration='manual';
window.addEventListener('pageshow',()=>{
 if(location.hash)return;
 window.scrollTo({top:0,left:0,behavior:'instant'});
});

const groups=[
['新規登録',[['登録ガイド','guide-a-chat.html'],['WEB登録ガイド','guide-a-web.html'],['郵送登録ガイド','guide-a-paper.html'],['初回費用','guide-a-cost.html'],['組織の配置について','guide-a-placement.html'],['新規登録の締め日','guide-a-cutoff.html']]],
['定期購入',[['毎月の商品購入','guide-b-cost.html'],['お届けスケジュール','guide-b-schedule.html'],['お支払方法','guide-b-payment.html'],['定期購入の変更・停止の締め日','guide-b-deadline.html'],['定期購入の停止','guide-b-stop.html'],['６か月連続購入特典','guide-b-bonus.html']]],
['ボーナスプラン',[['ボーナスはどうやって決まるの？','guide-c-reward-basics.html'],['基本条件','guide-c-basic.html'],['ボーナスの支払い','guide-c-payment.html'],['ボーナスプラン','guide-c-bonus.html'],['タイトル昇格条件','guide-c-title.html'],['ブランチ','guide-c-branch.html']]],
['手続き・申請',[['住所・連絡先の変更','guide-d.html#category=0&item=0'],['クレジットカードの登録・変更','guide-d.html#category=1&item=0'],['定期購入の変更・停止・再開','guide-d.html#category=2'],['会員資格・組織に関する手続き','guide-d.html#category=3'],['解約・クーリングオフ','guide-d.html#category=5'],['すべての手続きを見る','guide-d.html']]],
['サロンの注文ツール',[['配送料のご案内','shipping-guide.html']]],
['その他',[['よくある質問','guide-e.html'],['活動のルール（特商法・コンプライアンス）','guide-compliance.html']]]
];
function loadManualReferences(){
 const script=document.createElement('script');
 script.src='./guide-manual-references.js?v=20261114-refs2';
 script.async=true;
 document.head.append(script);
}
function addCategoryBreadcrumb(){
 const filename=decodeURIComponent(location.pathname.split('/').pop());
 const category=filename==='guide-a-skincare.html'?'スキンケア':filename.startsWith('guide-a-')?'新規登録':filename.startsWith('guide-b-')&&filename!=='guide-b.html'?'定期購入':null;
 if(!category)return;
 const main=document.querySelector('main');
 if(!main||main.querySelector('.guide-category-breadcrumb,.bonus-breadcrumb'))return;
 const title=main.querySelector('h1');
 if(!title)return;
 const nav=document.createElement('nav');
 nav.className='guide-category-breadcrumb';
 nav.setAttribute('aria-label','パンくずリスト');
 const home=document.createElement('a');home.href='./ninaguide.html';home.textContent='メンバーズガイド';
 const sep1=document.createElement('span');sep1.setAttribute('aria-hidden','true');sep1.textContent='›';
 const group=document.createElement('a');group.href='./ninaguide.html#'+(category==='新規登録'?'registration':category==='定期購入'?'regular':'skincare');group.textContent=category;
 const sep2=document.createElement('span');sep2.setAttribute('aria-hidden','true');sep2.textContent='›';
 const current=document.createElement('span');current.setAttribute('aria-current','page');current.textContent=title.textContent.trim();
 nav.append(home,sep1,group,sep2,current);
 main.insertBefore(nav,main.firstChild);
}
function addBottomReturnLink(){
 const filename=decodeURIComponent(location.pathname.split('/').pop());
 if(filename==='ninaguide.html'||filename==='index.html')return;
 const main=document.querySelector('main');if(!main)return;
 let href='./ninaguide.html',label='ガイドトップに戻る';
 if(filename.startsWith('guide-d-')||filename==='guide-procedures.html'){href='./guide-d.html';label='手続き一覧に戻る'}
 else if(filename.startsWith('guide-myplan-')){href='./guide-myplan.html';label='マイプランを探そう！に戻る'}
 else if(filename.startsWith('guide-c-bonus-')){href='./guide-c-bonus.html';label='ボーナスプラン一覧に戻る'}
 // Avoid duplicating an existing bottom return link with the same destination.
 const lastLinks=[...main.querySelectorAll('a[href]')].slice(-5);
 if(lastLinks.some(a=>a.getAttribute('href')===href&&/戻る/.test(a.textContent)))return;
 const nav=document.createElement('nav');nav.className='guide-bottom-return';nav.setAttribute('aria-label','ページ下部の戻り先');
 const a=document.createElement('a');a.href=href;a.textContent='‹ '+label;nav.append(a);
 main.append(nav);
}
function initTextSizeControl(header){
 const storageKey='members-guide-text-size';
 let saved='standard';
 try{saved=localStorage.getItem(storageKey)||'standard'}catch(error){}
 if(!['standard','large','xlarge'].includes(saved))saved='standard';
 const factors={standard:1,large:1.25,xlarge:1.5};
 const originalSizes=new WeakMap();
 const scaledElements=new Set();
 let activeFactor=1;
 const getTextElements=root=>{
  const elements=root&&root.matches&&root.matches('main,main *')?[root,...root.querySelectorAll('*')]:[];
  elements.forEach(element=>{
   if(element.closest('svg,style,script,noscript'))return;
   const hasText=[...element.childNodes].some(node=>node.nodeType===Node.TEXT_NODE&&node.textContent.trim());
   if(hasText&&!scaledElements.has(element)){
    const inlineSize=element.style.getPropertyValue('font-size');
    const inlinePriority=element.style.getPropertyPriority('font-size');
    let computed=parseFloat(getComputedStyle(element).fontSize)||16;
    if(activeFactor!==1){
     let ancestor=element.parentElement;
     while(ancestor){
      if(scaledElements.has(ancestor)){computed/=activeFactor;break}
      if(ancestor===document.querySelector('main'))break;
      ancestor=ancestor.parentElement;
     }
    }
    originalSizes.set(element,{computed,inlineSize,inlinePriority});
    scaledElements.add(element);
   }
  });
 };
 const applyTextSize=size=>{
  const factor=factors[size];
  if(!scaledElements.size)getTextElements(document.querySelector('main'));
  activeFactor=factor;
  scaledElements.forEach(element=>{
   const original=originalSizes.get(element);
   if(size==='standard'){
    if(original.inlineSize)element.style.setProperty('font-size',original.inlineSize,original.inlinePriority);
    else element.style.removeProperty('font-size');
   }else{
    element.style.setProperty('font-size',(original.computed*factor)+'px','important');
   }
  });
  document.documentElement.dataset.guideTextSize=size;
 };
 const section=document.createElement('div');
 const standalone=header.matches('.bonus-global-home');
 section.className='guide-text-size-control'+(standalone?' guide-text-size-control-standalone':'');
 section.innerHTML='<span class="guide-text-size-label" id="guide-text-size-label">文字サイズ</span><div class="guide-text-size-options" role="group" aria-labelledby="guide-text-size-label"><button type="button" data-size="standard" aria-pressed="false">標準</button><button type="button" data-size="large" aria-pressed="false">大</button><button type="button" data-size="xlarge" aria-pressed="false">最大</button></div>';
 const placement=standalone?header:header.querySelector('#guide-shared-groups');
 placement.after(section);
 const main=document.querySelector('main');
 if(main){
  const observer=new MutationObserver(records=>{
   records.forEach(record=>record.addedNodes.forEach(node=>{
    if(node.nodeType===Node.ELEMENT_NODE)getTextElements(node);
    else if(node.nodeType===Node.TEXT_NODE&&node.parentElement)getTextElements(node.parentElement);
   }));
   if(saved!=='standard')applyTextSize(saved);
  });
  observer.observe(main,{childList:true,subtree:true});
 }
 const buttons=[...section.querySelectorAll('button')];
 const updateButtons=()=>{
  buttons.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.size===saved)));
 };
 buttons.forEach(button=>{
  button.addEventListener('click',()=>{
   saved=button.dataset.size;
   applyTextSize(saved);
   try{localStorage.setItem(storageKey,saved)}catch(error){}
   updateButtons();
  });
 });
 applyTextSize(saved);
 updateButtons();
}
function init(){
 if(document.body.classList.contains('bonus-modern-quest')){
  const homeLink=document.querySelector('.bonus-global-home');
  if(homeLink)initTextSizeControl(homeLink);
  return;
 }
 const filename=decodeURIComponent(location.pathname.split('/').pop());
 const header=document.createElement('header');header.className='guide-shared-header';
 header.innerHTML='<div class="guide-shared-brand"><a class="guide-shared-logo" href="https://kynkyo1102-lgtm.github.io/salon-order/index.html">Place de Nina</a><span class="guide-shared-shop">南熊本店</span></div><button class="guide-shared-menu-toggle" type="button" aria-label="メニューを開く" aria-expanded="false" aria-controls="guide-shared-site-menu"><span class="guide-shared-menu-icon" aria-hidden="true"><i></i><i></i><i></i></span></button><nav class="guide-shared-menu" id="guide-shared-site-menu" aria-label="サイトメニュー" hidden><a class="guide-shared-primary" href="./ninaguide.html">メンバーズガイド トップ</a><div id="guide-shared-groups"></div><details class="guide-shared-accordion guide-shared-secondary"><summary>便利なツール</summary><div class="guide-shared-accordion-content"><a href="./ninaguide-salons.html">サロンを探す</a><a href="./guide-myplan.html">マイプランを探す</a><a href="./guide-a-skincare.html">スキンケアの手順</a></div></details></nav>';
 const groupWrap=header.querySelector('#guide-shared-groups');
 for(const [label,links] of groups){const group=document.createElement('details');group.className='guide-shared-accordion';const title=document.createElement('summary');title.textContent=label;group.append(title);const content=document.createElement('div');content.className='guide-shared-accordion-content';for(const [name,path] of links){const link=document.createElement('a');link.href='./'+path;link.textContent=name;content.append(link)}group.append(content);groupWrap.append(group)}
 const accordions=[...header.querySelectorAll('.guide-shared-accordion')];
 accordions.forEach(item=>item.addEventListener('toggle',()=>{if(item.open)accordions.forEach(other=>{if(other!==item)other.open=false})}));
 const fallbackHeader=document.getElementById('bonus-header-fallback');
 if(fallbackHeader)fallbackHeader.replaceWith(header);
 else document.body.prepend(header);
 initTextSizeControl(header);
 const toggle=header.querySelector('.guide-shared-menu-toggle'),menu=header.querySelector('.guide-shared-menu');
 const setOpen=open=>{menu.hidden=!open;toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'メニューを閉じる':'メニューを開く')};
 toggle.addEventListener('click',()=>setOpen(menu.hidden));
 // Close the shared menu as soon as a navigation item is selected.
 menu.addEventListener('click',e=>{
  const link=e.target.closest('a[href]');
  if(link)setOpen(false);
 });
 document.addEventListener('click',e=>{if(!menu.hidden&&!header.contains(e.target))setOpen(false)});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){setOpen(false);toggle.focus()}});
 addCategoryBreadcrumb();
 loadManualReferences();
 addBottomReturnLink();
 const footer=document.createElement('footer');footer.className='guide-shared-footer';if(filename!=='guide-list.html'){const directory=document.createElement('p');directory.className='guide-all-pages-link';directory.style.cssText='margin:0 0 16px!important;font-size:14px!important;font-weight:700!important';const directoryLink=document.createElement('a');directoryLink.href='./guide-list.html';directoryLink.textContent='メンバーズガイドのすべてのページを見る →';directoryLink.style.cssText='color:#fff!important;text-decoration:underline!important;text-underline-offset:3px';directory.append(directoryLink);footer.append(directory)}const disclaimer=document.createElement('p');disclaimer.textContent='当サイトはプラッス ドゥ ニナ 南熊本店が制作した非公式ガイドです。正式な内容は公式資料をご確認ください。';footer.append(disclaimer);document.body.append(footer);
 const floating=document.createElement('nav');floating.className='guide-shared-floating';floating.setAttribute('aria-label','便利なリンク');floating.innerHTML='<a class="guide-shared-eservice" href="https://share.google/YMkDp6tvydCq1D08A" target="_blank" rel="noopener noreferrer">E-Service</a><a class="guide-shared-diagnosis" href="./check.html">ボーナス診断</a>';document.body.append(floating);
 const position=()=>{const rect=footer.getBoundingClientRect();const overlap=Math.max(0,window.innerHeight-rect.top);floating.style.bottom=(18+overlap)+'px'};
 window.addEventListener('scroll',position,{passive:true});window.addEventListener('resize',position);position();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();