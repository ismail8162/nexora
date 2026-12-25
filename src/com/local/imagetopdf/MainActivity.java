package com.local.imagetopdf;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.ContentResolver;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.res.Configuration;
import android.database.Cursor;
import android.graphics.Bitmap;
import android.graphics.ImageDecoder;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.ParcelFileDescriptor;
import android.provider.MediaStore;
import android.provider.OpenableColumns;
import android.util.Base64;
import android.view.View;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.MimeTypeMap;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashSet;
import java.util.Locale;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/**
 * NEXORA for Android: hosts the shared NEXORA web app (assets/app) in a WebView, fully offline.
 * The page is served from app assets under a private https origin; every other request is refused,
 * so no file ever leaves the phone. Native parts: file picker, Save (Storage Access Framework),
 * open/share, images shared from other apps, HEIC to JPEG, keep-screen-on while converting.
 */
public class MainActivity extends Activity {
    static final String HOST = "appassets.androidplatform.net";
    /** The only hosts the page may reach: Firebase Authentication, for the optional account. */
    static final java.util.Set<String> AUTH_HOSTS = new java.util.HashSet<>(java.util.Arrays.asList(
            "identitytoolkit.googleapis.com", "securetoken.googleapis.com", "firestore.googleapis.com"));
    static final String BASE = "https://" + HOST + "/";
    private static final int REQ_PICK = 1, REQ_SAVE = 2;

    private WebView web;
    private ValueCallback<Uri[]> fileCb;
    private final ExecutorService io = Executors.newSingleThreadExecutor();

    // files shared into the app: index -> {uri, name, mime}
    private final HashMap<Integer, String[]> sharedAll = new HashMap<>();
    private final ArrayList<Integer> sharedPending = new ArrayList<>();
    private int sharedSeq = 0;

    // save in progress
    private final HashMap<String, File> saveTmp = new HashMap<>();
    private final HashMap<String, String[]> saveMeta = new HashMap<>();
    private String saveCurrent;
    private int saveSeq = 0;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().setStatusBarColor(0xFF090B0F);
        getWindow().setNavigationBarColor(0xFF090B0F);

        web = new WebView(this);
        web.setBackgroundColor(0xFF171A20);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(true);
        s.setSupportZoom(false);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        s.setMediaPlaybackRequiresUserGesture(true);
        web.addJavascriptInterface(new Bridge(), "NexoraAndroid");
        web.setWebViewClient(new Client());
        web.setWebChromeClient(new Chrome());
        setContentView(web);

