/* Baftani Holo 5.0 — Web Push subscription client */
(function () {
  'use strict';
  const SUPABASE_URL = 'https://hqeuajaaxdgbelnbebfg.supabase.co';
  const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_C0u8yhHSMUTbiUOzFJjicA_zJ1A0nlW';
  const VAPID_PUBLIC_KEY = 'PASTE_VAPID_PUBLIC_KEY_HERE';
  const SW_PATH = './push-sw.js';

  function decodeKey(value) {
    const padding = '='.repeat((4 - value.length % 4) % 4);
    const raw = atob((value + padding).replace(/-/g, '+').replace(/_/g, '/'));
    return Uint8Array.from(raw, ch => ch.charCodeAt(0));
  }
  let clientPromise;
  function getClient() {
    if (!window.supabase) throw new Error('کتابخانه ارتباط با سرور بارگذاری نشده است.');
    if (!clientPromise) clientPromise = Promise.resolve(window.supabase.createClient(
      SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY,
      { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false, storageKey: 'helo-customer-auth' } }
    ));
    return clientPromise;
  }
  async function enable() {
    if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) {
      throw new Error('مرورگر این دستگاه اعلان پس‌زمینه را پشتیبانی نمی‌کند.');
    }
    if (VAPID_PUBLIC_KEY === 'PASTE_VAPID_PUBLIC_KEY_HERE') {
      throw new Error('بخش اعلان آماده اتصال است؛ کلید عمومی VAPID هنوز تنظیم نشده است.');
    }
    const permission = await Notification.requestPermission();
    if (permission !== 'granted') throw new Error('اجازه نمایش اعلان داده نشد.');
    const db = await getClient();
    const { data, error: authError } = await db.auth.getSession();
    if (authError) throw authError;
    const session = data && data.session;
    if (!session) throw new Error('برای فعال‌کردن اعلان، ابتدا وارد حساب مشتری شو.');
    const registration = await navigator.serviceWorker.register(SW_PATH, { scope: './' });
    const subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: decodeKey(VAPID_PUBLIC_KEY)
    });
    const record = subscription.toJSON();
    const { error } = await db.from('push_subscriptions').upsert({
      user_id: session.user.id, endpoint: record.endpoint,
      subscription: record, updated_at: new Date().toISOString()
    }, { onConflict: 'user_id,endpoint' });
    if (error) throw error;
    return true;
  }
  async function disable() {
    const db = await getClient();
    const { data } = await db.auth.getSession();
    const session = data && data.session;
    const registration = await navigator.serviceWorker.getRegistration('./');
    if (!registration) return true;
    const subscription = await registration.pushManager.getSubscription();
    if (!subscription) return true;
    const endpoint = subscription.endpoint;
    await subscription.unsubscribe();
    if (session) {
      const { error } = await db.from('push_subscriptions').delete()
        .eq('user_id', session.user.id).eq('endpoint', endpoint);
      if (error) throw error;
    }
    return true;
  }
  window.HeloPush = { enable, disable };
  window.helo30NewAlerts = async function () {
    try {
      await enable();
      alert('اعلان‌های بافتنی هلو برای این دستگاه ثبت شد. برای ارسال اعلان واقعی از طرف فروشگاه، فرستنده امن سرور هم باید راه‌اندازی شود.');
    } catch (error) {
      alert(error && error.message ? error.message : 'فعال‌سازی اعلان انجام نشد.');
    }
  };
})();
