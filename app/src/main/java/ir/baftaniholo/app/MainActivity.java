package ir.baftaniholo.app;

import android.app.Activity;
import android.app.AlertDialog;
import android.os.Bundle;
import android.content.Intent;
import android.net.Uri;
import android.graphics.Color;
import android.graphics.Typeface;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.*;
import android.widget.*;
import android.graphics.drawable.GradientDrawable;

public class MainActivity extends Activity {
    private static final String STORE_URL = "https://baftani-holo.vercel.app/";
    private static final String STORE_HOST = "baftani-holo.vercel.app";
    private WebView webView;
    private LinearLayout root;
    private FrameLayout content;
    private ProgressBar progress;
    private TextView status;
    private ValueCallback<Uri[]> uploadCallback;
    private static final int FILE_CHOOSER = 41;
    private boolean storeVisible = false;

    private int dp(float value) {
        return (int)(value * getResources().getDisplayMetrics().density + 0.5f);
    }

    private GradientDrawable shape(int color, int radius) {
        GradientDrawable d = new GradientDrawable();
        d.setColor(color);
        d.setCornerRadius(dp(radius));
        d.setStroke(dp(1), Color.rgb(229, 211, 181));
        return d;
    }

    private TextView text(String value, int size, int color, boolean bold) {
        TextView t = new TextView(this);
        t.setText(value);
        t.setTextSize(size);
        t.setTextColor(color);
        t.setGravity(Gravity.RIGHT);
        t.setTypeface(Typeface.DEFAULT, bold ? Typeface.BOLD : Typeface.NORMAL);
        t.setLineSpacing(dp(3), 1.0f);
        return t;
    }

    private TextView button(String label) {
        TextView b = text(label, 14, Color.WHITE, true);
        b.setGravity(Gravity.CENTER);
        b.setPadding(dp(14), dp(12), dp(14), dp(12));
        b.setBackground(shape(Color.rgb(105, 66, 42), 12));
        return b;
    }

    private LinearLayout vertical() {
        LinearLayout l = new LinearLayout(this);
        l.setOrientation(LinearLayout.VERTICAL);
        return l;
    }

    private void addSpace(LinearLayout parent, int height) {
        View space = new View(this);
        parent.addView(space, new LinearLayout.LayoutParams(1, dp(height)));
    }

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().setStatusBarColor(Color.rgb(48, 31, 22));
        getWindow().setNavigationBarColor(Color.rgb(48, 31, 22));

        root = vertical();
        root.setBackgroundColor(Color.rgb(247, 240, 226));

        LinearLayout bar = new LinearLayout(this);
        bar.setGravity(Gravity.CENTER_VERTICAL);
        bar.setPadding(dp(16), dp(8), dp(16), dp(8));
        bar.setBackgroundColor(Color.rgb(48, 31, 22));

        TextView brand = text("🍑  بافتنی هلو", 19, Color.rgb(255, 247, 232), true);
        brand.setGravity(Gravity.CENTER_VERTICAL | Gravity.RIGHT);
        bar.addView(brand, new LinearLayout.LayoutParams(0, dp(48), 1));

        TextView home = button("خانه");
        home.setOnClickListener(v -> showHome());
        bar.addView(home, new LinearLayout.LayoutParams(-2, dp(42)));

        TextView shop = button("فروشگاه");
        LinearLayout.LayoutParams shopLp = new LinearLayout.LayoutParams(-2, dp(42));
        shopLp.leftMargin = dp(8);
        bar.addView(shop, shopLp);
        shop.setOnClickListener(v -> openStore());

        root.addView(bar, new LinearLayout.LayoutParams(-1, -2));

        progress = new ProgressBar(this, null, android.R.attr.progressBarStyleHorizontal);
        progress.setMax(100);
        progress.setProgressTintList(android.content.res.ColorStateList.valueOf(Color.rgb(177, 130, 73)));
        root.addView(progress, new LinearLayout.LayoutParams(-1, dp(3)));

