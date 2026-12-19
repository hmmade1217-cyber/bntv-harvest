/* القصة الكاملة — موقع تحرير شاشة الحصاد. المسودة تُحفظ تلقائياً، والشاشة لا تتغير إلا عند «نشر إلى الشاشة». */
(function(){
'use strict';
const {CFG,KV,Cloud,fileToImage}=BNCore;
const $=(s,r=document)=>r.querySelector(s);
const app=$('#app');
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const M=window.LIBYA_MAP,DEF=BNHarvest.DEF,CARDC=BNHarvest.CARDC;
const TYPES={headline:['📰','عنوان وصورة'],number:['🔢','رقم كبير'],map:['📍','خريطة'],cards:['🗂','بطاقات ونسبة']};
const uid=()=>Math.random().toString(36).slice(2,10);
let D=null,user=null,cur=0,openId=null,status='',saveT=null,dirty=false,pv=null,full=null;
function toast(t,ms=2600){const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove('on'),ms)}
function setSt(t){status=t;const e=$('#st');if(e)e.textContent=t}
function ask(msg,yes='نعم'){return new Promise(r=>{const d=document.createElement('div');d.className='modal';d.innerHTML=`<div class="box"><p style="font-size:18px;font-weight:600">${esc(msg)}</p><div class="row"><button class="btn pri" data-y>${yes}</button><button class="btn" data-n>إلغاء</button></div></div>`;document.body.appendChild(d);
  d.onclick=e=>{if(e.target.closest('[data-y]')){d.remove();r(true)}else if(e.target.closest('[data-n]')||e.target===d){d.remove();r(false)}}})}
function pickImage(){return new Promise(r=>{const i=$('#pick');i.value='';i.onchange=async()=>{const f=i.files[0];if(!f)return r(null);toast('⏳ جارٍ تجهيز الصورة…');r(await fileToImage(f))};i.click()})}
function blank(){return {title:'حصاد العام 2026',sections:DEF.map(s=>({key:s.key,name:s.name,on:true,slides:[]}))}}
function newSlide(t){const b={id:uid(),type:t,side:'left',strip:''};
  if(t==='headline')Object.assign(b,{title:'',body:'',img:null});
  if(t==='number')Object.assign(b,{title:'',value:0,decimals:0,unit:''});
  if(t==='map')Object.assign(b,{title:'',pins:[]});
  if(t==='cards')Object.assign(b,{items:[{title:'',desc:'',color:0},{title:'',desc:'',color:1},{title:'',desc:'',color:2}],barLabel:'',barPct:''});
  return b}
const SEC=()=>D.sections[cur];
/* ---------- cloud ---------- */
function touch(){dirty=true;setSt('✎ تعديلات غير محفوظة');clearTimeout(saveT);saveT=setTimeout(push,1500);refreshPreview()}
async function push(){if(!user||!dirty)return;dirty=false;
  try{setSt('⏳ جارٍ الحفظ…');const c=await Cloud.toCloud(D);await Cloud.db.collection('harvest_drafts').doc('main').set({json:JSON.stringify(c),updated:Date.now()});setSt('✓ محفوظ')}
  catch(e){dirty=true;setSt('⚠ تعذّر الحفظ — إعادة المحاولة…');clearTimeout(saveT);saveT=setTimeout(push,5000)}}
async function load(){setSt('⏳ جارٍ التحميل…');
  try{const sn=await Cloud.db.collection('harvest_drafts').doc('main').get();D=sn.exists?await Cloud.fromCloud(JSON.parse(sn.data().json)):(window.BNHarvestDemo?BNHarvestDemo():blank());if(!sn.exists)dirty=true;
    D.sections=DEF.map((s,i)=>Object.assign({key:s.key,name:s.name,on:true,slides:[]},(D.sections||[])[i]||{}));setSt('✓ متصل');if(dirty)touch()}
  catch(e){D=D||blank();setSt('⚠ تعذّر الاتصال');toast('تعذّر التحميل: '+(e.message||e),5000)}
  render()}
async function publish(){const n=D.sections.reduce((a,s)=>a+(s.on!==false?s.slides.length:0),0);if(!n)return toast('أضف شريحة واحدة على الأقل');
  if(!await ask(`نشر «${D.title}» إلى الشاشة الآن؟ (${n} شريحة) سيستبدل ما يُعرض عليها.`,'📡 نشر'))return;
  try{toast('⏳ جارٍ النشر…',8000);dirty=true;await push();const c=await Cloud.toCloud(D);
    await Cloud.db.collection('harvest').doc('published').set({json:JSON.stringify(c),version:Date.now()});toast('📡 تم النشر — ستظهر على الشاشة خلال ثوانٍ',4000)}
  catch(e){toast('تعذّر النشر: '+(e.message||e),5000)}}
/* ---------- preview ---------- */
let pT=null;
/* ---------- design panel: colours, sizes, background (whole screen) ---------- */
let dzOpen=false;let openMode=false;let guideOn=(()=>{try{return localStorage.getItem('hv-guide')!=='0'}catch(e){return true}})();
const KL={hl:'عنوان الخبر',bd:'نص الخبر',nt:'عنوان الرقم',n:'الرقم الكبير',u:'وحدة الرقم',mt:'عنوان الخريطة',pin:'أسماء المدن على الخريطة',ct:'عنوان البطاقة',cd:'وصف البطاقة',cn:'رقم البطاقة',bl:'عنوان شريط النسبة',bp:'رقم النسبة %',st:'عنوان الشريط الجانبي',yr:'سطر «حصاد العام»',ht:'عنوان الشاشة الرئيسية',tile:'أسماء مربعات الرئيسية',sub:'عنوان الافتتاحية'};
const VL={'--bg':'لون الخلفية','--plate':'لون الألواح خلف العناوين','--tab':'الشريط الأحمر فوق الألواح','--txt':'لون النصوص','--logo':'لون شعار «القصة الكاملة»','--pinb':'لون الدبوس على الخريطة','--pintxt':'لون أسماء المدن'};
const SL={color:'اللون الأساسي (الشريط والمربع)',ink:'لون النص على الشريط',light:'اللون الفاتح (الحواف والخط)',acc:'لون إطار الصورة والخريطة والنسبة',icbg:'خلفية الأيقونة',dot:'النقطة الصغيرة'};
const CL={bg:'لون البطاقة',ink:'لون النص',badge:'خلفية الرقم',btxt:'لون الرقم'};
const TH=()=>{D.theme=D.theme||{};return D.theme};
const hex=v=>/^#[0-9a-f]{6}$/i.test(v||'')?v:(/^#[0-9a-f]{3}$/i.test(v||'')?'#'+v.slice(1).split('').map(c=>c+c).join(''):'#ffffff');
const cf=(lab,attr,val)=>`<label class="cf"><input type="color" ${attr} value="${hex(val)}"><span>${lab}</span></label>`;
function designPanel(){const t=D.theme||{},tv=t.vars||{},d=DEF[cur],ss=Object.assign({},d,(t.sec||{})[d.key]||{});
  return `<details class="sec dz" ${dzOpen?'open':''}><summary><h2 style="display:inline">🎨 التصميم — الألوان والأحجام والخلفية</h2><small> (يطبَّق على الشاشة كلها)</small></summary>
  <div class="box"><h3>ألوان عامة</h3><div class="cfs">${Object.keys(BNHarvest.THV).map(k=>cf(VL[k],`data-tv="${k}"`,tv[k]||BNHarvest.THV[k])).join('')}</div>
    <h3>صورة الخلفية</h3><div class="row"><div class="th" style="width:120px;height:50px;border-radius:8px;background:${t.bgimg==='none'?'#222':t.bgimg?`url('${t.bgimg}') center/cover`:"url('img/bg.jpg') center/cover"}"></div>
      <button class="btn sm" data-d="bgimg">🖼 تغيير الصورة</button><button class="btn sm" data-d="bgnone">بلا صورة</button><button class="btn sm" data-d="bgdef">↺ الأصلية</button></div>
    <div class="row" style="margin-top:8px"><button class="btn sm dn" data-d="rvars">↺ إرجاع الألوان العامة</button></div></div>
  <div class="box"><h3 style="color:${ss.color}">ألوان ملف «${esc(D.sections[cur].name||d.name)}» <small>(اختر ملفاً آخر من الأعلى لتغيير ألوانه)</small></h3>
    <div class="cfs">${Object.keys(SL).map(k=>cf(SL[k],`data-ts="${k}"`,ss[k])).join('')}</div>
    <div class="row" style="margin-top:8px"><button class="btn sm dn" data-d="rsec">↺ إرجاع ألوان هذا الملف</button></div></div>
  <div class="box"><h3>ألوان البطاقات</h3>${CARDC.map((_,i)=>{const c=BNHarvest.cardC(D,i);return `<div class="cfs crd"><b style="background:${c.bg};color:${c.ink}">${i+1}</b>${Object.keys(CL).map(k=>cf(CL[k],`data-tc="${i}.${k}"`,c[k])).join('')}</div>`}).join('')}
    <div class="row" style="margin-top:8px"><button class="btn sm dn" data-d="rcards">↺ إرجاع ألوان البطاقات</button></div></div>
  <div class="box"><h3>أحجام الخطوط</h3><div class="ks">${BNHarvest.THK.map(k=>{const v=Math.round(((t.k||{})[k]||1)*100);return `<label class="kf"><span>${KL[k]}</span><input type="range" min="50" max="200" step="5" data-tk="${k}" value="${v}"><output>${v}%</output></label>`}).join('')}</div>
    <div class="row" style="margin-top:8px"><button class="btn sm dn" data-d="rk">↺ إرجاع الأحجام</button></div></div>
  <div class="row"><button class="btn dn" data-d="rall">↺ إرجاع التصميم الأصلي كله</button></div></details>`}
document.addEventListener('toggle',e=>{if(e.target.classList&&e.target.classList.contains('dz'))dzOpen=e.target.open},true);
document.addEventListener('input',e=>{const t=e.target;if(!D)return;let hit=true;
  if(t.dataset.tv){const T=TH();T.vars=T.vars||{};T.vars[t.dataset.tv]=t.value}
  else if(t.dataset.ts){const T=TH();T.sec=T.sec||{};const k=DEF[cur].key;T.sec[k]=T.sec[k]||{};T.sec[k][t.dataset.ts]=t.value}
  else if(t.dataset.tc){const [i,k]=t.dataset.tc.split('.');const T=TH();T.cards=T.cards||{};T.cards[i]=T.cards[i]||{};T.cards[i][k]=t.value}
  else if(t.dataset.tk){const T=TH();T.k=T.k||{};T.k[t.dataset.tk]=(+t.value)/100;const o=t.nextElementSibling;if(o)o.textContent=t.value+'%'}
  else hit=false;
  if(hit){if(pv)BNHarvest.applyTheme(pv.root,D);touch()}},true);
document.addEventListener('click',async e=>{const b=e.target.closest('[data-d]');if(!b||!D)return;const a=b.dataset.d,T=TH();
  if(a==='bgimg'){const v=await pickImage();if(!v)return;T.bgimg=v}
  if(a==='bgnone')T.bgimg='none';if(a==='bgdef')delete T.bgimg;
  if(a==='rvars')delete T.vars;if(a==='rsec'&&T.sec)delete T.sec[DEF[cur].key];if(a==='rcards')delete T.cards;if(a==='rk')delete T.k;
  if(a==='rall'){if(!await ask('إرجاع كل الألوان والأحجام والخلفية إلى التصميم الأصلي؟','إرجاع'))return;D.theme={}}
  touch();render()});

/* ---------- move / resize elements on the preview (per slide) ---------- */
const EV={'o-story':[['--logo','الشعار']],'o-sub':[['--logo','النص']],hl:[['--txt','النص'],['--plate','اللوح'],['--tab','الشريط الأحمر']],arch:[['--acc','الإطار']],nb:[['--ncol','الرقم'],['--txt','العنوان'],['--plate','اللوح'],['--tab','الشريط الأحمر']],mt:[['--txt','النص'],['--plate','اللوح'],['--tab','الشريط الأحمر']],mp:[['--acc','الحدود والملصقات'],['--pinb','الدبوس'],['--pintxt','أسماء المدن']],bar:[['--plate','اللوح'],['--txt','النص'],['--acc','التعبئة'],['--track','المسار']],side:[['--sc','الشريط'],['--sct','النص'],['--sl','الفاتح'],['--icbg','خلفية الأيقونة'],['--dot','النقطة']],bn:[['--logo','الشعار']],head:[['--logo','الشعار'],['--txt','النص']],tile:[['--c','المربع'],['--t','النص']]};
const ELN={'o-story':'شعار الافتتاحية','o-sub':'عنوان الافتتاحية','o-strip':'شريط الألوان',head:'الشعار والعنوان',bn:'الشعار',side:'الشريط الجانبي',hl:'العنوان والنص',arch:'الصورة',nb:'الرقم وعنوانه',mt:'عنوان الخريطة',mp:'الخريطة',row:'البطاقات',bar:'شريط النسبة'};
let selK=null;
const curSlide=()=>{if(!D)return null;const sl=SEC().slides.find(s=>s.id===openId);if(sl)return sl;D.homeLayout=D.homeLayout||{};return D.homeLayout};
const onHome=()=>!SEC().slides.some(s=>s.id===openId);
function elOf(k){if(!pv)return null;const r=pv.root;if(k==='bn')return r.querySelector('.bn');const v=[...r.querySelectorAll('.view:not(.out)')].pop();return v?v.querySelector(`[data-k="${k}"]`):null}
function posOf(k,make){const sl=curSlide();if(!sl)return null;if(make){sl.pos=sl.pos||{};sl.pos[k]=sl.pos[k]||{x:0,y:0,s:1}}return sl.pos&&sl.pos[k]}
function drawSel(){const box=$('#selbox'),bar=$('#edbar');if(!box||!bar)return;const sl=curSlide();
  if(!sl){box.style.display='none';bar.innerHTML='';return}
  const el=selK&&elOf(selK);
  if(el){const pr=box.parentNode.getBoundingClientRect(),r=el.getBoundingClientRect();box.style.display='block';
    const L=Math.max(0,r.left-pr.left),T=Math.max(0,r.top-pr.top),R=Math.min(pr.width,r.right-pr.left),B=Math.min(pr.height,r.bottom-pr.top);box.style.left=L+'px';box.style.top=T+'px';box.style.width=Math.max(0,R-L)+'px';box.style.height=Math.max(0,B-T)+'px'}else box.style.display='none';
  const p=selK&&posOf(selK),moved=sl.pos&&Object.keys(sl.pos).length;
  const nm=nmK;
  bar.innerHTML=(selK&&el?`<b>✥ ${nm(selK)}</b><span>${Math.round(((p&&p.s)||1)*100)}%</span><button class="btn sm" data-e="sm">−</button><button class="btn sm" data-e="lg">+</button><button class="btn sm dn" data-e="hide">🗑 حذف العنصر</button><button class="btn sm" data-e="rs">↺ إرجاع العنصر</button>${(EV[selK.indexOf('t-')===0?'tile':selK]||[]).map(([v,l])=>{const cs=getComputedStyle(el).getPropertyValue(v).trim();const cur=(p&&p.v&&p.v[v])||cs;return `<label class="cf sm"><input type="color" data-ev="${v}" value="${hex(cur)}"><span>${l}</span></label>`}).join('')}${selK==='row'?'<span class="hint">ألوان البطاقات من قائمة الشريحة أو من «🎨 التصميم»</span>':''}${moved?'<button class="btn sm dn" data-e="all">↺ إرجاع كل العناصر</button>':''}`
    :`${onHome()?`<button class="btn sm ${openMode?'':'pri'}" data-e="vhome">🏠 الرئيسية</button><button class="btn sm ${openMode?'pri':''}" data-e="vopen">🎬 الافتتاحية</button>`:''}<span class="hint">✥ ${onHome()?(openMode?'أنت تعدّل شاشة الافتتاحية — ':'أنت تعدّل الشاشة الرئيسية — '):''}اسحب أي عنصر في المعاينة لتحريكه، واسحب المربع في زاويته لتكبيره أو تصغيره.${onHome()?' لتعديل خبر افتح شريحته من القائمة.':''}</span>${moved?'<button class="btn sm dn" data-e="all">↺ إرجاع كل العناصر</button>':''}`)+hiddenList()}
function hiddenList(){const sl=curSlide();const h=Object.keys((sl&&sl.pos)||{}).filter(k=>sl.pos[k]&&sl.pos[k].hide);return h.length?`<span class="hidl">عناصر محذوفة: ${h.map(k=>`<button class="btn sm" data-e="show" data-ek="${k}">↩ ${nmK(k)}</button>`).join('')}</span>`:''}
const nmK=k=>ELN[k]||(k.indexOf('t-')===0?'مربع '+((DEF.find(d=>'t-'+d.key===k)||{}).name||''):k);
function setPos(k,p){BNHarvest.applyPos(elOf(k),p);drawSel()}
function saveOnly(){dirty=true;setSt('✎ تعديلات غير محفوظة');clearTimeout(saveT);saveT=setTimeout(push,1500)}
document.addEventListener('pointerdown',e=>{const host=e.target.closest('.prev');if(!host||!pv||!curSlide())return;
  const handle=e.target.closest('#selbox i');let k=selK,el;
  if(!handle){el=e.target.closest('[data-k]')||(e.target.closest('.bn'));if(!el||!pv.root.contains(el)){selK=null;drawSel();return}k=el.classList.contains('bn')?'bn':el.dataset.k;selK=k}
  el=elOf(k);if(!el)return;e.preventDefault();
  const sc=pv.root.getBoundingClientRect().width/2304,p=posOf(k,true),p0={...p},x0=e.clientX,y0=e.clientY;
  const r=el.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,d0=Math.hypot(x0-cx,y0-cy)||1;
  const mv=ev=>{if(handle){p.s=Math.max(.3,Math.min(3,Math.round(p0.s*Math.hypot(ev.clientX-cx,ev.clientY-cy)/d0*100)/100))}else{p.x=p0.x+(ev.clientX-x0)/sc;p.y=p0.y+(ev.clientY-y0)/sc}setPos(k,p)};
  const up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);p.x=Math.round(p.x);p.y=Math.round(p.y);const sl=curSlide();
    if(!p.x&&!p.y&&p.s===1&&!p.v&&!p.hide){delete sl.pos[k]}if(p.x!==p0.x||p.y!==p0.y||p.s!==p0.s)saveOnly();drawSel()};
  addEventListener('pointermove',mv);addEventListener('pointerup',up);drawSel()},true);
