/* Holo seasonal event: informational launch panel */
(function(){
  function mountHoloEvent(){
    if(document.getElementById('holoMissionEvent')) return;
    const benefits=document.querySelector('.helo-v1-benefits');
    const shop=document.getElementById('shop');
    const anchor=benefits||shop;
    if(!anchor||!anchor.parentNode) return;
    const section=document.createElement('section');
    section.id='holoMissionEvent';
    section.className='holo-event-wrap';
    section.setAttribute('aria-label','ایونت مأموریت بزرگ هلو');
    section.innerHTML=`
      <div class="holo-event-hero">
        <div>
          <span class="holo-event-kicker">🍑 رویداد ویژه بافتنی هلو · فصل اول</span>
          <h2>🎮 مأموریت بزرگ هلو</h2>
          <p>۱۴ روز مأموریت، رقابت و جایزه! سه مسیر را کامل کن و در هر مرحله یک محصول رایگان از محصولات منتخب خودت انتخاب کن.</p>
          <div class="holo-event-meta"><span>📅 شروع: یکشنبه ۲۹ آذر ۱۴۰۵</span><span>🏁 پایان: شنبه ۱۲ دی ۱۴۰۵</span><span>⏳ مدت رویداد: ۱۴ روز</span><span>🎁 تا ۳ محصول رایگان</span><span>🏆 سه مأموریت ویژه</span></div>
        </div>
        <div class="holo-event-art" aria-hidden="true"><div>🍑<div><small>HOLO EVENT</small></div></div></div>
      </div>
      <div class="holo-event-banners" aria-label="بنرهای مأموریت">
        <article class="holo-event-banner"><div class="emoji">📡</div><h3>لایو و گیم‌پلی کالاف</h3><p>لایو آپارات در یکشنبه هفته آینده؛ ۳۰ دقیقه تماشا به‌همراه دیدن یک ویدیوی گیم‌پلی کالاف از کانال هلو.</p><strong>🎁 جایزه: انتخاب ۱ محصول رایگان</strong></article>
        <article class="holo-event-banner"><div class="emoji">🌐</div><h3>حامی هلو باش</h3><p>دنبال‌کردن کانال بافتنی هلو در آپارات، اینستاگرام، بله و تلگرام.</p><strong>🎁 جایزه: انتخاب ۱ محصول رایگان</strong></article>
        <article class="holo-event-banner"><div class="emoji">📅</div><h3>۷ روز همراه هلو</h3><p>در ۷ روز مختلف به سایت بافتنی هلو و کانال بله سر بزن.</p><strong>🎁 جایزه: انتخاب ۱ محصول رایگان</strong></article>
      </div>
      <div class="holo-event-missions">
        <h3>🏆 سه مأموریت برای دریافت جایزه</h3>
        <p class="holo-event-sub">شروع: یکشنبه ۲۹ آذر ۱۴۰۵ · پایان: شنبه ۱۲ دی ۱۴۰۵ · هر مرحله یک جایزه مستقل دارد؛ با تکمیل هر سه مرحله، مجموعاً ۳ محصول رایگان دریافت می‌کنی.</p>
        <div class="holo-event-mission-grid">
          <article class="holo-event-mission"><span class="num">۱</span><div><h4>تماشاگر هلو</h4><p>۳۰ دقیقه تماشای لایو آپارات + تماشای یک ویدیوی گیم‌پلی کالاف از کانال.</p></div><div class="holo-event-reward">🎁 یک محصول رایگان</div></article>
          <article class="holo-event-mission"><span class="num">۲</span><div><h4>حامی هلو</h4><p>دنبال‌کردن کانال در چهار شبکه اجتماعی: آپارات، اینستاگرام، بله و تلگرام.</p></div><div class="holo-event-reward">🎁 یک محصول رایگان</div></article>
          <article class="holo-event-mission"><span class="num">۳</span><div><h4>همراه وفادار</h4><p>بازدید از سایت و کانال بله در ۷ روز مختلف.</p></div><div class="holo-event-reward">🎁 یک محصول رایگان</div></article>
        </div>
        <div class="holo-event-footer"><span>📅 زمان ایونت: یکشنبه ۲۹ آذر تا شنبه ۱۲ دی ۱۴۰۵ · ساعت و لینک پخش زنده و لینک سایر شبکه‌ها پس از اعلام نهایی اضافه می‌شوند. ثبت و تأیید مأموریت‌ها در مرحله راه‌اندازی سامانه ایونت فعال خواهد شد.</span><a class="holo-event-bale" href="https://ble.ir/Parsa_Gh93" target="_blank" rel="noopener">رفتن به کانال بله هلو</a></div>
      </div>`;
    if(benefits) benefits.insertAdjacentElement('afterend',section);
    else shop.insertAdjacentElement('beforebegin',section);
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',mountHoloEvent,{once:true});
  else mountHoloEvent();
})();
