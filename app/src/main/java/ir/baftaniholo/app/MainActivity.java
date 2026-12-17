package ir.baftaniholo.app;

import android.app.Activity;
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
    private static final String STORE_URL = "https://parsaalighelichpour-del.github.io/baftani-holo/";
    private static final String STORE_HOST = "parsaalighelichpour-del.github.io";
    private WebView webView;
    private ProgressBar progress;
    private TextView status;
    private ValueCallback<Uri[]> uploadCallback;
    private static final int FILE_CHOOSER = 41;

    private GradientDrawable rounded(int color, int radiusDp) {
        GradientDrawable d = new GradientDrawable();
        d.setColor(color);
        d.setCornerRadius(radiusDp * getResources().getDisplayMetrics().density);
        return d;
    }

    private TextView action(String label) {
        TextView v = new TextView(this);
        v.setText(label);
        v.setTextColor(Color.rgb(104, 49, 111));
        v.setTextSize(14);
        v.setTypeface(Typeface.DEFAULT, Typeface.BOLD);
        v.setGravity(Gravity.CENTER);
        v.setPadding(12, 8, 12, 8);
        v.setBackground(rounded(Color.rgb(250, 239, 251), 14));
        return v;
    }

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().setStatusBarColor(Color.rgb(91, 43, 102));
        getWindow().setNavigationBarColor(Color.rgb(91, 43, 102));

        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setBackgroundColor(Color.WHITE);

        LinearLayout bar = new LinearLayout(this);
        bar.setGravity(Gravity.CENTER_VERTICAL);
        bar.setPadding(14, 8, 14, 8);
        bar.setBackgroundColor(Color.rgb(255, 250, 255));

        TextView brand = new TextView(this);
        brand.setText("🍑  بافتنی هلو");
        brand.setTextColor(Color.rgb(91, 43, 102));
        brand.setTextSize(19);
        brand.setTypeface(Typeface.DEFAULT, Typeface.BOLD);
        bar.addView(brand, new LinearLayout.LayoutParams(0, 48, 1));

        TextView refresh = action("تازه‌سازی");
        bar.addView(refresh, new LinearLayout.LayoutParams(-2, 42));
        refresh.setOnClickListener(v -> loadStore());

        TextView share = action("اشتراک");
        LinearLayout.LayoutParams shareLp = new LinearLayout.LayoutParams(-2, 42);
        shareLp.leftMargin = 8;
        bar.addView(share, shareLp);
        share.setOnClickListener(v -> sharePage());

        root.addView(bar, new LinearLayout.LayoutParams(-1, -2));

        progress = new ProgressBar(this, null, android.R.attr.progressBarStyleHorizontal);
        progress.setMax(100);
        progress.setProgressTintList(android.content.res.ColorStateList.valueOf(Color.rgb(174, 91, 183)));
        root.addView(progress, new LinearLayout.LayoutParams(-1, 3));

        status = new TextView(this);
        status.setText("فروشگاه آنلاین بافتنی هلو");
        status.setTextColor(Color.GRAY);
        status.setTextSize(11);
        status.setGravity(Gravity.CENTER);
        root.addView(status, new LinearLayout.LayoutParams(-1, 22));

        webView = new WebView(this);
        root.addView(webView, new LinearLayout.LayoutParams(-1, 0, 1));

        LinearLayout bottom = new LinearLayout(this);
        bottom.setPadding(12, 7, 12, 7);
        bottom.setGravity(Gravity.CENTER);
        bottom.setBackgroundColor(Color.rgb(255, 250, 255));
        TextView home = action("خانه");
        TextView back = action("بازگشت");
        TextView reload = action("بارگذاری دوباره");
        bottom.addView(home, new LinearLayout.LayoutParams(0, 42, 1));
        LinearLayout.LayoutParams bp = new LinearLayout.LayoutParams(0, 42, 1);
        bp.leftMargin = 8;
        bottom.addView(back, bp);
        LinearLayout.LayoutParams rp = new LinearLayout.LayoutParams(0, 42, 1);
        rp.leftMargin = 8;
        bottom.addView(reload, rp);
        home.setOnClickListener(v -> loadStore());
        back.setOnClickListener(v -> { if (webView.canGoBack()) webView.goBack(); else loadStore(); });
        reload.setOnClickListener(v -> webView.reload());
        root.addView(bottom, new LinearLayout.LayoutParams(-1, -2));

        setContentView(root);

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
                status.setText(value >= 100 ? "به‌روز باشید؛ فروشگاه آنلاین بافتنی هلو" : "در حال بارگذاری فروشگاه…");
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
                if (scheme.equals("http") || scheme.equals("https")) {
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

        if (state == null) loadStore(); else webView.restoreState(state);
    }

    private void loadStore() {
        if (webView != null) {
            status.setText("در حال اتصال به فروشگاه…");
            webView.loadUrl(STORE_URL);
        }
    }

    private void showOffline() {
        String html = "<meta name='viewport' content='width=device-width, initial-scale=1'><div style='font-family:sans-serif;text-align:center;padding:35px;color:#5b2b66'><h2>اتصال برقرار نشد</h2><p>اینترنت را بررسی کن و دوباره تلاش کن.</p><button onclick='location.href=&quot;"+ STORE_URL + "&quot;' style='padding:13px 22px;border:0;border-radius:12px;background:#8b4b96;color:white;font-size:16px'>تلاش دوباره</button></div>";
        webView.loadDataWithBaseURL(STORE_URL, html, "text/html", "UTF-8", null);
        status.setText("عدم اتصال به اینترنت");
    }

    private void sharePage() {
        String url = webView.getUrl();
        if (url == null || !url.startsWith("http")) url = STORE_URL;
        Intent send = new Intent(Intent.ACTION_SEND);
        send.setType("text/plain");
        send.putExtra(Intent.EXTRA_TEXT, "فروشگاه بافتنی هلو 🍑\n" + url);
        startActivity(Intent.createChooser(send, "اشتراک‌گذاری فروشگاه"));
    }

    @Override protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == FILE_CHOOSER && uploadCallback != null) {
            Uri[] result = WebChromeClient.FileChooserParams.parseResult(resultCode, data);
            uploadCallback.onReceiveValue(result);
            uploadCallback = null;
        }
    }

    @Override protected void onSaveInstanceState(Bundle out) {
        if (webView != null) webView.saveState(out);
        super.onSaveInstanceState(out);
    }

    @Override public void onBackPressed() {
        if (webView != null && webView.canGoBack()) webView.goBack();
        else super.onBackPressed();
    }

    @Override protected void onDestroy() {
        if (uploadCallback != null) uploadCallback.onReceiveValue(null);
        if (webView != null) { webView.stopLoading(); webView.destroy(); }
        super.onDestroy();
    }
}