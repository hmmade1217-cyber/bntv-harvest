/* القصة الكاملة — موقع تحرير شاشة الحصاد. المسودة تُحفظ تلقائياً، والشاشة لا تتغير إلا عند «نشر إلى الشاشة». */
(function(){
'use strict';
const {CFG,KV,Cloud,fileToImage}=BNCore;
const $=(s,r=document)=>r.querySelector(s);
const app=$('#app');
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const M=window.LIBYA_MAP,DEF=BNHarvest.DEF,CARDC=BNHarvest.CARDC;
const TYPES={headline:['📰','عنوان وصورة'],platform:['📱','منصة (أرقام)'],post:['🔥','المنشور الأبرز'],totals:['📊','الحصيلة'],statement:['💬','افتتاحية / ختام'],trio:['🔢','ثلاثة أرقام'],journey:['🧭','رحلة / محطات'],tags:['🏷','رقم وقائمة'],number:['🔢','رقم كبير'],map:['📍','خريطة'],cards:['🗂','بطاقات ونسبة'],video:['🎬','فيديو (صورة تُستبدل بالفيديو في المونتاج)']};
const uid=()=>Math.random().toString(36).slice(2,10);
let D=null,user=null,cur=0,openId=null,status='',saveT=null,dirty=false,pv=null,full=null;
function toast(t,ms=2600){const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove('on'),ms)}
function setSt(t){status=t;const e=$('#st');if(e)e.textContent=t}
function ask(msg,yes='نعم'){return new Promise(r=>{const d=document.createElement('div');d.className='modal';d.innerHTML=`<div class="box"><p style="font-size:18px;font-weight:600">${esc(msg)}</p><div class="row"><button class="btn pri" data-y>${yes}</button><button class="btn" data-n>إلغاء</button></div></div>`;document.body.appendChild(d);
  d.onclick=e=>{if(e.target.closest('[data-y]')){d.remove();r(true)}else if(e.target.closest('[data-n]')||e.target===d){d.remove();r(false)}}})}
function pickImage(){return new Promise(r=>{const i=$('#pick');i.value='';i.onchange=async()=>{const f=i.files[0];if(!f)return r(null);toast('⏳ جارٍ تجهيز الصورة…');r(await fileToImage(f))};i.click()})}
function blank(){return {title:'حصاد العام 2026',sections:DEF.map(s=>({key:s.key,name:s.name,on:s.key!=='kharji',slides:[]}))}}
function newSlide(t){const b={id:uid(),type:t,side:'left',strip:''};
  const M=()=>({pre:'',value:'',decimals:0,unit:'',label:''});
  if(t==='platform')Object.assign(b,{name:'',tag:'',logo:null,main:M(),side:[Object.assign(M(),{kind:'num'}),Object.assign(M(),{kind:'num'})],months:[],monthsLabel:''});
  if(t==='post')Object.assign(b,{frame:'phone',kicker:'',title:'',value:'',decimals:0,unit:'',label:'',img:null});
  if(t==='totals')Object.assign(b,{a:M(),b:M(),routeLabel:'',route:'',ageFrom:'',ageTo:'',ageLabel:'',ageUnit:'سنة'});
  if(t==='trio')Object.assign(b,{kicker:'',items:[M(),M(),M()],note:''});
  if(t==='journey')Object.assign(b,{value:'',title:'',kicker:'',stops:'',note:''});
  if(t==='tags')Object.assign(b,{kicker:'',value:'',decimals:0,unit:'',label:'',tags:'',note:''});
  if(t==='statement')Object.assign(b,{kicker:'',title:'',body:'',quote:false,logo:false});
  if(t==='headline')Object.assign(b,{title:'',body:'',img:null});
  if(t==='number')Object.assign(b,{title:'',value:0,decimals:0,unit:''});
  if(t==='map')Object.assign(b,{title:'',pins:[]});
  if(t==='video')Object.assign(b,{img:null,title:'',full:'all'});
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
    D.sections=DEF.map((s,i)=>Object.assign({key:s.key,name:s.name,on:true,slides:[]},(D.sections||[])[i]||{}));parseHash();setSt('✓ متصل');if(dirty)touch()}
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
let dzOpen=false;let openMode=false;let cardMode=false;let guideOn=(()=>{try{return localStorage.getItem('hv-guide')!=='0'}catch(e){return true}})();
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
  <div class="box"><h3>ألوان الملفات</h3><div class="dzs">${DEF.map((x,i)=>{const c=Object.assign({},x,secCol(x));return `<button class="${i===cur?'on':''}" style="background:${c.color};color:${c.ink}" data-a="dzsec" data-i="${i}">${esc(D.sections[i].name||x.name)}</button>`}).join('')}</div><h3 style="color:${ss.color};margin-top:10px">ألوان ملف «${esc(D.sections[cur].name||d.name)}»</h3>
    <div class="cfs">${Object.keys(SL).map(k=>cf(SL[k],`data-ts="${k}"`,ss[k])).join('')}</div>
    <div class="row" style="margin-top:8px"><button class="btn sm dn" data-d="rsec">↺ إرجاع ألوان هذا الملف</button></div></div>
  <div class="box"><h3>ألوان البطاقات</h3>${CARDC.map((_,i)=>{const c=BNHarvest.cardC(D,i);return `<div class="cfs crd"><b style="background:${c.bg};color:${c.ink}">${i+1}</b>${Object.keys(CL).map(k=>cf(CL[k],`data-tc="${i}.${k}"`,c[k])).join('')}</div>`}).join('')}
    <div class="row" style="margin-top:8px"><button class="btn sm dn" data-d="rcards">↺ إرجاع ألوان البطاقات</button></div></div>
  <div class="box"><h3>أحجام الخطوط</h3><div class="ks">${BNHarvest.THK.map(k=>{const v=Math.round(((t.k||{})[k]||1)*100);return `<label class="kf"><span>${KL[k]}</span><input type="range" min="50" max="200" step="5" data-tk="${k}" value="${v}"><output>${v}%</output></label>`}).join('')}</div>
    <div class="row" style="margin-top:8px"><button class="btn sm dn" data-d="rk">↺ إرجاع الأحجام</button></div></div>
  <div class="row"><button class="btn dn" data-d="rall">↺ إرجاع التصميم الأصلي كله</button></div></details>`}
document.addEventListener('toggle',e=>{if(e.target.classList&&e.target.classList.contains('dz'))dzOpen=e.target.open},true);
document.addEventListener('input',e=>{const t=e.target;if(!D)return;let hit=true;if(t.dataset.tv||t.dataset.ts||t.dataset.tc||t.dataset.tk)snap();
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

/* ---------- element inspector: move, size, frame, text, colours — per slide or for all slides of the type ---------- */
const FONTS=[['','شاهين (الافتراضي)'],["'HVR'",'Readex Pro'],['Tahoma','Tahoma'],['Arial','Arial'],["'Times New Roman'",'Times']];
const WEIGHTS=[['','الافتراضي'],['300','خفيف'],['500','متوسط'],['700','عريض'],['900','أسود']];
const AL=[['','يمين'],['center','وسط'],['left','يسار']];
const px=(v,l,d,o={})=>Object.assign({v,l,d,u:'px'},o), nu=(v,l,d,o={})=>Object.assign({v,l,d,u:''},o), sel=(v,l,opts)=>({v,l,t:'sel',o:opts}), col=(v,l)=>({v,l,t:'col'});
const TEXT=(fs,fw,lh)=>({g:'النص',f:[px('--fs','حجم الخط',fs),sel('--ff','نوع الخط',FONTS),sel('--fw','الوزن',WEIGHTS),nu('--lh','تباعد السطور',lh,{st:.05}),sel('--ta','المحاذاة',AL)]});
const PLATE=(t,r,b,l,pr,pw)=>({g:'الفريم',f:[px('--pw','العرض',pw||''),px('--ph','الارتفاع الأدنى',0),px('--pr','استدارة الزوايا العلوية',pr),px('--prb','استدارة الزوايا السفلية',0),px('--ppt','الهامش الداخلي أعلى',t),px('--ppr','الهامش يمين',r),px('--ppb','الهامش أسفل',b),px('--ppl','الهامش يسار',l)]});
const TAB=(w,h,r,t)=>({g:'الشريط الأحمر أعلى الفريم',f:[px('--tbw','العرض',w),px('--tbh','الارتفاع',h),px('--tbr','البعد من اليمين',r),px('--tbt','البعد من الأعلى',t),px('--tbrad','الاستدارة',12),sel('--tbd','إظهار',[['','ظاهر'],['none','مخفي']])]});
const COLS=(...c)=>({g:'الألوان',f:c.map(([v,l])=>col(v,l))});
const CARD=(all)=>[{g:'البطاقة',f:[...(all?[px('--cgap','المسافة بين البطاقات',42)]:[]),px('--cw','العرض',302),px('--ch','الارتفاع',252),px('--crad','الاستدارة',68),px('--cpt','هامش أعلى',24),px('--cpr','هامش يمين',24),px('--cpb','هامش أسفل',24),px('--cpl','هامش يسار',24)]},
  {g:'المحتوى',f:[sel('--nod','ترقيم البطاقات',[['','مخفي'],['block','ظاهر']]),{v:'--cal',l:'المحاذاة الأفقية',t:'sel',o:[['','وسط'],['flex-start','يمين'],['flex-end','يسار']],also:{'flex-start':{'--ta':'right'},'flex-end':{'--ta':'left'},'':{'--ta':''}}},sel('--cjc','المحاذاة العمودية',[['','وسط'],['flex-start','أعلى'],['flex-end','أسفل']]),px('--cbt','المسافة بين الرقم والعنوان',21),px('--cg','المسافة بين العنوان والوصف',10)]},
  {g:'النص',f:[px('--fs','حجم العنوان',31.4),px('--fs2','حجم الوصف',27.4),sel('--ff','نوع الخط',FONTS),sel('--fw','وزن العنوان',WEIGHTS),nu('--lh','تباعد السطور',1.46,{st:.05})]}];
const REG={
  ht:{n:'فريم عنوان الخبر',g:[TEXT(51.3,700,1.47),PLATE(71,36,40,16,67,496),TAB(216,28,140,-14),COLS(['--txt','النص'],['--plate','الفريم'],['--tab','الشريط الأحمر'])]},
  hb:{n:'وصف الخبر',g:[{g:'المسافة',f:[px('--gap','المسافة بين الفريم والوصف',40)]},TEXT(29.7,700,1.41),COLS(['--txt','النص'])]},
  arch:{n:'قوس الصورة',g:[{g:'الشكل',f:[px('--aw','العرض',511),px('--ah','الارتفاع',784),px('--ar','استدارة القوس (أفقي)',256),px('--ary','استدارة القوس (عمودي)',275),px('--abw','سماكة الإطار',5),px('--agap','المسافة بين الإطار والصورة',14)]},COLS(['--acc','الإطار'])]},
  nt:{n:'فريم عنوان الرقم',g:[TEXT(48.8,700,1.45),PLATE(44,40,30,40,122,990),TAB(230,24,380,-12),COLS(['--txt','النص'],['--plate','الفريم'],['--tab','الشريط الأحمر'])]},
  nn:{n:'الرقم الكبير',g:[{g:'المسافة',f:[px('--ngap','المسافة من أسفل الفريم إلى أعلى الرقم',60,{min:0,max:200}),px('--ugap','المسافة بين الرقم والوحدة',34)]},{g:'النص',f:[px('--fs','حجم الرقم',335.7),sel('--ff','نوع الخط',FONTS),sel('--fw','الوزن',WEIGHTS)]},COLS(['--ncol','الرقم'])]},
  nu:{n:'وحدة القياس',g:[{g:'النص',f:[px('--fs','الحجم',76.2),sel('--ff','نوع الخط',FONTS),sel('--fw','الوزن',WEIGHTS),px('--ub','الرفع عن أسفل الرقم',96)]},COLS(['--ncol','اللون'])]},
  mt:{n:'فريم عنوان الخريطة',g:[TEXT(59.9,700,1.45),PLATE(39,43,21,30,82,420),TAB(206,26,107,-14),COLS(['--txt','النص'],['--plate','الفريم'],['--tab','الشريط الأحمر'])]},
  mp:{n:'الخريطة والنقاط',g:[{g:'الخريطة',f:[px('--mpl','البعد من اليسار',807),px('--mpt','البعد من الأعلى',238),px('--mpw','العرض',518),px('--mph','الارتفاع',504)]},
    {g:'تسميات المدن',f:[px('--pfs','حجم الخط',19.5),sel('--ff','نوع الخط',FONTS),sel('--fw','الوزن',WEIGHTS),px('--lbw','العرض الأدنى للفريم',104),px('--lbh','ارتفاع الفريم',31),px('--lbr','استدارة الفريم',14),px('--lbp','الهامش الجانبي',12),sel('--autosep','فصل الأسماء المتداخلة تلقائياً',[['','تشغيل'],['0','إيقاف']])]},
    {g:'النقاط',f:[nu('--pins','حجم النقطة',1,{st:.05}),nu('--rings','حجم الدوائر حولها',1,{st:.05})]},COLS(['--acc','الحدود والتسميات'],['--pinb','النقطة'],['--pintxt','أسماء المدن'])]},
  row:{n:'كل البطاقات',g:[...CARD(true),COLS(['--t','نص البطاقات'])]},
  bar:{n:'شريط النسبة',g:[{g:'الفريم',f:[px('--bw','العرض',990),px('--bh','الارتفاع',232),px('--br','استدارة الزوايا العلوية',66),px('--brb','استدارة الزوايا السفلية',0),px('--bgap','المسافة فوق الشريط',41.5),px('--bpt','هامش أعلى',44),px('--bpr','هامش يمين',54),px('--bpl','هامش يسار',54)]},
    {g:'مسار النسبة',f:[px('--tkh','السماكة',38),px('--tkr','الاستدارة',19),px('--tkg','المسافة عن العنوان',26)]},{g:'النص',f:[px('--fs','حجم العنوان',39.6),px('--fs2','حجم النسبة',46.3),sel('--ff','نوع الخط',FONTS),sel('--fw','الوزن',WEIGHTS)]},COLS(['--plate','الفريم'],['--txt','النص'],['--acc','التعبئة'],['--track','المسار'])]},
  'pf-h':{n:'رأس المنصة',g:[{g:'النص',f:[px('--fs','حجم اسم المنصة',56)]},COLS(['--plate','الفريم'],['--txt','النص'],['--acc','الشعار والوسم'],['--tab','الشريط الأحمر'])]},
  'pf-m':{n:'الرقم الرئيسي',g:[{g:'النص',f:[px('--fs','حجم الرقم',196)]},COLS(['--ncol','الرقم'],['--acc','الوحدة والأشهر'],['--txt','الوصف'])]},
  'pf-s0':{n:'البطاقة الجانبية 1',g:[{g:'النص',f:[px('--fs','حجم الرقم',76)]},COLS(['--plate','البطاقة'],['--acc','اللون المميز'])]},'pf-s1':{n:'البطاقة الجانبية 2',g:[{g:'النص',f:[px('--fs','حجم الرقم',76)]},COLS(['--plate','البطاقة'],['--acc','اللون المميز'])]},
  'po-d':{n:'إطار المنشور',g:[COLS(['--acc','الحافة وزر التشغيل'])]},'po-t':{n:'نص المنشور',g:[{g:'النص',f:[px('--fs','حجم العنوان',44)]},COLS(['--plate','الفريم'],['--txt','النص'],['--acc','اللون المميز'])]},
  'to-a':{n:'الرقم الأول',g:[{g:'النص',f:[px('--fs','حجم الرقم',138)]},COLS(['--plate','الفريم'],['--acc','الوحدة'])]},'to-b':{n:'الرقم الثاني',g:[{g:'النص',f:[px('--fs','حجم الرقم',138)]},COLS(['--plate','الفريم'],['--acc','الوحدة'])]},
  'to-r':{n:'الوصول',g:[COLS(['--acc','اللون المميز'],['--txt','النص'])]},'to-g':{n:'الفئة العمرية',g:[COLS(['--acc','اللون المميز'],['--txt','النص'])]},
  'st-i':{n:'أيقونات المنصات',g:[]},'tr-k':{n:'السطر الصغير',g:[COLS(['--acc','الخلفية'])]},'tr-0':{n:'الرقم 1',g:[{g:'النص',f:[px('--fs','حجم الرقم',138)]},COLS(['--plate','الفريم'],['--acc','الوحدة'])]},'tr-1':{n:'الرقم 2',g:[{g:'النص',f:[px('--fs','حجم الرقم',138)]},COLS(['--plate','الفريم'],['--acc','الوحدة'])]},'tr-2':{n:'الرقم 3',g:[{g:'النص',f:[px('--fs','حجم الرقم',138)]},COLS(['--plate','الفريم'],['--acc','الوحدة'])]},'tr-n':{n:'النص السفلي',g:[]},
  'jr-h':{n:'عنوان الرحلة',g:[{g:'النص',f:[px('--fs','حجم الرقم',150)]},COLS(['--plate','الفريم'],['--acc','الرقم'])]},'jr-t':{n:'مسار المحطات',g:[COLS(['--acc','اللون المميز'])]},'jr-n':{n:'النص السفلي',g:[]},
  'tg-m':{n:'الرقم',g:[{g:'النص',f:[px('--fs','حجم الرقم',230)]},COLS(['--acc','الوحدة'])]},'tg-c':{n:'القائمة',g:[COLS(['--acc','النقاط'])]},'st-k':{n:'السطر الصغير',g:[COLS(['--acc','الخلفية'])]},'st-t':{n:'النص الرئيسي',g:[{g:'النص',f:[px('--fs','الحجم',70),sel('--ff','نوع الخط',FONTS)]},COLS(['--txt','النص'])]},'st-b':{n:'النص الثاني',g:[{g:'النص',f:[px('--fs','الحجم',38)]},COLS(['--logo','النص'])]},'st-l':{n:'الشعار',g:[COLS(['--logo','الشعار'])]},
  vf:{n:'إطار الفيديو',g:[{g:'الإطار',f:[px('--vx','البعد من اليسار',362),px('--vy','البعد من الأعلى',216),px('--vw','العرض',935),px('--vh','الارتفاع',526),px('--vr','الاستدارة',46),px('--abw','سماكة الإطار',5)]},{g:'العنوان',f:[px('--fs','حجم الخط',40)]},COLS(['--acc','الإطار وزر التشغيل'])]},
  'sc-tile':{n:'بطاقة الملف',g:[COLS(['--c','البطاقة'],['--t','النص'])]},
  side:{n:'الشريط الجانبي',g:[COLS(['--sc','الشريط'],['--sct','النص'],['--sl','الحواف والشارة'])]},
  bn:{n:'الشعار',g:[COLS(['--logo','الشعار'])]},
  head:{n:'الشعار والعنوان (الشاشة الجانبية)',g:[COLS(['--logo','الشعار'],['--txt','النص'])]},
  'o-story':{n:'شعار الافتتاحية',g:[COLS(['--logo','الشعار'])]},'o-sub':{n:'عنوان الافتتاحية',g:[{g:'النص',f:[sel('--ff','نوع الخط',FONTS)]},COLS(['--logo','النص'])]},'o-strip':{n:'شريط الألوان',g:[]},
};
const regOf=k=>REG[k]||(/^c\d$/.test(k)?{n:'البطاقة '+(+k[1]+1),g:[...CARD(false),COLS(['--c','البطاقة'],['--t','النص'],['--bd','خلفية الرقم'])]}:/^pl-\d+$/.test(k)?{n:'تسمية '+(((curSlideRaw()||{}).pins||[])[+k.slice(3)]||{}).n,g:[COLS(['--acc','الفريم'],['--pintxt','النص'])]}:/^t-/.test(k)?{n:'مربع '+((DEF.find(d=>'t-'+d.key===k)||{}).name||''),g:[COLS(['--c','المربع'],['--t','النص'])]}:{n:k,g:[]});
const nmK=k=>regOf(k).n;
let selK=null,scope='slide',undo=[],lastSnap=0;
function showHomeView(){if(!pv)return;if(openMode)pv.opening();else if(cardMode){const i=DEF.findIndex((d,j)=>D.sections[j].on!==false&&D.sections[j].slides.length);pv.secCard(i<0?0:i)}else pv.home()}
const curSlideRaw=()=>D&&SEC().slides.find(s=>s.id===openId);
const onHome=()=>!SEC().slides.some(s=>s.id===openId);
/* where a change is written: the slide, all slides of its type, or the home/opening layout */
function target(){const sl=curSlideRaw();if(!sl){D.homeLayout=D.homeLayout||{};return D.homeLayout}
  if(scope==='type'){const T=TH();T.types=T.types||{};T.types[sl.type]=T.types[sl.type]||{};return {pos:T.types[sl.type],type:true}}return sl}
const curSlide=()=>D?target():null;
function elOf(k){if(!pv)return null;const r=pv.root;if(k==='bn')return r.querySelector('.bn');const v=[...r.querySelectorAll('.view:not(.out)')].pop();return v?v.querySelector(`[data-k="${k}"]`):null}
function posOf(k,make){const t=target();if(make){t.pos=t.pos||{};t.pos[k]=t.pos[k]||{x:0,y:0,s:1}}return t.pos&&t.pos[k]}
function merged(k){const sl=curSlideRaw();if(!sl)return (D.homeLayout&&D.homeLayout.pos||{})[k];const L=BNHarvest.layoutOf(D,sl);return L&&L.pos&&L.pos[k]}
function viewEl(){return pv&&[...pv.root.querySelectorAll('.view:not(.out)')].pop()}
function reapply(k){BNHarvest.applyPos(elOf(k),merged(k));BNHarvest.fixView(viewEl());drawSel()}
function snap(){const t=Date.now();if(t-lastSnap<700)return;lastSnap=t;undo.push(JSON.stringify(D));if(undo.length>60)undo.shift()}
function doUndo(){if(!undo.length)return toast('لا يوجد ما يمكن التراجع عنه');const sec=cur,oid=openId;D=JSON.parse(undo.pop());cur=sec;openId=oid;touch();render()}
function cleanP(k){const t=target(),p=t.pos&&t.pos[k];if(!p)return;if(p.v)Object.keys(p.v).forEach(x=>{if(p.v[x]===''||p.v[x]==null)delete p.v[x]});if(p.v&&!Object.keys(p.v).length)delete p.v;
  if(!p.x&&!p.y&&(p.s==null||p.s===1)&&!p.v&&!p.hide)delete t.pos[k]}
function fieldHTML(f,p){const vv=(p&&p.v)||{};let cur=vv[f.v];
  if(f.t==='sel')return `<label class="ip"><span>${f.l}</span><select data-iv="${f.v}">${f.o.map(([v,l])=>`<option value="${esc(v)}" ${String(cur||'')===v?'selected':''}>${l}</option>`).join('')}</select></label>`;
  if(f.t==='col'){const el=elOf(selK);const cs=el?getComputedStyle(el).getPropertyValue(f.v).trim():'';return `<label class="ip c"><input type="color" data-iv="${f.v}" value="${hex(cur||cs)}"><span>${f.l}</span></label>`}
  const n=cur!=null&&cur!==''?parseFloat(cur):'';return `<label class="ip"><span>${f.l}</span><input type="number" data-iv="${f.v}" data-u="${f.u}" step="${f.st||1}" ${f.min!=null?`min="${f.min}"`:''} ${f.max!=null?`max="${f.max}"`:''} value="${n}" placeholder="${f.d}"></label>`}
function drawSel(){const box=$('#selbox'),bar=$('#edbar');if(!box||!bar||!D)return;const slr=curSlideRaw(),home=!slr;
  const el=selK&&elOf(selK);
  if(el){const pr=box.parentNode.getBoundingClientRect(),r=el.getBoundingClientRect();const L=Math.max(0,r.left-pr.left),T=Math.max(0,r.top-pr.top),R=Math.min(pr.width,r.right-pr.left),B=Math.min(pr.height,r.bottom-pr.top);box.style.display='block';box.style.left=L+'px';box.style.top=T+'px';box.style.width=Math.max(0,R-L)+'px';box.style.height=Math.max(0,B-T)+'px'}else box.style.display='none';
  const v=viewEl(),keys=v?[...v.querySelectorAll('[data-k]')].map(e=>e.dataset.k):[];if(!home&&pv.root.querySelector('.bn'))keys.unshift('bn');
  const hidden=Object.keys((home?(D.homeLayout||{}).pos:(BNHarvest.layoutOf(D,slr)||{}).pos)||{}).filter(k=>{const m=home?D.homeLayout.pos[k]:merged(k);return m&&m.hide});
  const all=[...new Set([...keys,...hidden])];
  const top=`<div class="ib-top">${home?`<button class="btn sm ${openMode||cardMode?'':'pri'}" data-e="vhome">🏠 الرئيسية</button><button class="btn sm ${openMode?'pri':''}" data-e="vopen">🎬 الافتتاحية</button><button class="btn sm ${cardMode?'pri':''}" data-e="vcard">🟥 بطاقة الملف</button>`:
      `<span class="seg2 sc"><button class="${scope==='slide'?'on':''}" data-e="sc-slide">هذه الشريحة فقط</button><button class="${scope==='type'?'on':''}" data-e="sc-type">كل شرائح «${(TYPES[slr.type]||[])[1]||''}»</button></span>`}
    <select data-e="pick"><option value="">— اختر عنصراً —</option>${all.map(k=>`<option value="${k}" ${k===selK?'selected':''}>${nmK(k)}${hidden.includes(k)?' (محذوف)':''}</option>`).join('')}</select>
    <button class="btn sm" data-e="undo" title="Ctrl+Z">↶ تراجع</button>${(home?Object.keys((D.homeLayout||{}).pos||{}).length:Object.keys((target().pos)||{}).length)?'<button class="btn sm dn" data-e="all">↺ إعادة ضبط الكل</button>':''}</div>`;
  if(!selK){bar.innerHTML=top+`<p class="hint">✥ المس أي عنصر في المعاينة (أو اختره من القائمة) لتظهر خصائصه. اسحبه لتحريكه، واسحب المربع في زاويته لتكبيره.${home?(openMode?' — أنت تعدّل الافتتاحية.':' — أنت تعدّل الشاشة الرئيسية. لتعديل خبر افتح شريحته من القائمة.'):''}</p>`;return}
  const p=posOf(selK)||{},m=merged(selK)||{},R=regOf(selK);
  bar.innerHTML=top+`<div class="ib"><div class="ib-h"><b>✥ ${R.n}</b>${scope==='type'&&!home?'<small>(يطبَّق على كل الشرائح من هذا النوع)</small>':''}
      <button class="btn sm dn" data-e="${m.hide?'show':'hide'}" data-ek="${selK}">${m.hide?'↩ إظهار':'🗑 حذف'}</button><button class="btn sm" data-e="rs">↺ إرجاع العنصر</button></div>
    <div class="ig"><h4>الموضع والحجم</h4><div class="ips"><label class="ip"><span>أفقي X</span><input type="number" data-ip="x" value="${Math.round(p.x||0)}"></label><label class="ip"><span>عمودي Y</span><input type="number" data-ip="y" value="${Math.round(p.y||0)}"></label><label class="ip"><span>الحجم %</span><input type="number" data-ip="s" step="5" value="${Math.round((p.s||1)*100)}"></label></div></div>
    ${R.g.map(g=>`<div class="ig"><h4>${g.g}</h4><div class="ips">${g.f.map(f=>fieldHTML(f,p)).join('')}</div></div>`).join('')}</div>`}
function setPos(k,p){reapply(k)}
function saveOnly(){dirty=true;setSt('✎ تعديلات غير محفوظة');clearTimeout(saveT);saveT=setTimeout(push,1500)}
document.addEventListener('pointerdown',e=>{const host=e.target.closest('.prev');if(!host||!pv||!D)return;
  const handle=e.target.closest('#selbox i');let k=selK,el;
  if(!handle){el=e.target.closest('[data-k]')||(e.target.closest('.bn'));if(!el||!pv.root.contains(el)){selK=null;drawSel();return}k=el.classList.contains('bn')?'bn':el.dataset.k;selK=k}
  el=elOf(k);if(!el)return;e.preventDefault();snap();
  const sc=pv.root.getBoundingClientRect().width/2304,p=posOf(k,true),p0={...p,s:p.s||1},x0=e.clientX,y0=e.clientY;
  const r=el.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,d0=Math.hypot(x0-cx,y0-cy)||1;let moved=false;
  const mv=ev=>{moved=true;if(handle){p.s=Math.max(.2,Math.min(4,Math.round(p0.s*Math.hypot(ev.clientX-cx,ev.clientY-cy)/d0*100)/100))}else{p.x=p0.x+(ev.clientX-x0)/sc;p.y=p0.y+(ev.clientY-y0)/sc}BNHarvest.applyPos(el,merged(k));drawSelBox()};
  const up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);p.x=Math.round(p.x||0);p.y=Math.round(p.y||0);cleanP(k);if(moved){saveOnly();if(scope==='type')refreshPreview()}reapply(k)};
  addEventListener('pointermove',mv);addEventListener('pointerup',up);drawSel()},true);
function drawSelBox(){const box=$('#selbox'),el=selK&&elOf(selK);if(!box||!el)return;const pr=box.parentNode.getBoundingClientRect(),r=el.getBoundingClientRect();const L=Math.max(0,r.left-pr.left),T=Math.max(0,r.top-pr.top),R=Math.min(pr.width,r.right-pr.left),B=Math.min(pr.height,r.bottom-pr.top);box.style.left=L+'px';box.style.top=T+'px';box.style.width=Math.max(0,R-L)+'px';box.style.height=Math.max(0,B-T)+'px'}
document.addEventListener('click',e=>{const b=e.target.closest('[data-e]');if(!b||!D||b.tagName==='SELECT')return;const a=b.dataset.e;
  if(a==='vhome'||a==='vopen'||a==='vcard'){openMode=a==='vopen';cardMode=a==='vcard';selK=null;if(pv){showHomeView()}return setTimeout(drawSel,60)}
  if(a==='sc-slide'||a==='sc-type'){scope=a.slice(3);return drawSel()}
  if(a==='undo')return doUndo();
  const t=target();snap();
  if(a==='all'){if(curSlideRaw()&&scope==='type'){const T=TH();T.types=T.types||{};T.types[curSlideRaw().type]={}}else t.pos={};if(onHome())D.homeLayout={pos:{}};selK=null;saveOnly();refreshPreview();return drawSel()}
  if(a==='show'){const k=b.dataset.ek;const p=posOf(k);if(p){delete p.hide;cleanP(k)}if(merged(k)&&merged(k).hide){const q=posOf(k,true);q.hide=false}saveOnly();refreshPreview();return}
  if(!selK)return;
  if(a==='hide'){const p=posOf(selK,true);p.hide=true;saveOnly();reapply(selK);return}
  if(a==='rs'){if(t.pos)delete t.pos[selK];saveOnly();refreshPreview();return}});
document.addEventListener('change',e=>{const t=e.target;if(t.dataset.e==='pick'){selK=t.value||null;drawSel();const el=selK&&elOf(selK);el&&el.scrollIntoView&&0}});
document.addEventListener('input',e=>{const t=e.target;if(!D||!selK)return;
  if(t.dataset.ip){snap();const p=posOf(selK,true);const v=parseFloat(t.value)||0;if(t.dataset.ip==='s')p.s=Math.max(.2,v/100)||1;else p[t.dataset.ip]=v;cleanP(selK);reapply(selK);saveOnly();if(scope==='type')refreshPreview();return}
  if(t.dataset.iv){snap();const p=posOf(selK,true);p.v=p.v||{};const f=t.dataset.iv;let val=t.value;
    if(t.type==='number')val=val===''?'':val+(t.dataset.u||'');p.v[f]=val;
    const R=regOf(selK);R.g.forEach(g=>g.f.forEach(ff=>{if(ff.v===f&&ff.also){const x=ff.also[val]||{};Object.keys(x).forEach(k=>p.v[k]=x[k])}}));
    cleanP(selK);BNHarvest.applyPos(elOf(selK),merged(selK));BNHarvest.fixView(viewEl());drawSelBox();saveOnly();if(scope==='type')refreshPreview()}},true);
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)){e.preventDefault();doUndo()}});
addEventListener('resize',()=>drawSel());
function refreshPreview(){clearTimeout(pT);pT=setTimeout(()=>{if(!pv)return;pv.set(D);const i=SEC().slides.findIndex(s=>s.id===openId);if(i>=0&&SEC().on!==false)pv.show(cur,i);else showHomeView();setTimeout(drawSel,60)},400)}
function mountPreview(){setTimeout(drawSel,80);const h=$('#pv');if(!h)return;if(BNHarvest.TALL)h.parentNode.style.aspectRatio='1920/1080';if(pv){pv.destroy();pv=null}pv=BNHarvest.mount(h,{preview:true,edit:true});pv.set(D);const i=SEC().slides.findIndex(s=>s.id===openId);if(i>=0)pv.show(cur,i);else showHomeView()}
function openFull(){const d=document.createElement('div');d.className='full';d.innerHTML='<div class="hostp"></div><button class="btn pri xx">✕ إغلاق المعاينة</button>';document.body.appendChild(d);
  const h=BNHarvest.mount($('.hostp',d));h.set(D);full=h;const kd=e=>{const dm=/^(Digit|Numpad)([0-9])$/.exec(e.code||'');if(dm){e.preventDefault();+dm[2]?h.nth(+dm[2]):h.home();return}if(e.key===' '||e.key==='PageDown'||e.key==='ArrowLeft'){e.preventDefault();e.shiftKey?h.prev():h.next()}else if(e.key==='PageUp'||e.key==='ArrowRight'){e.preventDefault();h.prev()}else if(e.key==='Escape'){h.home()}};
  document.addEventListener('keydown',kd);$('.xx',d).onclick=()=>{document.removeEventListener('keydown',kd);h.destroy();d.remove();full=null};try{d.requestFullscreen&&d.requestFullscreen().catch(()=>{})}catch(x){}}
/* ---------- forms ---------- */
const getK=k=>k.split('.').reduce((o,x)=>o==null?o:o[x],SEC());
function setK(k,v){const ks=k.split('.');let o=SEC();for(let i=0;i<ks.length-1;i++)o=o[ks[i]];o[ks[ks.length-1]]=v}
function F(label,k,o={}){const v=getK(k),val=v==null?'':v;return `<label class="f">${label}${o.ta?`<textarea data-k="${k}" rows="${o.rows||3}" placeholder="${esc(o.ph||'')}">${esc(val)}</textarea>`:`<input data-k="${k}" ${o.num?'data-num="1" inputmode="decimal"':''} value="${esc(val)}" placeholder="${esc(o.ph||'')}">`}</label>`}
function sideF(p){const v=getK(p+'.side')||'left';return `<label class="f">موقع المذيع في هذه الشريحة<div class="seg2"><button class="${v==='right'?'on':''}" data-a="side" data-k="${p}.side" data-v="right">يمين الشاشة</button><button class="${v==='left'?'on':''}" data-a="side" data-k="${p}.side" data-v="left">يسار الشاشة</button></div></label>`}
function imgF(k){const v=getK(k);return `<div class="img"><div class="th" style="${v?`background-image:url('${v}');border-style:solid`:''}">${v?'':'بلا صورة'}</div><div class="row"><button class="btn sm" data-a="img" data-k="${k}">🖼 ${v?'تغيير':'اختيار'} صورة</button>${v?`<button class="btn sm dn" data-a="imgdel" data-k="${k}">حذف</button>`:''}</div></div>`}
const SOCSEL=(path,v)=>{const S=window.BNSocial||{};return `<label class="f">أيقونة المنصة<select data-k="${path}"><option value="">— بلا أيقونة —</option>${Object.keys(S).map(k=>`<option value="${k}" ${v===k?'selected':''}>${S[k].n}</option>`).join('')}</select></label>`};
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
  const MF=(k,lab)=>`<div class="item"><b>${lab}</b><div class="g2">${F('قبل الرقم (مثل: أكثر من)',k+'.pre')}${F('الرقم',k+'.value',{num:1})}</div><div class="g2">${F('الوحدة (مليون / ألف …)',k+'.unit')}${F('الوصف (مشاهدة / متابع …)',k+'.label')}</div>${F('خانات عشرية',k+'.decimals',{num:1})}</div>`;
  if(s.type==='platform'){s.side=s.side||[];while(s.side.length<2)s.side.push({kind:'num',pre:'',value:'',unit:'',label:''});const mo=(s.months||[]).map(Number);
    h=`<div class="g2">${F('اسم المنصة',p+'.name',{ph:'فيسبوك'})}${F('وسم صغير (اختياري)',p+'.tag',{ph:'المنافسة اليومية'})}</div>
    ${SOCSEL(p+'.icon',s.icon)}<label class="f">أو ارفع شعاراً خاصاً (يُغني عن الأيقونة)</label>${imgF(p+'.logo')}
    ${MF(p+'.main','الرقم الرئيسي')}
    ${[0,1].map(j=>`<div class="item"><div class="row" style="justify-content:space-between"><b>بطاقة جانبية ${j+1}</b><div class="seg2" style="max-width:260px"><button class="${(s.side[j].kind||'num')==='num'?'on':''}" data-a="pkind" data-i="${i}" data-j="${j}" data-v="num">رقم</button><button class="${s.side[j].kind==='ring'?'on':''}" data-a="pkind" data-i="${i}" data-j="${j}" data-v="ring">دائرة نسبة %</button></div></div>
      <div class="g2">${s.side[j].kind==='ring'?'':F('قبل الرقم',p+'.side.'+j+'.pre')}${F(s.side[j].kind==='ring'?'النسبة %':'الرقم',p+'.side.'+j+'.value',{num:1})}</div><div class="g2">${s.side[j].kind==='ring'?'':F('الوحدة',p+'.side.'+j+'.unit')}${F('الوصف',p+'.side.'+j+'.label')}</div></div>`).join('')}
    <div class="item"><b>أشهر الذروة (اختياري)</b><div class="row" style="flex-wrap:wrap;gap:6px">${['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'].map((m,j)=>`<button class="btn sm ${mo.includes(j+1)?'pri':''}" data-a="pmon" data-i="${i}" data-v="${j+1}">${m}</button>`).join('')}</div>${F('نص تحت الأشهر',p+'.monthsLabel',{ph:'ذروة التفاعل: مارس ويوليو'})}</div>`}
  if(s.type==='post')h=`${imgF(p+'.img')}
    <label class="f">شكل الإطار<div class="seg2"><button class="${(s.frame||'phone')==='phone'?'on':''}" data-a="pframe" data-i="${i}" data-v="phone">هاتف (عمودي)</button><button class="${s.frame==='wide'?'on':''}" data-a="pframe" data-i="${i}" data-v="wide">شاشة (عريض)</button></div></label>
    ${SOCSEL(p+'.icon',s.icon)}${F('السطر الصغير',p+'.kicker',{ph:'تيك توك · الأعلى مشاهدة'})}${F('العنوان',p+'.title',{ta:1,rows:2})}
    <div class="g2">${F('الرقم',p+'.value',{num:1})}${F('الوحدة',p+'.unit',{ph:'ألف'})}</div>${F('الوصف',p+'.label',{ph:'مشاهدة'})}`;
  if(s.type==='totals')h=`${MF(p+'.a','الرقم الأول')}${MF(p+'.b','الرقم الثاني')}
    <div class="item"><b>الوصول</b>${F('العنوان الصغير',p+'.routeLabel',{ph:'الوصول'})}${F('المحطات (افصل بينها بـ | )',p+'.route',{ph:'بنغازي|طرابلس|العواصم العربية'})}</div>
    <div class="item"><b>الفئة العمرية</b>${F('العنوان الصغير',p+'.ageLabel',{ph:'الفئة الأكثر متابعة: الشباب'})}<div class="g2">${F('من',p+'.ageFrom',{num:1})}${F('إلى',p+'.ageTo',{num:1})}</div></div>`;
  if(s.type==='statement')h=`${F('السطر الصغير (اختياري)',p+'.kicker',{ph:'منذ فبراير 2026'})}${F('النص الرئيسي',p+'.title',{ta:1,rows:3})}${F('النص الثاني',p+'.body',{ta:1,rows:2})}
    <div class="row"><button class="btn sm ${s.quote?'pri':''}" data-a="stq" data-i="${i}">” علامة اقتباس</button><button class="btn sm ${s.logo?'pri':''}" data-a="stl" data-i="${i}">شعار «القصة الكاملة» تحت النص</button></div>
    <label class="f">أيقونات المنصات فوق النص</label><div class="row" style="flex-wrap:wrap;gap:6px">${Object.keys(window.BNSocial||{}).map(k=>`<button class="btn sm ${(s.icons||[]).includes(k)?'pri':''}" data-a="sticon" data-i="${i}" data-v="${k}">${BNSocial[k].n}</button>`).join('')}</div>`;
  if(s.type==='trio'){s.items=s.items||[];while(s.items.length<3)s.items.push({pre:'',value:'',unit:'',label:''});
    h=`${F('السطر الصغير (اختياري)',p+'.kicker',{ph:'الرياضة في 2026'})}${[0,1,2].map(j=>MF(p+'.items.'+j,'الرقم '+(j+1))).join('')}${F('نص تحت الأرقام (اختياري)',p+'.note')}`}
  if(s.type==='journey')h=`<div class="g2">${F('الرقم (اختياري)',p+'.value',{num:1})}${F('العنوان',p+'.title',{ph:'محطات خارجية'})}</div>${F('السطر الصغير',p+'.kicker')}
    ${F('المحطات — كل محطة في سطر: الاسم | الوصف (الأخيرة تُبرز)',p+'.stops',{ta:1,rows:6,ph:'بنغازي | الانطلاق\nرادس | تونس'})}${F('نص تحت المسار',p+'.note')}`;
  if(s.type==='tags')h=`${F('السطر الصغير',p+'.kicker')}<div class="g2">${F('الرقم',p+'.value',{num:1})}${F('الوحدة',p+'.unit',{ta:1,rows:2})}</div>${F('الوصف',p+'.label',{ta:1,rows:2})}
    ${F('القائمة (افصل بينها بـ | )',p+'.tags',{ph:'ليبيا|مصر|تونس'})}${F('نص تحت القائمة',p+'.note')}`;
  if(s.type==='video')h=`${imgF(p+'.img')}<p class="hint">على الشاشة تظهر الصورة داخل إطار مع زر تشغيل. الضغطة التالية (المسطرة) تكبّرها إلى ملء الشاشة. هذه اللقطة هي التي يُلصق فوقها الفيديو الجاهز في المونتاج، والضغطة بعدها تنتقل إلى الملف التالي.</p>
    ${F('عنوان صغير على الصورة (اختياري)',p+'.title',{ph:'مثل: شاهد التقرير'})}
    <label class="f">عند التكبير تملأ الصورة<div class="seg2"><button class="${(s.full||'all')==='all'?'on':''}" data-a="vfull" data-i="${i}" data-v="all">الشاشة كاملة</button><button class="${s.full==='front'?'on':''}" data-a="vfull" data-i="${i}" data-v="front">الواجهة الأمامية فقط</button></div></label>`;
  return h+sideF(p)+F('عنوان الشريط الجانبي (اختياري — بدل اسم الملف)',p+'.strip',{ph:'مثل: الإعمار والمشاريع'})}
function summary(s){if(s.type==='trio')return (s.items||[]).map(x=>(x.value||'')+' '+(x.label||'')).join(' · ');if(s.type==='journey')return (s.value?s.value+' ':'')+(s.title||'محطات');if(s.type==='tags')return (s.value||'')+' '+String(s.unit||'').replace(/\n/g,' ')+' — '+String(s.tags||'').replace(/\|/g,'، ');if(s.type==='platform')return (s.name||'منصة')+' — '+((s.main||{}).value||'')+' '+((s.main||{}).unit||'')+' '+((s.main||{}).label||'');if(s.type==='post')return (s.title||'منشور').replace(/\n/g,' ')+(s.value!==''&&s.value!=null?' — '+s.value+' '+(s.unit||''):'');if(s.type==='totals')return 'الحصيلة — '+((s.a||{}).value||'')+' '+((s.a||{}).unit||'')+' · '+((s.b||{}).value||'')+' '+((s.b||{}).unit||'');if(s.type==='statement')return (s.title||'نص').replace(/\n/g,' ');if(s.type==='video')return 'فيديو'+(s.title?': '+s.title:'')+(s.img?'':' — بلا صورة بعد');if(s.type==='number')return (s.title||'رقم')+' — '+(s.value||0)+' '+(s.unit||'');if(s.type==='map')return (s.title||'خريطة')+` (${(s.pins||[]).length} نقاط)`;if(s.type==='cards')return (s.items||[]).map(c=>c.title).filter(Boolean).join(' · ')||'بطاقات';return s.title||'عنوان وصورة'}
/* ---------- views ---------- */
function renderLogin(){if(pv){pv.destroy();pv=null}
  app.innerHTML=`<div class="login"><div class="box"><div class="mk"></div><h2 style="font-size:22px">القصة الكاملة — موقع التحرير</h2><p class="hint">حصاد العام 2026 · تلفزيون بنغازي</p>
    ${Cloud.on?`<label class="f">كلمة مرور الفريق<input type="password" id="pw" autocomplete="current-password"></label><button class="btn pri" data-a="login">دخول</button><p class="hint" id="lerr"></p>`:'<p class="hint">لم يُضبط الاتصال بعد.</p>'}</div></div>`;
  const pw=$('#pw');pw&&pw.addEventListener('keydown',e=>{if(e.key==='Enter')login()})}
async function login(){const pw=$('#pw').value;if(!pw)return;$('#lerr').textContent='⏳ جارٍ الدخول…';
  try{await Cloud.auth.signInWithEmailAndPassword(CFG.teamEmail,pw)}catch(e){const c=String(e&&e.code||'');$('#lerr').textContent=/wrong-password|invalid-credential|invalid-login|user-not-found/.test(c)?'كلمة المرور غير صحيحة.':/network/.test(c)?'لا يوجد اتصال بالإنترنت.':'تعذّر الدخول: '+c}}
/* pages: all files → one file (its slides only) · home/opening screens · design */
let page='files';
function parseHash(){const h=decodeURIComponent(location.hash.slice(1));if(h.indexOf('sec-')===0){const i=DEF.findIndex(d=>d.key===h.slice(4));if(i>=0){if(cur!==i)openId=null;cur=i;page='sec';if(!openId&&D&&D.sections[i].slides[0])openId=D.sections[i].slides[0].id;return}}
  page=h==='design'?'design':h==='screens'?'screens':'files';if(page!=='sec')openId=null}
addEventListener('hashchange',()=>{parseHash();selK=null;render();scrollTo(0,0)});
const goPage=h=>{if(location.hash==='#'+h||(h===''&&!location.hash)){parseHash();render()}else location.hash=h};
const secCol=x=>(((D.theme||{}).sec||{})[x.key]||{});
function topBar(){return `<div class="top"><div class="in"><div class="mk"></div><div><h1>القصة الكاملة — موقع التحرير</h1><small>شاشة حصاد العام · تلفزيون بنغازي</small></div><span class="sp"></span><span class="st" id="st">${esc(status)}</span><button class="btn sm" data-a="logout">خروج</button></div></div>${navMenu()}`}
const pubBar=()=>`<div class="pub"><div class="in"><button class="btn pri" data-a="publish">📡 نشر إلى الشاشة</button></div></div>`;
function previewBox(extra){return `<div class="sec stick"><h2>المعاينة — كما ستظهر على الشاشة</h2><div class="prev"><div class="hostp" id="pv"></div><div id="selbox"><i></i></div><img id="guide" src="img/guide.png" alt="" style="${guideOn?'':'display:none'}"></div>
        <div class="edbar" id="edbar"></div>
        <div class="row" style="margin-top:10px"><button class="btn" data-a="full">⛶ معاينة كاملة من البداية</button><button class="btn ${guideOn?'pri':''}" data-a="guide">📐 دليل المقاسات</button>${extra||''}</div></div>`}
function crumb(title,color){return `<div class="crumb"><h2 style="${color?`color:${color}`:''}">${title}</h2></div>`}
function navMenu(){const it=(h,act,lab,st)=>`<button class="${act?'on':''}" data-a="nav" data-h="${h}" ${st?`style="${st}"`:''}>${lab}</button>`;
  return `<nav class="nav"><div class="in">${it('',page==='files','📝 العنوان العام')}<span class="nsep"></span>
    ${DEF.map((x,i)=>{const c=Object.assign({},x,secCol(x)),s=D.sections[i],on=page==='sec'&&cur===i;return it('sec-'+x.key,on,`<i style="background:${c.color}"></i>${esc(s.name||x.name)}<small>${s.slides.length}</small>`,on?`background:${c.color};color:${c.ink}`:'')}).join('')}
    <span class="nsep"></span>${it('screens',page==='screens','🏠 الرئيسية والافتتاحية')}${it('design',page==='design','🎨 التصميم العام')}</div></nav>`}
function render(){
  if(!user)return renderLogin();if(!D){app.innerHTML='<div class="login"><p>⏳</p></div>';return}
  if(page==='files'){
    app.innerHTML=topBar()+`<div class="wrap">
      <div class="sec"><div class="box"><label class="f">العنوان العام (لا يظهر على الشاشة)<input data-title value="${esc(D.title)}"></label></div></div>
      <div class="sec"><h2>نظرة عامة على الملفات — أو اختر ملفاً من القائمة أعلاه</h2><div class="files">${DEF.map((x,i)=>{const s=D.sections[i],c=Object.assign({},x,secCol(x));
        return `<button class="fc ${s.on===false?'off':''}" style="--c:${c.color};--t:${c.ink}" data-a="open-sec" data-k="${x.key}"><small>${esc(s.pre!=null?s.pre:(x.pre!=null?x.pre:'الحصاد'))}</small><b>${esc(s.name||x.name)}</b>
          <span class="cnt">${s.slides.length?s.slides.length+' شريحة':'لا توجد شرائح بعد'}${s.on===false?' · مخفي عن الشاشة':''}</span>
          <ul>${s.slides.slice(0,3).map(sl=>`<li>${TYPES[sl.type][0]} ${esc(summary(sl)).slice(0,46)}</li>`).join('')}${s.slides.length>3?`<li>… و${s.slides.length-3} أخرى</li>`:''}</ul></button>`}).join('')}</div></div>
      <div class="sec"><h2>الشاشة والتصميم</h2><div class="files tools">
        <button class="fc tl" data-a="open-page" data-p="screens"><i>🏠</i><b>الرئيسية والافتتاحية</b><span class="cnt">ترتيب ومقاسات وألوان عناصر الشاشتين</span></button>
        <button class="fc tl" data-a="open-page" data-p="design"><i>🎨</i><b>التصميم العام</b><span class="cnt">الألوان والخطوط والخلفية لكل الشاشة</span></button></div>
        <div class="row" style="margin-top:12px"><button class="btn" data-a="full">⛶ معاينة كاملة من البداية</button><button class="btn" data-a="demo">🧪 محتوى تجريبي</button><button class="btn dn" data-a="clear">مسح الكل</button></div></div>
    </div>`+pubBar();
    if(pv){pv.destroy();pv=null}return}
  if(page==='design'){dzOpen=true;
    app.innerHTML=topBar()+`<div class="wrap">${crumb('🎨 التصميم العام')}<div class="lay"><div>${designPanel()}</div>${previewBox()}</div></div>`+pubBar();
    mountPreview();return}
  if(page==='screens'){
    app.innerHTML=topBar()+`<div class="wrap">${crumb('🏠 الرئيسية والافتتاحية')}<p class="hint">المس أي عنصر في المعاينة لتعديل مكانه وحجمه وألوانه. بدّل بين الشاشتين من الأزرار تحت المعاينة.</p><div class="lay one">${previewBox()}</div></div>`+pubBar();
    mountPreview();return}
  const S=SEC(),d=Object.assign({},DEF[cur],secCol(DEF[cur]));
  app.innerHTML=topBar()+`<div class="wrap">
    ${crumb(esc(((S.pre!=null?S.pre:(d.pre!=null?d.pre:'الحصاد'))+' '+S.name).trim()),d.color)}
    <div class="lay">
      ${previewBox()}
      <div class="sec">
        <div class="box" style="margin-bottom:10px"><div class="g2"><label class="f">اسم الملف<input data-sname value="${esc(S.name)}"></label><label class="f">النص الصغير فوق الاسم<input data-spre value="${esc(S.pre!=null?S.pre:(DEF[cur].pre!=null?DEF[cur].pre:'الحصاد'))}" placeholder="بلا نص"></label>
          <label class="f">على الشاشة<div class="seg2"><button class="${S.on!==false?'on':''}" data-a="on" data-v="1">ظاهر</button><button class="${S.on===false?'on':''}" data-a="on" data-v="0">مخفي</button></div></label></div></div>
        <div class="row" style="justify-content:space-between;align-items:center"><h2>الشرائح (${S.slides.length})</h2><button class="btn ${S.slides.length?'sm':'pri'}" data-a="secdemo">📥 تعبئة هذا الملف بالمحتوى الجاهز</button></div>
        <div class="cards">${S.slides.length?'':'<p class="hint">لا توجد شرائح في هذا الملف بعد — أضف أول شريحة من الأسفل.</p>'}${S.slides.map((s,i)=>`<div class="cd ${openId===s.id?'op':''}" id="cd-${s.id}"><div class="cdh"><span class="n" style="background:${d.color};color:${d.ink}">${i+1}</span><div class="t" data-a="tog" data-id="${s.id}"><b>${TYPES[s.type][0]} ${TYPES[s.type][1]} · المذيع ${s.side==='right'?'يمين':'يسار'}</b><span>${esc(summary(s))}</span></div>
          <button class="btn sm" data-a="up" data-i="${i}" ${i===0?'disabled':''}>▲</button><button class="btn sm" data-a="down" data-i="${i}" ${i===S.slides.length-1?'disabled':''}>▼</button><button class="btn sm dn" data-a="del" data-i="${i}">🗑</button></div>
          ${openId===s.id?`<div class="cdb">${body(s,i)}</div>`:''}</div>`).join('')}</div>
        <div class="sec"><h2>إضافة شريحة إلى «${esc(S.name)}»</h2><div class="add">${Object.keys(TYPES).map(t=>`<button data-a="add" data-t="${t}"><i>${TYPES[t][0]}</i>${TYPES[t][1]}</button>`).join('')}</div></div>
      </div>
    </div>
  </div>`+pubBar();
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
  if(t.dataset.spre!==undefined){SEC().pre=t.value;return touch()}
  const k=t.dataset.k;if(!k)return;let v=t.value;if(t.dataset.num){v=v.replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[,،\s%]/g,'');v=v===''?'':(isNaN(+v)?v:+v)}
  setK(k,v);touch();const cd=t.closest('.cd');if(cd){const i=[...document.querySelectorAll('.cd')].indexOf(cd),sp=$('.cdh .t span',cd);if(sp&&SEC().slides[i])sp.textContent=summary(SEC().slides[i])}});
app.addEventListener('change',e=>{const t=e.target;if(t.dataset.city!==undefined){const c=M.cities.find(x=>x.n===t.value);if(!c)return;SEC().slides[+t.dataset.city].pins.push({n:c.n,x:c.x/M.w,y:c.y/M.h});touch();render()}});
app.addEventListener('click',async e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;
  if(a==='login')return login();
  if(a==='dzsec'){cur=+b.dataset.i;return render()}
  if(a==='open-sec'){return goPage('sec-'+b.dataset.k)}
  if(a==='open-page'){return goPage(b.dataset.p)}
  if(a==='back'){return goPage('')}
  if(a==='nav'){return goPage(b.dataset.h)}
  if(!D)return;const S=SEC();
  if(a==='logout'){if(await ask('تسجيل الخروج؟'))Cloud.auth.signOut();return}
  if(a==='publish')return publish();
  if(a==='guide'){guideOn=!guideOn;try{localStorage.setItem('hv-guide',guideOn?'1':'0')}catch(x){}return render()}
  if(a==='full')return openFull();
  if(a==='secdemo'){const dm=BNHarvestDemo(),src=(dm.sections||[]).find(x=>x.key===DEF[cur].key);if(!src||!src.slides.length)return toast('لا يوجد محتوى جاهز لهذا الملف');
    const S=SEC();if(S.slides.length&&!await ask(`استبدال شرائح «${S.name}» الحالية (${S.slides.length}) بالمحتوى الجاهز؟ باقي الملفات لن تتغير.`,'استبدال'))return;
    S.slides=src.slides;if(src.pre!=null)S.pre=src.pre;S.on=true;openId=null;touch();toast('✓ تمت التعبئة — اضغط «نشر إلى الشاشة» لتظهر');return render()}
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
  if(a==='pkind'){S.slides[+b.dataset.i].side[+b.dataset.j].kind=b.dataset.v;touch();return render()}
  if(a==='pmon'){const sl=S.slides[+b.dataset.i],v=+b.dataset.v;sl.months=(sl.months||[]).map(Number);sl.months=sl.months.includes(v)?sl.months.filter(x=>x!==v):sl.months.concat(v);touch();return render()}
  if(a==='pframe'){S.slides[+b.dataset.i].frame=b.dataset.v;touch();return render()}
  if(a==='stq'){const sl=S.slides[+b.dataset.i];sl.quote=!sl.quote;touch();return render()}
  if(a==='sticon'){const sl=S.slides[+b.dataset.i],k=b.dataset.v;sl.icons=sl.icons||[];sl.icons=sl.icons.includes(k)?sl.icons.filter(x=>x!==k):sl.icons.concat(k);touch();return render()}
  if(a==='stl'){const sl=S.slides[+b.dataset.i];sl.logo=!sl.logo;touch();return render()}
  if(a==='vfull'){S.slides[+b.dataset.i].full=b.dataset.v;touch();return render()}
  if(a==='cc'){S.slides[+b.dataset.i].items[+b.dataset.j].color=+b.dataset.v;touch();return render()}
  if(a==='itadd'){const it=S.slides[+b.dataset.i].items;it.push({title:'',desc:'',color:it.length});touch();return render()}
  if(a==='itdel'){S.slides[+b.dataset.i].items.pop();touch();return render()}
});
addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=''}});
(async()=>{await KV.open();if(!Cloud.init(true))return renderLogin();renderLogin();
  Cloud.auth.onAuthStateChanged(u=>{user=u;if(!u){D=null;return renderLogin()}load()})})();
})();
