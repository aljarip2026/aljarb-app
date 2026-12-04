// fix-v4.js - طباعة أصلية تفتح ورقة طباعة الهاتف تلقائيا
// يستخدم إضافة @capacitor-community/print إن وجدت، وإلا يفتح الملف عبر Share
app.printStatement = async function(){
  let el = document.getElementById('modalContent');
  if(!el || !el.innerHTML.trim()) return alert('اعرض الكشف أولا');
  let html = '<html dir="rtl"><head><meta charset="utf-8"><style>body{font-family:Tahoma}table{width:100%;border-collapse:collapse}th,td{border:1px solid #333;padding:8px;text-align:center}th{background:#0a1440;color:#ffd700}</style></head><body><h2 style="text-align:center">حساباتي - الجرب 👑 - كشف حساب</h2>' + el.innerHTML + '</body></html>';
  try{
    const P = window.Capacitor && window.Capacitor.Plugins && (window.Capacitor.Plugins.Print || window.Capacitor.Plugins.Printer);
    if(P && P.print){
      await P.print({ content: html });
      alert('تم فتح ورقة الطباعة 🖨️');
      return;
    }
  }catch(e){ console.log('print plugin', e); }
  // بديل: حفظ الملف ثم مشاركته - من المشاركة اختر طباعة
  try{
    const FS = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Filesystem;
    if(FS){
      let name = 'kashf-' + new Date().toISOString().slice(0,10) + '.html';
      let r = await FS.writeFile({ path:'Aljarb-App/'+name, data: html, directory:'DOCUMENTS', encoding:'utf8', recursive:true });
      const Share = window.Capacitor.Plugins.Share;
      if(Share && r.uri) await Share.share({ title:'كشف حساب', url:r.uri, dialogTitle:'اختر طباعة من هنا' });
      alert('تم الحفظ في Documents/Aljarb-App - افتح الملف واختر طباعة');
      return;
    }
  }catch(e){ console.log(e); }
  let w = window.open('', '_blank'); w.document.write(html); w.document.close(); setTimeout(()=>w.print(), 500);
};
app.savePDF = async function(){ await this.printStatement(); };
