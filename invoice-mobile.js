// Educational model: assumed company reduction, not statutory annual rates.
const SIMPLE_TAX_SHARE=0.5;
const TAX_RATE=0.1;
const EXAMPLE_TAX=3000;
const ANNUAL_MODEL=[
{year:2026,assumedReduction:(.2*9+.3*3)/12,specialTaxShare:.2},
{year:2027,assumedReduction:.3,specialTaxShare:.3},
{year:2028,assumedReduction:(.3*9+.5*3)/12,specialTaxShare:.3},
{year:2029,assumedReduction:.5,specialTaxShare:SIMPLE_TAX_SHARE},
{year:2030,assumedReduction:(.5*9+.7*3)/12,specialTaxShare:SIMPLE_TAX_SHARE},
{year:2031,assumedReduction:(.7*9+1*3)/12,specialTaxShare:SIMPLE_TAX_SHARE},
{year:2032,assumedReduction:1,specialTaxShare:SIMPLE_TAX_SHARE}
];
const $=id=>document.getElementById(id),fmt=n=>Math.round(n).toLocaleString('ja-JP')+'円',num=id=>{const el=$(id),n=Number(el.value);return Number.isFinite(n)?Math.min(el.max?Number(el.max):100000000,Math.max(0,n)):0};
$('timeline').innerHTML=[['〜2026年9月',20],['2026年10月〜',30],['2028年10月〜',50],['2030年10月〜',70],['2031年10月〜',100]].map(([y,r])=>'<div><b>'+fmt(EXAMPLE_TAX*r/100)+'</b><div class="column"><span style="height:'+r+'%"></span></div><small>'+y+'</small><b>'+r+'%</b></div>').join('');
$('methods').innerHTML=[['原則課税（控除1,200円の例）',60],['簡易課税（第5種・みなし仕入率50％）',50],['2割特例（対象者）',20],['3割特例（対象個人）',30]].map(([n,r])=>'<div class="method"><div class="row"><b>'+n+'</b><strong>'+fmt(EXAMPLE_TAX*r/100)+'</strong></div><div class="track"><span class="keep" style="width:'+r+'%"></span></div></div>').join('');
function calc(){let s=num('sales'),m=$('method').value,f=0,tax=s*TAX_RATE/(1+TAX_RATE); $('costbox').hidden=!['normal','special-normal'].includes(m);
$('methodnote').textContent=m==='special'?'2026年は2割、2027・2028年は3割、2029年以降は簡易課税第5種（納税割合50％）と仮定。各特例の適用要件を満たし、簡易課税への移行に必要な届出を行う場合のモデルです。':m==='special-normal'?'2026年は2割、2027・2028年は3割、2029年以降は原則課税と仮定。各特例の適用要件を満たす場合のモデルです。原則課税の年は入力した年間仕入税額を使用します。':m==='simple'?'第5種に該当し、簡易課税の適用要件・届出を満たす場合のモデルです。':'控除可能な仕入税額を入力してください。';let rows=ANNUAL_MODEL.map(({year:y,assumedReduction:r,specialTaxShare})=>{let d=Math.round(tax*r),t=Math.round((m==='normal'||(m==='special-normal'&&y>=2029))?tax-num('cost'):tax*(['special','special-normal'].includes(m)?specialTaxShare:SIMPLE_TAX_SHARE)),v=d-t-f;return {y,d,t,v}}),max=Math.max(1,...rows.flatMap(r=>[r.d,r.t+f]));
$('years').innerHTML=rows.map(({y,d,t,v})=>'<div class="year"><div class="yearhead"><span>'+y+'年'+(y===2026?'（参考）':'')+'</span><span class="'+(v>0?'pos':v<0?'neg':'')+'">'+(v>0?'登録時の差引残額が '+fmt(v)+' 多い':v<0?'未登録時の差引残額が '+fmt(-v)+' 多い':'同額')+'</span></div><div class="row"><small>未登録：会社による減額</small><small>'+fmt(d)+'</small></div><div class="bar"><span style="background:#d98b58;width:'+100*d/max+'%"></span></div><div class="row"><small>登録：消費税の納税額</small><small>'+(t+f<0?fmt(-(t+f))+'（還付見込）':fmt(t+f))+'</small></div>'+(t<0?'<p class="note">還付見込 '+fmt(-t)+'（控除要件を満たす場合の概算）</p>':'')+'<div class="bar"><span style="background:#0055a4;width:'+Math.max(0,100*(t+f)/max)+'%"></span></div><div class="remaining-pair"><div><small>未登録の差引残額</small><strong>'+fmt(s-d)+'</strong></div><div><small>登録の差引残額</small><strong>'+fmt(s-t)+'</strong></div></div></div>').join('');
$('result-note').textContent='差引残額は年間ボーナスから減額または消費税納税額を差し引いた目安です。所得税・経費・手数料等は含まず、実際の手取りではありません。登録の適否や時期を示すものではありません。'}document.querySelectorAll('input,select').forEach(e=>e.addEventListener('input',calc));
document.querySelectorAll('[data-n]').forEach(e=>e.addEventListener('click',()=>{$('sales').value=e.dataset.n;calc()}));calc();
if('IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('seen');observer.unobserve(e.target)}}),{threshold:0.08});
document.querySelectorAll('main > section > h2,main > section > .pair,main > section > .question,main > section > .callout').forEach(e=>{if(e.getBoundingClientRect().top>innerHeight){e.classList.add('reveal');observer.observe(e)}})}const chapters=[...document.querySelectorAll('.story-chapter')];
function advance(id){const target=document.getElementById(id);if(!target)return;
const index=chapters.indexOf(target);chapters.forEach((c,i)=>{if(index>=0&&i<=index){c.hidden=false;if(i===index)c.open=true}});if(id==='simulation'){target.hidden=false;
document.getElementById('chapter-15').hidden=false;requestAnimationFrame(()=>{if(typeof resultPosition==='function')resultPosition()});}target.hidden=false;if(target.tagName==='DETAILS')target.open=true;requestAnimationFrame(()=>target.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'}))}chapters.forEach(c=>c.hidden=true);
document.getElementById('simulation').hidden=true;
document.querySelectorAll('[data-next]').forEach(b=>b.addEventListener('click',()=>{if(b.dataset.next==='simulation')setMode('simulation');else advance(b.dataset.next)}));
document.querySelectorAll('.jump a').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();advance(a.hash.slice(1))}));
const reading=[...document.querySelectorAll('.story-chapter'),$('simulation'),$('chapter-15')];
function updateReading(){let current=reading.filter(e=>!e.hidden&&e.getBoundingClientRect().top<=160).at(-1);let i=reading.indexOf(current),stage=i<0?0:Math.min(i+1,3);
$('progress-title').textContent=['減額の理由','登録の仕組み','納税額','金額の比較'][stage];
$('progress-count').textContent=i<0?'Q1 / 4':current.id==='simulation'?'試算':current.querySelector('.chapter-no')?.textContent==='補足'?'補足':current.querySelector('.chapter-no')?.textContent+' / 4';
document.querySelectorAll('.progress-steps span').forEach((e,j)=>e.classList.toggle('active',j===stage));}function resultPosition(){const r=$('result').getBoundingClientRect();
$('result-jump').hidden=$('simulation').hidden||r.top<innerHeight-140;}window.addEventListener('scroll',()=>{updateReading();resultPosition()},{passive:true});
window.addEventListener('resize',resultPosition);
$('result-jump').addEventListener('click',()=>$('result').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'}));
$('simulation').addEventListener('input',()=>{resultPosition();
$('result').classList.remove('flash');requestAnimationFrame(()=>$('result').classList.add('flash'))});
document.querySelectorAll('[data-n]').forEach(e=>e.addEventListener('click',()=>{resultPosition();
$('result').classList.remove('flash');requestAnimationFrame(()=>$('result').classList.add('flash'))}));
document.querySelectorAll('.chapter').forEach(e=>e.addEventListener('toggle',updateReading));updateReading();resultPosition();


const landing=$('landing'),modeNav=$('mode-nav'),learn=$('learn'),progress=document.querySelector('.reading-progress');
function setMode(mode){
 landing.hidden=mode!=='home';modeNav.hidden=mode==='home';learn.hidden=mode!=='learn';progress.hidden=mode!=='learn';
 chapters.forEach(c=>{c.hidden=true;c.open=false});
 $('simulation').hidden=mode!=='simulation';$('chapter-15').hidden=mode!=='simulation';
 modeNav.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
 window.scrollTo({top:0,behavior:'instant'});updateReading();resultPosition();
}
document.querySelectorAll('.entry-choices a').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();setMode(a.hash==='#learn'?'learn':'simulation')}));
modeNav.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>setMode(b.dataset.mode)));

setMode(location.hash==='#simulation'?'simulation':location.hash==='#learn'?'learn':'home');
if(/^#chapter-/.test(location.hash)){setMode('learn');advance(location.hash.slice(1))}
