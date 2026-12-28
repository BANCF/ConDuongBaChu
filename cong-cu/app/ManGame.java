// Vỏ Android (T94, T116, docs/101): mở game từ tên miền, toàn màn hình, khóa ngang; đăng nhập Google ở trình duyệt của máy.
package vn.conduongbachu.thu;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.ContentValues;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.os.SystemClock;
import android.provider.MediaStore;
import android.util.Base64;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.OutputStream;

public class ManGame extends Activity {
  /** Chỉ trang ở tên miền này được chạy trong app */
  private static final String GOC = "https://conduongbachu.io.vn/";
  private static final String MAT_MANG =
      "<meta name=viewport content='width=device-width'><body style='margin:0;height:100vh;display:grid;place-content:center;"
          + "text-align:center;background:#0b0814;color:#ece3cf;font:18px/1.6 sans-serif'><p>Chưa nối được mạng.</p>"
          + "<a href='" + GOC + "' style='padding:14px 24px;border-radius:10px;background:#b8862f;color:#14101a;"
          + "text-decoration:none'>Thử lại</a>";
  private static final int CHON_FILE = 7;
  private static final long HAI_LAN = 2000;
  private static final String CHO_MA = "choMaDangNhap";

  /** Trang tải file bằng liên kết blob:, WebView không tự lưu được nên chuyển sang app lưu */
  private static final String NOI_LUU =
      "(()=>{if(window.__noiLuu)return;window.__noiLuu=1;const cu=HTMLAnchorElement.prototype.click;"
          + "HTMLAnchorElement.prototype.click=function(){if(this.download&&this.href.startsWith('blob:')){const ten=this.download;"
          + "const x=new XMLHttpRequest();x.open('GET',this.href);x.responseType='blob';x.onload=()=>{const r=new FileReader();"
          + "r.onload=()=>AppGame.luu(ten,String(r.result).split(',')[1]||'');r.readAsDataURL(x.response)};x.send();return}"
          + "return cu.call(this)}})()";

  private WebView web;
  private ValueCallback<Uri[]> doiFile;
  private long lanLui;

  @Override
  protected void onCreate(Bundle luu) {
    super.onCreate(luu);
    getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    dungWeb(trangDau(maDangNhap(getIntent())));
  }

  // App đang mở thì trình duyệt trả mã đăng nhập vào đây
  @Override
  protected void onNewIntent(Intent i) {
    super.onNewIntent(i);
    String ma = maDangNhap(i);
    if (ma != null) {
      web.loadUrl(trangDau(ma));
    }
  }

  private SharedPreferences nho() {
    return getSharedPreferences("app", MODE_PRIVATE);
  }

  /** Chỉ nhận mã khi app vừa mở trang đăng nhập, mỗi lần một mã: mã cũ hay mã lạ mà nạp vào thì mất phiên đang có */
  private String maDangNhap(Intent i) {
    Uri u = i == null ? null : i.getData();
    if (u == null || !"conduongbachu".equals(u.getScheme()) || !u.isHierarchical() || !nho().getBoolean(CHO_MA, false)) {
      return null;
    }
    String ma = u.getQueryParameter("code");
    if (ma == null || !ma.matches("[A-Za-z0-9_-]{8,200}")) {
      return null;
    }
    nho().edit().putBoolean(CHO_MA, false).commit();
    return ma;
  }

  private static String trangDau(String ma) {
    return ma == null ? GOC : GOC + "?code=" + ma;
  }

