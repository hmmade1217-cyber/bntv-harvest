/* BNTV — حصاد العام 2026 · renderer shared by the screen and the editor preview.
   BNHarvest.mount(host,{preview}) -> {set(data), next(), prev(), home(), open(si,k), show(si,k)} */
(function(){
'use strict';
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const PRE=s=>s.pre!=null?s.pre:'الحصاد';
const fmt=(v,d)=>Number(v||0).toLocaleString('en-US',{minimumFractionDigits:d||0,maximumFractionDigits:d||0});
const ICP={media:'img/ic-media.png',landmark:'img/ic-landmark.png',trophy:'img/ic-trophy.png',chart:'img/ic-chart.png',columns:'img/ic-columns.png',shield:'img/ic-shield.png'};
const ICONS={
 landmark:'<svg viewBox="0 0 48 48"><path d="M6 18 24 7l18 11M9 18h30M11 22v14M19 22v14M29 22v14M37 22v14M6 40h36"/></svg>',
 trophy:'<svg viewBox="0 0 48 48"><path d="M15 8h18v10a9 9 0 0 1-18 0zM15 12H8a7 7 0 0 0 8 8M33 12h7a7 7 0 0 1-8 8M24 27v7M17 40h14l-2-6H19z"/></svg>',
 chart:'<svg viewBox="0 0 48 48"><path d="M7 7v34h34"/><path d="M12 33l9-10 7 6 12-15"/><path d="M33 14h7v7"/></svg>',
 columns:'<svg viewBox="0 0 48 48"><path d="M8 17 24 8l16 9z"/><path d="M11 21h26M13 24v12M20 24v12M28 24v12M35 24v12M9 40h30"/><circle cx="24" cy="14" r="1.6"/></svg>',
 globe:'<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="17"/><path d="M7 24h34M24 7c-6 6-6 28 0 34M24 7c6 6 6 28 0 34"/></svg>',
 shield:'<svg viewBox="0 0 48 48"><path d="M24 6 39 12v11c0 10-7 17-15 19C16 40 9 33 9 23V12z"/></svg>'
};
const DEF=[
 {key:'khadami',icbg:'#FE3835',acc:'#FF6038',light:'#FFB4A1',dot:'#EBECDC',name:'الخدمي',color:'#FF6038',ink:'#fff',icon:'landmark'},
 {key:'riyadi',icbg:'#0098B0',acc:'#5AE8FF',light:'#5AE8FF',dot:'#FE2132',name:'الرياضي',color:'#00B6D3',ink:'#fff',icon:'trophy'},
 {key:'iqtisadi',icbg:'#047D5C',acc:'#00FFB9',light:'#00FFB9',dot:'#FE2132',name:'الاقتصادي',color:'#00B07F',ink:'#fff',icon:'chart'},
 {key:'siyasi',icbg:'#C8101F',acc:'#FF5A66',light:'#FF9AA2',dot:'#EBECDC',name:'السياسي',color:'#FE2132',ink:'#fff',icon:'columns'},
 {key:'kharji',icbg:'#00185E',acc:'#4F7DFF',light:'#7E9EFF',dot:'#FE2132',name:'الخارجي',color:'#002489',ink:'#fff',icon:'globe'},
 {key:'askari',icbg:'#C9CAB8',acc:'#EBECDC',light:'#FFFFFF',dot:'#FE2132',name:'العسكري',color:'#EBECDC',ink:'#2A1019',icon:'shield'},
 {key:'media',icbg:'#5A22CC',acc:'#B794FF',light:'#C9B0FF',dot:'#FE2132',name:'قصة الميديا',pre:'',color:'#7A3FF2',ink:'#fff',icon:'media'}
];
const CARDC=[['#FE2132','#fff'],['#FF6038','#fff'],['#00B07F','#fff'],['#00B6D3','#fff'],['#002489','#fff'],['#EBECDC','#2A1019']];
const sec=(d,i)=>{const df=DEF[i]||DEF[0];return Object.assign({},df,(d.sections||[])[i]||{},(d.theme&&d.theme.sec&&d.theme.sec[df.key])||{})};
/* ---- editable design (D.theme): colours, font sizes, background ---- */
const THV={'--bg':'#2A1019','--plate':'#33141A','--tab':'#FE2132','--txt':'#FFFFFF','--logo':'#EBECDC','--pinb':'#FE2132','--pintxt':'#29101A'};
const THK=['hl','bd','nt','n','u','mt','pin','ct','cd','cn','bl','bp','st','yr','ht','tile','sub'];
const cardC=(d,ci)=>{const t=d&&d.theme&&d.theme.cards&&d.theme.cards[ci],c=CARDC[ci]||CARDC[0];return Object.assign({bg:c[0],ink:c[1],badge:ci===1?'#FE2132':'#FF6038',btxt:'#FFFFFF'},t||{})};
function applyTheme(st,d){const t=(d&&d.theme)||{};
  Object.keys(THV).forEach(k=>st.style.setProperty(k,(t.vars&&t.vars[k])||THV[k]));
  THK.forEach(k=>{const v=t.k&&t.k[k];if(v&&v!==1)st.style.setProperty('--k-'+k,v);else st.style.removeProperty('--k-'+k)});
  st.style.setProperty('--bgimg',t.bgimg==='none'?'none':t.bgimg?`url("${t.bgimg}")`:'url(img/bg.jpg)')}
function strip6(){return `<div class="strip6" data-k="o-strip">${['#00B6D3','#FF6038','#FE2132','#00B07F','#EBECDC'].map(c=>`<i style="background:${c}"></i>`).join('')}</div>`}

function kfit(el,text,T){if(!el)return;const sp=document.createElement('span');el.textContent='';el.appendChild(sp);const ws=text.split(' ');const c=ws.map(()=>0);const ar=w=>/[\u0600-\u06FF]/.test(w);sp.textContent=text;let guard=0;
  while(sp.offsetWidth<T-3&&guard++<60){let bi=-1;ws.forEach((w,i)=>{if(ar(w)&&(bi<0||c[i]<c[bi]))bi=i});if(bi<0)break;c[bi]++;sp.textContent=ws.map((w,i)=>stretch(w,c[i])).join(' ')}}
const NOJ='اأإآدذرزوؤءةى ';
function stretch(w,c){if(!c)return w;let at=-1;for(let i=w.length-1;i>=2;i--){if(NOJ.indexOf(w[i-1])<0&&w[i-1]!=='ـ'&&!(w[i-1]==='ل'&&w[i-2]==='ا'&&i===2)){at=i;break}}
  if(at<0)return w;return w.slice(0,at)+'ـ'.repeat(c)+w.slice(at)}
function kash(n){const ks=[...n.querySelectorAll('.side .kw')];if(!ks.length)return;const T=358;
  ks.forEach(el=>{const w=el.dataset.w;let c=0;el.textContent=w;
    while(c<24&&el.offsetWidth<T-3){c++;el.textContent=stretch(w,c)}
    if(c&&el.offsetWidth>T+3)el.textContent=stretch(w,c-1)})}
/* per-slide position/size of elements: sl.pos = {key:{x,y,s}} in stage px */
function applyPos(el,p){if(!el)return;el.style.display=p&&p.hide?'none':'';(el.dataset.vars||'').split(',').filter(Boolean).forEach(v=>el.style.removeProperty(v));const vv=(p&&p.v)||{};Object.keys(vv).forEach(v=>vv[v]&&el.style.setProperty(v,vv[v]));el.dataset.vars=Object.keys(vv).join(',');el.style.translate=p&&(p.x||p.y)?`${Math.round(p.x||0)}px ${Math.round(p.y||0)}px`:'';el.style.scale=p&&p.s&&p.s!==1?String(p.s):'';if(el.classList.contains('tile'))el.style.zIndex=p?'2':''}
function mergeP(a,b){if(!a)return b;if(!b)return a;return Object.assign({},a,b,{v:Object.assign({},a.v||{},b.v||{})})}
function layoutOf(d,sl){if(!sl)return null;const t=sl.type&&d&&d.theme&&d.theme.types&&d.theme.types[sl.type];if(!t)return sl;const pos={};
  new Set([...Object.keys(t),...Object.keys(sl.pos||{})]).forEach(k=>pos[k]=mergeP(t[k],(sl.pos||{})[k]));return {pos}}
/* number: keep a fixed px gap between the bottom of the title frame and the top of the digits */
const _cv=document.createElement('canvas').getContext('2d');
function fixGap(view){if(!view)return;const n=view.querySelector('.t-number .n');if(!n)return;const big=n.parentNode,pl=view.querySelector('.t-number .plate');
  if(!pl){big.style.marginTop='0px';return}const cs=getComputedStyle(n),fs=parseFloat(cs.fontSize),lh=parseFloat(cs.lineHeight)||fs*.92;
  _cv.font=`${cs.fontWeight} ${fs}px ${cs.fontFamily}`;const m=_cv.measureText('0123456789');const fa=m.fontBoundingBoxAscent||fs*.8,fd=m.fontBoundingBoxDescent||fs*.2,ia=m.actualBoundingBoxAscent||fs*.7;
  const inkTop=(lh-(fa+fd))/2+fa-ia;const g=parseFloat(cs.getPropertyValue('--ngap'))||60;big.style.marginTop=(g-inkTop).toFixed(1)+'px'}
/* map: push apart pin labels that overlap (labels moved by hand are left alone) */
function sepLabels(view){if(!view)return;const mp=view.querySelector('.t-map .mp');if(!mp)return;const ls=[...mp.querySelectorAll('.lb')];ls.forEach(l=>l.style.marginTop='');
  if(getComputedStyle(mp).getPropertyValue('--autosep').trim()==='0')return;
  const box=l=>{const pin=l.parentNode,x=parseFloat(pin.style.left)/100*647,y=parseFloat(pin.style.top)/100*630,t=(l.style.translate||'0px 0px').split(' ').map(parseFloat),w=l.offsetWidth,h=l.offsetHeight,
    top=y+l.offsetTop+(parseFloat(l.style.marginTop)||0)+(t[1]||0),left=x-w/2+(t[0]||0);return {l:left,r:left+w,t:top,b:top+h}};
  for(let i=0;i<ls.length;i++){if(ls[i].style.translate)continue;for(let pass=0;pass<6;pass++){const a=box(ls[i]);let hit=null;
      for(let j=0;j<i;j++){const b=box(ls[j]);if(a.l<b.r-1&&a.r>b.l+1&&a.t<b.b-1&&a.b>b.t+1){hit=b;break}}
      if(!hit)break;ls[i].style.marginTop=((parseFloat(ls[i].style.marginTop)||0)-(a.b-hit.t+6))+'px'}}}
function stems(view){if(!view)return;view.querySelectorAll('.t-map .pin').forEach(pin=>{const l=pin.querySelector('.lb'),st=pin.querySelector('.st');if(!l||!st)return;
  const t=(l.style.translate||'0px 0px').split(' ').map(parseFloat),dx=t[0]||0,dy=l.offsetTop+l.offsetHeight+(parseFloat(l.style.marginTop)||0)+(t[1]||0);
  const L=Math.hypot(dx,dy);st.style.height=L+'px';st.style.transform=`rotate(${Math.atan2(-dx,dy)}rad)`})}
function fixView(view){fixGap(view);sepLabels(view);stems(view)}
function applyAll(root,view,sl){const pos=(sl&&sl.pos)||{};if(view)view.querySelectorAll('[data-k]').forEach(el=>applyPos(el,pos[el.dataset.k]));applyPos(root.querySelector('.bn'),sl?pos.bn:null)}
function mount(host,opts){
  opts=opts||{};
  const H=opts.h||(/[?&]size=1080\b/.test(location.search)?1296:960);const st=document.createElement('div');st.className='hv'+(H>960?' tall':'')+(opts.preview?' pv':'');st.innerHTML='<div class="bn"></div><div class="view"></div>';host.appendChild(st);
  const view=()=>st.querySelector('.view');
  let D={title:'حصاد العام 2026',sections:[]},S={v:'open',si:0,k:0},done={};
  function fit(){const k=Math.min(host.clientWidth/2304,host.clientHeight/H)||1;st.style.transform=`translate(-50%,-50%) scale(${k})`}
  const ro=new ResizeObserver(fit);ro.observe(host);fit();
  const slides=i=>(sec(D,i).slides||[]);
  const visible=()=>DEF.map((_,i)=>i).filter(i=>sec(D,i).on!==false);
  function swap(html,cls){st.dataset.v=cls.split(' ')[0];if(cls.indexOf('v-slide')<0)applyAll(st,null,null);st.querySelectorAll('.view:not(.out)').forEach(v=>{v.classList.add('out');setTimeout(()=>v.remove(),340)});const n=document.createElement('div');n.className='view '+cls;n.innerHTML=html;st.appendChild(n);return n}
  /* opening */
  function renderOpen(){const n=swap(`<div class="story" data-k="o-story"></div><div class="sub" data-k="o-sub">${esc(D.title||'حصاد العام 2026')}</div>${strip6()}`,'v-open');applyAll(st,n,D.homeLayout||null);applyPos(st.querySelector('.bn'),null);const sb=n.querySelector('.sub');const fit=()=>kfit(sb,D.title||'حصاد العام 2026',289);fit();document.fonts&&document.fonts.ready.then(fit)}
  /* home */
  function renderHome(){
    const vis=visible(),n0=vis.length,top=n0<=3?n0:3,rest=n0-top;
    const n=swap(`<div class="head a" data-k="head"><div class="story"></div>${strip6().replace(' data-k="o-strip"','')}<b>${esc(D.title||'حصاد العام 2026')}</b></div>
      <div class="grid">${vis.map((i,j)=>{const s=sec(D,i),c=slides(i).length,sp=j<top?6/top:6/rest,ic=ICP[s.icon];
        return `<div class="tile ${done[i]?'done':''} ${c?'':'empty'}" data-s="${i}" data-k="t-${s.key}" style="--sp:${sp};--c:${s.color};--t:${s.ink};${ic?`--icm:url(${ic});`:''}animation-delay:${.15+j*.08}s"><div class="ic"${ic?'':' style="background:none;-webkit-mask:none;mask:none"'}>${ic?'':ICONS[s.icon]||''}</div><div class="nm">${PRE(s)?`<small>${esc(PRE(s))}</small>`:''}<b>${esc(s.name)}</b></div><span class="cnt">${c}</span></div>`}).join('')}</div>`,'v-home');
    applyAll(st,n,D.homeLayout||null);applyPos(st.querySelector('.bn'),null);
  }
  function renderCard(){const i=S.si,s=sec(D,i),ic=ICP[s.icon];
    const n=swap(`<div class="head a" data-k="head"><div class="story"></div>${strip6().replace(' data-k="o-strip"','')}<b>${esc(D.title||'حصاد العام 2026')}</b></div>
      <div class="sc-tile a" data-k="sc-tile" style="--c:${s.color};--t:${s.ink};${ic?`--icm:url(${ic});`:''}"><div class="ic"${ic?'':' style="background:none;-webkit-mask:none;mask:none"'}>${ic?'':ICONS[s.icon]||''}</div><div class="nm">${PRE(s)?`<small>${esc(PRE(s))}</small>`:''}<b>${esc(s.name)}</b></div></div>`,'v-home v-sec');
    applyAll(st,n,D.homeLayout||null);applyPos(st.querySelector('.bn'),null)}
  /* slides */
  /* geometry taken from the designer's PSDs (2304x960) */
  const MAPA=[0.0012233,-0.11203,0.00126469,-0.069571]; // map-data → img/libya.png, fitted on the designer's 14 pins
  function slideHTML(s,sl,i,k,n){
    let body='';
    if(sl.type==='headline'){
      body=`<div class="cz t-headline"><div class="hl a d1"><div class="plate" data-k="ht"><h2>${esc(sl.title)}</h2></div>${sl.body?`<p class="bd" data-k="hb">${esc(sl.body)}</p>`:''}</div>
        ${sl.img?`<div class="arch a d2" data-k="arch"><div class="im" style="background-image:url('${sl.img}')"></div></div>`:''}</div>`}
    if(sl.type==='number'){
      body=`<div class="cz t-number"><div class="nb">${sl.title?`<div class="plate a d1" data-k="nt"><h2>${esc(sl.title)}</h2></div>`:''}<div class="big a d2"><span class="n" data-k="nn" data-to="${+sl.value||0}" data-d="${+sl.decimals||0}">${fmt(0,+sl.decimals||0)}</span>${sl.unit?`<span class="u" data-k="nu">${esc(sl.unit)}</span>`:''}</div></div></div>`}
    if(sl.type==='map'){const pins=sl.pins||[];
      body=`<div class="cz t-map"><div class="mt a d1" data-k="mt"><div class="plate"><h2>${esc(sl.title)}</h2></div></div>
        <div class="mp a d2" data-k="mp"><img src="img/libya.png" alt="">${pins.map((p,j)=>{const x=(p.x*1000*MAPA[0]+MAPA[1])*100,y=(p.y*900*MAPA[2]+MAPA[3])*100;
          return `<div class="pin" style="left:${x}%;top:${y}%;animation-delay:${.7+j*.18}s"><span class="rg"></span><span class="rg r2"></span><span class="st"></span><span class="u1"></span><span class="u2"></span>${p.n?`<span class="lb" data-k="pl-${j}">${esc(p.n)}</span>`:''}</div>`}).join('')}</div></div>`}
    if(sl.type==='cards'){const it=(sl.items||[]).slice(0,3);
      body=`<div class="cz t-cards"><div class="cw">${it.length?`<div class="row" data-k="row">${it.map((c,j)=>{const ci=(c.color!=null?c.color:j)%CARDC.length,cc=cardC(D,ci);return `<div class="card a d${j+1}" data-k="c${j}" style="--c:${cc.bg};--t:${cc.ink};--bd:${cc.badge};--bdt:${cc.btxt}"><span class="no">0${j+1}</span><b>${esc(c.title)}</b>${c.desc?`<span>${esc(c.desc)}</span>`:''}</div>`}).join('')}</div>`:''}
        ${sl.barLabel||sl.barPct?`<div class="bar a d4" data-k="bar"><div class="bh"><b>${esc(sl.barLabel||'')}</b><span>%${+sl.barPct||0}</span></div><div class="tr"><i style="width:${Math.max(0,Math.min(100,+sl.barPct||0))}%"></i></div></div>`:''}</div></div>`}
    if(sl.type==='video'){
      body=`<div class="cz t-video"><div class="vf a d1 full-${sl.full||'all'}" data-k="vf"><div class="im" style="${sl.img?`background-image:url('${sl.img}')`:''}"></div>${sl.img?'':'<div class="ph">ضع صورة الفيديو من موقع التحرير</div>'}
        <div class="play"><i></i></div>${sl.title?`<div class="vt">${esc(sl.title)}</div>`:''}</div></div>`}
    const NUM=(v,d,dl)=>`<span class="cnum" data-to="${+v||0}" data-d="${+d||0}" data-dl="${dl||0}">${fmt(0,+d||0)}</span>`;
    const MON=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
    if(sl.type==='platform'){const m=sl.main||{},sd=(sl.side||[]).filter(x=>x&&(x.value!==''||x.label)).slice(0,2),mo=(sl.months||[]).map(Number);
      body=`<div class="cz t-plat"><div class="plate pf-h a d1" data-k="pf-h"><div class="pf-lg">${sl.logo?`<img src="${sl.logo}" alt="">`:'<i></i>'}</div><h2>${esc(sl.name||'')}</h2>${sl.tag?`<span class="pf-tag">${esc(sl.tag)}</span>`:''}</div>
        <div class="pf-m a d2" data-k="pf-m">${m.pre?`<div class="pf-pre">${esc(m.pre)}</div>`:''}<div class="pf-big">${NUM(m.value,m.decimals,0)}${m.unit?`<span class="pf-u">${esc(m.unit)}</span>`:''}</div>${m.label?`<div class="pf-l">${esc(m.label)}</div>`:''}
          ${mo.length?`<div class="pf-mo" data-k="pf-mo"><div class="bars">${MON.map((x,j)=>`<i class="${mo.includes(j+1)?'pk':''}" style="--d:${.6+j*.04}s">${mo.includes(j+1)?`<b>${x}</b>`:''}</i>`).join('')}</div>${sl.monthsLabel?`<div class="pf-mol">${esc(sl.monthsLabel)}</div>`:''}</div>`:''}</div>
        <div class="pf-s">${sd.map((x,j)=>x.kind==='ring'?`<div class="pf-c ring a d${j+3}" data-k="pf-s${j}"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="50" class="tk"/><circle cx="60" cy="60" r="50" class="fl" style="--p:${Math.max(0,Math.min(100,+x.value||0))}"/></svg><div class="rv">${NUM(x.value,x.decimals,400+j*200)}<small>%</small></div><div class="pf-cl">${esc(x.label||'')}</div></div>`
          :`<div class="pf-c a d${j+3}" data-k="pf-s${j}">${x.pre?`<div class="pf-pre">${esc(x.pre)}</div>`:''}<div class="pf-cn">${NUM(x.value,x.decimals,400+j*200)}${x.unit?`<span>${esc(x.unit)}</span>`:''}</div><div class="pf-cl">${esc(x.label||'')}</div></div>`).join('')}</div></div>`}
    if(sl.type==='post'){const fr=sl.frame==='wide'?'wide':'phone';
      body=`<div class="cz t-post f-${fr}"><div class="po-d a d1" data-k="po-d"><div class="scr" style="${sl.img?`background-image:url('${sl.img}')`:''}"></div><div class="pl"><i></i></div></div>
        <div class="po-t a d2" data-k="po-t">${sl.kicker?`<span class="po-k">${esc(sl.kicker)}</span>`:''}<div class="plate"><h2>${esc(sl.title||'')}</h2></div>
          <div class="po-n">${NUM(sl.value,sl.decimals,300)}${sl.unit?`<span class="po-u">${esc(sl.unit)}</span>`:''}</div>${sl.label?`<div class="po-l">${esc(sl.label)}</div>`:''}</div></div>`}
    if(sl.type==='totals'){const A=sl.a||{},B=sl.b||{},rt=String(sl.route||'').split('|').map(x=>x.trim()).filter(Boolean),af=+sl.ageFrom||0,at=+sl.ageTo||0,lo=13,hi=65,pc=v=>Math.max(0,Math.min(100,(v-lo)/(hi-lo)*100));
      const card=(X,k,dl,dd)=>`<div class="plate to-c a d${dd}" data-k="${k}">${X.pre?`<div class="pf-pre">${esc(X.pre)}</div>`:''}<div class="to-n">${NUM(X.value,X.decimals,dl)}${X.unit?`<span class="to-u">${esc(X.unit)}</span>`:''}</div><div class="to-l">${esc(X.label||'')}</div></div>`;
      body=`<div class="cz t-tot"><div class="to-row">${card(A,'to-a',0,1)}${card(B,'to-b',250,2)}</div><div class="to-row2">
        ${rt.length?`<div class="to-r a d3" data-k="to-r">${sl.routeLabel?`<div class="to-h">${esc(sl.routeLabel)}</div>`:''}<div class="route">${rt.map((x,j)=>`${j?`<i class="ln ${j===rt.length-1?'ar':''}"></i>`:''}<span class="nd ${j===rt.length-1?'last':''}"><b></b>${esc(x)}</span>`).join('')}</div></div>`:''}
        ${at?`<div class="to-g a d4" data-k="to-g">${sl.ageLabel?`<div class="to-h">${esc(sl.ageLabel)}</div>`:''}<div class="ag"><b>${af}</b><span>–</span><b>${at}</b><small>${esc(sl.ageUnit||'سنة')}</small></div><div class="sc"><i style="right:${pc(af)}%;width:${pc(at)-pc(af)}%"></i>${[13,18,25,35,44,55,65].map(v=>`<em style="right:${pc(v)}%">${v===65?'+65':v}</em>`).join('')}</div></div>`:''}</div></div>`}
    if(sl.type==='statement'){
      body=`<div class="cz t-stat ${sl.quote?'q':''}"><div class="sw">${sl.kicker?`<span class="sx a d1" data-k="st-k">${esc(sl.kicker)}</span>`:''}<h2 class="st-t a d2" data-k="st-t">${esc(sl.title||'')}</h2>${sl.body?`<p class="st-b a d3" data-k="st-b">${esc(sl.body)}</p>`:''}${sl.logo?'<div class="st-lg a d4" data-k="st-l"></div>':''}</div></div>`}
    const L2=PRE(s)?[PRE(s),s.name]:(s.name.split(' ').length>1?[s.name.split(' ')[0],s.name.split(' ').slice(1).join(' ')]:[s.name]);
    const st=sl.strip?`<span class="kc">${esc(sl.strip)}</span>`:L2.map(w=>'<span class="kw" data-w="'+esc(w)+'">'+esc(w)+'</span>').join('<br>');
    return `<div class="side" data-k="side"><div class="yr"><i></i><span>${esc(D.title||'حصاد العام 2026')}</span></div><div class="tt">${st}</div><div class="ico">${ICONS[s.icon]||''}</div><div class="dots"><i></i><b></b></div></div>${body}`;
  }
  function renderSlide(cont){
    const i=S.si,k=S.k,s=sec(D,i),list=slides(i),sl=list[k];if(!sl)return home();
    const n=swap(slideHTML(s,sl,i,k,list.length),'v-slide pl-'+(sl.side||'left')+(cont?' cont':''));
    n.style.setProperty('--sc',s.color);n.style.setProperty('--sct',s.ink);const df=s;n.style.setProperty('--sl',df.light||s.color);n.style.setProperty('--acc',df.acc||s.color);n.style.setProperty('--dot',df.dot||'#FE2132');n.style.setProperty('--icbg',df.icbg||'rgba(0,0,0,.2)');kash(n);document.fonts&&document.fonts.ready.then(()=>kash(n));applyAll(st,n,layoutOf(D,sl));fixView(n);requestAnimationFrame(()=>fixView(n));document.fonts&&document.fonts.ready.then(()=>fixView(n));
    if(S.vz&&sl.type==='video')n.classList.add('vz');
    n.querySelectorAll('[data-to]').forEach((num,ix)=>{const to=+num.dataset.to,d=+num.dataset.d,dl=+(num.dataset.dl||0);let t0=performance.now()+300+dl;const f=t=>{if(!num.isConnected)return;if(num.closest('.hold')){t0=t+300+dl;return requestAnimationFrame(f)}const q=Math.max(0,Math.min(1,(t-t0)/1700)),e=1-Math.pow(1-q,3);num.textContent=fmt(to*e,d);if(q<1)requestAnimationFrame(f)};requestAnimationFrame(f)});
  }
  /* ---- transitions between stories: wipe / arch / stripes, in rotation ---- */
  const TX=['wipe','arch','stripes'];let txn=0,busy=false;
  const PAL=['#00B6D3','#FF6038','#FE2132','#00B07F','#EBECDC','#002489'];
  function txColors(){if(S.v==='slide'||S.v==='sec'){const d=sec(D,S.si);return [d.color||'#FE2132',d.light||'#fff']}return ['#FE2132','#EBECDC']}
  function go(fn,cont){
    if(opts.preview){fn();return}
    if(busy)return;busy=true;
    const kind=TX[txn++%TX.length],W=cont?1683:2304,[a,b]=txColors();
    const o=document.createElement('div');o.className='tx tx-'+kind;o.style.width=W+'px';o.style.setProperty('--a',a);o.style.setProperty('--b',b);
    let swapAt=540,end=1100;
    if(kind==='wipe')o.innerHTML='<i></i><i></i>';
    if(kind==='arch'){const w=Math.round(W*1.13);o.innerHTML=`<i style="width:${w}px;left:${(W-w)/2}px;border-radius:${w/2}px ${w/2}px 0 0"></i><i style="width:${w}px;left:${(W-w)/2}px;border-radius:${w/2}px ${w/2}px 0 0"></i>`;swapAt=560}
    if(kind==='stripes'){o.innerHTML=[1,0,3,2,5,4].map(i=>sec(D,i).color).map((c,j)=>`<i style="background:${c};right:${j*100/6}%;animation-delay:${j*45}ms"></i>`).join('');swapAt=730;end=1500}
    st.appendChild(o);
    setTimeout(()=>{fn();const v=[...st.querySelectorAll('.view')].pop();if(v){v.classList.add('hold');st.querySelectorAll('.view.out').forEach(x=>x.remove());setTimeout(()=>v.classList.remove('hold'),120)}},swapAt);
    setTimeout(()=>{o.remove();busy=false},end)}
  function render(){if(S.v==='open')renderOpen();else if(S.v==='home')renderHome();else if(S.v==='sec')renderCard();else renderSlide(false)}
  /* navigation */
  function home(){if(busy)return;if(S.v==='slide'||S.v==='sec')done[S.si]=1;S.v='home';go(renderHome)}
  /* section title card (PSD «02 – قوائم التنقل»: one big tile of the file) */
  function card(i){if(busy||i==null||!slides(i).length)return;S={v:'sec',si:i,k:0};go(renderCard)}
  function open(i,k){if(busy||!slides(i).length)return;S={v:'slide',si:i,k:k||0};go(()=>renderSlide(false))}
  const seq=()=>visible().filter(i=>slides(i).length);
  function nextFile(){const q=seq(),at=q.indexOf(S.si);done[S.si]=1;const nx=q.slice(at+1).find(i=>!done[i]);return nx!=null?card(nx):home()}
  const curSl=()=>S.v==='slide'&&slides(S.si)[S.k];
  function vzSet(on){S.vz=on;const v=[...st.querySelectorAll('.view:not(.out)')].pop();if(v)v.classList.toggle('vz',on)}
  function next(){if(busy)return;
    if(S.v==='open'){const q=seq();return q.length?card(q[0]):home()}
    if(S.v==='home'){const nx=seq().find(i=>!done[i]);return nx!=null?card(nx):null}
    if(S.v==='sec')return open(S.si,0);
    const sl=curSl();if(sl&&sl.type==='video'&&!S.vz)return vzSet(true);
    if(S.k<slides(S.si).length-1){S.k++;S.vz=false;go(()=>renderSlide(true),true)}else nextFile()}
  function prev(){if(busy)return;
    if(S.v==='home'){S.v='open';return go(renderOpen)}
    if(S.v==='sec')return home();
    if(S.v==='slide'){if(S.vz)return vzSet(false);if(S.k>0){S.k--;go(()=>renderSlide(true),true)}else card(S.si)}}
  /* input */
  let x0=0,y0=0;
  st.addEventListener('pointerdown',e=>{x0=e.clientX;y0=e.clientY});
  st.addEventListener('pointerup',e=>{if(opts.edit)return;const k=st.getBoundingClientRect().width/2304||1;const dx=(e.clientX-x0)/k,dy=(e.clientY-y0)/k;
    if(Math.abs(dx)>110&&Math.abs(dx)>Math.abs(dy)*1.3){return dx>0?next():prev()}
    if(Math.hypot(dx,dy)>25)return;
    if(S.v==='open')return next();
    if(S.v==='home'){const t=e.target.closest('.tile[data-s]');if(t)card(+t.dataset.s);return}
    next()});
  function opening(){S={v:'open',si:0,k:0};renderOpen()}
  function nth(n){const vis=visible();const i=vis[n-1];if(i==null||!slides(i).length)return;if(S.v==='sec'&&S.si===i)return;card(i)}
  function secCard(i){S={v:'sec',si:i,k:0};renderCard()}
  function set(d){D=d||D;applyTheme(st,D);if(S.v==='slide'&&!slides(S.si)[S.k])S={v:'home',si:0,k:0};render()}
  function show(i,k){S={v:'slide',si:i,k:k||0};renderSlide(false)}
  render();
  return {set,next,prev,home,open,show,nth,opening,secCard,card,root:st,state:()=>Object.assign({},S),destroy(){ro.disconnect();st.remove()}};
}
window.BNHarvest={layoutOf,fixView,applyPos,applyTheme,THV,THK,cardC,TALL:/[?&]size=1080\b/.test(location.search),mount,DEF,ICONS,CARDC};
})();