        for (String d : new String[]{"conv", "save"}) {   // leftovers from an earlier run
            File[] old = new File(getCacheDir(), d).listFiles();
            if (old != null) for (File f : old) f.delete();
        }
        takeShared(getIntent());
        web.loadUrl(BASE + "index.html");
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        if (takeShared(intent)) web.evaluateJavascript("window.__nxShared && __nxShared()", null);
    }

    @Override
    public void onBackPressed() {
        web.evaluateJavascript("window.__nxBack ? __nxBack() : 'exit'", v -> {
            if (v == null || v.contains("exit")) finish();
        });
    }

    @Override
    protected void onDestroy() {
        io.shutdown();
        if (web != null) web.destroy();
        super.onDestroy();
    }

    // ------------------------------------------------------------ serving
    private final class Client extends WebViewClient {
        @Override
        public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest req) {
            Uri u = req.getUrl();
            if (AUTH_HOSTS.contains(u.getHost()) && "https".equals(u.getScheme())) return null;  // account login only
            if (!HOST.equals(u.getHost())) return empty(403);  // everything else stays on the phone
            String path = u.getPath() == null ? "/" : u.getPath();
            if (path.equals("/")) path = "/index.html";
            try {
                if (path.startsWith("/shared/")) return serveShared(Integer.parseInt(path.substring(8)));
                InputStream in = getAssets().open("app" + path);
                WebResourceResponse r = new WebResourceResponse(mimeOf(path), null, in);
                HashMap<String, String> h = new HashMap<>();
                h.put("Cache-Control", "no-cache");
                r.setResponseHeaders(h);
                return r;
            } catch (Throwable t) {
                return empty(404);
            }
        }

        @Override
        public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest req) {
            Uri u = req.getUrl();
            if (HOST.equals(u.getHost())) return false;
            // Links to other sites (Contact, GitHub, licences) open in the phone's browser, never inside the app.
            String s = u.getScheme();
            if (req.hasGesture() && ("https".equals(s) || "http".equals(s) || "mailto".equals(s))) {
                try { startActivity(new Intent(Intent.ACTION_VIEW, u)); }
                catch (Exception e) { toast("No app found to open this link"); }
            }
            return true;
        }
    }

    private static WebResourceResponse empty(int code) {
        return new WebResourceResponse("text/plain", "utf-8", code, code == 404 ? "Not Found" : "Blocked",
                new HashMap<>(), new ByteArrayInputStream(new byte[0]));
    }

    private static String mimeOf(String path) {
        String p = path.toLowerCase(Locale.ROOT);
        if (p.endsWith(".html")) return "text/html";
        if (p.endsWith(".js")) return "text/javascript";
        if (p.endsWith(".css")) return "text/css";
        if (p.endsWith(".ttf")) return "font/ttf";
        if (p.endsWith(".json")) return "application/json";
        if (p.endsWith(".wasm")) return "application/wasm";
        if (p.endsWith(".svg")) return "image/svg+xml";
        if (p.endsWith(".png")) return "image/png";
        return "application/octet-stream";
    }

    private WebResourceResponse serveShared(int idx) throws Exception {
        String[] f = sharedAll.get(idx);
        if (f == null) return empty(404);
        Uri uri = Uri.parse(f[0]);
        if (isHeic(f[2], f[1])) {
            File jpg = heicToJpeg(uri);
            if (jpg == null) return empty(404);
            return new WebResourceResponse("image/jpeg", null, new FileInputStream(jpg));
        }
        return new WebResourceResponse(f[2], null, getContentResolver().openInputStream(uri));
    }

    // ------------------------------------------------------- shared files
    private boolean takeShared(Intent in) {
        if (in == null) return false;
        String a = in.getAction();
        ArrayList<Uri> uris = new ArrayList<>();
        if (Intent.ACTION_SEND.equals(a)) {
            Uri u = in.getParcelableExtra(Intent.EXTRA_STREAM);
            if (u != null) uris.add(u);
        } else if (Intent.ACTION_SEND_MULTIPLE.equals(a)) {
            ArrayList<Uri> l = in.getParcelableArrayListExtra(Intent.EXTRA_STREAM);
            if (l != null) uris.addAll(l);
        }
        if (uris.isEmpty() && in.getClipData() != null && (Intent.ACTION_SEND.equals(a) || Intent.ACTION_SEND_MULTIPLE.equals(a))) {
            ClipData c = in.getClipData();
            for (int i = 0; i < c.getItemCount(); i++) if (c.getItemAt(i).getUri() != null) uris.add(c.getItemAt(i).getUri());
        }
        if (uris.isEmpty()) return false;
        in.setAction(Intent.ACTION_MAIN);  // don't import twice
        synchronized (sharedAll) {
            for (Uri u : uris) {
                int k = sharedSeq++;
                String mime = getContentResolver().getType(u);
                sharedAll.put(k, new String[]{u.toString(), displayName(u), mime == null ? "application/octet-stream" : mime});
                sharedPending.add(k);
            }
        }
        return true;
    }

    private String displayName(Uri u) {
        String n = null;
        try (Cursor c = getContentResolver().query(u, new String[]{OpenableColumns.DISPLAY_NAME}, null, null, null)) {
            if (c != null && c.moveToFirst()) n = c.getString(0);
        } catch (Throwable ignored) {
        }
        if (n == null) n = u.getLastPathSegment();
        return n == null ? "file" : n;
    }

    // --------------------------------------------------------------- HEIC
    static boolean isHeic(String mime, String name) {
        String m = mime == null ? "" : mime.toLowerCase(Locale.ROOT), n = name == null ? "" : name.toLowerCase(Locale.ROOT);
        return m.contains("heic") || m.contains("heif") || n.endsWith(".heic") || n.endsWith(".heif");
    }

    /** Decodes a HEIC/HEIF photo (Android 9+) into a JPEG in the app cache. Returns null if impossible. */
    private File heicToJpeg(Uri uri) {
        if (Build.VERSION.SDK_INT < 28) return null;
        try {
            ImageDecoder.Source src = ImageDecoder.createSource(getContentResolver(), uri);
            Bitmap bm = ImageDecoder.decodeBitmap(src, (dec, info, s) -> {
                dec.setAllocator(ImageDecoder.ALLOCATOR_SOFTWARE);
                int w = info.getSize().getWidth(), h = info.getSize().getHeight(), max = Math.max(w, h);
                if (max > 4096) dec.setTargetSize(w * 4096 / max, h * 4096 / max);
            });
            File dir = new File(getCacheDir(), "conv");
            dir.mkdirs();
            File out = new File(dir, "heic_" + System.nanoTime() + ".jpg");
            try (OutputStream os = new FileOutputStream(out)) {
                bm.compress(Bitmap.CompressFormat.JPEG, 92, os);
            }
            bm.recycle();
            return out;
        } catch (Throwable t) {
            return null;
        }
    }

    // --------------------------------------------------------- file picker
    private final class Chrome extends WebChromeClient {
        @Override
        public boolean onShowFileChooser(WebView w, ValueCallback<Uri[]> cb, FileChooserParams p) {
            if (fileCb != null) fileCb.onReceiveValue(null);
            fileCb = cb;
            LinkedHashSet<String> mimes = new LinkedHashSet<>();
            for (String a : p.getAcceptTypes()) {
                if (a == null) continue;
                for (String t : a.split(",")) {
                    t = t.trim().toLowerCase(Locale.ROOT);
                    if (t.isEmpty()) continue;
                    if (t.startsWith(".")) {
                        String m = MimeTypeMap.getSingleton().getMimeTypeFromExtension(t.substring(1));
                        if (m != null) mimes.add(m);
                    } else mimes.add(t);
                }
            }
            final boolean multi = p.getMode() == FileChooserParams.MODE_OPEN_MULTIPLE;
            boolean images = !mimes.isEmpty();
            for (String m : mimes) if (!m.startsWith("image/")) images = false;
            final String[] list = mimes.toArray(new String[0]);
            if (images) {
                final String imgType = list.length == 1 ? list[0] : "image/*";
                new AlertDialog.Builder(MainActivity.this)
                        .setTitle(multi ? "Choose images from" : "Choose image from")
                        .setItems(new String[]{"Gallery (Photos)", "Files"}, (d, which) -> {
                            if (which == 0) pickGallery(imgType, multi);
                            else pickDocs(new String[]{imgType}, multi);
                        })
                        .setOnCancelListener(d -> finishPick(null))
                        .show();
            } else {
                // Spreadsheet, text and Office types are named differently by each phone's file app,
                // so for anything other than PDF and images show every file; the app checks what was picked.
                boolean known = true;
                for (String m : list) if (!m.equals("application/pdf") && !m.startsWith("image/")) known = false;
                pickDocs(known ? list : new String[0], multi);
            }
            return true;
        }
    }

    private void pickGallery(String type, boolean multi) {
        Intent i;
        if (Build.VERSION.SDK_INT >= 33) {
            i = new Intent(MediaStore.ACTION_PICK_IMAGES);
            i.setType(type);
            if (multi) i.putExtra(MediaStore.EXTRA_PICK_IMAGES_MAX, MediaStore.getPickImagesMaxLimit());
        } else {
            i = new Intent(Intent.ACTION_GET_CONTENT);
            i.addCategory(Intent.CATEGORY_OPENABLE);
            i.setType(type);
            i.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, multi);
        }
        launchPick(i);
    }

    private void pickDocs(String[] mimes, boolean multi) {
        Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT);
        i.addCategory(Intent.CATEGORY_OPENABLE);
        if (mimes.length == 1) i.setType(mimes[0]);
        else {
            i.setType("*/*");
            if (mimes.length > 1) i.putExtra(Intent.EXTRA_MIME_TYPES, mimes);
        }
        i.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, multi);
        launchPick(i);
    }

    private void launchPick(Intent i) {
        try {
            startActivityForResult(i, REQ_PICK);
        } catch (ActivityNotFoundException e) {
            toast("No app found to choose files");
            finishPick(null);
        }
    }

    private void finishPick(Uri[] uris) {
        if (fileCb != null) fileCb.onReceiveValue(uris);
        fileCb = null;
    }

    @Override
    protected void onActivityResult(int req, int res, Intent data) {
        if (req == REQ_PICK) {
            if (res != RESULT_OK || data == null) { finishPick(null); return; }
            final ArrayList<Uri> uris = new ArrayList<>();
            if (data.getClipData() != null) {
                ClipData c = data.getClipData();
                for (int i = 0; i < c.getItemCount(); i++) uris.add(c.getItemAt(i).getUri());
            } else if (data.getData() != null) uris.add(data.getData());
            io.execute(() -> {   // HEIC photos are turned into JPEG so every tool can read them
                ArrayList<Uri> out = new ArrayList<>();
                int failed = 0;
                for (Uri u : uris) {
                    String mime = getContentResolver().getType(u);
                    if (isHeic(mime, displayName(u))) {
                        File jpg = heicToJpeg(u);
                        if (jpg == null) { failed++; continue; }
                        String nm = displayName(u).replaceAll("(?i)\\.hei[cf]$", "") + ".jpg";
                        out.add(CacheProvider.uriFor(jpg, nm));
                    } else out.add(u);
                }
                final int f = failed;
                runOnUiThread(() -> {
                    if (f > 0) toast(f + (f > 1 ? " HEIC photos could not be opened" : " HEIC photo could not be opened") + (Build.VERSION.SDK_INT < 28 ? " (needs Android 9 or newer)" : ""));
                    finishPick(out.isEmpty() ? null : out.toArray(new Uri[0]));
                });
            });
        } else if (req == REQ_SAVE) {
            final String id = saveCurrent;
            saveCurrent = null;
            final File tmp = saveTmp.remove(id);
            saveMeta.remove(id);
            if (res != RESULT_OK || data == null || data.getData() == null) {
                if (tmp != null) tmp.delete();
                js("__nxSaved", id, "cancelled", "");
                return;
            }
            final Uri dest = data.getData();
            io.execute(() -> {
                boolean ok = false;
                try (InputStream in = new FileInputStream(tmp); OutputStream os = getContentResolver().openOutputStream(dest, "w")) {
                    byte[] buf = new byte[64 * 1024];
                    int n;
                    while ((n = in.read(buf)) > 0) os.write(buf, 0, n);
                    ok = true;
                } catch (Throwable ignored) {
                }
                if (tmp != null) tmp.delete();
                if (ok) {
                    try {
                        getContentResolver().takePersistableUriPermission(dest,
                                Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_GRANT_WRITE_URI_PERMISSION);
                    } catch (Throwable ignored) {
                    }
                }
                final boolean done = ok;
                runOnUiThread(() -> js("__nxSaved", id, done ? "saved" : "error", done ? dest.toString() : ""));
            });
        } else super.onActivityResult(req, res, data);
    }

    private void js(String fn, String... args) {
        StringBuilder b = new StringBuilder("window.").append(fn).append(" && ").append(fn).append("(");
        for (int i = 0; i < args.length; i++) b.append(i > 0 ? "," : "").append(JSONObject.quote(args[i]));
        web.evaluateJavascript(b.append(")").toString(), null);
    }

    private void applyBars(boolean light) {
        int c = light ? 0xFFF7F8FA : 0xFF090B0F;
        getWindow().setStatusBarColor(c);
        getWindow().setNavigationBarColor(c);
        web.setBackgroundColor(light ? 0xFFECEEF1 : 0xFF171A20);
        int f = 0;
        if (light) {
            f |= View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR;
            if (Build.VERSION.SDK_INT >= 26) f |= View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR;
        }
        getWindow().getDecorView().setSystemUiVisibility(f);
    }

    @Override
    protected void onResume() {
        super.onResume();
        // back from the email app after opening a verification link
        if (web != null) web.evaluateJavascript("window.__nxResume && __nxResume()", null);
    }

    @Override
    public void onConfigurationChanged(Configuration c) {
        super.onConfigurationChanged(c);
        if (web != null) web.evaluateJavascript("window.__nxSys && __nxSys()", null);
    }

    private void toast(String m) {
        Toast.makeText(this, m, Toast.LENGTH_LONG).show();
    }

    // ------------------------------------------------------- JS bridge
    private final class Bridge {
        @JavascriptInterface
        public String version() {
            try {
                return getPackageManager().getPackageInfo(getPackageName(), 0).versionName;
            } catch (Throwable t) {
                return "?";
            }
        }

        @JavascriptInterface
        public String sharedFiles() {
            JSONArray a = new JSONArray();
            synchronized (sharedAll) {
                try {
                    for (int k : sharedPending) {
                        String[] f = sharedAll.get(k);
                        JSONObject o = new JSONObject();
                        boolean heic = isHeic(f[2], f[1]);
                        o.put("url", BASE + "shared/" + k);
                        o.put("name", heic ? f[1].replaceAll("(?i)\\.hei[cf]$", "") + ".jpg" : f[1]);
                        o.put("type", heic ? "image/jpeg" : f[2]);
                        a.put(o);
                    }
                } catch (Throwable ignored) {
                }
                sharedPending.clear();
            }
            return a.toString();
        }

        @JavascriptInterface
        public String saveBegin(String name, String mime) {
            try {
                File dir = new File(getCacheDir(), "save");
                dir.mkdirs();
                String id = "s" + (++saveSeq);
                File f = new File(dir, id + ".part");
                new FileOutputStream(f).close();
                synchronized (saveTmp) {
                    saveTmp.put(id, f);
                    saveMeta.put(id, new String[]{name, mime});
                }
                return id;
            } catch (Throwable t) {
                return "";
            }
        }

        @JavascriptInterface
        public void saveChunk(String id, String b64) {
            File f;
            synchronized (saveTmp) {
                f = saveTmp.get(id);
            }
            if (f == null) return;
            try (OutputStream os = new FileOutputStream(f, true)) {
                os.write(Base64.decode(b64, Base64.DEFAULT));
            } catch (Throwable ignored) {
            }
        }

        @JavascriptInterface
        public void saveEnd(final String id) {
            runOnUiThread(() -> {
                String[] meta = saveMeta.get(id);
                if (meta == null) { js("__nxSaved", id, "error", ""); return; }
                Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT);
                i.addCategory(Intent.CATEGORY_OPENABLE);
                i.setType(meta[1] == null || meta[1].isEmpty() ? "application/octet-stream" : meta[1]);
                i.putExtra(Intent.EXTRA_TITLE, meta[0]);
                saveCurrent = id;
                try {
                    startActivityForResult(i, REQ_SAVE);
                } catch (ActivityNotFoundException e) {
                    saveCurrent = null;
                    File f = saveTmp.remove(id);
                    if (f != null) f.delete();
                    js("__nxSaved", id, "error", "");
                }
            });
        }

        @JavascriptInterface
        public boolean open(String uri, String mime) {
            final Uri u = Uri.parse(uri);
            try (ParcelFileDescriptor pfd = getContentResolver().openFileDescriptor(u, "r")) {
                if (pfd == null) return false;
            } catch (Throwable t) {
                return false;
            }
            runOnUiThread(() -> {
                Intent v = new Intent(Intent.ACTION_VIEW);
                v.setDataAndType(u, mime);
                v.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                try {
                    startActivity(v);
                } catch (ActivityNotFoundException e) {
                    toast("No app found to open this file");
                }
            });
            return true;
        }

        @JavascriptInterface
        public void share(String uri, String mime) {
            runOnUiThread(() -> {
                Intent s = new Intent(Intent.ACTION_SEND);
                s.setType(mime);
                Uri u = Uri.parse(uri);
                s.putExtra(Intent.EXTRA_STREAM, u);
                s.setClipData(ClipData.newRawUri("", u));
                s.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                try {
                    startActivity(Intent.createChooser(s, "Share"));
                } catch (Throwable t) {
                    toast("Could not share");
                }
            });
        }

        @JavascriptInterface
        public boolean copy(String text) {
            runOnUiThread(() -> {
                ClipboardManager cm = (ClipboardManager) getSystemService(CLIPBOARD_SERVICE);
                if (cm != null) cm.setPrimaryClip(ClipData.newPlainText("NEXORA", text));
            });
            return true;
        }

        /** True when the phone is in dark mode (for the "System" theme). */
        @JavascriptInterface
        public boolean isNight() {
            return (getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES;
        }

        /** Match the status and navigation bars to the page theme. */
        @JavascriptInterface
        public void setBars(final boolean light) {
            runOnUiThread(() -> applyBars(light));
        }

        @JavascriptInterface
        public void busy(final boolean on) {
            runOnUiThread(() -> {
                if (on) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            });
        }

        /** Settings and "My files" from NEXORA 2.0 (native screens), read once to carry them over. */
        @JavascriptInterface
        public String legacy() {
            JSONObject o = new JSONObject();
            try {
                SharedPreferences p = getSharedPreferences("settings", MODE_PRIVATE);
                for (String k : new String[]{"page", "margin", "quality"}) if (p.contains(k)) o.put(k, p.getInt(k, 0));
                String h = getSharedPreferences("history", MODE_PRIVATE).getString("items", "[]");
                o.put("history", new JSONArray(h));
            } catch (Throwable ignored) {
            }
            return o.toString();
        }
    }
}