        status = text("راهنمای خرید و دنیای هنر بافتنی", 11, Color.rgb(120, 99, 78), false);
        status.setGravity(Gravity.CENTER);
        root.addView(status, new LinearLayout.LayoutParams(-1, dp(25)));

        content = new FrameLayout(this);
        root.addView(content, new LinearLayout.LayoutParams(-1, 0, 1));
        setContentView(root);

        setupWebView();
        showHome();
    }

    private void setupWebView() {
        webView = new WebView(this);
        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);
        settings.setLoadsImagesAutomatically(true);
        settings.setJavaScriptCanOpenWindowsAutomatically(false);
        settings.setSupportMultipleWindows(false);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(true);
        settings.setCacheMode(WebSettings.LOAD_DEFAULT);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setSafeBrowsingEnabled(true);

        webView.setWebChromeClient(new WebChromeClient() {
            @Override public void onProgressChanged(WebView view, int value) {
                progress.setProgress(value);
                progress.setVisibility(value >= 100 ? View.GONE : View.VISIBLE);
                if (storeVisible) status.setText(value >= 100 ? "فروشگاه بافتنی هلو" : "در حال بارگذاری فروشگاه…");
            }
            @Override public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
                if (uploadCallback != null) uploadCallback.onReceiveValue(null);
                uploadCallback = callback;
                Intent intent = new Intent(Intent.ACTION_GET_CONTENT);
                intent.addCategory(Intent.CATEGORY_OPENABLE);
                intent.setType("*/*");
                try { startActivityForResult(Intent.createChooser(intent, "انتخاب فایل یا تصویر"), FILE_CHOOSER); }
                catch (Exception e) { uploadCallback = null; return false; }
                return true;
            }
        });

        webView.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                String scheme = uri.getScheme() == null ? "" : uri.getScheme();
                String host = uri.getHost() == null ? "" : uri.getHost();
                if (scheme.equals("https") || scheme.equals("http")) {
                    if (host.equals(STORE_HOST) || host.endsWith(".supabase.co")) return false;
                    try { startActivity(new Intent(Intent.ACTION_VIEW, uri)); } catch (Exception ignored) {}
                    return true;
                }
                if (scheme.equals("tel") || scheme.equals("mailto")) {
                    try { startActivity(new Intent(Intent.ACTION_VIEW, uri)); } catch (Exception ignored) {}
                    return true;
                }
                return true;
            }
            @Override public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                if (request.isForMainFrame()) showOffline();
            }
        });
    }

    private void showHome() {
        storeVisible = false;
        progress.setVisibility(View.GONE);
        status.setText("راهنمای خرید، آموزش و نگهداری محصولات دست‌ساز");
        content.removeAllViews();

        ScrollView scroll = new ScrollView(this);
        scroll.setFillViewport(true);
        LinearLayout page = vertical();
        page.setPadding(dp(16), dp(14), dp(16), dp(24));
        scroll.addView(page);

        LinearLayout hero = vertical();
        hero.setPadding(dp(20), dp(22), dp(20), dp(22));
        hero.setBackground(shape(Color.rgb(255, 250, 239), 18));
        TextView eyebrow = text("فروشگاه و مجله هنرهای دست‌ساز", 12, Color.rgb(143, 101, 57), true);
        TextView heading = text("دنیای گرم و رنگارنگ بافتنی هلو", 23, Color.rgb(76, 48, 31), true);
        TextView intro = text("اینجا علاوه بر دیدن محصولات دست‌باف، می‌توانی با انتخاب نخ، نگهداری از بافتنی‌ها و نکته‌های ساده شروع کار آشنا شوی.", 14, Color.rgb(104, 85, 67), false);
        hero.addView(eyebrow);
        addSpace(hero, 8);
        hero.addView(heading);
        addSpace(hero, 8);
        hero.addView(intro);
        addSpace(hero, 14);
        TextView enter = button("ورود به فروشگاه و مشاهده محصولات  ←");
        enter.setOnClickListener(v -> openStore());
        hero.addView(enter);
        page.addView(hero);

        addSpace(page, 18);
        page.addView(text("راهنماهای کاربردی بافتنی", 19, Color.rgb(76, 48, 31), true));
        addSpace(page, 8);
        addGuide(page, "🧶", "آشنایی با انواع نخ", "راهنمای انتخاب نخ پنبه‌ای، اکریلیک و کامواهای ترکیبی برای پروژه‌های مختلف.", "برای شروع، نخ‌های اکریلیک معمولاً در دسترس و متنوع‌اند. نخ پنبه‌ای برای بافت‌های سبک و وسایلی که تماس بیشتری با پوست دارند انتخاب مناسبی است. ضخامت نخ را با اندازه قلاب یا میل پیشنهادی روی برچسب هماهنگ کن. برای پروژه اول، رنگ روشن و نخی با تاب مناسب انتخاب کن تا دیدن دانه‌ها آسان‌تر باشد.");
        addGuide(page, "🪡", "ابزارهای شروع کار", "وسایل پایه‌ای که برای شروع یک پروژه ساده لازم می‌شوند.", "برای شروع به قلاب یا میل متناسب با نخ، قیچی کوچک، سوزن کاموا‌دوزی و متر نیاز داری. نشانگر دانه برای مشخص‌کردن ابتدای رج مفید است. لازم نیست همه ابزارها را یک‌باره بخری؛ ابزار را بر اساس پروژه انتخاب کن و پیش از شروع، اندازه پیشنهادی روی بسته نخ را بخوان.");
        addGuide(page, "📏", "اندازه‌گیری و انتخاب سایز", "چطور پیش از بافت، اندازه‌ها را ثبت و نمونه‌بافت تهیه کنیم.", "یک متر نرم بردار و اندازه‌های لازم پروژه را یادداشت کن. نمونه‌بافت کوچکی با همان نخ و ابزار اصلی بباف؛ سپس تعداد دانه‌ها و رج‌ها را در یک مربع ۱۰ در ۱۰ سانتی‌متری بشمار. اگر تراکم با الگو متفاوت بود، اندازه قلاب یا میل را با احتیاط تنظیم کن و دوباره نمونه بگیر.");
        addGuide(page, "🧼", "شست‌وشو و نگهداری", "روش‌های عمومی مراقبت از عروسک‌ها و محصولات بافتنی دست‌ساز.", "اول برچسب نخ یا دستور سازنده را بررسی کن؛ دستور همان محصول اولویت دارد. در صورت مجازبودن شست‌وشو، از آب خنک و شوینده ملایم استفاده کن و محصول را نچلان. آب اضافی را با حوله بگیر و روی سطح صاف، دور از گرمای مستقیم خشک کن تا فرم بافت تغییر نکند.");
        addGuide(page, "🎁", "راهنمای انتخاب هدیه", "برای انتخاب یک هدیه دست‌ساز به چه نکته‌هایی توجه کنیم؟", "به سن و سلیقه دریافت‌کننده، کاربرد هدیه، رنگ‌های مورد علاقه و زمان آماده‌سازی توجه کن. برای هدیه کودک، قطعات کوچک جداشدنی و تزئینات ناایمن مناسب نیستند. اگر سفارش سفارشی می‌دهی، رنگ، اندازه و زمان موردنیاز را پیش از ثبت سفارش با فروشگاه هماهنگ کن.");
        addGuide(page, "🧵", "اصول تمیزکاری و تعمیر جزئی", "چند نکته ساده برای مراقبت روزمره از بافتنی‌ها.", "برای پرزهای سطحی از برس نرم یا دستمال مناسب جنس نخ استفاده کن و از کشیدن نخ‌های بیرون‌آمده خودداری کن. اگر یک حلقه شل شد، آن را نکش؛ با سوزن مناسب به پشت کار هدایتش کن. برای آسیب جدی یا محصول ارزشمند، تعمیر را به فرد باتجربه بسپار.");

        addSpace(page, 18);
        page.addView(text("دسترسی سریع", 19, Color.rgb(76, 48, 31), true));
        addSpace(page, 8);
        addQuick(page, "🛍️  مشاهده محصولات و ثبت سفارش", () -> openStore());
        addQuick(page, "📦  پیگیری سفارش و فاکتور", () -> openStore());
        addQuick(page, "💬  پشتیبانی و ارتباط با هلو", () -> {
            try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse("https://ble.ir/10Holobot"))); }
            catch (Exception ignored) { openStore(); }
        });

        TextView footer = text("بافتنی هلو | هنر دست، هدیه‌ای از دل", 12, Color.rgb(126, 103, 80), true);
        footer.setGravity(Gravity.CENTER);
        addSpace(page, 20);
        page.addView(footer);

        content.addView(scroll);
    }

    private void addGuide(LinearLayout parent, String icon, String title, String subtitle, String body) {
        LinearLayout card = vertical();
        card.setPadding(dp(15), dp(13), dp(15), dp(13));
        card.setBackground(shape(Color.rgb(255, 250, 239), 14));
        TextView titleView = text(icon + "  " + title, 16, Color.rgb(91, 57, 35), true);
        TextView sub = text(subtitle, 12, Color.rgb(119, 99, 78), false);
        card.addView(titleView);
        addSpace(card, 5);
        card.addView(sub);
        addSpace(card, 9);
        TextView more = button("مطالعه راهنما");
        more.setOnClickListener(v -> showGuideDialog(title, body));
        card.addView(more);
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(-1, -2);
        lp.bottomMargin = dp(9);
        parent.addView(card, lp);
    }

    private void addQuick(LinearLayout parent, String label, Runnable action) {
        TextView b = button(label);
        b.setGravity(Gravity.RIGHT | Gravity.CENTER_VERTICAL);
        b.setOnClickListener(v -> action.run());
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(-1, -2);
        lp.bottomMargin = dp(8);
        parent.addView(b, lp);
    }

    private void showGuideDialog(String title, String body) {
        ScrollView scroll = new ScrollView(this);
        TextView contentText = text(body, 15, Color.rgb(71, 57, 44), false);
        contentText.setPadding(dp(18), dp(18), dp(18), dp(18));
        scroll.addView(contentText);
        new AlertDialog.Builder(this)
            .setTitle(title)
            .setView(scroll)
            .setPositiveButton("متوجه شدم", (d, w) -> d.dismiss())
            .show();
    }

    private void openStore() {
        storeVisible = true;
        status.setText("در حال اتصال به فروشگاه آنلاین…");
        progress.setVisibility(View.VISIBLE);
        content.removeAllViews();
        if (webView.getParent() != null) ((ViewGroup)webView.getParent()).removeView(webView);
        content.addView(webView, new FrameLayout.LayoutParams(-1, -1));
        if (webView.getUrl() == null || !webView.getUrl().startsWith(STORE_URL)) webView.loadUrl(STORE_URL);
        else webView.reload();
    }

    private void showOffline() {
        String html = "<meta name='viewport' content='width=device-width, initial-scale=1'><div style='font-family:sans-serif;text-align:center;padding:35px;color:#5b2b66'><h2>اتصال برقرار نشد</h2><p>اینترنت را بررسی کن و دوباره تلاش کن.</p><button onclick='location.href=&quot;" + STORE_URL + "&quot;' style='padding:13px 22px;border:0;border-radius:12px;background:#8b4b96;color:white;font-size:16px'>تلاش دوباره</button></div>";
        webView.loadDataWithBaseURL(STORE_URL, html, "text/html", "UTF-8", null);
        status.setText("عدم اتصال به اینترنت");
    }

    @Override protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == FILE_CHOOSER && uploadCallback != null) {
            Uri[] result = WebChromeClient.FileChooserParams.parseResult(resultCode, data);
            uploadCallback.onReceiveValue(result);
            uploadCallback = null;
        }
    }

    @Override public void onBackPressed() {
        if (storeVisible && webView.canGoBack()) webView.goBack();
        else if (storeVisible) showHome();
        else super.onBackPressed();
    }

    @Override protected void onDestroy() {
        if (uploadCallback != null) uploadCallback.onReceiveValue(null);
        if (webView != null) { webView.stopLoading(); webView.destroy(); }
        super.onDestroy();
    }
}