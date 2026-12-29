/* BNTV — حصاد العام 2026 · renderer shared by the screen and the editor preview.
   BNHarvest.mount(host,{preview}) -> {set(data), next(), prev(), home(), open(si,k), show(si,k)} */
(function(){
'use strict';
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const PRE=s=>s.pre!=null?s.pre:'الحصاد';
const fmt=(v,d)=>Number(v||0).toLocaleString('en-US',{minimumFractionDigits:d||0,maximumFractionDigits:d||0});
const SOC={"facebook":{"n":"فيسبوك","c":"#0866FF","p":"M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z"},"instagram":{"n":"إنستغرام","c":"linear-gradient(45deg,#FEDA75 0%,#FA7E1E 25%,#D62976 50%,#962FBF 75%,#4F5BD5 100%)","p":"M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077"},"tiktok":{"n":"تيك توك","c":"#000000","p":"M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"},"youtube":{"n":"يوتيوب","c":"#FF0000","p":"M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"},"x":{"n":"إكس","c":"#000000","p":"M14.234 10.162 22.977 0h-2.072l-7.591 8.824L7.251 0H.258l9.168 13.343L.258 24H2.33l8.016-9.318L16.749 24h6.993zm-2.837 3.299-.929-1.329L3.076 1.56h3.182l5.965 8.532.929 1.329 7.754 11.09h-3.182z"},"snapchat":{"n":"سناب شات","c":"#FFFC00","p":"M12.206.793c.99 0 4.347.276 5.93 3.821.529 1.193.403 3.219.299 4.847l-.003.06c-.012.18-.022.345-.03.51.075.045.203.09.401.09.3-.016.659-.12 1.033-.301.165-.088.344-.104.464-.104.182 0 .359.029.509.09.45.149.734.479.734.838.015.449-.39.839-1.213 1.168-.089.029-.209.075-.344.119-.45.135-1.139.36-1.333.81-.09.224-.061.524.12.868l.015.015c.06.136 1.526 3.475 4.791 4.014.255.044.435.27.42.509 0 .075-.015.149-.045.225-.24.569-1.273.988-3.146 1.271-.059.091-.12.375-.164.57-.029.179-.074.36-.134.553-.076.271-.27.405-.555.405h-.03c-.135 0-.313-.031-.538-.074-.36-.075-.765-.135-1.273-.135-.3 0-.599.015-.913.074-.6.104-1.123.464-1.723.884-.853.599-1.826 1.288-3.294 1.288-.06 0-.119-.015-.18-.015h-.149c-1.468 0-2.427-.675-3.279-1.288-.599-.42-1.107-.779-1.707-.884-.314-.045-.629-.074-.928-.074-.54 0-.958.089-1.272.149-.211.043-.391.074-.54.074-.374 0-.523-.224-.583-.42-.061-.192-.09-.389-.135-.567-.046-.181-.105-.494-.166-.57-1.918-.222-2.95-.642-3.189-1.226-.031-.063-.052-.15-.055-.225-.015-.243.165-.465.42-.509 3.264-.54 4.73-3.879 4.791-4.02l.016-.029c.18-.345.224-.645.119-.869-.195-.434-.884-.658-1.332-.809-.121-.029-.24-.074-.346-.119-1.107-.435-1.257-.93-1.197-1.273.09-.479.674-.793 1.168-.793.146 0 .27.029.383.074.42.194.789.3 1.104.3.234 0 .384-.06.465-.105l-.046-.569c-.098-1.626-.225-3.651.307-4.837C7.392 1.077 10.739.807 11.727.807l.419-.015h.06z","ink":"#000"},"threads":{"n":"ثريدز","c":"#000000","p":"M18.263 11.097c-.03-3.486-1.92-5.586-5.111-5.586-2.13 0-3.922.963-4.863 2.499l2.062 1.438c.535-.843 1.272-1.543 2.628-1.543 1.528 0 2.318.85 2.544 2.431a15 15 0 0 0-2.236-.173c-4.125 0-6.068 1.867-6.068 4.336s1.943 3.99 4.804 3.99c3.139 0 5.013-2.115 5.781-4.735.798.361 1.348 1.204 1.348 2.47 0 3.387-3.907 5.232-7.22 5.232-4.885 0-8.077-3.207-8.077-8.424 0-6.392 4.223-10.487 9.9-10.487 3.808 0 5.69 1.671 6.97 3.914l2.108-1.475C21.44 2.078 18.331 0 13.663 0 6.227 0 1.168 5.277 1.168 12.934c0 7 4.953 11.066 10.856 11.066 4.878 0 9.809-2.846 9.809-7.716 0-2.545-1.46-4.231-3.569-5.187m-6.33 4.855c-1.077 0-2.026-.512-2.026-1.453 0-1.483 1.822-1.934 3.606-1.934.678 0 1.34.045 1.927.173-.422 1.927-1.671 3.215-3.508 3.214Z"},"telegram":{"n":"تيليغرام","c":"#26A5E4","p":"M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"},"whatsapp":{"n":"واتساب","c":"#25D366","p":"M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"}};window.BNSocial=SOC;
const SICO=(k,cls='')=>{const o=SOC[k];return o?`<span class="soc ${cls}" style="--sb:${o.c}"><svg viewBox="0 0 24 24"><path d="${o.p}" fill="${o.ink||'#fff'}"/></svg></span>`:''};
const ICP={field:'img/ic-field.png',media:'img/ic-media.png',landmark:'img/ic-landmark.png',trophy:'img/ic-trophy.png',chart:'img/ic-chart.png',columns:'img/ic-columns.png',shield:'img/ic-shield.png'};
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
 {key:'media',icbg:'#5A22CC',acc:'#B794FF',light:'#C9B0FF',dot:'#FE2132',name:'قصة الميديا',pre:'',color:'#7A3FF2',ink:'#fff',icon:'media'},
 {key:'maydani',icbg:'#C98A00',acc:'#FFC233',light:'#FFD978',dot:'#FE2132',name:'تغطيات ميدانية',pre:'',color:'#F2A900',ink:'#2A1019',icon:'field'}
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
    const vis=visible(),n0=vis.length,top=n0<=3?n0:Math.floor(n0/2),rest=n0-top,gcd=(a,b)=>b?gcd(b,a%b):a,cols=rest?top*rest/gcd(top,rest):top;
    const n=swap(`<div class="head a" data-k="head"><div class="story"></div>${strip6().replace(' data-k="o-strip"','')}<b>${esc(D.title||'حصاد العام 2026')}</b></div>
      <div class="grid" style="grid-template-columns:repeat(${cols},1fr)">${vis.map((i,j)=>{const s=sec(D,i),c=slides(i).length,sp=j<top?cols/top:cols/rest,ic=ICP[s.icon];
        return `<div class="tile ${(j<top?top:rest)>=4?'nar':''} ${done[i]?'done':''} ${c?'':'empty'}" data-s="${i}" data-k="t-${s.key}" style="--sp:${sp};--c:${s.color};--t:${s.ink};${ic?`--icm:url(${ic});`:''}animation-delay:${.15+j*.08}s"><div class="ic"${ic?'':' style="background:none;-webkit-mask:none;mask:none"'}>${ic?'':ICONS[s.icon]||''}</div><div class="nm">${PRE(s)?`<small>${esc(PRE(s))}</small>`:''}<b>${esc(s.name)}</b></div><span class="cnt">${c}</span></div>`}).join('')}</div>`,'v-home');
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
      body=`<div class="cz t-plat"><div class="plate pf-h a d1" data-k="pf-h">${sl.logo?`<div class="pf-lg"><img src="${sl.logo}" alt=""></div>`:SOC[sl.icon]?SICO(sl.icon,'pf-lg'):'<div class="pf-lg"><i></i></div>'}<h2>${esc(sl.name||'')}</h2>${sl.tag?`<span class="pf-tag">${esc(sl.tag)}</span>`:''}</div>
        <div class="pf-m a d2" data-k="pf-m">${m.pre?`<div class="pf-pre">${esc(m.pre)}</div>`:''}<div class="pf-big">${NUM(m.value,m.decimals,0)}${m.unit?`<span class="pf-u">${esc(m.unit)}</span>`:''}</div>${m.label?`<div class="pf-l">${esc(m.label)}</div>`:''}
          ${mo.length?`<div class="pf-mo" data-k="pf-mo"><div class="bars">${MON.map((x,j)=>`<i class="${mo.includes(j+1)?'pk':''}" style="--d:${.6+j*.04}s">${mo.includes(j+1)?`<b>${x}</b>`:''}</i>`).join('')}</div>${sl.monthsLabel?`<div class="pf-mol">${esc(sl.monthsLabel)}</div>`:''}</div>`:''}</div>
        <div class="pf-s">${sd.map((x,j)=>x.kind==='ring'?`<div class="pf-c ring a d${j+3}" data-k="pf-s${j}"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="50" class="tk"/><circle cx="60" cy="60" r="50" class="fl" style="--p:${Math.max(0,Math.min(100,+x.value||0))}"/></svg><div class="rv">${NUM(x.value,x.decimals,400+j*200)}<small>%</small></div><div class="pf-cl">${esc(x.label||'')}</div></div>`
          :`<div class="pf-c a d${j+3}" data-k="pf-s${j}">${x.pre?`<div class="pf-pre">${esc(x.pre)}</div>`:''}<div class="pf-cn">${NUM(x.value,x.decimals,400+j*200)}${x.unit?`<span>${esc(x.unit)}</span>`:''}</div><div class="pf-cl">${esc(x.label||'')}</div></div>`).join('')}</div></div>`}
    if(sl.type==='post'){const fr=sl.frame==='wide'?'wide':'phone';
      body=`<div class="cz t-post f-${fr}"><div class="po-d a d1" data-k="po-d"><div class="scr" style="${sl.img?`background-image:url('${sl.img}')`:''}"></div><div class="pl"><i></i></div></div>
        <div class="po-t a d2" data-k="po-t">${sl.kicker||SOC[sl.icon]?`<span class="po-k">${SICO(sl.icon,'sm')}${esc(sl.kicker||'')}</span>`:''}<div class="plate"><h2>${esc(sl.title||'')}</h2></div>
          ${sl.value!==''&&sl.value!=null?`<div class="po-n">${NUM(sl.value,sl.decimals,300)}${sl.unit?`<span class="po-u">${esc(sl.unit)}</span>`:''}</div>`:''}${sl.label?`<div class="po-l ${sl.value!==''&&sl.value!=null?'':'big'}">${esc(sl.label)}</div>`:''}</div></div>`}
    if(sl.type==='totals'){const A=sl.a||{},B=sl.b||{},rt=String(sl.route||'').split('|').map(x=>x.trim()).filter(Boolean),af=+sl.ageFrom||0,at=+sl.ageTo||0,lo=13,hi=65,pc=v=>Math.max(0,Math.min(100,(v-lo)/(hi-lo)*100));
      const card=(X,k,dl,dd)=>`<div class="plate to-c a d${dd}" data-k="${k}">${X.pre?`<div class="pf-pre">${esc(X.pre)}</div>`:''}<div class="to-n">${NUM(X.value,X.decimals,dl)}${X.unit?`<span class="to-u">${esc(X.unit)}</span>`:''}</div><div class="to-l">${esc(X.label||'')}</div></div>`;
      body=`<div class="cz t-tot"><div class="to-row">${card(A,'to-a',0,1)}${card(B,'to-b',250,2)}</div><div class="to-row2">
        ${rt.length?`<div class="to-r a d3" data-k="to-r">${sl.routeLabel?`<div class="to-h">${esc(sl.routeLabel)}</div>`:''}<div class="route">${rt.map((x,j)=>`${j?`<i class="ln ${j===rt.length-1?'ar':''}"></i>`:''}<span class="nd ${j===rt.length-1?'last':''}"><b></b>${esc(x)}</span>`).join('')}</div></div>`:''}
        ${at?`<div class="to-g a d4" data-k="to-g">${sl.ageLabel?`<div class="to-h">${esc(sl.ageLabel)}</div>`:''}<div class="ag"><b>${af}</b><span>–</span><b>${at}</b><small>${esc(sl.ageUnit||'سنة')}</small></div><div class="sc"><i style="right:${pc(af)}%;width:${pc(at)-pc(af)}%"></i>${[13,18,25,35,44,55,65].map(v=>`<em style="right:${pc(v)}%">${v===65?'+65':v}</em>`).join('')}</div></div>`:''}</div></div>`}
    if(sl.type==='trio'){const it=(sl.items||[]).slice(0,3);
      body=`<div class="cz t-tot t-trio">${sl.kicker?`<span class="tr-k a d1" data-k="tr-k">${esc(sl.kicker)}</span>`:''}<div class="to-row">${it.map((X,j)=>`<div class="plate to-c a d${j+1}" data-k="tr-${j}">${X.pre?`<div class="pf-pre">${esc(X.pre)}</div>`:''}<div class="to-n">${NUM(X.value,X.decimals,j*350)}${X.unit?`<span class="to-u">${esc(X.unit)}</span>`:''}</div><div class="to-l">${esc(X.label||'')}</div></div>`).join('')}</div>${sl.note?`<div class="tr-nt a d4" data-k="tr-n">${esc(sl.note)}</div>`:''}</div>`}
    if(sl.type==='journey'){const st=String(sl.stops||'').split('\n').map(x=>x.split('|').map(y=>y.trim())).filter(x=>x[0]);
      body=`<div class="cz t-jr"><div class="plate jr-h a d1" data-k="jr-h">${sl.value!==''&&sl.value!=null?`<span class="jr-n">${NUM(sl.value,0,200)}</span>`:''}<div><h2>${esc(sl.title||'')}</h2>${sl.kicker?`<small>${esc(sl.kicker)}</small>`:''}</div></div>
        <div class="jr-t a d2" data-k="jr-t" style="--n:${st.length}"><i class="jr-ln"></i>${st.map((x,j)=>`<div class="jr-s ${j===st.length-1?'last':''} ${j===0?'first':''}" style="--j:${j};animation-delay:${.7+j*.32}s"><b></b><strong>${esc(x[0])}</strong>${x[1]?`<em>${esc(x[1])}</em>`:''}</div>`).join('')}</div>
        ${sl.note?`<div class="jr-nt a d4" data-k="jr-n">${esc(sl.note)}</div>`:''}</div>`}
    if(sl.type==='tags'){const tg=String(sl.tags||'').split('|').map(x=>x.trim()).filter(Boolean);
      body=`<div class="cz t-tg"><div class="tg-m a d1" data-k="tg-m">${sl.kicker?`<span class="tg-k">${esc(sl.kicker)}</span>`:''}<div class="tg-n">${NUM(sl.value,sl.decimals,200)}${sl.unit?`<span class="tg-u">${esc(sl.unit)}</span>`:''}</div>${sl.label?`<div class="tg-l">${esc(sl.label)}</div>`:''}</div>
        <div class="tg-c a d2" data-k="tg-c"><div class="tg-w">${tg.map((x,j)=>`<span style="animation-delay:${.6+j*.12}s"><b></b>${esc(x)}</span>`).join('')}</div>${sl.note?`<div class="tg-nt">${esc(sl.note)}</div>`:''}</div></div>`}
    if(sl.type==='statement'){
      body=`<div class="cz t-stat ${sl.quote?'q':''}"><div class="sw">${(sl.icons||[]).filter(k=>SOC[k]).length?`<div class="st-ic a d1" data-k="st-i">${sl.icons.filter(k=>SOC[k]).map(k=>SICO(k)).join('')}</div>`:''}${sl.kicker?`<span class="sx a d1" data-k="st-k">${esc(sl.kicker)}</span>`:''}<h2 class="st-t a d2" data-k="st-t">${esc(sl.title||'')}</h2>${sl.body?`<p class="st-b a d3" data-k="st-b">${esc(sl.body)}</p>`:''}${sl.logo?'<div class="st-lg a d4" data-k="st-l"></div>':''}</div></div>`}
    const L2=PRE(s)?[PRE(s),s.name]:(s.name.split(' ').length>1?[s.name.split(' ')[0],s.name.split(' ').slice(1).join(' ')]:[s.name]);
    const st=sl.strip?`<span class="kc">${esc(sl.strip)}</span>`:L2.map(w=>'<span class="kw" data-w="'+esc(w)+'">'+esc(w)+'</span>').join('<br>');
    return `<div class="side" data-k="side"><div class="yr"><i></i><span>${esc(D.title||'حصاد العام 2026')}</span></div><div class="tt">${st}</div><div class="ico">${ICONS[s.icon]||''}</div><div class="dots"><i></i><b></b></div></div>${body}`;
  }
  function renderSlide(cont){
    const i=S.si,k=S.k,s=sec(D,i),list=slides(i),sl=list[k];if(!sl)return home();
    const n=swap(slideHTML(s,sl,i,k,list.length),'v-slide sk-'+s.key+' pl-'+(sl.side||'left')+(cont?' cont':''));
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
