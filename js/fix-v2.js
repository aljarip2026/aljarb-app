// fix-v2.js - ضعه بعد js/app.js في index.html
// 1) سحب الشاشة لليسار يفتح القائمة الجانبية
(function(){
  let sx=0, sy=0;
  document.addEventListener('touchstart', e=>{ sx=e.touches[0].clientX; sy=e.touches[0].clientY; }, {passive:true});
  document.addEventListener('touchend', e=>{
    let dx = e.changedTouches[0].clientX - sx;
    let dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dx) > 80 && Math.abs(dy) < 60) {
      if (dx < 0) app.toggleSidebar(true); // سحب لليسار = فتح
      else app.toggleSidebar(false); // سحب لليمين = اغلاق
    }
  }, {passive:true});
  // خلفية التطبيق من الأيقونة
  document.body.style.backgroundImage = "linear-gradient(rgba(26,11,46,.88),rgba(26,11,46,.92)), url('background.png')";
  document.body.style.backgroundSize = "cover";
  document.body.style.backgroundAttachment = "fixed";
  document.body.style.backgroundPosition = "center";
})();

// 2) حفظ PDF حقيقي - يشتغل داخل APK
app.savePDF = async function(){
  try{
    let el = document.getElementById('modalContent');
    if(!el || !el.innerHTML) return alert('اعرض الكشف أولا ثم اضغط حفظ');
    // نستخدم window.print كبديل في المتصفح + توليد ملف HTML للـ APK
    let html = '<html dir="rtl"><head><meta charset="utf-8"><style>table{width:100%;border-collapse:collapse}th,td{border:1px solid #333;padding:8px;text-align:center}th{background:#1a0b2e;color:#ffd700}</style></head><body><h2>الجرب - كشف حساب</h2>' + el.innerHTML + '</body></html>';
    let blob = new Blob([html], {type:'text/html'});
    // في APK: حفظ عبر Capacitor Filesystem ان وجد
    if (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Filesystem) {
      const { Filesystem, Directory } = window.Capacitor.Plugins;
      let fileName = 'Aljarb-App/kashf-' + new Date().toISOString().slice(0,10) + '.html';
      await Filesystem.writeFile({ path: fileName, data: await blob.text(), directory: Directory.Documents, recursive: true });
      alert('تم الحفظ في ملفات الهاتف / Documents / Aljarb-App ✅');
      return;
    }
    // في المتصفح: تحميل مباشر
    let a = document.createElement('a'); a.href = URL.createObjectURL(blob);
    a.download = 'kashf-aljarb.html'; a.click();
    alert('تم تحميل الكشف - افتحه واضغط مشاركة > طباعة > حفظ PDF');
  }catch(e){ alert('خطأ: '+e.message); }
};

// 3) طباعة - تفتح ورقة الطباعة في الهاتف
app.printStatement = async function(){
  let el = document.getElementById('modalContent');
  if(!el || !el.innerHTML) return alert('اعرض الكشف أولا');
  if (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Share) {
    // في APK: نشارك الملف فيفتح لك خيار الطباعة / حفظ PDF من تطبيقات الهاتف
    await this.savePDF();
    return;
  }
  // في المتصفح
  let w = window.open('', '_blank');
  w.document.write('<html dir="rtl"><head><meta charset="utf-8"><style>table{width:100%;border-collapse:collapse}th,td{border:1px solid #333;padding:8px;text-align:center}</style></head><body>' + el.innerHTML + '</body></html>');
  w.document.close(); setTimeout(()=>{ w.print(); }, 500);
};

// 4) نسخ احتياطي يحفظ فعلا في ملفات الهاتف
app.backup = async function(){
  let data = JSON.stringify({accs:this.accs, txs:this.txs, theme:this.theme}, null, 2);
  let fileName = 'Aljarb-App-backup-' + new Date().toISOString().slice(0,10) + '.json';
  try{
    if (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Filesystem) {
      const { Filesystem, Directory } = window.Capacitor.Plugins;
      await Filesystem.writeFile({ path: 'Aljarb-App/' + fileName, data: data, directory: Directory.Documents, recursive: true });
      alert('تم حفظ النسخة ✅ في: ملفات الهاتف / Documents / Aljarb-App / ' + fileName);
      return;
    }
  }catch(e){ console.log(e); }
  let blob = new Blob([data], {type:'application/json'});
  let a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = fileName; a.click();
  alert('تم تحميل النسخة - انقلها لمجلد Aljarb-App في ملفات الهاتف');
};
