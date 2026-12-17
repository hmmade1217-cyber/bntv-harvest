/* محتوى تجريبي افتراضي — للتجربة فقط، ليس أخباراً حقيقية */
(function(){
const M=window.LIBYA_MAP;
const P=(...names)=>names.map(n=>{const c=M.cities.find(x=>x.n===n);return {n,x:c.x/M.w,y:c.y/M.h}});
let id=0;const S=o=>Object.assign({id:'demo'+(++id),strip:''},o);
const IMG=k=>'img/demo/'+k+'.jpg';
window.BNHarvestDemo=function(){id=0;return {title:'حصاد العام 2026',sections:[
 {key:'khadami',name:'الخدمي',on:true,slides:[
  S({type:'headline',side:'left',title:'مؤشرات الاستثمار ومشاريع التنمية 2026',body:'تعكس حجم النشاط الاقتصادي وفرص النمو، من خلال متابعة حجم الاستثمارات.',img:IMG('khadami')}),
  S({type:'number',side:'left',title:'تطوير وتحسين شبكة الكهرباء في ليبيا',value:1571,decimals:0,unit:'مشروعًا'}),
  S({type:'map',side:'left',title:'مشاريع تنموية في مختلف المدن',pins:P('طرابلس','بنغازي','سبها')}),
  S({type:'cards',side:'left',items:[{title:'الطرق والجسور',desc:'إنجاز 1,200 كم من الطرق الحديثة.',color:0},{title:'محطات الطاقة',desc:'إضافة 1,800 ميجاوات للشبكة.',color:1},{title:'المطارات والموانئ',desc:'تحديث 4 مطارات دولية بالكامل.',color:2}],barLabel:'نسبة انجاز المشاريع الاقتصادية',barPct:65})]},
 {key:'riyadi',name:'الرياضي',on:true,slides:[
  S({type:'headline',side:'left',title:'ليبيا تسجل الهدف الأول',body:'الدقيقة 17: تسديدة يسارية متقنة تستقر في الشباك وتمنح ليبيا التقدم.',img:IMG('riyadi')}),
  S({type:'number',side:'left',title:'الأهلي طرابلس يحقق سلسلة انتصارات تاريخية',value:48,decimals:0,unit:'فوزًا متتاليًا'}),
  S({type:'map',side:'left',title:'أبرز المدن الليبية التي احتضنت الفعاليات الرياضية',pins:P('طرابلس','بنغازي','سبها')}),
  S({type:'cards',side:'left',items:[{title:'الأهلي طرابلس',desc:'15 فوزًا من 18 مباراة',color:0},{title:'السويحلي',desc:'13 فوزًا من 18 مباراة',color:1},{title:'المدينة',desc:'8 انتصارات من 18 مباراة',color:3}],barLabel:'معدل الانتصارات الإجمالي للفرق الثلاثة',barPct:65})]},
 {key:'iqtisadi',name:'الاقتصادي',on:true,slides:[
  S({type:'headline',side:'left',title:'مؤشرات الاستثمار ومشاريع التنمية 2026',body:'تعكس حجم النشاط الاقتصادي وفرص النمو، من خلال متابعة حجم الاستثمارات.',img:IMG('iqtisadi')}),
  S({type:'number',side:'left',title:'سعر صرف الدينار الليبي أمام السوق الموازية',value:11.70,decimals:2,unit:'دينار ليبي'}),
  S({type:'map',side:'left',title:'أبرز المواقع الاقتصادية والتنموية في ليبيا',pins:P('طرابلس','بنغازي','سبها')}),
  S({type:'cards',side:'left',items:[{title:'الطرق والجسور',desc:'إنجاز 1,200 كم من الطرق الحديثة.',color:0},{title:'محطات الطاقة',desc:'إضافة 1,800 ميجاوات للشبكة.',color:1},{title:'المطارات والموانئ',desc:'تحديث 4 مطارات دولية بالكامل.',color:2}],barLabel:'نسبة انجاز المشاريع الاقتصادية',barPct:65})]},
 {key:'siyasi',name:'السياسي',on:true,slides:[
  S({type:'headline',side:'left',title:'حراك سياسي ومشاورات لتوحيد المؤسسات',body:'جولات حوار محلية ودولية طوال العام حول المسار الانتخابي',img:IMG('siyasi')}),
  S({type:'number',side:'left',title:'جولات الحوار التي عُقدت خلال العام',value:27,decimals:0,unit:'جولة'}),
  S({type:'cards',side:'left',items:[{title:'البلديات',desc:'انتخابات في 58 بلدية',color:0},{title:'التشريعات',desc:'إقرار 14 قانونًا',color:1},{title:'المصالحة',desc:'11 اتفاقًا محليًا',color:2}],barLabel:'نسبة المشاركة في الانتخابات البلدية',barPct:72})]},
 {key:'kharji',name:'الخارجي',on:true,slides:[
  S({type:'headline',side:'left',title:'انفتاح دبلوماسي وعودة السفارات',body:'زيارات رسمية متبادلة واتفاقيات تعاون في الطاقة والتعليم والصحة',img:IMG('kharji')}),
  S({type:'number',side:'left',title:'سفارات وقنصليات أعادت فتح أبوابها',value:19,decimals:0,unit:'بعثة'}),
  S({type:'cards',side:'left',items:[{title:'الاتفاقيات',desc:'توقيع 36 مذكرة تفاهم',color:0},{title:'الزيارات',desc:'45 زيارة رسمية',color:1},{title:'المؤتمرات',desc:'استضافة 8 مؤتمرات',color:2}],barLabel:'تنفيذ الاتفاقيات الموقعة',barPct:47})]},
 {key:'askari',name:'العسكري',on:true,slides:[
  S({type:'headline',side:'left',title:'تأمين الحدود وتطوير القدرات',body:'دوريات مكثفة في الجنوب وبرامج تدريب وتأهيل للوحدات',img:IMG('askari')}),
  S({type:'map',side:'left',title:'نقاط التأمين الحدودية الرئيسية',pins:P('الكفرة','غات','أوباري','مرزق','طبرق')}),
  S({type:'number',side:'left',title:'دورات تدريبية نُفذت خلال العام',value:230,decimals:0,unit:'دورة'})]}
]}};
})();