document.addEventListener('click',e=>{const b=e.target.closest('[data-e]');if(!b)return;const sl=curSlide();if(!sl)return;const a=b.dataset.e;
  if(a==='vhome'||a==='vopen'){openMode=a==='vopen';selK=null;if(pv){openMode?pv.opening():pv.home()}return setTimeout(drawSel,60)}
  if(a==='show'){const k=b.dataset.ek;if(sl.pos&&sl.pos[k]){delete sl.pos[k].hide;const q=sl.pos[k];if(!q.x&&!q.y&&(q.s||1)===1&&!q.v)delete sl.pos[k]}saveOnly();refreshPreview();return}
  if(a==='hide'&&selK){const p=posOf(selK,true);p.hide=true;BNHarvest.applyPos(elOf(selK),p);selK=null;saveOnly();return drawSel()}
  if(a==='all'){sl.pos={};selK=null;if(onHome())D.homeLayout={pos:{}};saveOnly();refreshPreview();return drawSel()}
  if(!selK)return;const p=posOf(selK,true);
  if(a==='sm')p.s=Math.max(.3,Math.round((p.s-.05)*100)/100);if(a==='lg')p.s=Math.min(3,Math.round((p.s+.05)*100)/100);
  if(a==='rs'){delete sl.pos[selK];setPos(selK,null);refreshPreview()}else setPos(selK,p);saveOnly()});
