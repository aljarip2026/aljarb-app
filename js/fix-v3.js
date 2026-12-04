// fix-v3.js - ضعه بعد fix-v2.js أو بداله
// 1) حفظ وطباعة ونسخ احتياطي - بدون Directory (اللي كان يسبب الخطأ)
async function aljarbSaveFile(fileName, content){
  try{
    const Cap = window.Capacitor;
    const FS = Cap && Cap.Plugins && Cap.Plugins.Filesystem;
    if(FS){
      // directory كنص وليس Directory.Documents
      const res = await FS.writeFile({ path: 'Aljarb-App/' + fileName, data: content, directory: 'DOCUMENTS', encoding: 'utf8', recursive: true });
      return res.uri || ('Documents/Aljarb-App/' + fileName);
    }
  }catch(e){ console.log('FS fail', e); }
  // بديل: تحميل عادي
  let blob = new Blob([content], {type:'text/html;charset=utf-8'});
  let a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = fileName; a.click();
  return fileName;
}
app.savePDF = async function(){
  let el = document.getElementById('modalContent');
  if(!el || !el.innerHTML.trim()) return alert('اعرض الكشف أولا ثم اضغط حفظ');
  let html = '<html dir="rtl"><head><meta charset="utf-8"><style>body{font-family:Tahoma}table{width:100%;border-collapse:collapse}th,td{border:1px solid #333;padding:8px;text-align:center}th{background:#1a0b2e;color:#ffd700}</style></head><body><h2 style="text-align:center">الجرب 👑 - كشف حساب</h2>' + el.innerHTML + '</body></html>';
  let name = 'kashf-' + new Date().toISOString().slice(0,10) + '.html';
  let uri = await aljarbSaveFile(name, html);
  // فتح ورقة المشاركة / الطباعة حق الهاتف
  try{
    const Share = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Share;
    if(Share && uri && uri.startsWith('file')){
      await Share.share({ title:'كشف حساب الجرب', url: uri, dialogTitle:'حفظ / طباعة الكشف' });
      return;
    }
  }catch(e){ console.log(e); }
  alert('تم حفظ الكشف ✅ في: ملفات الهاتف / Documents / Aljarb-App / ' + name + '\nافتحه من الملفات واضغط مشاركة > طباعة > حفظ PDF');
};
app.printStatement = async function(){ await this.savePDF(); };
app.backup = async function(){
  let data = JSON.stringify({accs:this.accs, txs:this.txs, theme:this.theme}, null, 2);
  let name = 'Aljarb-App-backup-' + new Date().toISOString().slice(0,10) + '.json';
  let uri = await aljarbSaveFile(name, data);
  alert('تم حفظ النسخة ✅ في: ملفات الهاتف / Documents / Aljarb-App / ' + name);
};

// 2) قفل النمط المتصل - خط واحد متصل مثل قفل الجوال
function buildConnectedPattern(container, onDone){
  container.innerHTML = '';
  container.style.position = 'relative';
  container.style.touchAction = 'none';
  // شبكة 3x3
  let dots = [];
  for(let i=0;i<9;i++){
    let d = document.createElement('i');
    d.dataset.i = i;
    d.style.cssText = 'width:56px;height:56px;border-radius:50%;background:#ddd;display:block;border:3px solid #999;position:relative;z-index:2';
    container.appendChild(d); dots.push(d);
  }
  let svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('width','210'); svg.setAttribute('height','210');
  svg.style.cssText = 'position:absolute;inset:0;z-index:1;pointer-events:none';
  container.appendChild(svg);
  let path = document.createElementNS('http://www.w3.org/2000/svg','polyline');
  path.setAttribute('fill','none'); path.setAttribute('stroke','#ffd700'); path.setAttribute('stroke-width','5'); path.setAttribute('stroke-linecap','round');
  svg.appendChild(path);
  let seq = [], drawing = false;
  function pos(i){
    let r = dots[i].getBoundingClientRect(); let c = container.getBoundingClientRect();
    return (r.left - c.left + 28) + ',' + (r.top - c.top + 28);
  }
  function add(i){
    if(seq.includes(i)) return;
    seq.push(i); dots[i].style.background = '#ffd700'; dots[i].style.borderColor = '#b8860b';
    path.setAttribute('points', seq.map(pos).join(' '));
  }
  function hit(x,y){
    for(let i=0;i<9;i++){
      let r = dots[i].getBoundingClientRect();
      if(x>=r.left-10 && x<=r.right+10 && y>=r.top-10 && y<=r.bottom+10) return i;
    }
    return -1;
  }
  function reset(){ seq=[]; dots.forEach(d=>{d.style.background='#ddd'; d.style.borderColor='#999'}); path.setAttribute('points',''); }
  container.addEventListener('pointerdown', e=>{ drawing=true; container.setPointerCapture(e.pointerId); let i=hit(e.clientX,e.clientY); if(i>=0) add(i); });
  container.addEventListener('pointermove', e=>{ if(!drawing) return; let i=hit(e.clientX,e.clientY); if(i>=0) add(i); });
  container.addEventListener('pointerup', ()=>{
    if(!drawing) return; drawing=false;
    if(seq.length>=4){ let cur = seq.join('-'); onDone(cur, reset); }
    else reset();
  });
}
// نستبدل دالة النمط القديمة بالجديدة المتصلة
app.buildPattern = function(el, mode){
  buildConnectedPattern(el, (cur, reset)=>{
    if(mode=='lock'){
      if(cur == this.lock.pattern.join('-')){ el.closest('.lock').classList.add('hidden'); }
      else{ document.getElementById('lockMsg').textContent='النمط غير صحيح ❌'; reset(); }
    } else {
      if(!this._first){ this._first=cur; alert('أعد رسم نفس النمط للتأكيد'); reset(); }
      else if(cur==this._first){ this.lock.pattern=cur.split('-'); this.lock.enabled=true; this.save(); alert('تم تعيين النمط المتصل ✅'); this._first=null; reset(); }
      else{ alert('النمط غير مطابق، ارسم من جديد'); this._first=null; reset(); }
    }
  });
};
// إعادة بناء الشبكتين بالنمط المتصل
(function(){
  let g1=document.getElementById('patternGrid'); if(g1) app.buildPattern(g1,'lock');
  // عند فتح تعيين النمط يعاد بناؤه تلقائيا من setPatternMode
  let origSet = app.setPatternMode;
  app.setPatternMode = function(){ document.getElementById('patternSet').classList.remove('hidden'); let g=document.getElementById('patternSetGrid'); this.buildPattern(g,'set'); this._first=null; };
})();
