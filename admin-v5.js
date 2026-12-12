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
 // The original HTML already provides the dashboard entry; avoid a duplicate.
 addNav('💳 رسیدهای پرداخت','payments',false);addNav('📈 گزارش‌ها','reports',false);addNav('📦 انبار','inventory',false);addNav('⭐ نظرات','reviews',false);addNav('⚙️ تنظیمات','settings',false);addNav('📣 پیام‌رسانی','campaigns',false);addNav('👥 پرونده مشتریان','customers-crm',false);
 const dash=document.createElement('section');dash.id='heloAdminV5Dashboard';dash.className='helo-v5-panel hide';
 dash.innerHTML='<div class="helo-v5-welcome"><div><span class="helo-v5-kicker">BAFTANI HOLO · ADMIN 5.0</span><h2>مرکز فرماندهی هلو 🍑</h2><p>نمای کلی فروشگاه، سفارش‌ها و موجودی در یک نگاه</p></div><button class="helo-v5-refresh" id="heloV5Refresh">↻ بروزرسانی آمار</button></div><div class="helo-v5-stats" id="heloV5Stats"><div class="helo-v5-loading">در حال دریافت آمار فروشگاه…</div></div><div class="helo-v5-grid"><div class="helo-v5-card"><div class="helo-v5-card-head"><div><span class="helo-v5-kicker">SALES OVERVIEW</span><h3>روند فروش ۷ روز اخیر</h3></div><span class="helo-v5-chip">سفارش‌های ثبت‌شده</span></div><div id="heloV5Chart" class="helo-v5-chart"></div></div><div class="helo-v5-card"><div class="helo-v5-card-head"><div><span class="helo-v5-kicker">QUICK ACTIONS</span><h3>دسترسی سریع</h3></div></div><div class="helo-v5-actions"><button data-go="products">➕ افزودن محصول</button><button data-go="orders">📦 مدیریت سفارش‌ها</button><button data-go="payments">💳 بررسی رسیدها</button><button data-go="users">👥 مشتریان</button><button id="heloV5ExportOrders">📥 خروجی سفارش‌ها</button><button id="heloV5ExportCustomers">📥 خروجی مشتریان</button></div></div></div><div class="helo-v5-grid helo-v5-bottom"><div class="helo-v5-card"><div class="helo-v5-card-head"><h3>آخرین سفارش‌ها</h3><button class="helo-v5-link" data-go="orders">مشاهده همه ←</button></div><div id="heloV5RecentOrders" class="helo-v5-list"></div></div><div class="helo-v5-card"><div class="helo-v5-card-head"><h3>هشدار موجودی</h3><button class="helo-v5-link" data-go="products">مدیریت محصولات ←</button></div><div id="heloV5LowStock" class="helo-v5-list"></div></div></div><div class="helo-v5-footer-note">🔒 آمار از پایگاه داده فروشگاه خوانده می‌شود و فقط برای مدیر واردشده نمایش داده می‌شود.</div>';
 nav.parentNode.insertBefore(dash,content.querySelector('#adminProductsTab'));
  /* Keep legacy admin pages separate from the 5.0 workspace. */
  ['adminProductsTab','adminPhotosTab','adminOrdersTab','adminCustomTab','adminCustomersTab'].forEach(id=>$(id)?.classList.add('hide'));
  dash.classList.add('hide');
 const pay=document.createElement('section');pay.id='heloAdminV5Payments';pay.className='helo-v5-panel hide';pay.innerHTML='<div class="helo-v5-welcome"><div><span class="helo-v5-kicker">PAYMENT CONTROL</span><h2>مرکز بررسی پرداخت‌ها 💳</h2><p>رسیدهای ثبت‌شده را بررسی و وضعیت پرداخت را ذخیره کن.</p></div><button class="helo-v5-refresh" id="heloV5RefreshPayments">↻ تازه‌سازی</button></div><div id="heloV5PaymentList" class="helo-v5-payment-list"><div class="helo-v5-loading">در حال دریافت رسیدها…</div></div>';
 dash.parentNode.insertBefore(pay,dash.nextSibling);
 const makePanel=(id,title,sub,body)=>{const el=document.createElement('section');el.id=id;el.className='helo-v5-panel hide';el.innerHTML='<div class="helo-v5-welcome"><div><span class="helo-v5-kicker">BAFTANI HOLO · ADMIN 5.0</span><h2>'+title+'</h2><p>'+sub+'</p></div><button class="helo-v5-refresh" data-refresh="'+id+'">↻ تازه‌سازی</button></div>'+body;pay.parentNode.insertBefore(el,pay.nextSibling);return el};
 makePanel('heloAdminV5Reports','گزارش‌های فروش 📈','گزارش مبتنی بر اطلاعات واقعی سفارش‌ها و پرداخت‌های ثبت‌شده.','<div id="heloV5ReportStats" class="helo-v5-stats"></div><div class="helo-v5-card"><div class="helo-v5-card-head"><h3>گزارش سفارش‌ها</h3><select id="heloV5ReportRange" class="field"><option value="7">۷ روز اخیر</option><option value="30">۳۰ روز اخیر</option><option value="all">همه سفارش‌ها</option></select><button class="helo-v5-link" id="heloV5ReportExport">📥 دریافت CSV</button></div><div id="heloV5ReportOrders" class="helo-v5-list"></div></div>');
 makePanel('heloAdminV5Inventory','مدیریت انبار 📦','جست‌وجو، کنترل موجودی و فعال یا غیرفعال کردن محصولات.','<div class="helo-v5-card"><div class="helo-v5-inventory-tools"><input id="heloV5InventorySearch" class="field" placeholder="جست‌وجوی نام محصول"><select id="heloV5InventoryFilter" class="field"><option value="all">همه محصولات</option><option value="low">موجودی کم</option><option value="out">ناموجود</option><option value="disabled">غیرفعال</option></select></div><div id="heloV5InventoryList"></div></div>');
 makePanel('heloAdminV5Reviews','مدیریت دیدگاه‌ها ⭐','نمایش دیدگاه‌ها و امتیازهای ثبت‌شده برای محصولات.','<div class="helo-v5-card"><div class="helo-v5-inventory-tools"><input id="heloV5ReviewSearch" class="field" placeholder="جست‌وجوی نام محصول یا مشتری"></div><div id="heloV5ReviewList"></div><p class="helo-v5-footer-note">این بخش در حال حاضر گزارش‌گیری و بازبینی است؛ حذف یا پنهان‌سازی نظر تا افزودن مجوز امن مدیریتی به پایگاه داده غیرفعال است.</p></div>');
 makePanel('heloAdminV5Settings','تنظیمات فروشگاه ⚙️','تنظیم اطلاعات پرداخت کارت‌به‌کارت فروشگاه.','<div class="helo-v5-card"><h3>اطلاعات کارت‌به‌کارت</h3><label class="field-label" for="heloV5CardNumber">شماره کارت ۱۶ رقمی</label><input id="heloV5CardNumber" class="field" inputmode="numeric" maxlength="19" placeholder="شماره کارت"><label class="field-label" for="heloV5CardOwner">نام صاحب کارت</label><input id="heloV5CardOwner" class="field" maxlength="100" placeholder="نام و نام خانوادگی"><button class="btn" id="heloV5SavePaymentSettings">ذخیره تنظیمات پرداخت</button><div id="heloV5SettingsStatus" class="helo-v5-footer-note">در حال دریافت تنظیمات…</div></div><div class="helo-v5-card"><h3>کدهای تخفیف تعریف‌شده در ثبت سفارش</h3><div class="helo-v5-coupon-row"><strong>HELO10</strong><span>۱۰٪ تخفیف</span></div><div class="helo-v5-coupon-row"><strong>HELO20</strong><span>۲۰٪ تخفیف</span></div><div class="helo-v5-coupon-row"><strong>HALLOWEEN50</strong><span>کد زمان‌دار قدیمی؛ تاریخ آن سپری شده است</span></div><p class="helo-v5-footer-note">ساخت و ویرایش کد تخفیف اختصاصی هنوز به جدول امن کوپن‌ها و اتصال به فرایند ثبت سفارش نیاز دارد؛ این نسخه کدهای ثابت را به‌اشتباه قابل‌ویرایش نشان نمی‌دهد.</p></div>');
 makePanel('heloAdminV5Campaigns','مرکز آماده‌سازی پیام 📣','متن کمپین را بساز و برای ارسال در سرویس اعلان کپی کن.','<div class="helo-v5-card"><label class="field-label" for="heloV5CampaignTitle">عنوان اعلان</label><input id="heloV5CampaignTitle" class="field" maxlength="60" value="تخفیف‌های تازه بافتنی هلو 🍑"><label class="field-label" for="heloV5CampaignBody">متن پیام</label><textarea id="heloV5CampaignBody" class="field" rows="4" maxlength="180">محصولات دست‌ساز جدید و تخفیف‌های تازه بافتنی هلو را از دست ندهید. همین حالا به فروشگاه سر بزنید!</textarea><div class="helo-v5-actions"><button class="btn" id="heloV5CopyCampaign">کپی متن اعلان</button><button class="btn secondary" id="heloV5CopyLink">کپی لینک فروشگاه</button></div><p class="helo-v5-footer-note">برای ارسال به مشترکان، متن را در پنل PushAlert و بخش ارسال اعلان همگانی قرار بده. این دکمه‌ها پیام را ارسال نمی‌کنند و فقط متن آماده می‌سازند.</p></div>');
 makePanel('heloAdminV5CustomerCRM','پرونده کامل مشتریان 👥','نمایش اطلاعات تماس، سوابق خرید و درخواست‌های ثبت‌شده از پایگاه داده فروشگاه.','<div class="helo-v5-stats" id="heloV5CustomerStats"></div><div class="helo-v5-card"><div class="helo-v5-inventory-tools"><input id="heloV5CustomerSearch" class="field" placeholder="جست‌وجو با نام یا شماره تماس"><button class="btn secondary" id="heloV5CustomerExport">📥 خروجی مشتریان</button></div><div id="heloV5CustomerList" class="helo-v5-customer-list"><div class="helo-v5-loading">برای دریافت اطلاعات، تازه‌سازی را بزن.</div></div></div><div class="helo-v5-card" id="heloV5CustomerDetail"><div class="helo-v5-empty">برای مشاهده سوابق، یک مشتری را انتخاب کن.</div></div><p class="helo-v5-footer-note">اطلاعات تماس و خرید فقط برای رسیدگی به سفارش‌ها و پشتیبانی نمایش داده می‌شود. رمز عبور و اطلاعات ورود مشتریان در این پنل خوانده نمی‌شود.</p>');

 dash.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>window.showAdminTab(b.dataset.go)));
 $('heloV5Refresh').onclick=renderDashboard;$('heloV5ExportOrders').onclick=()=>exportRows(cache.orders,'helo-orders.csv');$('heloV5ExportCustomers').onclick=()=>exportRows(cache.customers,'helo-customers.csv');$('heloV5RefreshPayments').onclick=renderPayments;
 $('heloAdminV5Reports').querySelector('[data-refresh]').onclick=renderReports;$('heloAdminV5Inventory').querySelector('[data-refresh]').onclick=renderInventory;$('heloAdminV5Reviews').querySelector('[data-refresh]').onclick=renderReviews;$('heloAdminV5Settings').querySelector('[data-refresh]').onclick=renderSettings;$('heloAdminV5Campaigns').querySelector('[data-refresh]').onclick=()=>{};
 $('heloV5ReportExport').onclick=()=>exportRows(cache.reportOrders||cache.orders,'helo-sales-report.csv');$('heloV5ReportRange').onchange=paintReports;
 $('heloV5InventorySearch').oninput=paintInventory;$('heloV5InventoryFilter').onchange=paintInventory;$('heloV5ReviewSearch').oninput=paintReviews;$('heloV5CustomerSearch').oninput=paintCustomerDirectory;$('heloV5CustomerExport').onclick=()=>exportRows((cache.customerDirectory||[]).map(c=>({name:c.name,phone:c.phone,joined_at:c.profile?.created_at||'',orders_count:c.orders.length,completed_orders:c.orders.filter(o=>o.status==='completed').length,completed_spend:c.orders.filter(o=>o.status==='completed').reduce((n,o)=>n+Number(o.total||0),0)})),'helo-customer-directory.csv');
 $('heloV5SavePaymentSettings').onclick=saveSettings;
 $('heloV5CopyCampaign').onclick=()=>copyText(($('heloV5CampaignTitle').value||'')+'\\n'+($('heloV5CampaignBody').value||''));
 $('heloV5CopyLink').onclick=()=>copyText('https://parsaalighelichpour-del.github.io/baftani-holo/');$('heloAdminV5Campaigns').querySelector('[data-refresh]').onclick=()=>{$('heloV5CampaignTitle').value='تخفیف‌های تازه بافتنی هلو 🍑';$('heloV5CampaignBody').value='محصولات دست‌ساز جدید و تخفیف‌های تازه بافتنی هلو را از دست ندهید. همین حالا به فروشگاه سر بزنید!'};$('heloAdminV5CustomerCRM').querySelector('[data-refresh]').onclick=renderCustomerDirectory;

}
function exportRows(rows,name){
 if(!rows.length){alert('اطلاعاتی برای خروجی وجود ندارد.');return}
 const keys=Array.from(new Set(rows.flatMap(r=>Object.keys(r))));
 const csv='\uFEFF'+[keys,...rows.map(r=>keys.map(k=>{const v=r[k];let t=v&&typeof v==='object'?JSON.stringify(v):String(v??'');if(/^[=+\-@\t\r]/.test(t))t="'"+t;return '"'+t.replace(/"/g,'""')+'"'}))].map(r=>r.join(',')).join('\r\n');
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
  const r=await Promise.allSettled([api.getOrders(),api.getProducts(),api.getAdminCustomers(),api.getAdminSalesSummary()]);
  cache.orders=r[0].status==='fulfilled'&&Array.isArray(r[0].value)?r[0].value:[];
  cache.products=r[1].status==='fulfilled'&&Array.isArray(r[1].value)?r[1].value:[];
  cache.customers=r[2].status==='fulfilled'&&Array.isArray(r[2].value)?r[2].value:[];
  paintDashboard();
  if(r[3].status==='fulfilled'){const summary=r[3].value;const revenue=$('heloV5Stats')?.querySelector('.helo-v5-stat strong');if(revenue)revenue.textContent=money(summary.revenue_completed||0);const firstLabel=$('heloV5Stats')?.querySelector('.helo-v5-stat>span:last-child');if(firstLabel)firstLabel.textContent='درآمد سفارش‌های تکمیل‌شده';}const errors=r.filter(x=>x.status==='rejected');if(errors.length){const n=document.createElement('div');n.className='helo-v5-footer-note';n.textContent='برخی آمارها دریافت نشدند؛ بقیه اطلاعات نمایش داده شده‌اند.';$('heloAdminV5Dashboard').appendChild(n)}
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

function paintReports(){
 const days=$('heloV5ReportRange')?.value||'7',cutoff=days==='all'?null:Date.now()-Number(days)*86400000;
 const rows=cache.orders.filter(o=>{const d=new Date(o.created_at||o.date).getTime();return cutoff===null||(!isNaN(d)&&d>=cutoff)}).sort((a,b)=>new Date(b.created_at||b.date||0)-new Date(a.created_at||a.date||0));
 cache.reportOrders=rows;const completed=rows.filter(o=>o.status==='completed'),revenue=completed.reduce((s,o)=>s+Number(o.total||0),0),average=completed.length?Math.round(revenue/completed.length):0;
 const stats=[['درآمد تکمیل‌شده',money(revenue),'💵'],['تعداد سفارش‌ها',rows.length.toLocaleString('fa-IR'),'📦'],['سفارش تکمیل‌شده',completed.length.toLocaleString('fa-IR'),'✅'],['میانگین سفارش تکمیل‌شده',money(average),'🧾'],['لغوشده',rows.filter(o=>o.status==='cancelled').length.toLocaleString('fa-IR'),'↩️']];
 $('heloV5ReportStats').innerHTML=stats.map(s=>'<div class="helo-v5-stat"><div class="helo-v5-stat-top"><span>'+s[2]+'</span></div><strong>'+s[1]+'</strong><span>'+s[0]+'</span></div>').join('');
 $('heloV5ReportOrders').innerHTML=rows.slice(0,50).map(o=>'<div class="helo-v5-row"><div><strong>'+esc(o.order_code||o.id)+'</strong><small>'+esc(o.customer_name||'مشتری')+' · '+dateText(o.created_at)+'</small></div><div><strong>'+money(o.total)+'</strong><small>'+esc(labels[o.status]||o.status||'—')+' · پرداخت: '+esc(o.payment_status||'نامشخص')+'</small></div></div>').join('')||'<div class="helo-v5-empty">سفارشی در این بازه وجود ندارد.</div>';
}
async function renderReports(){
 const box=$('heloV5ReportStats');if(!box)return;box.innerHTML='<div class="helo-v5-loading">در حال ساخت گزارش…</div>';
 try{
  const api=window.HeloServer,summary=await api.getAdminSalesSummary(),orders=await api.getOrders();cache.orders=orders;paintReports();
 }catch(e){box.innerHTML='<div class="helo-v5-empty">گزارش بارگذاری نشد: '+esc(e.message)+'</div>'}
}
async function renderInventory(){
 const box=$('heloV5InventoryList');if(!box)return;box.innerHTML='<div class="helo-v5-loading">در حال دریافت محصولات…</div>';
 try{cache.products=await window.HeloServer.getProducts();paintInventory()}catch(e){box.innerHTML='<div class="helo-v5-empty">دریافت محصولات ناموفق بود: '+esc(e.message)+'</div>'}
}
function paintInventory(){
 const box=$('heloV5InventoryList');if(!box)return;const q=($('heloV5InventorySearch').value||'').trim().toLowerCase(),filter=$('heloV5InventoryFilter').value;
 const rows=cache.products.filter(p=>{const match=String(p.name||'').toLowerCase().includes(q);if(!match)return false;if(filter==='low')return p.active!==false&&p.stock_enabled&&Number(p.stock)<=3;if(filter==='out')return p.stock_enabled&&Number(p.stock)<=0;if(filter==='disabled')return p.active===false;return true});
 box.innerHTML=rows.length?rows.map(p=>'<div class="helo-v5-inventory-row" data-product="'+esc(p.id)+'"><div class="helo-v5-inventory-name"><strong>'+esc(p.name)+'</strong><small>'+esc(p.category||'بدون دسته')+' · '+(p.active===false?'غیرفعال':'فعال')+'</small></div><label>کنترل موجودی <input class="field" data-stock type="number" min="0" max="99999" value="'+Number(p.stock||0)+'"></label><label class="helo-v5-check"><input type="checkbox" data-stock-enabled '+(p.stock_enabled?'checked':'')+'> کنترل موجودی فعال</label><label class="helo-v5-check"><input type="checkbox" data-active '+(p.active!==false?'checked':'')+'> نمایش در فروشگاه</label><button class="btn small" data-save-stock>ذخیره</button></div>').join(''):'<div class="helo-v5-empty">محصولی مطابق فیلتر پیدا نشد.</div>';
 box.querySelectorAll('[data-save-stock]').forEach(b=>b.onclick=async()=>{const row=b.closest('[data-product]'),id=row.dataset.product,p=cache.products.find(x=>String(x.id)===id),stock=Number(row.querySelector('[data-stock]').value);if(!Number.isInteger(stock)||stock<0||stock>99999){alert('موجودی باید عدد صحیح بین صفر تا ۹۹۹۹۹ باشد.');return}b.disabled=true;b.textContent='در حال ذخیره…';try{await window.HeloServer.saveProduct({...p,stock,stock_enabled:row.querySelector('[data-stock-enabled]').checked,active:row.querySelector('[data-active]').checked});await renderInventory();}catch(e){alert('ذخیره انجام نشد: '+(e.message||'خطا'));b.disabled=false;b.textContent='ذخیره'}});
}
async function renderReviews(){
 const box=$('heloV5ReviewList');if(!box)return;box.innerHTML='<div class="helo-v5-loading">در حال دریافت دیدگاه‌ها…</div>';
 try{if(!cache.products.length)cache.products=await window.HeloServer.getProducts();const all=await Promise.all(cache.products.map(async p=>{try{return await window.HeloServer.getProductReviews(p.id)}catch(_){return []}}));cache.reviews=all.flat().map(r=>({...r,product_name:cache.products.find(p=>String(p.id)===String(r.product_id))?.name||r.product_id}));paintReviews()}catch(e){box.innerHTML='<div class="helo-v5-empty">دریافت دیدگاه‌ها ناموفق بود: '+esc(e.message)+'</div>'}
}
function paintReviews(){
 const box=$('heloV5ReviewList');if(!box)return;const q=($('heloV5ReviewSearch').value||'').trim().toLowerCase(),rows=(cache.reviews||[]).filter(r=>(String(r.product_name)+' '+String(r.customer_name)+' '+String(r.review_text||'')).toLowerCase().includes(q));
 box.innerHTML=rows.length?rows.map(r=>'<article class="helo-v5-review"><div class="helo-v5-review-head"><strong>'+esc(r.product_name)+'</strong><small>'+esc(r.customer_name||'مشتری')+' · '+dateText(r.created_at)+'</small></div><div class="helo-v5-review-stars">'+(r.rating?'⭐'.repeat(Number(r.rating))+' ('+r.rating+'/5)':'بدون امتیاز')+'</div><p>'+esc(r.review_text||'فقط امتیاز ثبت شده است.')+'</p></article>').join(''):'<div class="helo-v5-empty">دیدگاهی ثبت نشده است.</div>';
}
function normalizePhone(v){return String(v||'').replace(/[^0-9۰-۹٠-٩]/g,'').replace(/[۰-۹]/g,d=>String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d))).replace(/[٠-٩]/g,d=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));}
async function renderCustomerDirectory(){
 const box=$('heloV5CustomerList');if(!box)return;box.innerHTML='<div class="helo-v5-loading">در حال دریافت پرونده مشتریان و سفارش‌ها…</div>';
 try{
  const [profiles,orders,custom]=await Promise.all([window.HeloServer.getAdminCustomers(),window.HeloServer.getOrders(),window.HeloServer.getCustomOrders().catch(()=>[])]);
  const map=new Map();
  const ensure=(phone,name,id)=>{const key=normalizePhone(phone)||('id:'+String(id||name||'unknown'));if(!map.has(key))map.set(key,{key,phone:String(phone||''),name:String(name||'مشتری'),profile:null,orders:[],custom:[]});const c=map.get(key);if((!c.name||c.name==='مشتری')&&name)c.name=String(name);if(!c.phone&&phone)c.phone=String(phone);return c};
  (Array.isArray(profiles)?profiles:[]).forEach(p=>{const c=ensure(p.phone,p.full_name,p.id);c.profile=p});
  (Array.isArray(orders)?orders:[]).forEach(o=>ensure(o.phone,o.customer_name||o.name,o.customer_id||o.id).orders.push(o));
  (Array.isArray(custom)?custom:[]).forEach(x=>ensure(x.phone,x.customer_name,x.customer_id||x.id).custom.push(x));
  cache.customerDirectory=Array.from(map.values()).sort((a,b)=>{const da=new Date(a.orders[0]?.created_at||a.profile?.created_at||0).getTime(),db=new Date(b.orders[0]?.created_at||b.profile?.created_at||0).getTime();return db-da});
  cache.customerDirectoryOrders=Array.isArray(orders)?orders:[];cache.customerDirectoryCustom=Array.isArray(custom)?custom:[];
  paintCustomerDirectory();
 }catch(e){box.innerHTML='<div class="helo-v5-empty">دریافت پرونده مشتریان ناموفق بود: '+esc(e.message||'خطا')+'</div>'}
}
function paintCustomerDirectory(){
 const box=$('heloV5CustomerList');if(!box)return;const all=cache.customerDirectory||[],q=normalizePhone($('heloV5CustomerSearch')?.value||'');const raw=String($('heloV5CustomerSearch')?.value||'').trim().toLowerCase();
 const rows=all.filter(c=>!raw||normalizePhone(c.phone).includes(q)||String(c.name||'').toLowerCase().includes(raw));
 const completed=all.reduce((n,c)=>n+c.orders.filter(o=>o.status==='completed').length,0),totalOrders=all.reduce((n,c)=>n+c.orders.length,0);
 $('heloV5CustomerStats').innerHTML=[['مشتریان شناسایی‌شده',all.length.toLocaleString('fa-IR'),'👥'],['کل سفارش‌های مرتبط',totalOrders.toLocaleString('fa-IR'),'📦'],['سفارش‌های تکمیل‌شده',completed.toLocaleString('fa-IR'),'✅']].map(x=>'<div class="helo-v5-stat"><div class="helo-v5-stat-top"><span>'+x[2]+'</span></div><strong>'+x[1]+'</strong><span>'+x[0]+'</span></div>').join('');
 box.innerHTML=rows.length?rows.map(c=>'<button type="button" class="helo-v5-customer-row" data-customer-key="'+esc(c.key)+'"><span><strong>'+esc(c.name||'مشتری')+'</strong><small>📱 '+esc(c.phone||'شماره ثبت نشده')+'</small></span><span><strong>'+c.orders.length.toLocaleString('fa-IR')+' سفارش</strong><small>عضویت: '+dateText(c.profile?.created_at)+'</small></span></button>').join(''):'<div class="helo-v5-empty">مشتری مطابق جست‌وجو پیدا نشد.</div>';
 box.querySelectorAll('[data-customer-key]').forEach(b=>b.onclick=()=>showCustomerDetail(b.dataset.customerKey));
}
function showCustomerDetail(key){
 const c=(cache.customerDirectory||[]).find(x=>x.key===key),box=$('heloV5CustomerDetail');if(!c||!box)return;
 const spent=c.orders.filter(o=>o.status==='completed').reduce((n,o)=>n+Number(o.total||0),0);
 const history=c.orders.slice().sort((a,b)=>new Date(b.created_at||0)-new Date(a.created_at||0));
 const orders=history.length?history.map(o=>'<article class="helo-v5-customer-order"><div><strong>سفارش '+esc(o.order_code||o.id||'—')+'</strong><small>'+dateText(o.created_at)+' · '+esc(labels[o.status]||o.status||'ثبت‌شده')+'</small></div><strong>'+money(o.total)+'</strong><small>پرداخت: '+esc(o.payment_status||'نامشخص')+'</small><small>اقلام: '+esc(Array.isArray(o.items)?o.items.map(i=>i.name||i.title||'محصول').join('، '):'جزئیات در فاکتور سفارش')+'</small></article>').join(''):'<div class="helo-v5-empty">سفارشی برای این شماره تماس پیدا نشد.</div>';
 const requests=c.custom.length?'<h4>درخواست‌های سفارشی</h4>'+c.custom.map(x=>'<div class="helo-v5-customer-order"><strong>'+esc(x.product_name||'درخواست سفارشی')+'</strong><small>'+dateText(x.created_at)+' · '+esc(x.color||'')+'</small><small>'+esc(x.notes||'بدون توضیحات')+'</small></div>').join(''):'';
 const phone=normalizePhone(c.phone);box.innerHTML='<div class="helo-v5-customer-detail-head"><div><span class="helo-v5-kicker">CUSTOMER PROFILE</span><h3>'+esc(c.name||'مشتری')+'</h3><p>📱 '+esc(c.phone||'شماره ثبت نشده')+'</p></div><div class="helo-v5-actions">'+(phone?'<a class="btn" href="tel:'+esc(phone)+'">📞 تماس</a><button class="btn secondary" id="heloV5CopyCustomerPhone">کپی شماره</button>':'')+'</div></div><div class="helo-v5-customer-metrics"><div><small>تعداد سفارش‌ها</small><strong>'+c.orders.length.toLocaleString('fa-IR')+'</strong></div><div><small>خرید تکمیل‌شده</small><strong>'+money(spent)+'</strong></div><div><small>تاریخ عضویت</small><strong>'+dateText(c.profile?.created_at)+'</strong></div></div><h4>تاریخچه سفارش‌ها</h4>'+orders+requests;
 $('heloV5CopyCustomerPhone')?.addEventListener('click',()=>copyText(c.phone));
}
async function renderSettings(){
 const status=$('heloV5SettingsStatus');if(!status)return;status.textContent='در حال دریافت تنظیمات…';
 try{const s=await window.HeloServer.getPaymentSettings();$('heloV5CardNumber').value=s.card_number||'';$('heloV5CardOwner').value=s.card_owner||'';status.textContent='تنظیمات فعلی از پایگاه داده خوانده شد.'}catch(e){status.textContent='دریافت تنظیمات ناموفق بود: '+(e.message||'خطا')}
}
async function saveSettings(){
 const b=$('heloV5SavePaymentSettings'),status=$('heloV5SettingsStatus');b.disabled=true;b.textContent='در حال ذخیره…';
 try{await window.HeloServer.savePaymentSettings($('heloV5CardNumber').value,$('heloV5CardOwner').value);status.textContent='اطلاعات پرداخت با موفقیت ذخیره شد.';alert('تنظیمات پرداخت ذخیره شد.')}catch(e){status.textContent=e.message||'ذخیره ناموفق بود.';alert(status.textContent)}finally{b.disabled=false;b.textContent='ذخیره تنظیمات پرداخت'}
}
async function copyText(value){try{await navigator.clipboard.writeText(value);alert('متن کپی شد.')}catch(_){const t=document.createElement('textarea');t.value=value;document.body.appendChild(t);t.select();const ok=document.execCommand('copy');t.remove();alert(ok?'متن کپی شد.':'کپی خودکار انجام نشد؛ متن را دستی کپی کن.')}}

function route(){
 const original=window.showAdminTab;
 if(typeof original!=='function'||original.__heloV5Wrapped)return;
 const panels={dashboard:'heloAdminV5Dashboard',payments:'heloAdminV5Payments',reports:'heloAdminV5Reports',inventory:'heloAdminV5Inventory',reviews:'heloAdminV5Reviews',settings:'heloAdminV5Settings',campaigns:'heloAdminV5Campaigns','customers-crm':'heloAdminV5CustomerCRM',products:'adminProductsTab',photos:'adminPhotosTab',orders:'adminOrdersTab',custom:'adminCustomTab',users:'adminCustomersTab'};
 const content=()=>$('adminModal')?.querySelector('.modal-content');
 function setView(tab){
  const box=content();if(!box)return;
  const menu=box.querySelector(':scope > .tools-row'),isMenu=tab==='menu',target=panels[tab];
  // Every page is opt-in: no class or layout rule can reveal an inactive page.
  box.querySelectorAll(':scope > section').forEach(panel=>{
   const active=!!target&&panel.id===target;
   panel.hidden=!active;
   panel.dataset.adminActive=active?'true':'false';
   panel.setAttribute('aria-hidden',active?'false':'true');
  });
  if(menu){
   menu.hidden=!isMenu;
   menu.dataset.adminActive=isMenu?'true':'false';
   menu.setAttribute('aria-hidden',isMenu?'false':'true');
  }
  box.querySelectorAll(':scope > h2,:scope > p').forEach(el=>{
   el.hidden=!isMenu;
   el.setAttribute('aria-hidden',isMenu?'false':'true');
  });
  if(target){
   const active=$(target);
   active.hidden=false;active.dataset.adminActive='true';active.setAttribute('aria-hidden','false');
   let back=active.querySelector(':scope > .helo-admin-back');
   if(!back){back=document.createElement('button');back.type='button';back.className='btn secondary helo-admin-back';back.textContent='← بازگشت به منوی مدیریت';back.addEventListener('click',()=>window.showAdminTab('menu'));active.insertBefore(back,active.firstChild)}
  }
  box.dataset.adminView=tab;
 }
 const wrapped=async function(tab){
  if(tab==='menu'){setView('menu');return}
  if(!Object.prototype.hasOwnProperty.call(panels,tab))return await original.apply(this,[tab]);
  // Wait for the legacy tab loader to finish before showing the selected panel.
  // This prevents delayed async rendering from leaving the admin view in a stale state.
  try{
   return await original.apply(this,[tab]);
  }finally{
   setView(tab);
  }
 };
 wrapped.__heloV5Wrapped=true;window.showAdminTab=wrapped;
}

function ensure(){inject();route();return !!$('heloAdminV5Dashboard')}
 window.ensureHeloAdminV5=ensure;
 function boot(){ensure();const m=$('adminModal');if(m&&!m.__heloV5Observer){const ob=new MutationObserver(()=>{if(m.style.display==='block')ensure()});ob.observe(m,{attributes:true,attributeFilter:['style']});m.__heloV5Observer=ob}const nav=m&&m.querySelector('.tools-row');if(nav&&!nav.__heloV5Delegated){nav.addEventListener('click',()=>{if(m.style.display==='block')ensure()});nav.__heloV5Delegated=true}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();