addEventListener('resize',()=>drawSel());
document.addEventListener('input',e=>{const t=e.target;if(!t.dataset.ev||!selK)return;const p=posOf(selK,true);p.v=p.v||{};p.v[t.dataset.ev]=t.value;BNHarvest.applyPos(elOf(selK),p);saveOnly()},true);
function refreshPreview(){clearTimeout(pT);pT=setTimeout(()=>{if(!pv)return;pv.set(D);const i=SEC().slides.findIndex(s=>s.id===openId);if(i>=0&&SEC().on!==false)pv.show(cur,i);else if(openMode)pv.opening();else pv.home();setTimeout(drawSel,60)},400)}
function mountPreview(){setTimeout(drawSel,80);const h=$('#pv');if(!h)return;if(BNHarvest.TALL)h.parentNode.style.aspectRatio='1920/1080';if(pv){pv.destroy();pv=null}pv=BNHarvest.mount(h,{preview:true,edit:true});pv.set(D);const i=SEC().slides.findIndex(s=>s.id===openId);if(i>=0)pv.show(cur,i);else if(openMode)pv.opening();else pv.home()}
function openFull(){const d=document.createElement('div');d.className='full';d.innerHTML='<div class="hostp"></div><button class="btn pri xx">✕ إغلاق المعاينة</button>';document.body.appendChild(d);
  const h=BNHarvest.mount($('.hostp',d));h.set(D);full=h;const kd=e=>{const dm=/^(Digit|Numpad)([0-9])$/.exec(e.code||'');if(dm){e.preventDefault();+dm[2]?h.nth(+dm[2]):h.home();return}if(e.key===' '||e.key==='PageDown'||e.key==='ArrowLeft'){e.preventDefault();e.shiftKey?h.prev():h.next()}else if(e.key==='PageUp'||e.key==='ArrowRight'){e.preventDefault();h.prev()}else if(e.key==='Escape'){h.home()}};
  document.addEventListener('keydown',kd);$('.xx',d).onclick=()=>{document.removeEventListener('keydown',kd);h.destroy();d.remove();full=null};try{d.requestFullscreen&&d.requestFullscreen().catch(()=>{})}catch(x){}}
