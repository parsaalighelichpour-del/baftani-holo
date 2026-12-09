/* Baftani Holo Admin 5.0 */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=v=>Number(v||0).toLocaleString('fa-IR')+' تومان';
const dateText=v=>{if(!v)return '—';const d=new Date(v);return isNaN(d)?esc(v):d.toLocaleDateString('fa-IR')};
const labels={new:'جدید',preparing:'در حال آماده‌سازی',shipped:'ارسال‌شده',completed:'تکمیل‌شده',cancelled:'لغوشده'};
let cache={orders:[],products:[],customers:[]};
function inject(){
 const modal=$('adminModal'),content=modal&&modal.querySelector('.modal-content'),nav=content&&content.querySelector('.tools-row');
 if(!content||!nav||$('heloAdminV5Dashboard'))return;
 const addNav=(text,tab,first)=>{const b=document.createElement('button');b.className='btn '+(first?'':'secondary')+' helo-v5-nav';b.type='button';b.textContent=text;b.onclick=()=>window.showAdminTab(tab);if(first)nav.insertBefore(b,nav.firstChild);else{const logout=Array.from(nav.querySelectorAll('button')).find(x=>/خروج/.test(x.textContent));nav.insertBefore(b,logout||null)}};
 addNav('📊 مرکز مدیریت','dashboard',true);addNav('💳 رسیدهای پرداخت','payments',false);
 const dash=document.createElement('section');dash.id='heloAdminV5Dashboard';dash.className='helo-v5-panel hide';
 dash.innerHTML='<div class="helo-v5-welcome"><div><span class="helo-v5-kicker">BAFTANI HOLO · ADMIN 5.0</span><h2>مرکز فرماندهی هلو 🍑</h2><p>نمای کلی فروشگاه، سفارش‌ها و موجودی در یک نگاه</p></div><button class="helo-v5-refresh" id="heloV5Refresh">↻ بروزرسانی آمار</button></div><div class="helo-v5-stats" id="heloV5Stats"><div class="helo-v5-loading">در حال دریافت آمار فروشگاه…</div></div><div class="helo-v5-grid"><div class="helo-v5-card"><div class="helo-v5-card-head"><div><span class="helo-v5-kicker">SALES OVERVIEW</span><h3>روند فروش ۷ روز اخیر</h3></div><span class="helo-v5-chip">سفارش‌های ثبت‌شده</span></div><div id="heloV5Chart" class="helo-v5-chart"></div></div><div class="helo-v5-card"><div class="helo-v5-card-head"><div><span class="helo-v5-kicker">QUICK ACTIONS</span><h3>دسترسی سریع</h3></div></div><div class="helo-v5-actions"><button data-go="products">➕ افزودن محصول</button><button data-go="orders">📦 مدیریت سفارش‌ها</button><button data-go="payments">💳 بررسی رسیدها</button><button data-go="users">👥 مشتریان</button><button id="heloV5ExportOrders">📥 خروجی سفارش‌ها</button><button id="heloV5ExportCustomers">📥 خروجی مشتریان</button></div></div></div><div class="helo-v5-grid helo-v5-bottom"><div class="helo-v5-card"><div class="helo-v5-card-head"><h3>آخرین سفارش‌ها</h3><button class="helo-v5-link" data-go="orders">مشاهده همه ←</button></div><div id="heloV5RecentOrders" class="helo-v5-list"></div></div><div class="helo-v5-card"><div class="helo-v5-card-head"><h3>هشدار موجودی</h3><button class="helo-v5-link" data-go="products">مدیریت محصولات ←</button></div><div id="heloV5LowStock" class="helo-v5-list"></div></div></div><div class="helo-v5-footer-note">🔒 آمار از پایگاه داده فروشگاه خوانده می‌شود و فقط برای مدیر واردشده نمایش داده می‌شود.</div>';
 nav.parentNode.insertBefore(dash,content.querySelector('#adminProductsTab'));
 const pay=document.createElement('section');pay.id='heloAdminV5Payments';pay.className='helo-v5-panel hide';pay.innerHTML='<div class="helo-v5-welcome"><div><span class="helo-v5-kicker">PAYMENT CONTROL</span><h2>مرکز بررسی پرداخت‌ها 💳</h2><p>رسیدهای ثبت‌شده را بررسی و وضعیت پرداخت را ذخیره کن.</p></div><button class="helo-v5-refresh" id="heloV5RefreshPayments">↻ تازه‌سازی</button></div><div id="heloV5PaymentList" class="helo-v5-payment-list"><div class="helo-v5-loading">در حال دریافت رسیدها…</div></div>';
 dash.parentNode.insertBefore(pay,dash.nextSibling);
 dash.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>window.showAdminTab(b.dataset.go)));
 $('heloV5Refresh').onclick=renderDashboard;$('heloV5ExportOrders').onclick=()=>exportRows(cache.orders,'helo-orders.csv');$('heloV5ExportCustomers').onclick=()=>exportRows(cache.customers,'helo-customers.csv');$('heloV5RefreshPayments').onclick=renderPayments;
}
function exportRows(rows,name){
 if(!rows.length){alert('اطلاعاتی برای خروجی وجود ندارد.');return}
 const keys=Array.from(new Set(rows.flatMap(r=>Object.keys(r))));
 const csv='\uFEFF'+[keys,...rows.map(r=>keys.map(k=>{const v=r[k];let t=v&&typeof v==='object'?JSON.stringify(v):String(v??'');if(/^[=+\\-@\\t\\r]/.test(t))t="'"+t;return '"'+t.replace(/"/g,'""')+'"'}))].map(r=>r.join(',')).join('\r\n');
 const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8;'})),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);
}
function renderChart(orders){
 const box=$('heloV5Chart');if(!box)return;const days=[];
 for(let i=6;i>=0;i--){const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()-i);days.push(d)}
 const values=days.map(d=>orders.filter(o=>{const x=new Date(o.created_at||o.date);return !isNaN(x)&&x.toDateString()===d.toDateString()&&o.status!=='cancelled'}).reduce((s,o)=>s+Number(o.total||0),0));
 const max=Math.max(1,...values);
 box.innerHTML=days.map((d,i)=>'<div class="helo-v5-bar-wrap"><strong>'+(values[i]?values[i].toLocaleString('fa-IR'):'۰')+'</strong><div class="helo-v5-bar-track"><div class="helo-v5-bar" style="height:'+Math.max(4,values[i]/max*100)+'%"></div></div><span>'+d.toLocaleDateString('fa-IR',{weekday:'short'})+'</span></div>').join('');
}
function paintDashboard(){
 const orders=cache.orders,products=cache.products,customers=cache.customers,open=orders.filter(o=>!['cancelled','completed'].includes(o.status)),gross=orders.filter(o=>o.status!=='cancelled').reduce((s,o)=>s+Number(o.total||0),0),low=products.filter(p=>p.active!==false&&p.stock_enabled===true&&Number(p.stock||0)<=3);
 const stats=[['فروش ثبت‌شده',money(gross),'💰','از سفارش‌های لغونشده'],['کل سفارش‌ها',orders.length.toLocaleString('fa-IR'),'📦','تمام سفارش‌ها'],['در انتظار انجام',open.length.toLocaleString('fa-IR'),'⏳','سفارش‌های باز'],['پروفایل‌های مشتری',customers.length.toLocaleString('fa-IR'),'👥','پروفایل‌های همگام‌شده'],['محصولات فعال',products.filter(p=>p.active!==false).length.toLocaleString('fa-IR'),'🧶','قابل نمایش'],['موجودی کم',low.length.toLocaleString('fa-IR'),'⚠️','موجودی ۳ یا کمتر']];
 $('heloV5Stats').innerHTML=stats.map(s=>'<div class="helo-v5-stat"><div class="helo-v5-stat-top"><span>'+s[2]+'</span><small>'+s[3]+'</small></div><strong>'+s[1]+'</strong><span>'+s[0]+'</span></div>').join('');
 renderChart(orders);
 const recent=orders.slice().sort((a,b)=>new Date(b.created_at||b.date||0)-new Date(a.created_at||a.date||0)).slice(0,5);
 $('heloV5RecentOrders').innerHTML=recent.length?recent.map(o=>'<div class="helo-v5-row"><div><strong>'+esc(o.order_code||o.id||'—')+'</strong><small>'+esc(o.customer_name||o.name||'مشتری')+' · '+dateText(o.created_at||o.date)+'</small></div><div><strong>'+money(o.total)+'</strong><small>'+(labels[o.status]||'ثبت‌شده')+'</small></div></div>').join(''):'<div class="helo-v5-empty">هنوز سفارشی ثبت نشده است.</div>';
 $('heloV5LowStock').innerHTML=low.length?low.slice(0,6).map(p=>'<div class="helo-v5-row"><div><strong>'+esc(p.name)+'</strong><small>'+esc(p.category||'محصول')+'</small></div><span class="helo-v5-low">'+Number(p.stock||0).toLocaleString('fa-IR')+' عدد</span></div>').join(''):'<div class="helo-v5-empty">فعلاً محصول کم‌موجودی نداریم. ✨</div>';
}
async function renderDashboard(){
 const box=$('heloV5Stats');if(!box)return;box.innerHTML='<div class="helo-v5-loading">در حال دریافت اطلاعات امن فروشگاه…</div>';
 try{
  const api=window.HeloServer;if(!api)throw new Error('اتصال فروشگاه هنوز آماده نیست.');
  const r=await Promise.allSettled([api.getOrders(),api.getProducts(),api.getAdminCustomers()]);
  cache.orders=r[0].status==='fulfilled'&&Array.isArray(r[0].value)?r[0].value:[];
  cache.products=r[1].status==='fulfilled'&&Array.isArray(r[1].value)?r[1].value:[];
  cache.customers=r[2].status==='fulfilled'&&Array.isArray(r[2].value)?r[2].value:[];
  paintDashboard();
  const errors=r.filter(x=>x.status==='rejected');if(errors.length){const n=document.createElement('div');n.className='helo-v5-footer-note';n.textContent='برخی آمارها دریافت نشدند؛ بقیه اطلاعات نمایش داده شده‌اند.';$('heloAdminV5Dashboard').appendChild(n)}
 }catch(e){box.innerHTML='<div class="helo-v5-empty">دریافت آمار انجام نشد: '+esc(e.message||'خطای نامشخص')+'</div>'}
}
async function renderPayments(){
 const box=$('heloV5PaymentList');if(!box)return;box.innerHTML='<div class="helo-v5-loading">در حال دریافت رسیدها…</div>';
 try{
  const rows=await window.HeloServer.getPaymentReceipts(),states={pending:'در انتظار',submitted:'رسید ارسال شده',verified:'تأیید شده',rejected:'رد شده'};
  box.innerHTML=rows.length?rows.map(r=>'<article class="helo-v5-payment"><div class="helo-v5-payment-head"><div><strong>سفارش '+esc(r.order_code)+'</strong><small>📱 '+esc(r.phone)+' · '+dateText(r.created_at)+'</small></div><span class="helo-v5-chip">'+(states[r.payment_status]||'نامشخص')+'</span></div><p>شماره پیگیری: <strong>'+esc(r.reference||'ثبت نشده')+'</strong></p>'+(r.receipt_image?'<a class="helo-v5-receipt-link" href="'+esc(r.receipt_image)+'" target="_blank" rel="noopener">مشاهده تصویر رسید ↗</a>':'<small>تصویر رسید ثبت نشده است.</small>')+'<div class="helo-v5-payment-actions"><select class="field" data-receipt-status="'+esc(r.order_code)+'">'+Object.entries(states).map(([v,l])=>'<option value="'+v+'" '+(r.payment_status===v?'selected':'')+'>'+l+'</option>').join('')+'</select><button type="button" class="btn" data-save-payment="'+esc(r.order_code)+'">ذخیره وضعیت</button></div></article>').join(''):'<div class="helo-v5-empty">هنوز رسید پرداختی ثبت نشده است.</div>';
  box.querySelectorAll('[data-save-payment]').forEach(b=>b.onclick=async()=>{const id=b.dataset.savePayment,select=Array.from(box.querySelectorAll('[data-receipt-status]')).find(x=>x.dataset.receiptStatus===id);b.disabled=true;b.textContent='در حال ذخیره…';try{const ok=await window.HeloServer.setPaymentStatus(id,select.value);if(ok!==true)throw new Error('ذخیره وضعیت انجام نشد.');await renderPayments()}catch(e){alert(e.message||'ذخیره وضعیت ناموفق بود.');b.disabled=false;b.textContent='ذخیره وضعیت'}});
 }catch(e){box.innerHTML='<div class="helo-v5-empty">دریافت رسیدها ناموفق بود: '+esc(e.message||'خطای نامشخص')+'</div>'}
}
function route(){
 const original=window.showAdminTab;if(typeof original!=='function'||original.__heloV5Wrapped)return;
 const wrapped=async function(tab){
  const d=$('heloAdminV5Dashboard'),p=$('heloAdminV5Payments');if(d)d.classList.toggle('hide',tab!=='dashboard');if(p)p.classList.toggle('hide',tab!=='payments');
  if(tab==='dashboard'||tab==='payments'){['adminProductsTab','adminPhotosTab','adminOrdersTab','adminCustomTab','adminCustomersTab'].forEach(id=>$(id)?.classList.add('hide'));if(tab==='dashboard')await renderDashboard();else await renderPayments();return}
  return original.apply(this,[tab]);
 };wrapped.__heloV5Wrapped=true;window.showAdminTab=wrapped;
}
function boot(){inject();route();const m=$('adminModal');if(m&&!m.__heloV5Observer){const ob=new MutationObserver(()=>{if(m.style.display==='block')route()});ob.observe(m,{attributes:true,attributeFilter:['style']});m.__heloV5Observer=ob}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();