const LN = () => (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.LocalNotifications) || null;
const NOTE = `<div class="card"><b>التنبيهات على الأيفون</b><div class="note">أبل لا تسمح للمواقع بجدولة تنبيهات يومية، فالتذكير التلقائي يعمل في تطبيق الأندرويد فقط. على الأيفون استخدم منبّه تطبيق الساعة أو الاختصارات (Shortcuts) بعنوان "أذكار الصباح" و"أذكار المساء".</div></div>`;
const $ = s => document.querySelector(s);
const S = JSON.parse(localStorage.getItem('adhkar.v1') || '{}');
S.progress = S.progress || {};          // {day: {itemId: count}}
S.custom = S.custom || [];              // user dhikr [{id,t,n}]
S.hiddenWird = S.hiddenWird || [];
S.rem = S.rem || {on:false, m:'06:00', e:'17:30'};
S.sal = S.sal || {on: false, mins: 30, from: '08:00', to: '22:00'};
const save = () => localStorage.setItem('adhkar.v1', JSON.stringify(S));
const today = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth()+1) + '-' + d.getDate(); };
const day = () => (S.progress[today()] = S.progress[today()] || {});
const esc = s => String(s).replace(/[&<>]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
let tab = 'adhkar', period = new Date().getHours() < 15 ? 'm' : 'e', sCount = 0;

const tabs = [['adhkar','📿','الأذكار'],['wird','🌙','وردي'],['sal','🤍','الصلاة على النبي'],['rem','⏰','تذكير الأذكار']];
function nav(){ $('#nav').innerHTML = tabs.map(t => `<button class="${tab==t[0]?'on':''}" onclick="go('${t[0]}')"><span>${t[1]}</span>${t[2]}</button>`).join(''); }
function go(t){ tab = t; render(); window.scrollTo(0,0); }
function header(){ $('#hd').textContent = 'أذكار الصباح والمساء'; }

function counter(it, key){
  const d = day(), c = d[key] || 0, done = c >= it.n;
  return `<div class="row"><button class="mini" onclick="reset('${key}')">إعادة</button>
  <button class="cnt ${done?'done':''}" onclick="tap('${key}',${it.n})">${done ? '✓ تم' : '<bdi dir="ltr">' + c + ' / ' + it.n + '</bdi>'}</button></div>`;
}
function tap(key, n){ const d = day(); d[key] = Math.min((d[key]||0) + 1, n); save(); if (navigator.vibrate) navigator.vibrate(d[key]>=n?[60,40,60]:15); render(true); }
function reset(key){ delete day()[key]; save(); render(true); }

function card(it, key){
  return `<div class="card"><div class="txt">${esc(it.t)}</div><div class="src">${esc(it.s||'')}</div>${it.n ? counter(it,key) : ''}</div>`;
}
function list(){ return period=='m' ? [...MORNING_ONLY, ...COMMON] : [...EVENING_ONLY, ...COMMON]; }

function viewAdhkar(){
  const items = list(), d = day();
  const done = items.filter(i => (d[period+i.id]||0) >= i.n).length;
  return `<div class="seg"><button class="${period=='m'?'on':''}" onclick="period='m';render()">☀️ أذكار الصباح</button><button class="${period=='e'?'on':''}" onclick="period='e';render()">🌙 أذكار المساء</button></div>
  <div class="card"><b>${done} من ${items.length} مكتملة اليوم</b><div class="bar"><i style="width:${done/items.length*100}%"></i></div>
  <div class="note">الأفضل: الصباح من الفجر إلى الضحى، والمساء من العصر إلى المغرب. تتصفّر العدّادات تلقائيًا كل يوم.</div></div>` +
  items.map(i => card(i, period+i.id)).join('');
}

function wirdItems(){ return [...WIRD_DEFAULT.filter(w => !S.hiddenWird.includes(w.id)), ...S.custom]; }
function viewWird(){
  const items = wirdItems(), d = day();
  const done = items.filter(i => (d['w'+i.id]||0) >= i.n).length;
  return `<div class="card"><b>وردي اليوم: ${done} من ${items.length}</b><div class="bar"><i style="width:${items.length?done/items.length*100:0}%"></i></div></div>` +
  items.map(i => `<div class="card"><div class="txt">${esc(i.t)}</div><div class="src">${esc(i.s||'ذكر أضفته أنت')}</div>${counter(i,'w'+i.id)}
    <div class="row"><button class="mini" onclick="delW('${i.id}')">حذف</button></div></div>`).join('') +
  `<div class="card"><b>أضف ذكرًا خاصًا بك</b>
   <label>نص الذكر أو الدعاء</label><textarea id="ct" rows="3" placeholder="مثال: اللهم اغفر لأمي وارحمها"></textarea>
   <label>عدد المرات يوميًا</label><input id="cn" type="number" min="1" value="33" inputmode="numeric">
   <button class="btn" onclick="addW()">إضافة إلى وردي</button></div>`;
}
function addW(){ const t = $('#ct').value.trim(), n = Math.max(1, parseInt($('#cn').value)||1); if(!t) return;
  S.custom.push({id:'c'+Date.now(), t, n}); save(); render(); }
function delW(id){ if(!confirm('حذف هذا الذكر من وردك؟')) return;
  if (id[0]=='c') S.custom = S.custom.filter(x => x.id!=id); else S.hiddenWird.push(id); save(); render(); }

function viewSal(){
  const s = S.sal;
  return `<div class="card"><div class="txt" style="text-align:center">${esc(SALAWAT)}</div><div class="src">رواه البخاري (٣٣٧٠) — الصلاة الإبراهيمية</div></div>
  <div class="card"><div class="txt" style="font-size:19px">${esc(SALAWAT_VIRTUE)}</div></div>
  ${LN()?'':NOTE}
  <div class="card ${LN()?'':'hidden'}"><b>تذكير بالصلاة على النبي ﷺ</b>
  <label>ذكّرني كل (دقيقة)</label><input id="sm" type="number" min="5" value="${s.mins}" inputmode="numeric">
  <label>من الساعة</label><input id="sf" type="time" value="${s.from}">
  <label>إلى الساعة</label><input id="st" type="time" value="${s.to}">
  <button class="btn" onclick="enableSal()">${s.on?'تحديث التذكير':'تفعيل التذكير'}</button>
  ${s.on?'<button class="btn sec" onclick="disableSal()">إيقاف التذكير</button>':''}
  <div class="note" id="salmsg">${s.on?'التذكير مفعّل كل '+s.mins+' دقيقة بين '+s.from+' و '+s.to+'.':''}</div>
  <div class="note">الحد الأدنى ٥ دقائق. التذكيرات تُجدَّد كلما فتحت التطبيق.</div></div>`;
}
function minutesOf(hm){ const [h,m] = hm.split(':').map(Number); return h*60+m; }
async function scheduleSal(){
  const ln = LN(); if(!ln) return {ok:false, why:'web'};
  const s = S.sal; await ln.cancel({notifications: Array.from({length:400},(_,i)=>({id:1000+i}))}).catch(()=>{});
  if(!s.on) return {ok:true};
  const perm = await ln.requestPermissions(); if(perm.display!=='granted') return {ok:false, why:'perm'};
  const now = new Date(), items = []; let id = 1000;
  const f = minutesOf(s.from), t = minutesOf(s.to);
  for (let dd=0; dd<3 && items.length<300; dd++){
    for (let m=f; m<=t && items.length<300; m+=s.mins){
      const at = new Date(now.getFullYear(), now.getMonth(), now.getDate()+dd, Math.floor(m/60), m%60, 0);
      if (at > now) items.push({id:id++, title:'اللهم صلِّ وسلِّم على نبينا محمد ﷺ', body:'', schedule:{at, allowWhileIdle:true}});
    }
  }
  if (items.length) await ln.schedule({notifications: items});
  return {ok:true, n:items.length};
}
async function enableSal(){
  S.sal = {on:true, mins: Math.max(5, parseInt($('#sm').value)||30), from:$('#sf').value||'08:00', to:$('#st').value||'22:00'}; save();
  const r = await scheduleSal(); render();
  const m = $('#salmsg'); if(!m) return;
  if(r.why=='web') m.textContent = 'الإشعارات تعمل داخل تطبيق الأندرويد فقط. تم حفظ إعدادك.';
  else if(r.why=='perm') m.textContent = 'لازم تسمح بالإشعارات من إعدادات الهاتف.';
  else m.textContent = 'تم التفعيل: كل '+S.sal.mins+' دقيقة بين '+S.sal.from+' و '+S.sal.to+'.';
}
async function disableSal(){ S.sal.on=false; save(); await scheduleSal(); render(); }

function viewRem(){
  const r = S.rem;
  if(!LN()) return NOTE;
  return `<div class="card"><b>تذكير يومي بالأذكار</b>
  <div class="note">إشعار كل صباح وإشعار كل مساء في الوقت اللي تحدده.</div>
  <label>☀️ وقت أذكار الصباح</label><input id="rm" type="time" value="${r.m}">
  <label>🌙 وقت أذكار المساء</label><input id="re" type="time" value="${r.e}">
  <button class="btn" onclick="enableRem()">${r.on?'تحديث التذكير':'تفعيل التذكير'}</button>
  ${r.on?'<button class="btn sec" onclick="disableRem()">إيقاف التذكير</button>':''}
  <div class="note" id="remmsg">${r.on?'مفعّل: الصباح '+r.m+' والمساء '+r.e+'.':''}</div></div>`;
}
async function scheduleRem(){
  const ln = LN(); if(!ln) return {ok:false, why:'web'};
  await ln.cancel({notifications:[{id:1},{id:2}]}).catch(()=>{});
  if(!S.rem.on) return {ok:true};
  const perm = await ln.requestPermissions(); if(perm.display!=='granted') return {ok:false, why:'perm'};
  const hm = v => { const [h,m]=v.split(':').map(Number); return {hour:h, minute:m}; };
  await ln.schedule({notifications:[
    {id:1, title:'أذكار الصباح ☀️', body:'حان وقت أذكار الصباح', schedule:{on:hm(S.rem.m), allowWhileIdle:true}},
    {id:2, title:'أذكار المساء 🌙', body:'حان وقت أذكار المساء', schedule:{on:hm(S.rem.e), allowWhileIdle:true}}
  ]});
  return {ok:true};
}
async function enableRem(){
  S.rem = {on:true, m:$('#rm').value||'06:00', e:$('#re').value||'17:30'}; save();
  const r = await scheduleRem(); render();
  const m = $('#remmsg'); if(!m) return;
  if(r.why=='web') m.textContent = 'الإشعارات تعمل داخل تطبيق الأندرويد فقط. تم حفظ إعدادك.';
  else if(r.why=='perm') m.textContent = 'لازم تسمح بالإشعارات من إعدادات الهاتف.';
  else m.textContent = 'تم التفعيل: الصباح '+S.rem.m+' والمساء '+S.rem.e+'.';
}
async function disableRem(){ S.rem.on=false; save(); await scheduleRem(); render(); }

function render(keep){
  const y = window.scrollY; header(); nav();
  $('#app').innerHTML = ({adhkar:viewAdhkar, wird:viewWird, sal:viewSal, rem:viewRem})[tab]();
  if(keep) window.scrollTo(0,y);
}
render();
if (S.sal.on) scheduleSal();
if (S.rem.on) scheduleRem();