/* ---------- forms ---------- */
const getK=k=>k.split('.').reduce((o,x)=>o==null?o:o[x],SEC());
function setK(k,v){const ks=k.split('.');let o=SEC();for(let i=0;i<ks.length-1;i++)o=o[ks[i]];o[ks[ks.length-1]]=v}
function F(label,k,o={}){const v=getK(k),val=v==null?'':v;return `<label class="f">${label}${o.ta?`<textarea data-k="${k}" rows="${o.rows||3}" placeholder="${esc(o.ph||'')}">${esc(val)}</textarea>`:`<input data-k="${k}" ${o.num?'data-num="1" inputmode="decimal"':''} value="${esc(val)}" placeholder="${esc(o.ph||'')}">`}</label>`}
function sideF(p){const v=getK(p+'.side')||'left';return `<label class="f">موقع المذيع في هذه الشريحة<div class="seg2"><button class="${v==='right'?'on':''}" data-a="side" data-k="${p}.side" data-v="right">يمين الشاشة</button><button class="${v==='left'?'on':''}" data-a="side" data-k="${p}.side" data-v="left">يسار الشاشة</button></div></label>`}
function imgF(k){const v=getK(k);return `<div class="img"><div class="th" style="${v?`background-image:url('${v}');border-style:solid`:''}">${v?'':'بلا صورة'}</div><div class="row"><button class="btn sm" data-a="img" data-k="${k}">🖼 ${v?'تغيير':'اختيار'} صورة</button>${v?`<button class="btn sm dn" data-a="imgdel" data-k="${k}">حذف</button>`:''}</div></div>`}
function body(s,i){const p=`slides.${i}`;let h='';
  if(s.type==='headline')h=`${F('العنوان',p+'.title',{ta:1,rows:2,ph:'مؤشرات الاستثمار ومشاريع التنمية 2026'})}${F('النص',p+'.body',{ta:1,rows:3})}${imgF(p+'.img')}<p class="hint">الصورة تظهر داخل القوس بإطار لون الملف.</p>`;
  if(s.type==='number')h=`${F('العنوان فوق الرقم',p+'.title',{ta:1,rows:2})}<div class="g2">${F('الرقم',p+'.value',{num:1})}${F('الوحدة بجانبه',p+'.unit',{ph:'مشروعًا'})}</div>${F('عدد الخانات العشرية',p+'.decimals',{num:1})}`;
  if(s.type==='map')h=`${F('العنوان',p+'.title',{ta:1,rows:2,ph:'مشاريع تنموية في مختلف المدن'})}<p class="hint">اختر مدينة أو المس الخريطة لإضافة نقطة، واسحب النقطة لتحريكها.</p>
    <select data-city="${i}"><option value="">＋ إضافة مدينة…</option>${M.cities.map(c=>`<option>${c.n}</option>`).join('')}</select>
    <div class="mapb" data-map="${i}"><svg viewBox="0 0 ${M.w} ${M.h}"><path class="ly" d="${M.libya}"/></svg>${(s.pins||[]).map((q,j)=>`<div class="pn" data-pin="${j}" style="left:${q.x*100}%;top:${q.y*100}%;--c:${DEF[cur].color}"><i></i>${q.n?`<span>${esc(q.n)}</span>`:''}</div>`).join('')}</div>
    ${(s.pins||[]).map((q,j)=>`<div class="item"><div class="row"><input data-k="${p}.pins.${j}.n" value="${esc(q.n)}" placeholder="اسم المكان" style="flex:1"><button class="btn sm dn" data-a="pindel" data-i="${i}" data-j="${j}">✕</button></div></div>`).join('')}`;
  if(s.type==='cards')h=`${(s.items||[]).map((c,j)=>`<div class="item"><div class="row" style="justify-content:space-between"><b>بطاقة ${j+1}</b><div class="sw">${CARDC.map((cc,k)=>`<button style="width:30px;height:36px;background:${BNHarvest.cardC(D,k).bg}" class="${(c.color==null?j:c.color)===k?'on':''}" data-a="cc" data-i="${i}" data-j="${j}" data-v="${k}"></button>`).join('')}</div></div>
      <input data-k="${p}.items.${j}.title" value="${esc(c.title)}" placeholder="العنوان (الطرق والجسور)"><input data-k="${p}.items.${j}.desc" value="${esc(c.desc)}" placeholder="الوصف (إنجاز 1,200 كم من الطرق)"></div>`).join('')}
    <div class="row">${(s.items||[]).length<3?`<button class="btn sm" data-a="itadd" data-i="${i}">＋ بطاقة</button>`:''}${(s.items||[]).length>1?`<button class="btn sm dn" data-a="itdel" data-i="${i}">− حذف آخر بطاقة</button>`:''}</div>
    <div class="g2">${F('عنوان شريط النسبة',p+'.barLabel',{ph:'نسبة إنجاز المشاريع'})}${F('النسبة %',p+'.barPct',{num:1})}</div>`;
  return h+sideF(p)+F('عنوان الشريط الجانبي (اختياري — بدل اسم الملف)',p+'.strip',{ph:'مثل: الإعمار والمشاريع'})}
