/* BNTV — حصاد العام 2026 · renderer shared by the screen and the editor preview.
   BNHarvest.mount(host,{preview}) -> {set(data), next(), prev(), home(), open(si,k), show(si,k)} */
(function(){
'use strict';
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=(v,d)=>Number(v||0).toLocaleString('en-US',{minimumFractionDigits:d||0,maximumFractionDigits:d||0});
const ICONS={
 landmark:'<svg viewBox="0 0 48 48"><path d="M6 18 24 7l18 11M9 18h30M11 22v14M19 22v14M29 22v14M37 22v14M6 40h36"/></svg>',
 trophy:'<svg viewBox="0 0 48 48"><path d="M15 8h18v10a9 9 0 0 1-18 0zM15 12H8a7 7 0 0 0 8 8M33 12h7a7 7 0 0 1-8 8M24 27v7M17 40h14l-2-6H19z"/></svg>',
 chart:'<svg viewBox="0 0 48 48"><path d="M7 7v34h34"/><path d="M12 33l9-10 7 6 12-15"/><path d="M33 14h7v7"/></svg>',
 columns:'<svg viewBox="0 0 48 48"><path d="M8 17 24 8l16 9z"/><path d="M11 21h26M13 24v12M20 24v12M28 24v12M35 24v12M9 40h30"/><circle cx="24" cy="14" r="1.6"/></svg>',
 globe:'<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="17"/><path d="M7 24h34M24 7c-6 6-6 28 0 34M24 7c6 6 6 28 0 34"/></svg>',
 shield:'<svg viewBox="0 0 48 48"><path d="M24 6 39 12v11c0 10-7 17-15 19C16 40 9 33 9 23V12z"/></svg>'
};
const DEF=[
 {key:'khadami',light:'#FF9A72',name:'الخدمي',color:'#FF6038',ink:'#fff',icon:'landmark'},
 {key:'riyadi',light:'#48E6FF',name:'الرياضي',color:'#00B6D3',ink:'#fff',icon:'trophy'},
 {key:'iqtisadi',light:'#1EF0B0',name:'الاقتصادي',color:'#00B07F',ink:'#fff',icon:'chart'},
 {key:'siyasi',light:'#FF6672',name:'السياسي',color:'#FE2132',ink:'#fff',icon:'columns'},
 {key:'kharji',light:'#3E6BFF',name:'الخارجي',color:'#002489',ink:'#fff',icon:'globe'},
 {key:'askari',light:'#FFFFFF',name:'العسكري',color:'#EBECDC',ink:'#2A1019',icon:'shield'}
];
const CARDC=[['#FE2132','#fff'],['#FF6038','#fff'],['#00B07F','#fff'],['#00B6D3','#fff'],['#002489','#fff'],['#EBECDC','#2A1019']];
const sec=(d,i)=>Object.assign({},DEF[i]||DEF[0],(d.sections||[])[i]||{});
function strip6(){return `<div class="strip6">${['#00B6D3','#FF6038','#2A1019','#00B07F','#EBECDC','#002489'].map(c=>`<i style="background:${c}"></i>`).join('')}</div>`}

function kash(n){const w=n.querySelector('.side .kw'),t=n.querySelector('.side .kn');if(!w||!t)return;const tw=t.getBoundingClientRect().width;let c=0;w.textContent='الحصاد';
    while(c<14&&w.getBoundingClientRect().width<tw-4){c++;w.textContent='الحص'+'ـ'.repeat(c)+'اد'}
    if(c&&w.getBoundingClientRect().width>tw+4){c--;w.textContent='الحص'+'ـ'.repeat(c)+'اد'}}
function mount(host,opts){
  opts=opts||{};
  const st=document.createElement('div');st.className='hv';st.innerHTML='<div class="bn"></div><div class="view"></div>';host.appendChild(st);
  const view=()=>st.querySelector('.view');
  let D={title:'حصاد العام 2026',sections:[]},S={v:'open',si:0,k:0},done={};
  function fit(){const k=Math.min(host.clientWidth/2304,host.clientHeight/960)||1;st.style.transform=`translate(-50%,-50%) scale(${k})`}
  const ro=new ResizeObserver(fit);ro.observe(host);fit();
  const slides=i=>(sec(D,i).slides||[]);
  const visible=()=>DEF.map((_,i)=>i).filter(i=>sec(D,i).on!==false);
  function swap(html,cls){st.querySelectorAll('.view:not(.out)').forEach(v=>{v.classList.add('out');setTimeout(()=>v.remove(),340)});const n=document.createElement('div');n.className='view '+cls;n.innerHTML=html;st.appendChild(n);return n}
  /* opening */
  function renderOpen(){swap(`<div class="story"></div><div class="sub">${esc(D.title||'حصاد العام 2026')}</div>${strip6()}`,'v-open')}
  /* home */
  function renderHome(){
    const vis=visible();
    const n=swap(`<div class="head a"><div class="story"></div><div class="t"><b>${esc(D.title||'حصاد العام 2026')}</b><span>تلفزيون بنغازي</span></div></div>
      <div class="grid">${vis.map((i,j)=>{const s=sec(D,i),c=slides(i).length;
        return `<div class="tile ${done[i]?'done':''} ${c?'':'empty'}" data-s="${i}" style="--c:${s.color};--t:${s.ink};animation-delay:${.15+j*.08}s"><div class="ic">${ICONS[s.icon]||''}</div><div class="nm"><small>الحصاد</small><b>${esc(s.name)}</b></div><span class="cnt">${c} ${c===1?'شريحة':'شرائح'}</span></div>`}).join('')}</div>`,'v-home');
  }
  /* slides */
  function slideHTML(s,sl,i,k,n){
    const side=sl.side||'left';
    let body='';
    if(sl.type==='headline'){
      body=`<div class="cz t-headline"><div class="txt"><div class="plate a d1"><h2>${esc(sl.title)}</h2></div>${sl.body?`<p class="bd a d2">${esc(sl.body)}</p>`:''}</div>
        ${sl.img?`<div class="arch a d2"><div class="im" style="background-image:url('${sl.img}')"></div></div>`:''}</div>`}
    if(sl.type==='number'){
      body=`<div class="cz t-number">${sl.title?`<div class="plate a d1"><h2>${esc(sl.title)}</h2></div>`:''}<div class="big a d2"><span class="n" data-to="${+sl.value||0}" data-d="${+sl.decimals||0}">${fmt(0,+sl.decimals||0)}</span>${sl.unit?`<span class="u">${esc(sl.unit)}</span>`:''}</div></div>`}
    if(sl.type==='map'){const pins=sl.pins||[];const M=window.LIBYA_MAP;
      body=`<div class="cz t-map"><div class="ttl"><div class="plate a d1"><h2>${esc(sl.title)}</h2></div></div>
        <div class="mp a d2"><svg viewBox="0 0 ${M.w} ${M.h}"><path class="ly" d="${M.libya}"/></svg>${pins.map((p,j)=>`<div class="pin" style="left:${p.x*100}%;top:${p.y*100}%;animation-delay:${.7+j*.18}s"><span class="rg rg2"></span><span class="rg"></span><span class="dot"></span>${p.n?`<span class="lb">${esc(p.n)}</span>`:''}</div>`).join('')}</div></div>`}
    if(sl.type==='cards'){const it=(sl.items||[]).slice(0,3);
      body=`<div class="cz t-cards">${it.length?`<div class="row">${it.map((c,j)=>{const cc=CARDC[(c.color!=null?c.color:j)%CARDC.length];return `<div class="card a d${j+1}" style="--c:${cc[0]};--t:${cc[1]}"><span class="no">0${j+1}</span><b>${esc(c.title)}</b>${c.desc?`<span>${esc(c.desc)}</span>`:''}</div>`}).join('')}</div>`:''}
        ${sl.barLabel||sl.barPct?`<div class="bar a d4"><div class="bh"><b>${esc(sl.barLabel||'')}</b><span>%${+sl.barPct||0}</span></div><div class="tr"><i style="width:${Math.max(0,Math.min(100,+sl.barPct||0))}%"></i></div></div>`:''}</div>`}
    return `<div class="side"><div class="yr"><i></i>${esc(D.title||'حصاد العام 2026')}</div><div class="tt" style="${(sl.strip||s.name).length>12?'font-size:52px':''}">${sl.strip?esc(sl.strip):'<span class="kw">الحصاد</span><br><span class="kn">'+esc(s.name)+'</span>'}</div><div class="sp"></div><div class="ico">${ICONS[s.icon]||''}</div><div class="dots"><i></i><b></b></div><div class="pg">${k+1} / ${n}</div></div>${body}`;
  }
  function renderSlide(cont){
    const i=S.si,k=S.k,s=sec(D,i),list=slides(i),sl=list[k];if(!sl)return home();
    const n=swap(slideHTML(s,sl,i,k,list.length),'v-slide pl-'+(sl.side||'left')+(cont?' cont':''));
    n.style.setProperty('--sc',s.color);n.style.setProperty('--sct',s.ink);n.style.setProperty('--sl',DEF[i].light||s.color);kash(n);
    const num=n.querySelector('.n[data-to]');if(num){const to=+num.dataset.to,d=+num.dataset.d,t0=performance.now()+300;const f=t=>{if(!num.isConnected)return;const q=Math.max(0,Math.min(1,(t-t0)/1700)),e=1-Math.pow(1-q,3);num.textContent=fmt(to*e,d);if(q<1)requestAnimationFrame(f)};requestAnimationFrame(f)}
  }
  function render(){if(S.v==='open')renderOpen();else if(S.v==='home')renderHome();else renderSlide(false)}
  /* navigation */
  function home(){if(S.v==='slide')done[S.si]=1;S.v='home';renderHome()}
  function open(i,k){if(!slides(i).length)return;S={v:'slide',si:i,k:k||0};renderSlide(false)}
  function next(){
    if(S.v==='open')return home();
    if(S.v==='home'){const vis=visible().filter(i=>slides(i).length);const nx=vis.find(i=>!done[i]);return nx!=null?open(nx):null}
    if(S.k<slides(S.si).length-1){S.k++;renderSlide(true)}else home()}
  function prev(){
    if(S.v==='home'){S.v='open';return renderOpen()}
    if(S.v==='slide'){if(S.k>0){S.k--;renderSlide(true)}else home()}}
  /* input */
  let x0=0,y0=0;
  st.addEventListener('pointerdown',e=>{x0=e.clientX;y0=e.clientY});
  st.addEventListener('pointerup',e=>{const k=st.getBoundingClientRect().width/2304||1;const dx=(e.clientX-x0)/k,dy=(e.clientY-y0)/k;
    if(Math.abs(dx)>110&&Math.abs(dx)>Math.abs(dy)*1.3){return dx>0?next():prev()}
    if(Math.hypot(dx,dy)>25)return;
    if(S.v==='open')return home();
    if(S.v==='home'){const t=e.target.closest('.tile[data-s]');if(t)open(+t.dataset.s);return}
    if(S.v==='slide')next()});
  function set(d){D=d||D;if(S.v==='slide'&&!slides(S.si)[S.k])S={v:'home',si:0,k:0};render()}
  function show(i,k){S={v:'slide',si:i,k:k||0};renderSlide(false)}
  render();
  return {set,next,prev,home,open,show,root:st,state:()=>Object.assign({},S),destroy(){ro.disconnect();st.remove()}};
}
window.BNHarvest={mount,DEF,ICONS,CARDC};
})();
