/* محتوى تجريبي افتراضي — للتجربة فقط، ليس أخباراً حقيقية */
(function(){
const M=window.LIBYA_MAP;
const P=(...names)=>names.map(n=>{const c=M.cities.find(x=>x.n===n);return {n,x:c.x/M.w,y:c.y/M.h}});
let id=0;const S=o=>Object.assign({id:'demo'+(++id),strip:''},o);
const IMG=k=>'img/demo/'+k+'.jpg';
window.BNHarvestDemo=function(){id=0;return {title:'حصاد العام 2026',sections:[
 {key:'khadami',name:'الخدمي',on:true,slides:[
  S({type:'headline',side:'left',title:'عام الإعمار: مشاريع البنية التحتية تتوسع في المدن',body:'انطلاق مشاريع طرق وصرف صحي ومدارس جديدة في عدة بلديات خلال 2026',img:IMG('khadami')}),
  S({type:'number',side:'right',title:'إجمالي المشاريع الخدمية المنجزة',value:1571,decimals:0,unit:'مشروعًا'}),
  S({type:'map',side:'left',title:'أبرز المدن التي شهدت مشاريع تنموية',pins:P('بنغازي','درنة','سرت','سبها','الكفرة')}),
  S({type:'cards',side:'right',strip:'الإعمار والمشاريع',items:[{title:'الطرق والجسور',desc:'إنجاز 1,200 كم من الطرق',color:0},{title:'المدارس',desc:'افتتاح 85 مدرسة جديدة',color:1},{title:'المياه والصرف',desc:'تأهيل 40 محطة',color:2}],barLabel:'نسبة الإنجاز العامة',barPct:65})]},
 {key:'riyadi',name:'الرياضي',on:true,slides:[
  S({type:'headline',side:'left',title:'موسم رياضي استثنائي وملاعب جديدة تفتح أبوابها',body:'استضافة بطولات محلية وعربية على ملاعب أعيد تأهيلها',img:IMG('riyadi')}),
  S({type:'number',side:'right',title:'عدد المباريات التي احتضنتها الملاعب الليبية',value:412,decimals:0,unit:'مباراة'}),
  S({type:'cards',side:'left',items:[{title:'الملاعب',desc:'تأهيل 12 ملعبًا',color:0},{title:'البطولات',desc:'تنظيم 6 بطولات',color:1},{title:'الميداليات',desc:'28 ميدالية خارجية',color:2}],barLabel:'جاهزية المنشآت',barPct:80})]},
 {key:'iqtisadi',name:'الاقتصادي',on:true,slides:[
  S({type:'headline',side:'right',title:'مؤشرات الاستثمار ومشاريع التنمية 2026',body:'نمو في حركة الموانئ وعودة شركات أجنبية إلى السوق المحلي',img:IMG('iqtisadi')}),
  S({type:'number',side:'left',title:'متوسط الإنتاج اليومي من النفط',value:1.4,decimals:1,unit:'مليون برميل'}),
  S({type:'map',side:'right',title:'الموانئ والحقول الأكثر نشاطًا',pins:P('البريقة','راس لانوف','طبرق','جالو')}),
  S({type:'cards',side:'left',items:[{title:'الاستثمار',desc:'توقيع 64 عقدًا جديدًا',color:0},{title:'الموانئ',desc:'ارتفاع الحركة 22%',color:1},{title:'المشروعات الصغرى',desc:'تمويل 3,000 مشروع',color:2}],barLabel:'تنفيذ الخطة الاقتصادية',barPct:58})]},
 {key:'siyasi',name:'السياسي',on:true,slides:[
  S({type:'headline',side:'left',title:'حراك سياسي ومشاورات لتوحيد المؤسسات',body:'جولات حوار محلية ودولية طوال العام حول المسار الانتخابي',img:IMG('siyasi')}),
  S({type:'number',side:'right',title:'جولات الحوار التي عُقدت خلال العام',value:27,decimals:0,unit:'جولة'}),
  S({type:'cards',side:'left',items:[{title:'البلديات',desc:'انتخابات في 58 بلدية',color:0},{title:'التشريعات',desc:'إقرار 14 قانونًا',color:1},{title:'المصالحة',desc:'11 اتفاقًا محليًا',color:2}],barLabel:'نسبة المشاركة في الانتخابات البلدية',barPct:72})]},
 {key:'kharji',name:'الخارجي',on:true,slides:[
  S({type:'headline',side:'right',title:'انفتاح دبلوماسي وعودة السفارات',body:'زيارات رسمية متبادلة واتفاقيات تعاون في الطاقة والتعليم والصحة',img:IMG('kharji')}),
  S({type:'number',side:'left',title:'سفارات وقنصليات أعادت فتح أبوابها',value:19,decimals:0,unit:'بعثة'}),
  S({type:'cards',side:'right',items:[{title:'الاتفاقيات',desc:'توقيع 36 مذكرة تفاهم',color:0},{title:'الزيارات',desc:'45 زيارة رسمية',color:1},{title:'المؤتمرات',desc:'استضافة 8 مؤتمرات',color:2}],barLabel:'تنفيذ الاتفاقيات الموقعة',barPct:47})]},
 {key:'askari',name:'العسكري',on:true,slides:[
  S({type:'headline',side:'left',title:'تأمين الحدود وتطوير القدرات',body:'دوريات مكثفة في الجنوب وبرامج تدريب وتأهيل للوحدات',img:IMG('askari')}),
  S({type:'map',side:'right',title:'نقاط التأمين الحدودية الرئيسية',pins:P('الكفرة','غات','أوباري','مرزق','طبرق')}),
  S({type:'number',side:'left',title:'دورات تدريبية نُفذت خلال العام',value:230,decimals:0,unit:'دورة'})]}
]}};
})();