function summary(s){if(s.type==='number')return (s.title||'رقم')+' — '+(s.value||0)+' '+(s.unit||'');if(s.type==='map')return (s.title||'خريطة')+` (${(s.pins||[]).length} نقاط)`;if(s.type==='cards')return (s.items||[]).map(c=>c.title).filter(Boolean).join(' · ')||'بطاقات';return s.title||'عنوان وصورة'}
/* ---------- views ---------- */
function renderLogin(){if(pv){pv.destroy();pv=null}
  app.innerHTML=`<div class="login"><div class="box"><div class="mk"></div><h2 style="font-size:22px">القصة الكاملة — موقع التحرير</h2><p class="hint">حصاد العام 2026 · تلفزيون بنغازي</p>
    ${Cloud.on?`<label class="f">كلمة مرور الفريق<input type="password" id="pw" autocomplete="current-password"></label><button class="btn pri" data-a="login">دخول</button><p class="hint" id="lerr"></p>`:'<p class="hint">لم يُضبط الاتصال بعد.</p>'}</div></div>`;
  const pw=$('#pw');pw&&pw.addEventListener('keydown',e=>{if(e.key==='Enter')login()})}
async function login(){const pw=$('#pw').value;if(!pw)return;$('#lerr').textContent='⏳ جارٍ الدخول…';
  try{await Cloud.auth.signInWithEmailAndPassword(CFG.teamEmail,pw)}catch(e){const c=String(e&&e.code||'');$('#lerr').textContent=/wrong-password|invalid-credential|invalid-login|user-not-found/.test(c)?'كلمة المرور غير صحيحة.':/network/.test(c)?'لا يوجد اتصال بالإنترنت.':'تعذّر الدخول: '+c}}
