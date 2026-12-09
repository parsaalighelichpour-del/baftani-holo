/* Baftani Holo 5.0 — customer-facing feature hub.
   Browser-local features are clearly labelled; no customer credentials or private data are exported. */
(() => {
  'use strict';
  const KEY = 'helo_v5_hub_';
  const $ = id => document.getElementById(id);
  const read = (k, fallback) => { try { const v=JSON.parse(localStorage.getItem(KEY+k)); return v==null?fallback:v; } catch (_) { return fallback; } };
  const write = (k,v) => { try { localStorage.setItem(KEY+k, JSON.stringify(v)); return true; } catch (_) { return false; } };
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const fa = n => Number(n||0).toLocaleString('fa-IR');
  const monthKey = () => { const d=new Date(); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0'); };
  let modal, activeSection='home';

  const tutorialItems = [
    ['🧶 شروع بافت زنجیره‌ای','برای شروع، نخ را آزاد نگه دار و حلقه‌ها را با کشش یکسان بباف.','۱) یک حلقه ابتدایی بساز. ۲) نخ را از حلقه عبور بده. ۳) اندازه حلقه‌ها را یکسان نگه دار. ۴) چند ردیف تمرینی بباف.'],
    ['🌸 نگهداری از بافتنی','برای تمیز ماندن محصولات دست‌بافت، از شست‌وشوی ملایم و خشک‌کردن روی سطح صاف استفاده کن.','۱) برچسب نگهداری محصول را بررسی کن. ۲) از آب سرد یا ولرم استفاده کن. ۳) محصول را نچلان. ۴) روی حوله و سطح صاف خشک کن.'],
    ['🎁 بسته‌بندی هدیه','یک بسته‌بندی ساده و مرتب، هدیه دست‌بافت را خاص‌تر می‌کند.','۱) اندازه جعبه را با محصول هماهنگ کن. ۲) از کاغذ نرم استفاده کن. ۳) محصول را بدون فشار قرار بده. ۴) کارت تبریک اضافه کن.']
  ];
  const articles = [
    ['چرا هدیه دست‌بافت خاص است؟','هر محصول دست‌بافت زمان و دقت می‌خواهد؛ به همین دلیل هدیه‌ای متفاوت و شخصی می‌شود.'],
    ['چطور از عروسک بافتنی مراقبت کنیم؟','از کشیدن نخ‌ها و شست‌وشوی خشن خودداری کن و محصول را دور از رطوبت نگه دار.'],
    ['رنگ‌ها در انتخاب هدیه','برای انتخاب رنگ، به سلیقه گیرنده و کاربرد محصول توجه کن؛ انتخاب درست الزاماً گران‌ترین انتخاب نیست.']
  ];

  function ensureModal(){
    if(modal) return modal;
    modal=document.createElement('div'); modal.id='heloV5HubModal'; modal.className='modal';
    modal.innerHTML='<div class="modal-content helo-v5-hub-content"><button class="close" type="button" aria-label="بستن">×</button><div class="helo-v5-hub-head"><span>BAFTANI HOLO · VERSION 5.0</span><h2>✨ مرکز امکانات ۵.۰</h2><p>قابلیت‌های تازه فروشگاه هلو</p></div><div id="heloV5HubBody"></div></div>';
    document.body.appendChild(modal);
    modal.querySelector('.close').addEventListener('click', close);
    modal.addEventListener('click', e=>{if(e.target===modal)close();});
    return modal;
  }
  function close(){ if(modal) modal.style.display='none'; }
  function show(title, html){
    ensureModal(); activeSection=title;
    $('heloV5HubBody').innerHTML='<button type="button" class="helo-v5-hub-back" onclick="window.openHeloV5Hub()">← همه امکانات</button><h3 class="helo-v5-hub-title">'+esc(title)+'</h3>'+html;
    modal.style.display='block';
  }
  const btn=(label,fn)=>'<button type="button" class="btn helo-v5-hub-action" onclick="'+fn+'">'+label+'</button>';
  function cards(){
    const items=[
      ['📚','آموزش بافتنی','راهنمای کوتاه و نکته‌های کاربردی','tutorials'],
      ['🖼️','گالری محصولات','دیدن تصاویر محصولات فروشگاه','gallery'],
      ['🏆','مسابقه و رأی ماهانه','انتخاب محصول محبوب ماه','contest'],
      ['📊','نظرسنجی محصولات آینده','رأی‌دادن برای محصولات بعدی','poll'],
      ['🎬','پشت‌صحنه هلو','آشنایی با روند آماده‌سازی محصولات','behind'],
      ['📝','مجله هلو','مطالب کوتاه درباره بافتنی و هدیه','blog'],
      ['🎙️','جست‌وجوی صوتی','جست‌وجو با گفتار در مرورگرهای سازگار','voice'],
      ['🎨','رنگ‌بندی فروشگاه','انتخاب رنگ نمایشی دلخواه در همین دستگاه','theme'],
      ['📉','تاریخچه قیمت','ثبت تغییر قیمت از زمان فعال‌سازی روی همین دستگاه','prices'],
      ['🧰','پشتیبان تنظیمات','دریافت نسخه پشتیبان از تنظیمات محلی غیرحساس','backup'],
      ['🐞','گزارش مشکل','ساخت گزارش فنی قابل کپی؛ بدون ارسال خودکار','error'],
      ['💬','گفت‌وگو با پشتیبانی','تماس با پشتیبانی فروشگاه','support'],
      ['💎','باشگاه VIP','نمایش سطح و امتیازهای حساب','vip'],
      ['📦','موجود شد خبرم کن','ثبت درخواست برای محصولات ناموجود','stock'],
      ['💡','پیشنهاد هوشمند','پیشنهاد بر اساس علاقه‌مندی‌ها','recommend'],
      ['🔐','پنل مدیریت','ورود به همان پنل مدیریت فعلی','admin']
    ];
    return '<div class="helo-v5-hub-grid">'+items.map(x=>'<button type="button" class="helo-v5-hub-card" data-action="'+x[3]+'"><span>'+x[0]+'</span><strong>'+x[1]+'</strong><small>'+x[2]+'</small></button>').join('')+'</div><p class="helo-v5-hub-note">برخی امکانات مانند رأی‌گیری، رنگ‌بندی و تاریخچه قیمت روی همین دستگاه ذخیره می‌شوند؛ برای همگام‌سازی بین دستگاه‌ها به اتصال پایگاه داده نیاز است.</p>';
  }
  function open(){ ensureModal(); $('heloV5HubBody').innerHTML=cards(); modal.style.display='block'; modal.querySelectorAll('[data-action]').forEach(b=>b.addEventListener('click',()=>route(b.dataset.action))); }
  function route(a){
    const actions={tutorials, gallery, contest, poll, behind, blog, voice, theme, prices, backup, error, support, vip, stock, recommend, admin};
    if(actions[a]) return actions[a]();
  }
  function tutorials(){
    show('📚 آموزش بافتنی', tutorialItems.map((x,i)=>'<article class="helo-v5-hub-article"><h4>'+x[0]+'</h4><p>'+x[1]+'</p><details><summary>دیدن مراحل</summary><p>'+x[2]+'</p></details></article>').join(''));
  }
  function gallery(){
    if(typeof window.helo30Gallery==='function'){ close(); window.helo30Gallery(); return; }
    show('🖼️ گالری محصولات','<p>گالری تصاویر از عکس‌های ثبت‌شده محصولات فروشگاه ساخته می‌شود.</p>');
  }
  function contest(){
    const key='contest_'+monthKey(), saved=read(key,null);
    const opts=['عروسک بافتنی','جاکلیدی','دستبند','سبد بافتنی'];
    const tally=read('contest_tally_'+monthKey(),{});
    show('🏆 مسابقه محصول محبوب ماه', saved
      ? '<p>رأی این ماهت ثبت شده: <strong>'+esc(saved)+'</strong></p><p>نتیجه‌ها فقط روی همین دستگاه نگهداری می‌شوند.</p>'
      : '<p>به محصول محبوب این ماه رأی بده:</p>'+opts.map(o=>'<button type="button" class="helo-v5-hub-option" data-vote="'+esc(o)+'">'+esc(o)+'</button>').join(''));
    modal.querySelectorAll('[data-vote]').forEach(b=>b.addEventListener('click',()=>{const v=b.dataset.vote;if(read(key,null))return;const t=read('contest_tally_'+monthKey(),{});t[v]=(t[v]||0)+1;write('contest_tally_'+monthKey(),t);write(key,v);contest();}));
  }
  function poll(){
    const key='poll_'+monthKey(), saved=read(key,null);
    const opts=['عروسک‌های تازه','جاکلیدی‌های جدید','وسایل کاربردی','گل و اکسسوری'];
    show('📊 نظرسنجی محصولات آینده', saved
      ? '<p>رأی تو ثبت شده: <strong>'+esc(saved)+'</strong></p><p>ممنون که در انتخاب محصولات آینده کمک می‌کنی. رأی‌ها روی همین دستگاه ذخیره شده‌اند.</p>'
      : '<p>دوست داری چه محصولی زودتر به فروشگاه اضافه شود؟</p>'+opts.map(o=>'<button type="button" class="helo-v5-hub-option" data-poll="'+esc(o)+'">'+esc(o)+'</button>').join(''));
    modal.querySelectorAll('[data-poll]').forEach(b=>b.addEventListener('click',()=>{write(key,b.dataset.poll);poll();}));
  }
  function behind(){
    show('🎬 پشت‌صحنه هلو','<div class="helo-v5-hub-article"><h4>از نخ تا محصول نهایی 🧶</h4><p>هر محصول با انتخاب رنگ و نخ شروع می‌شود؛ سپس بافت، پرداخت نهایی و کنترل کیفیت انجام می‌شود.</p><p>در این بخش می‌توانی با مراحل آماده‌سازی و ایده‌های طراحی آشنا شوی. ویدئوهای اختصاصی هنوز به گالری رسانه‌ای فروشگاه اضافه نشده‌اند.</p></div>');
  }
  function blog(){
    show('📝 مجله هلو',articles.map(x=>'<article class="helo-v5-hub-article"><h4>'+x[0]+'</h4><p>'+x[1]+'</p></article>').join(''));
  }
  function voice(){
    const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
    if(!SR){show('🎙️ جست‌وجوی صوتی','<p>مرورگر این دستگاه جست‌وجوی صوتی را پشتیبانی نمی‌کند. می‌توانی از کادر جست‌وجوی معمولی فروشگاه استفاده کنی.</p>');return;}
    show('🎙️ جست‌وجوی صوتی','<p id="heloV5VoiceStatus">برای شروع، دکمه را بزن و نام محصول را بگو.</p>'+btn('🎙️ شروع جست‌وجو','window.heloV5StartVoice()'));
    window.heloV5StartVoice=()=>{const rec=new SR();rec.lang='fa-IR';rec.interimResults=false;rec.maxAlternatives=1;const status=$('heloV5VoiceStatus');if(status)status.textContent='در حال شنیدن…';rec.onresult=e=>{const val=e.results?.[0]?.[0]?.transcript||'';const input=$('searchInput');if(input){input.value=val;input.dispatchEvent(new Event('input',{bubbles:true}));close();document.getElementById('shop')?.scrollIntoView({behavior:'smooth'});}else if(status)status.textContent='متن شنیده‌شده: '+val;};rec.onerror=()=>{if(status)status.textContent='تشخیص صدا انجام نشد؛ دوباره تلاش کن.';};rec.onend=()=>{};rec.start();};
  }
  function theme(){
    const themes=[['کلاسیک بنفش','#7a35b8'],['آبی آرام','#1976d2'],['سبز نعنایی','#34856c'],['صورتی ملایم','#bd5b85']];
    show('🎨 رنگ‌بندی فروشگاه','<p>رنگ موردنظر فقط در همین مرورگر ذخیره می‌شود.</p>'+themes.map(x=>'<button type="button" class="helo-v5-hub-option" data-color="'+x[1]+'"><span style="display:inline-block;width:14px;height:14px;border-radius:50%;background:'+x[1]+'"></span> '+x[0]+'</button>').join('')+btn('بازگشت به رنگ پیش‌فرض','window.heloV5ResetTheme()'));
    modal.querySelectorAll('[data-color]').forEach(b=>b.addEventListener('click',()=>{const c=b.dataset.color;document.documentElement.style.setProperty('--helo-v5-accent',c);document.body.dataset.heloV5Theme=c;write('theme',c);}));
    window.heloV5ResetTheme=()=>{document.documentElement.style.removeProperty('--helo-v5-accent');delete document.body.dataset.heloV5Theme;localStorage.removeItem(KEY+'theme');};
  }
  async function prices(){
    show('📉 تاریخچه قیمت','<p>در حال دریافت قیمت محصولات…</p>');
    try{
      const products=await window.HeloServer.getProducts(), history=read('price_history',{});
      (products||[]).forEach(p=>{const id=String(p.id);const arr=history[id]||[];const last=arr[arr.length-1];if(!last||Number(last.price)!==Number(p.price)){arr.push({price:Number(p.price||0),at:new Date().toISOString()});history[id]=arr.slice(-20);}});
      write('price_history',history);
      const html=(products||[]).slice(0,50).map(p=>{const arr=history[String(p.id)]||[];return '<article class="helo-v5-hub-article"><strong>'+esc(p.name)+'</strong><p>قیمت فعلی: '+fa(p.price)+' تومان</p><small>ثبت‌شده در این دستگاه: '+arr.length+' نقطه قیمت</small></article>';}).join('');
      show('📉 تاریخچه قیمت',html||'<p>محصولی برای نمایش وجود ندارد.</p><p>تاریخچه از امروز به بعد روی همین دستگاه جمع‌آوری می‌شود.</p>');
    }catch(e){show('📉 تاریخچه قیمت','<p>دریافت محصولات انجام نشد. بعداً دوباره امتحان کن.</p>');}
  }
  function backup(){
    const data={version:'5.0',created_at:new Date().toISOString(),favorites:localStorage.getItem('heloFavorites')||null,cart:localStorage.getItem('heloCart')||null,local_features:Object.keys(localStorage).filter(k=>k.startsWith(KEY)).reduce((o,k)=>{o[k.slice(KEY.length)]=localStorage.getItem(k);return o;},{})};
    const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='baftani-holo-5-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
    show('🧰 پشتیبان تنظیمات','<p>فایل پشتیبان دانلود شد. این فایل فقط علاقه‌مندی‌ها، سبد محلی و تنظیمات این بخش را شامل می‌شود؛ سفارش‌ها، رمزها و اطلاعات حساب در آن قرار نمی‌گیرند.</p>');
  }
  async function error(){
    const info='گزارش فنی بافتنی هلو ۵.۰\nآدرس صفحه: '+location.href+'\nمرورگر: '+navigator.userAgent+'\nزمان: '+new Date().toISOString();
    show('🐞 گزارش مشکل','<p>برای گزارش مشکل، متن زیر را کپی کن و برای پشتیبانی بفرست. این گزارش خودکار ارسال نمی‌شود.</p><textarea id="heloV5ErrorText" class="field" rows="5" readonly>'+esc(info)+'</textarea>'+btn('📋 کپی گزارش','window.heloV5CopyError()'));
    window.heloV5CopyError=async()=>{try{await navigator.clipboard.writeText($('heloV5ErrorText').value);alert('گزارش کپی شد.');}catch(_){$('heloV5ErrorText').select();document.execCommand('copy');alert('گزارش را کپی کن.');}};
  }
  function support(){close();if(typeof window.openSupport==='function')window.openSupport();else location.href='tel:09915023632';}
  function vip(){close();if(typeof window.helo30VIP==='function')window.helo30VIP();else if(typeof window.openHeloWorld==='function')window.openHeloWorld();}
  function stock(){close();if(typeof window.helo30StockAlert==='function')window.helo30StockAlert();else alert('درخواست اطلاع از موجودی در حال آماده‌سازی است.');}
  function recommend(){close();if(typeof window.helo30Recommend==='function')window.helo30Recommend();else alert('پیشنهاد هوشمند هنوز آماده نیست.');}
  function admin(){close();if(typeof window.openAdminLogin==='function')window.openAdminLogin();}

  window.openHeloV5Hub=open;
  document.addEventListener('DOMContentLoaded',()=>{
    const saved=read('theme',null);if(saved){document.documentElement.style.setProperty('--helo-v5-accent',saved);document.body.dataset.heloV5Theme=saved;}
  });
})();