  private void dungWeb(String url) {
    web = new WebView(this);
    web.setBackgroundColor(0xff0b0814);
    web.setOverScrollMode(View.OVER_SCROLL_NEVER);
    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true);
    s.setMediaPlaybackRequiresUserGesture(false);
    s.setAllowFileAccess(false);
    s.setAllowContentAccess(false);
    // cỡ chữ hệ thống phóng to làm vỡ bảng trong game
    s.setTextZoom(100);
    web.addJavascriptInterface(new Cau(), "AppGame");
    web.setWebViewClient(new Trang());
    web.setWebChromeClient(new Khung());
    setContentView(web);
    phuKin();
    web.loadUrl(url);
  }

  private void phuKin() {
    if (Build.VERSION.SDK_INT >= 30) {
      getWindow().setDecorFitsSystemWindows(false);
      WindowInsetsController c = getWindow().getInsetsController();
      if (c != null) {
        c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
        c.hide(WindowInsets.Type.systemBars());
      }
    } else {
      getWindow()
          .getDecorView()
          .setSystemUiVisibility(
              View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                  | View.SYSTEM_UI_FLAG_FULLSCREEN
                  | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                  | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                  | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                  | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
    }
  }

  @Override
  public void onWindowFocusChanged(boolean co) {
    super.onWindowFocusChanged(co);
    if (co) {
      phuKin();
    }
  }

  // Ra ngoài thì dừng hẳn game và tiếng; trang nhận visibilitychange nên tự lưu trước đó
  @Override
  protected void onPause() {
    web.onPause();
    super.onPause();
  }

  @Override
  protected void onResume() {
    super.onResume();
    web.onResume();
  }

  @Override
  protected void onDestroy() {
    web.destroy();
    super.onDestroy();
  }

  /** Nút lùi: đang ở trang phụ thì về game, trong game thì như phím Esc, bấm hai lần liền thì thoát */
  @Override
  public void onBackPressed() {
    if (web.canGoBack()) {
      web.goBack();
      return;
    }
    long nay = SystemClock.uptimeMillis();
    if (nay - lanLui < HAI_LAN) {
      super.onBackPressed();
      return;
    }
    lanLui = nay;
    web.evaluateJavascript(
        "for(const k of ['keydown','keyup'])(document.activeElement||document.body).dispatchEvent("
            + "new KeyboardEvent(k,{key:'Escape',code:'Escape',bubbles:true,cancelable:true}))",
        null);
    Toast.makeText(this, "Bấm lùi lần nữa để thoát game", Toast.LENGTH_SHORT).show();
  }

  @Override
  protected void onActivityResult(int ma, int kq, Intent d) {
    super.onActivityResult(ma, kq, d);
    if (ma == CHON_FILE && doiFile != null) {
      doiFile.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(kq, d));
      doiFile = null;
    }
  }

  private void bao(String chu) {
    runOnUiThread(() -> Toast.makeText(this, chu, Toast.LENGTH_LONG).show());
  }

  private final class Trang extends WebViewClient {
    // Mất mạng lúc mở game: hiện nút thử lại thay cho trang lỗi của Android
    @Override
    public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) {
      if (r.isForMainFrame()) {
        v.loadDataWithBaseURL(null, MAT_MANG, "text/html", "utf-8", null);
      }
    }

    // Chỉ trang của game được chạy ở đây; địa chỉ ngoài mở bằng trình duyệt của máy
    @Override
    public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
      if (r.getUrl().toString().startsWith(GOC)) {
        return false;
      }
      try {
        startActivity(new Intent(Intent.ACTION_VIEW, r.getUrl()));
        if (String.valueOf(r.getUrl().getPath()).endsWith("/auth/v1/authorize")) {
          nho().edit().putBoolean(CHO_MA, true).commit();
        }
      } catch (ActivityNotFoundException e) {
        bao("Máy không có ứng dụng mở địa chỉ này");
      }
      return true;
    }

    @Override
    public void onPageFinished(WebView v, String url) {
      // vào tới màn game thì nút lùi không đưa về trang trước nữa
      String duong = String.valueOf(Uri.parse(url).getPath());
      if (!url.startsWith(GOC) || duong.equals("/") || duong.equals("/index.html")) {
        v.clearHistory();
      }
      v.evaluateJavascript(NOI_LUU, null);
    }

    // Máy thiếu bộ nhớ có thể tắt khung web: dựng lại thay vì để app văng
    @Override
    public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
      v.destroy();
      dungWeb(trangDau(null));
      return true;
    }
  }

  private final class Khung extends WebChromeClient {
    @Override
    public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
      if (doiFile != null) {
        doiFile.onReceiveValue(null);
      }
      doiFile = cb;
      Intent i = new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*");
      try {
        startActivityForResult(i, CHON_FILE);
      } catch (ActivityNotFoundException e) {
        doiFile = null;
        return false;
      }
      return true;
    }
  }

  private final class Cau {
    @JavascriptInterface
    public void luu(String tenGoc, String b64) {
      String ten = new File(tenGoc).getName();
      byte[] d = Base64.decode(b64, Base64.DEFAULT);
      try {
        if (Build.VERSION.SDK_INT >= 29) {
          ContentValues c = new ContentValues();
          c.put(MediaStore.MediaColumns.DISPLAY_NAME, ten);
          c.put(MediaStore.MediaColumns.MIME_TYPE, "application/json");
          c.put(MediaStore.MediaColumns.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS);
          Uri u = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, c);
          if (u == null) {
            throw new IOException("không tạo được file");
          }
          try (OutputStream o = getContentResolver().openOutputStream(u)) {
            o.write(d);
          }
          bao("Đã lưu vào thư mục Tải xuống: " + ten);
        } else {
          File f = new File(getExternalFilesDir(null), ten);
          try (OutputStream o = new FileOutputStream(f)) {
            o.write(d);
          }
          bao("Đã lưu: " + f.getPath());
        }
      } catch (IOException e) {
        bao("Không lưu được file");
      }
    }
  }
}