function render(){
  if(!user)return renderLogin();if(!D){app.innerHTML='<div class="login"><p>⏳</p></div>';return}
  const S=SEC(),d=DEF[cur];
  app.innerHTML=`<div class="top"><div class="in"><div class="mk"></div><div><h1>القصة الكاملة — موقع التحرير</h1><small>شاشة حصاد العام · تلفزيون بنغازي</small></div><span class="sp"></span><span class="st" id="st">${esc(status)}</span><button class="btn sm" data-a="logout">خروج</button></div></div>
  <div class="wrap">
    <div class="sec"><div class="box"><label class="f">العنوان العام<input data-title value="${esc(D.title)}"></label></div></div>
    <div class="sec"><h2>الملفات</h2><div class="chips">${DEF.map((x,i)=>{const s=D.sections[i];return `<button class="${i===cur?'on':''}" style="--c:${(((D.theme||{}).sec||{})[x.key]||{}).color||x.color};--t:${(((D.theme||{}).sec||{})[x.key]||{}).ink||x.ink}" data-a="sec" data-i="${i}"><small>الحصاد</small>${esc(s.name||x.name)}<small>${s.slides.length} ${s.on===false?'· مخفي':''}</small></button>`}).join('')}</div></div>
    ${designPanel()}
    <div class="lay">
      <div class="sec stick"><h2>المعاينة — كما ستظهر على الشاشة</h2><div class="prev"><div class="hostp" id="pv"></div><div id="selbox"><i></i></div><img id="guide" src="img/guide.png" alt="" style="${guideOn?'':'display:none'}"></div>
        <div class="edbar" id="edbar"></div>
        <div class="row" style="margin-top:10px"><button class="btn" data-a="full">⛶ معاينة كاملة من البداية</button><button class="btn ${guideOn?'pri':''}" data-a="guide">📐 دليل المقاسات</button><button class="btn" data-a="demo">🧪 محتوى تجريبي</button><button class="btn dn" data-a="clear">مسح الكل</button></div></div>
      <div class="sec"><h2 style="color:${d.color}">الحصاد ${esc(S.name)}</h2>
        <div class="box" style="margin-bottom:10px"><div class="g2"><label class="f">اسم الملف<input data-sname value="${esc(S.name)}"></label>
          <label class="f">على الشاشة<div class="seg2"><button class="${S.on!==false?'on':''}" data-a="on" data-v="1">ظاهر</button><button class="${S.on===false?'on':''}" data-a="on" data-v="0">مخفي</button></div></label></div></div>
        <div class="cards">${S.slides.map((s,i)=>`<div class="cd ${openId===s.id?'op':''}" id="cd-${s.id}"><div class="cdh"><span class="n" style="background:${d.color};color:${d.ink}">${i+1}</span><div class="t" data-a="tog" data-id="${s.id}"><b>${TYPES[s.type][0]} ${TYPES[s.type][1]} · المذيع ${s.side==='right'?'يمين':'يسار'}</b><span>${esc(summary(s))}</span></div>
          <button class="btn sm" data-a="up" data-i="${i}" ${i===0?'disabled':''}>▲</button><button class="btn sm" data-a="down" data-i="${i}" ${i===S.slides.length-1?'disabled':''}>▼</button><button class="btn sm dn" data-a="del" data-i="${i}">🗑</button></div>
          ${openId===s.id?`<div class="cdb">${body(s,i)}</div>`:''}</div>`).join('')}</div>
        <div class="sec"><h2>إضافة شريحة</h2><div class="add">${Object.keys(TYPES).map(t=>`<button data-a="add" data-t="${t}"><i>${TYPES[t][0]}</i>${TYPES[t][1]}</button>`).join('')}</div></div>
      </div>
    </div>
  </div>
  <div class="pub"><div class="in"><button class="btn pri" data-a="publish">📡 نشر إلى الشاشة</button></div></div>`;
  mountPreview();bindMaps()}
