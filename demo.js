/* محتوى تجريبي — نصوص وصور ملفات التصميم «Benghazi TV – Annual Review 2026 - 3» */
(function(){
const M=window.LIBYA_MAP;
const P=(...names)=>names.map(n=>{const c=M.cities.find(x=>x.n===n);return c?{n,x:c.x/M.w,y:c.y/M.h}:null}).filter(Boolean);
let id=0;const S=o=>Object.assign({id:'demo'+(++id),side:'left',strip:''},o);
const IMG=k=>'img/demo/'+k+'.jpg';
const V=(o)=>{const pos={};Object.keys(o).forEach(k=>pos[k]=o[k]);return pos};
const HL=(ph,fs,arch)=>V(Object.assign({ht:{v:{'--ph':ph+'px','--fs':fs+'px','--lh':(fs*1.47).toFixed(1)+'px'}}},arch?{arch:{x:arch[0],v:{'--aw':arch[1]+'px'}}}:{}));
const NU=(n,u)=>V({nn:{v:{'--fs':n+'px'}},nu:{v:{'--fs':u+'px'}}});
const MP=()=>V({mt:{x:-1,v:{'--pw':'394px'}},mp:{v:{'--mpl':'778px','--mpt':'218px','--mpw':'538px','--mph':'524px'}}});
const C=(t,d,c)=>({title:t,desc:d,color:c});
window.BNHarvestDemo=function(){id=0;return {title:'حصاد العام 2026',sections:[
 {key:'khadami',name:'الخدمي',on:true,slides:[
  S({type:'headline',title:'عام الإعمار: مشاريع\nالبنية التحتية تتوسع\nفي المدن',body:'انطلاق مشاريع طرق وصرف صحي\nومدارس جديدة في عدة بلديات\nخلال 2026',img:IMG('khadami')}),
  S({type:'number',title:'إجمــالي المشــاريع الخدمية المنجزة',value:1571,decimals:0,unit:'مشروعًا'}),
  S({type:'map',title:'أبرز المدن\nالتي شهدت\nمشاريع\nتنموية',pins:P('بنغازي','درنة','سرت','سبها','الكفرة'),pos:V({'pl-0':{x:-14},'pl-1':{x:16}})}),
  S({type:'cards',strip:'الإعمار\nوالمشاريع',items:[C('الطرق والجسور','إنجاز 1,200 كم\nمن الطرق',0),C('المدارس','افتتاح 85 مدرسة\nجديدة',1),C('المياه والصرف','تأهيل\n40 محطة',2)],barLabel:'نسبة الإنجاز العامة',barPct:65}),
  S({type:'video',title:'',img:IMG('khadami'),full:'all'})]},
 {key:'riyadi',name:'الرياضي',on:true,slides:[
  S({type:'headline',title:'موسم رياضي\nاستثنائي وملاعب\nجديدة تفتح أبوابها',body:'استضافة بطولات محلية وعربية\nعلى ملاعب أعيد تأهيلها',img:IMG('riyadi'),pos:HL(402,53.7,[-4,526])}),
  S({type:'number',title:'عدد المباريات التي احتضنتها الملاعب الليبية',value:412,decimals:0,unit:'مباراة',pos:NU(384.3,87.2)}),
  S({type:'cards',items:[C('الملاعب','تأهيل\n12 ملعبًا',0),C('البطولات','تنظيم\n6 بطولات',1),C('الميداليات','28 ميدالية\nخارجية',2)],barLabel:'جاهزية المنشآت',barPct:80}),
  S({type:'video',title:'',img:IMG('riyadi'),full:'all'})]},
 {key:'iqtisadi',name:'الاقتصادي',on:true,slides:[
  S({type:'headline',title:'مؤشــرات الاستثمار\nومشــاريع التنميــة\n2026',body:'نمو في حركة الموانئ وعودة\nشركات أجنبية إلى السوق المحلي',img:IMG('iqtisadi'),pos:HL(400,53.3,[3,507])}),
  S({type:'number',title:'متوسـط الإنتــاج اليـومي من النفط',value:1.4,decimals:1,unit:'مليون برميل',pos:NU(382.5,86.8)}),
  S({type:'map',title:'الموانئ\nوالحقول\nالأكثر\nنشاطًا',pins:P('البريقة','راس لانوف','طبرق','جالو'),pos:Object.assign(MP(),{'pl-0':{x:53,y:-22},'pl-1':{x:-52,y:-22}})}),
  S({type:'cards',items:[C('الاستثمار','توقيع 64 عقدًا\nجديدًا',0),C('الموانئ','ارتفاع الحركة\n22%',1),C('المشروعات الصغرى','تمويل\n3,000 مشروع',2)],barLabel:'تنفيذ الخطة الاقتصادية',barPct:58}),
  S({type:'video',title:'',img:IMG('iqtisadi'),full:'all'})]},
 {key:'siyasi',name:'السياسي',on:true,slides:[
  S({type:'headline',title:'حراك سياسي\nومشاورات لتوحيد\nالمؤسسات',body:'جولات حوار محلية ودولية طوال\nالعام حول المسار الانتخابي',img:IMG('siyasi'),pos:HL(400,53.7,[8,502])}),
  S({type:'number',title:'جولات الحــوار التي عُقدت خلال العام',value:27,decimals:0,unit:'جولة',pos:NU(384.3,87.2)}),
  S({type:'cards',items:[C('البلديات','انتخابات في\n58 بلدية',0),C('التشريعات','إقرار\n14 قانونًا',1),C('المصالحة','11 اتفاقًا\nمحليًا',2)],barLabel:'نسبة المشاركة في الانتخابات البلدية',barPct:72}),
  S({type:'video',title:'',img:IMG('siyasi'),full:'all'})]},
 {key:'kharji',name:'الخارجي',on:false,slides:[]},
 {key:'askari',name:'العسكري',on:true,slides:[
  S({type:'headline',title:'تأمين الحدود\nوتطوير القدرات',body:'دوريات مكثفة في الجنوب وبرامج\nتدريب وتأهيل للوحدات',img:IMG('askari'),pos:HL(401,53.7,[8,501])}),
  S({type:'map',title:'نقاط\nالتأمين\nالحدودية\nالرئيسية',pins:P('الكفرة','غات','أوباري','مرزق','طبرق'),pos:Object.assign(MP(),{'pl-2':{x:-37,y:-10},'pl-3':{x:43,y:6}})}),
  S({type:'number',title:'دورات تدريبيـة نُفذت خلال العام',value:230,decimals:0,unit:'دورة',pos:NU(377.1,85.6)}),
  S({type:'video',title:'',img:IMG('askari'),full:'all'})]}
,
 {key:'media',name:'قصة الميديا',pre:'',on:true,slides:[
  S({type:'statement',icons:['facebook','tiktok','instagram','youtube'],kicker:'منذ فبراير 2026',title:'أقل من عام على الانطلاق..\nوتلفزيون بنغازي يعلن حضوره بالأرقام',body:'حضورٌ يبدأ من بنغازي.. ولا يقف عند حدودها'}),
  S({type:'platform',icon:'facebook',name:'فيسبوك',tag:'المنافسة اليومية',main:{pre:'أكثر من',value:373,decimals:0,unit:'مليون',label:'مشاهدة'},side:[{kind:'num',value:700,unit:'ألف',label:'متابع'}],months:[3,7],monthsLabel:'ذروة التفاعل: مارس ويوليو'}),
  S({type:'platform',icon:'tiktok',name:'تيك توك',tag:'قفزة تجاوزت التوقعات',main:{value:40,decimals:0,unit:'مليون',label:'مشاهدة'},side:[{kind:'ring',value:95,label:'عبر صفحة «لك»'},{kind:'num',value:77,unit:'ألف',label:'متابع جديد'}]}),
  S({type:'post',icon:'tiktok',frame:'phone',kicker:'تيك توك · الأعلى مشاهدة',title:'تحقيق «السم في كل قضمة»',value:681,unit:'ألف',label:'مشاهدة'}),
  S({type:'platform',icon:'instagram',name:'إنستغرام',tag:'الصورة تسبق الكلمة',main:{pre:'أكثر من',value:33,decimals:0,unit:'مليون',label:'مشاهدة'},side:[{kind:'num',pre:'أكثر من',value:33,unit:'ألف',label:'متابع'}]}),
  S({type:'post',icon:'instagram',frame:'phone',kicker:'إنستغرام · الأبرز',title:'فرانكي دي يونغ\nيثني على منتخب المغرب',value:620,unit:'ألف',label:'مشاهدة'}),
  S({type:'platform',icon:'youtube',name:'يوتيوب',tag:'حيث تُكسب الثقة',main:{value:6,decimals:0,unit:'ملايين',label:'مشاهدة'},side:[{kind:'num',value:10,unit:'دقائق',label:'متوسط مدة المشاهدة'},{kind:'num',value:27,unit:'ألف',label:'مشترك'}]}),
  S({type:'post',icon:'youtube',frame:'wide',kicker:'يوتيوب · الأعلى مشاهدة',title:'الحلقة الأولى من\nمسلسل «القرار»',value:547,unit:'ألف',label:'مشاهدة'}),
  S({type:'totals',a:{pre:'أكثر من',value:450,unit:'مليون',label:'مشاهدة'},b:{value:880,unit:'ألف',label:'متابع'},routeLabel:'الوصول',route:'بنغازي|طرابلس|العواصم العربية',ageFrom:18,ageTo:44,ageLabel:'الفئة الأكثر متابعة: الشباب'}),
  S({type:'statement',quote:true,title:'الأرقام لا تصنع التاريخ وحدها..\nلكنها حين تأتي من نبض الناس، تصبح شهادة',body:'تلفزيون بنغازي.. من بنغازي إلى العالم، وللحكاية بقية',logo:true}),
  S({type:'video',title:'',img:null,full:'all'})]}
 ,{key:'maydani',name:'تغطيات ميدانية',pre:'',on:true,slides:[]}
]}};
})();