function bindMaps(){document.querySelectorAll('.mapb').forEach(mb=>{const i=+mb.dataset.map,s=SEC().slides[i];let drag=null,moved=false,x0,y0;
  mb.addEventListener('pointerdown',e=>{const p=e.target.closest('.pn');x0=e.clientX;y0=e.clientY;moved=false;drag=p?+p.dataset.pin:-1;if(p){mb.setPointerCapture(e.pointerId);e.preventDefault()}});
  mb.addEventListener('pointermove',e=>{if(drag==null||drag<0)return;if(Math.hypot(e.clientX-x0,e.clientY-y0)>5)moved=true;if(!moved)return;const r=mb.getBoundingClientRect(),q=s.pins[drag];
    q.x=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width));q.y=Math.max(0,Math.min(1,(e.clientY-r.top)/r.height));const el=mb.querySelector(`[data-pin="${drag}"]`);el.style.left=q.x*100+'%';el.style.top=q.y*100+'%'});
  mb.addEventListener('pointerup',e=>{if(drag>=0){if(moved)touch()}else if(drag===-1&&Math.hypot(e.clientX-x0,e.clientY-y0)<8){const r=mb.getBoundingClientRect();s.pins.push({n:'',x:(e.clientX-r.left)/r.width,y:(e.clientY-r.top)/r.height});touch();render()}drag=null})})}
/* ---------- events ---------- */
app.addEventListener('input',e=>{const t=e.target;
  if(t.dataset.title!==undefined){D.title=t.value;return touch()}
  if(t.dataset.sname!==undefined){SEC().name=t.value;return touch()}
  const k=t.dataset.k;if(!k)return;let v=t.value;if(t.dataset.num){v=v.replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[,،\s%]/g,'');v=v===''?'':(isNaN(+v)?v:+v)}
  setK(k,v);touch();const cd=t.closest('.cd');if(cd){const i=[...document.querySelectorAll('.cd')].indexOf(cd),sp=$('.cdh .t span',cd);if(sp&&SEC().slides[i])sp.textContent=summary(SEC().slides[i])}});
app.addEventListener('change',e=>{const t=e.target;if(t.dataset.city!==undefined){const c=M.cities.find(x=>x.n===t.value);if(!c)return;SEC().slides[+t.dataset.city].pins.push({n:c.n,x:c.x/M.w,y:c.y/M.h});touch();render()}});
app.addEventListener('click',async e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;
  if(a==='login')return login();
  if(!D)return;const S=SEC();
  if(a==='logout'){if(await ask('تسجيل الخروج؟'))Cloud.auth.signOut();return}
  if(a==='publish')return publish();
  if(a==='guide'){guideOn=!guideOn;try{localStorage.setItem('hv-guide',guideOn?'1':'0')}catch(x){}return render()}
  if(a==='full')return openFull();
  if(a==='demo'){if(!await ask('استبدال المسودة الحالية بالمحتوى التجريبي؟','استبدال'))return;D=BNHarvestDemo();openId=null;touch();return render()}
  if(a==='clear'){if(!await ask('مسح كل الشرائح من المسودة؟ (لا يتغير ما على الشاشة حتى تنشر)','مسح'))return;D=blank();openId=null;touch();return render()}
  if(a==='sec'){cur=+b.dataset.i;openId=null;return render()}
  if(a==='on'){S.on=b.dataset.v==='1';touch();return render()}
  if(a==='tog'){selK=null;openId=openId===b.dataset.id?null:b.dataset.id;render();const el=$('#cd-'+b.dataset.id);el&&el.scrollIntoView({block:'start',behavior:'smooth'});return}
  if(a==='add'){const s=newSlide(b.dataset.t);const last=S.slides[S.slides.length-1];if(last)s.side=last.side==='left'?'right':'left';S.slides.push(s);openId=s.id;touch();render();setTimeout(()=>{const el=$('#cd-'+s.id);el&&el.scrollIntoView({behavior:'smooth',block:'start'})},60);return}
  if(a==='up'||a==='down'){const i=+b.dataset.i,j=i+(a==='up'?-1:1);[S.slides[i],S.slides[j]]=[S.slides[j],S.slides[i]];touch();return render()}
  if(a==='del'){if(!await ask('حذف هذه الشريحة؟'))return;S.slides.splice(+b.dataset.i,1);touch();return render()}
  if(a==='side'){setK(b.dataset.k,b.dataset.v);touch();return render()}
  if(a==='img'){const v=await pickImage();if(v){setK(b.dataset.k,v);touch();render()}return}
  if(a==='imgdel'){setK(b.dataset.k,null);touch();return render()}
  if(a==='pindel'){S.slides[+b.dataset.i].pins.splice(+b.dataset.j,1);touch();return render()}
  if(a==='cc'){S.slides[+b.dataset.i].items[+b.dataset.j].color=+b.dataset.v;touch();return render()}
  if(a==='itadd'){const it=S.slides[+b.dataset.i].items;it.push({title:'',desc:'',color:it.length});touch();return render()}
  if(a==='itdel'){S.slides[+b.dataset.i].items.pop();touch();return render()}
});
addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=''}});
(async()=>{await KV.open();if(!Cloud.init(true))return renderLogin();renderLogin();
  Cloud.auth.onAuthStateChanged(u=>{user=u;if(!u){D=null;return renderLogin()}load()})})();
})();
