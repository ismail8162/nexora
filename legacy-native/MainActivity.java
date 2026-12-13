package com.local.imagetopdf;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.ContentResolver;
import android.content.Intent;
import android.content.SharedPreferences;
import android.database.Cursor;
import android.graphics.Bitmap;
import android.graphics.drawable.ColorDrawable;
import android.graphics.drawable.GradientDrawable;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.os.ParcelFileDescriptor;
import android.provider.DocumentsContract;
import android.provider.MediaStore;
import android.provider.OpenableColumns;
import android.text.InputType;
import android.text.TextUtils;
import android.view.Gravity;
import android.view.View;
import android.view.WindowManager;
import android.widget.EditText;
import android.widget.FrameLayout;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;
import android.widget.Toast;

import java.io.BufferedOutputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.OutputStream;
import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Date;
import java.util.Locale;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

public class MainActivity extends Activity {
    private static final int REQ_PICK = 1;
    private static final int REQ_SAVE = 2;

    static final String[] PAGE_OPTS = {"A4 (auto portrait / landscape)", "A4 Portrait (always)",
            "Letter (auto portrait / landscape)", "Same as image size"};
    static final String[] MARGIN_OPTS = {"No margin", "Small margin", "Large margin"};
    static final float[] MARGINS = {0f, 18f, 36f};
    static final String[] QUALITY_OPTS = {"High quality", "Medium (smaller file)", "Low (smallest file)"};
    static final int[] Q_MAXPX = {2400, 1600, 1100};
    static final int[] Q_JPEG = {90, 78, 62};

    private static final int S_TAB = 0, S_TOOL = 1, S_PROGRESS = 2, S_DONE = 3;

    static final class Item {
        final Uri uri;
        final String name;
        Bitmap thumb;
        boolean thumbLoading, failed;
        int rotation;
        ImageView iv;

        Item(Uri uri, String name) {
            this.uri = uri;
            this.name = name;
        }
    }

    private final ArrayList<Item> items = new ArrayList<>();
    private final Handler ui = new Handler(Looper.getMainLooper());
    private final ExecutorService thumbExec = Executors.newFixedThreadPool(2);

    private Ui u;
    private History history;
    private SharedPreferences prefs;
    private FrameLayout content;
    private View navLine;
    private LinearLayout nav;
    private final ImageView[] navIcons = new ImageView[4];
    private final TextView[] navLabels = new TextView[4];
    private final LinearLayout[] navPills = new LinearLayout[4];
    private int screen = S_TAB, tab = 0;
    private boolean busy;

    private LinearLayout toolBody, convertBtn;
    private Ui.Ring ring;
    private TextView progText;

    private Uri doneUri;
    private String doneName;
    private int donePages;
    private long doneSize;

    // ------------------------------------------------------------ lifecycle

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getWindow().setBackgroundDrawable(new ColorDrawable(Ui.GRAPHITE));
        u = new Ui(this);
        history = new History(this);
        prefs = getSharedPreferences("settings", MODE_PRIVATE);

        LinearLayout root = u.col();
        root.setBackgroundColor(Ui.GRAPHITE);
        content = new FrameLayout(this);
        root.addView(content, new LinearLayout.LayoutParams(-1, 0, 1f));
        navLine = new View(this);
        navLine.setBackgroundColor(Ui.BORDER);
        root.addView(navLine, Ui.lp(-1, u.dp(1)));
        nav = buildNav();
        root.addView(nav, Ui.lp(-1, -2));
        setContentView(root);

        showTab(0);
        handleShareIntent(getIntent());
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        handleShareIntent(intent);
    }

    @Override
    protected void onDestroy() {
        thumbExec.shutdownNow();
        super.onDestroy();
    }

    @Override
    public void onBackPressed() {
        if (busy) {
            toast("PDF ban rahi hai, thora intezar karein…");
            return;
        }
        if (screen == S_DONE) showTab(0);
        else if (screen == S_TOOL) showTab(tab);
        else if (tab != 0) showTab(0);
        else super.onBackPressed();
    }

    private void setContent(View v) {
        content.removeAllViews();
        content.addView(v, new FrameLayout.LayoutParams(-1, -1));
    }

    private void showNav(boolean on) {
        nav.setVisibility(on ? View.VISIBLE : View.GONE);
        navLine.setVisibility(on ? View.VISIBLE : View.GONE);
    }

    // ----------------------------------------------------------- navigation

    private LinearLayout buildNav() {
        LinearLayout n = u.row();
        n.setBackgroundColor(Ui.OBSIDIAN);
        n.setPadding(0, u.dp(6), 0, u.dp(8));
        int[] icons = {R.drawable.ic_home, R.drawable.ic_tools, R.drawable.ic_files, R.drawable.ic_prefs};
        String[] labels = {"Home", "Tools", "My files", "Settings"};
        for (int i = 0; i < 4; i++) {
            final int t = i;
            LinearLayout item = u.col();
            item.setGravity(Gravity.CENTER_HORIZONTAL);
            item.setClickable(true);
            item.setContentDescription(labels[i]);
            item.setBackground(u.pressable(u.shape(0, 12, 0), false));
            item.setOnClickListener(v -> {
                if (!busy) showTab(t);
            });
            LinearLayout pill = u.row();
            pill.setGravity(Gravity.CENTER);
            ImageView ic = u.icon(icons[i], Ui.MUTED, 22);
            pill.addView(ic);
            item.addView(pill, Ui.lp(u.dp(56), u.dp(30)));
            TextView lb = u.text(labels[i], 12, Ui.MUTED, Ui.bodySemi);
            lb.setPadding(0, u.dp(3), 0, 0);
            item.addView(lb);
            navIcons[i] = ic;
            navLabels[i] = lb;
            navPills[i] = pill;
            n.addView(item, new LinearLayout.LayoutParams(0, -2, 1f));
        }
        return n;
    }

    private void markNav(int t) {
        for (int i = 0; i < 4; i++) {
            boolean on = i == t;
            navIcons[i].setImageTintList(android.content.res.ColorStateList.valueOf(on ? Ui.PLATINUM : Ui.MUTED));
            navLabels[i].setTextColor(on ? Ui.PLATINUM : Ui.MUTED);
            navPills[i].setBackground(on ? u.shape(Ui.STEEL, 15, 0) : null);
        }
    }

    private void showTab(int t) {
        screen = S_TAB;
        tab = t;
        showNav(true);
        markNav(t);
        View v;
        if (t == 1) v = toolsView();
        else if (t == 2) v = filesView();
        else if (t == 3) v = settingsView();
        else v = homeView();
        setContent(v);
    }

    // ------------------------------------------------------ shared pieces

    private LinearLayout page(ScrollView[] out) {
        ScrollView sv = new ScrollView(this);
        sv.setFillViewport(true);
        LinearLayout c = u.col();
        c.setPadding(u.dp(16), 0, u.dp(16), u.dp(24));
        sv.addView(c, new ScrollView.LayoutParams(-1, -2));
        out[0] = sv;
        return c;
    }

    private View brandBar() {
        LinearLayout r = u.row();
        r.setPadding(0, u.dp(14), 0, u.dp(10));
        ImageView logo = new ImageView(this);
        logo.setImageResource(R.drawable.logo);
        logo.setContentDescription("NEXORA logo");
        LinearLayout.LayoutParams lp = Ui.lp(u.dp(34), u.dp(34));
        lp.rightMargin = u.dp(8);
        r.addView(logo, lp);
        r.addView(u.wordmark(21));
        return r;
    }

    private View topBar(String title, boolean back, boolean home) {
        LinearLayout r = u.row();
        r.setPadding(u.dp(4), u.dp(6), u.dp(4), u.dp(6));
        r.setBackgroundColor(Ui.GRAPHITE);
        if (back) r.addView(u.iconButton(R.drawable.ic_back, "Back", true, v -> onBackPressed()));
        else r.addView(new View(this), Ui.lp(u.dp(44), u.dp(44)));
        TextView t = u.text(title, 18, Ui.PLATINUM, Ui.headMed);
        t.setGravity(Gravity.CENTER);
        t.setSingleLine(true);
        r.addView(t, new LinearLayout.LayoutParams(0, -2, 1f));
        if (home) r.addView(u.iconButton(R.drawable.ic_home, "Home", true, v -> {
            if (!busy) showTab(0);
        }));
        else r.addView(new View(this), Ui.lp(u.dp(44), u.dp(44)));
        return r;
    }

    private View sectionHeader(String title, String link, View.OnClickListener l) {
        LinearLayout r = u.row();
        r.setPadding(0, u.dp(24), 0, u.dp(10));
        r.addView(u.h2(title), new LinearLayout.LayoutParams(0, -2, 1f));
        if (link != null) {
            LinearLayout a = u.row();
            a.setClickable(true);
            a.setOnClickListener(l);
            a.setPadding(u.dp(8), u.dp(8), 0, u.dp(8));
            a.addView(u.text(link, 14, Ui.SILVER, Ui.bodySemi));
            a.addView(u.icon(R.drawable.ic_chevron, Ui.SILVER, 16));
            r.addView(a);
        }
        return r;
    }

    private TextView label(String s) {
        TextView t = u.text(s, 13, Ui.MUTED, Ui.bodySemi);
        t.setPadding(u.dp(2), u.dp(22), 0, u.dp(8));
        return t;
    }

    private View toolCard() {
        LinearLayout r = u.row();
        r.setBackground(u.pressable(u.card(), false));
        r.setPadding(u.dp(14), u.dp(14), u.dp(10), u.dp(14));
        r.setClickable(true);
        r.setOnClickListener(v -> openTool(false));
        r.addView(u.iconTile(R.drawable.ic_image, 48));
        LinearLayout t = u.col();
        t.setPadding(u.dp(14), 0, u.dp(8), 0);
        t.addView(u.text("Image to PDF", 16, Ui.PLATINUM, Ui.headMed));
        TextView d = u.p("Kai images ko sequence ke saath ek PDF mein badlein");
        d.setPadding(0, u.dp(2), 0, 0);
        t.addView(d);
        r.addView(t, new LinearLayout.LayoutParams(0, -2, 1f));
        r.addView(u.icon(R.drawable.ic_chevron, Ui.MUTED, 20));
        return r;
    }

    private View fileRow(final History.Entry e, boolean removable) {
        LinearLayout r = u.row();
        r.setBackground(u.pressable(u.card(), false));
        r.setPadding(u.dp(12), u.dp(10), u.dp(4), u.dp(10));
        r.setClickable(true);
        r.setOnClickListener(v -> openEntry(e));
        r.addView(u.iconTile(R.drawable.ic_files, 44));
        LinearLayout t = u.col();
        t.setPadding(u.dp(12), 0, u.dp(4), 0);
        TextView name = u.text(e.name, 15, Ui.PLATINUM, Ui.bodySemi);
        name.setSingleLine(true);
        name.setEllipsize(TextUtils.TruncateAt.MIDDLE);
        t.addView(name);
        String when = new SimpleDateFormat("d MMM yyyy, h:mm a", Locale.US).format(new Date(e.time));
        TextView meta = u.text(when + "  ·  " + e.pages + (e.pages == 1 ? " page" : " pages") + "  ·  " + humanSize(e.size), 13, Ui.MUTED, Ui.body);
        meta.setPadding(0, u.dp(2), 0, 0);
        t.addView(meta);
        r.addView(t, new LinearLayout.LayoutParams(0, -2, 1f));
        r.addView(u.iconButton(R.drawable.ic_share, "Share " + e.name, true, v -> sharePdf(Uri.parse(e.uri))));
        if (removable) r.addView(u.iconButton(R.drawable.ic_close, "Remove from list", true, v -> {
            history.remove(e.uri);
            showTab(2);
            toast("List se hata di (file delete nahi hui)");
        }));
        LinearLayout.LayoutParams lp = Ui.lp(-1, -2);
        lp.bottomMargin = u.dp(8);
        r.setLayoutParams(lp);
        return r;
    }

    private View optionsCard() {
        LinearLayout c = u.col();
        c.setBackground(u.card());
        c.addView(optionRow("Page size", "page", PAGE_OPTS, 0));
        c.addView(divider());
        c.addView(optionRow("Margin", "margin", MARGIN_OPTS, 1));
        c.addView(divider());
        c.addView(optionRow("Quality", "quality", QUALITY_OPTS, 0));
        return c;
    }

    private View divider() {
        View d = new View(this);
        d.setBackgroundColor(Ui.BORDER);
        LinearLayout.LayoutParams lp = Ui.lp(-1, u.dp(1));
        lp.leftMargin = u.dp(14);
        d.setLayoutParams(lp);
        return d;
    }

    private int pref(String key, int def, int max) {
        int v = prefs.getInt(key, def);
        return v >= 0 && v < max ? v : def;
    }

    private View optionRow(String name, final String key, final String[] opts, final int def) {
        LinearLayout r = u.row();
        r.setPadding(u.dp(14), u.dp(12), u.dp(10), u.dp(12));
        r.setClickable(true);
        r.setBackground(u.pressable(u.shape(0, 14, 0), false));
        LinearLayout t = u.col();
        t.addView(u.text(name, 13, Ui.MUTED, Ui.body));
        final TextView val = u.text(opts[pref(key, def, opts.length)], 15, Ui.PLATINUM, Ui.bodySemi);
        t.addView(val);
        r.addView(t, new LinearLayout.LayoutParams(0, -2, 1f));
        r.addView(u.icon(R.drawable.ic_chevron, Ui.MUTED, 18));
        r.setOnClickListener(v -> {
            if (busy) return;
            new AlertDialog.Builder(this)
                    .setTitle(name)
                    .setSingleChoiceItems(opts, pref(key, def, opts.length), (d, which) -> {
                        prefs.edit().putInt(key, which).apply();
                        val.setText(opts[which]);
                        d.dismiss();
                    })
                    .setNegativeButton("Cancel", null)
                    .show();
        });
        return r;
    }

    // ---------------------------------------------------------------- tabs

    private View homeView() {
        ScrollView[] sv = new ScrollView[1];
        LinearLayout c = page(sv);
        c.addView(brandBar());

        LinearLayout hero = u.col();
        GradientDrawable hb = new GradientDrawable(GradientDrawable.Orientation.TL_BR, new int[]{0xFF22262E, Ui.OBSIDIAN});
        hb.setCornerRadius(u.dp(18));
        hb.setStroke(u.dp(1), Ui.BORDER);
        hero.setBackground(hb);
        hero.setPadding(u.dp(20), u.dp(22), u.dp(20), u.dp(20));
        hero.addView(u.h1("Your file conversion hub"));
        TextView s = u.p("Images ko sequence ke saath ek PDF mein badlein. Sab kaam isi phone par hota hai, file kahin upload nahi hoti.");
        s.setPadding(0, u.dp(8), 0, 0);
        hero.addView(s);
        hero.addView(u.primary("Choose images", R.drawable.ic_upload, v -> openTool(true)),
                u.lpMargins(-1, u.dp(52), 0, 18, 0, 0));
        c.addView(hero, u.lpMargins(-1, -2, 0, 6, 0, 0));

        c.addView(sectionHeader("Popular tools", "View all", v -> showTab(1)));
        c.addView(toolCard());

        ArrayList<History.Entry> hs = history.all();
        if (!hs.isEmpty()) {
            c.addView(sectionHeader("Recent files", "See all", v -> showTab(2)));
            for (int i = 0; i < Math.min(3, hs.size()); i++) c.addView(fileRow(hs.get(i), false));
        }
        return sv[0];
    }

    private View toolsView() {
        ScrollView[] sv = new ScrollView[1];
        LinearLayout c = page(sv);
        c.addView(brandBar());
        c.addView(u.h1("All tools"), u.lpMargins(-1, -2, 0, 8, 0, 0));
        TextView p = u.p("1 tool available. Har tool phone par offline chalta hai.");
        p.setPadding(0, u.dp(6), 0, 0);
        c.addView(p);
        c.addView(label("PDF"));
        c.addView(toolCard());
        return sv[0];
    }

    private View filesView() {
        ScrollView[] sv = new ScrollView[1];
        LinearLayout c = page(sv);
        c.addView(brandBar());
        c.addView(u.h1("My files"), u.lpMargins(-1, -2, 0, 8, 0, 0));
        TextView p = u.p("Is app se bani PDFs. List se hatane par asal file delete nahi hoti.");
        p.setPadding(0, u.dp(6), 0, u.dp(14));
        c.addView(p);
        ArrayList<History.Entry> hs = history.all();
        if (hs.isEmpty()) {
            LinearLayout e = u.col();
            e.setGravity(Gravity.CENTER_HORIZONTAL);
            e.setBackground(u.card());
            e.setPadding(u.dp(20), u.dp(28), u.dp(20), u.dp(22));
            e.addView(u.iconTile(R.drawable.ic_files, 56));
            TextView t = u.h2("Abhi koi PDF nahi bani");
            t.setPadding(0, u.dp(14), 0, u.dp(4));
            e.addView(t);
            TextView d = u.p("Jo PDF aap banayenge woh yahan nazar aayegi.");
            d.setGravity(Gravity.CENTER);
            e.addView(d);
            e.addView(u.primary("Image to PDF kholen", R.drawable.ic_image, v -> openTool(false)),
                    u.lpMargins(-2, u.dp(48), 0, 18, 0, 0));
            c.addView(e);
        } else {
            for (History.Entry en : hs) c.addView(fileRow(en, true));
        }
        return sv[0];
    }

    private View settingsView() {
        ScrollView[] sv = new ScrollView[1];
        LinearLayout c = page(sv);
        c.addView(brandBar());
        c.addView(u.h1("Settings"), u.lpMargins(-1, -2, 0, 8, 0, 0));
        c.addView(label("Default PDF options"));
        c.addView(optionsCard());

        c.addView(label("Help"));
        LinearLayout help = u.col();
        help.setBackground(u.card());
        help.setPadding(u.dp(16), u.dp(14), u.dp(16), u.dp(14));
        String[] steps = {"Image to PDF kholen aur images chunein (Gallery ya Files).",
                "Upar/neeche arrows se order set karein, ghumane wale button se image rotate karein.",
                "Convert now dabayen aur PDF save karne ki jagah chunein."};
        for (int i = 0; i < steps.length; i++) {
            LinearLayout r = u.row();
            r.setGravity(Gravity.TOP);
            TextView n = u.text(String.valueOf(i + 1), 15, Ui.SILVER, Ui.head);
            r.addView(n, Ui.lp(u.dp(22), -2));
            TextView t = u.text(steps[i], 14, Ui.PLATINUM, Ui.body);
            r.addView(t, new LinearLayout.LayoutParams(0, -2, 1f));
            help.addView(r, u.lpMargins(-1, -2, 0, i == 0 ? 0 : 10, 0, 0));
        }
        c.addView(help);

        c.addView(label("About"));
        LinearLayout ab = u.col();
        ab.setBackground(u.card());
        ab.setPadding(u.dp(16), u.dp(14), u.dp(16), u.dp(16));
        LinearLayout top = u.row();
        ImageView logo = new ImageView(this);
        logo.setImageResource(R.drawable.logo);
        top.addView(logo, Ui.lp(u.dp(40), u.dp(40)));
        LinearLayout tt = u.col();
        tt.setPadding(u.dp(12), 0, 0, 0);
        tt.addView(u.wordmark(17));
        tt.addView(u.text("Version " + versionName(), 13, Ui.MUTED, Ui.body));
        top.addView(tt);
        ab.addView(top);
        TextView d = u.p("Saari conversion isi phone par offline hoti hai. Aap ki images ya PDF kisi server par nahi bheji jaatin.");
        d.setPadding(0, u.dp(12), 0, 0);
        ab.addView(d);
        c.addView(ab);
        return sv[0];
    }

    private String versionName() {
        try {
            return getPackageManager().getPackageInfo(getPackageName(), 0).versionName;
        } catch (Throwable t) {
            return "";
        }
    }

    // ------------------------------------------------------- Image to PDF

    private void openTool(boolean pick) {
        screen = S_TOOL;
        showNav(false);
        LinearLayout root = u.col();
        root.addView(topBar("Image to PDF", true, true));
        ScrollView sv = new ScrollView(this);
        toolBody = u.col();
        toolBody.setPadding(u.dp(16), u.dp(4), u.dp(16), u.dp(16));
        sv.addView(toolBody, new ScrollView.LayoutParams(-1, -2));
        root.addView(sv, new LinearLayout.LayoutParams(-1, 0, 1f));
        LinearLayout bottom = u.col();
        bottom.setPadding(u.dp(16), u.dp(10), u.dp(16), u.dp(14));
        bottom.setBackgroundColor(Ui.OBSIDIAN);
        convertBtn = u.primary("Convert now", R.drawable.ic_check, v -> startCreate());
        bottom.addView(convertBtn, Ui.lp(-1, u.dp(54)));
        root.addView(bottom, Ui.lp(-1, -2));
        setContent(root);
        refreshTool();
        if (pick) pickImages();
    }

    private void refreshTool() {
        if (screen != S_TOOL || toolBody == null) return;
        toolBody.removeAllViews();
        int n = items.size();
        if (n == 0) {
            toolBody.addView(uploadArea(), u.lpMargins(-1, -2, 0, 6, 0, 0));
        } else {
            LinearLayout head = u.row();
            head.setPadding(0, u.dp(6), 0, u.dp(10));
            TextView cnt = u.text(n + (n == 1 ? " image  →  1 page" : " images  →  " + n + " pages"), 16, Ui.PLATINUM, Ui.headMed);
            head.addView(cnt, new LinearLayout.LayoutParams(0, -2, 1f));
            head.addView(u.secondary("Add more", R.drawable.ic_plus, v -> pickImages()), Ui.lp(-2, u.dp(44)));
            toolBody.addView(head);

            LinearLayout tools = u.row();
            View[] tb = {u.secondary("A→Z", R.drawable.ic_sort, v -> sortByName()),
                    u.secondary("Reverse", R.drawable.ic_reverse, v -> reverseOrder()),
                    u.secondary("Clear", R.drawable.ic_close, v -> confirmClear())};
            for (int i = 0; i < tb.length; i++) {
                LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(0, u.dp(44), 1f);
                if (i > 0) lp.leftMargin = u.dp(8);
                tb[i].setPadding(u.dp(6), 0, u.dp(6), 0);
                tools.addView(tb[i], lp);
            }
            toolBody.addView(tools);
            TextView hint = u.text("Upar/neeche arrows se order badlein. Row ko long-press karke kisi bhi number par bhejein.", 13, Ui.MUTED, Ui.body);
            hint.setPadding(u.dp(2), u.dp(10), 0, u.dp(10));
            toolBody.addView(hint);
            for (int i = 0; i < n; i++) toolBody.addView(makeRow(i));
        }
        toolBody.addView(label("Conversion options"));
        toolBody.addView(optionsCard());

        Ui.setEnabled(convertBtn, n > 0 && !busy);
        TextView t = (TextView) convertBtn.getChildAt(convertBtn.getChildCount() - 1);
        t.setText(n > 0 ? "Convert now  (" + n + (n == 1 ? " page)" : " pages)") : "Convert now");
    }

    private View uploadArea() {
        LinearLayout a = u.col();
        a.setGravity(Gravity.CENTER_HORIZONTAL);
        a.setBackground(u.pressable(u.dashed(), false));
        a.setPadding(u.dp(20), u.dp(28), u.dp(20), u.dp(24));
        a.setClickable(true);
        a.setOnClickListener(v -> pickImages());
        LinearLayout circle = u.row();
        circle.setGravity(Gravity.CENTER);
        GradientDrawable oval = new GradientDrawable();
        oval.setShape(GradientDrawable.OVAL);
        oval.setColor(Ui.STEEL);
        circle.setBackground(oval);
        circle.addView(u.icon(R.drawable.ic_upload, Ui.PLATINUM, 28));
        a.addView(circle, Ui.lp(u.dp(64), u.dp(64)));
        TextView t = u.h2("Images select karein");
        t.setPadding(0, u.dp(14), 0, u.dp(4));
        a.addView(t);
        TextView d = u.p("Gallery ya Files se, 1, 5, 10, 20 ya jitni chahein. Jis order mein list hogi, usi order mein pages banenge.");
        d.setGravity(Gravity.CENTER);
        a.addView(d);
        a.addView(u.primary("Browse images", R.drawable.ic_image, v -> pickImages()), u.lpMargins(-2, u.dp(48), 0, 18, 0, 0));
        TextView s = u.text("Supported: JPG, PNG, WebP, GIF, BMP  ·  HEIC (Android 9+)", 13, Ui.MUTED, Ui.body);
        s.setGravity(Gravity.CENTER);
        s.setPadding(0, u.dp(14), 0, 0);
        a.addView(s);
        return a;
    }

    private View makeRow(final int index) {
        final Item it = items.get(index);
        LinearLayout row = u.row();
        row.setBackground(u.pressable(u.card(), false));
        row.setPadding(u.dp(8), u.dp(8), u.dp(4), u.dp(6));
        row.setOnLongClickListener(v -> {
            askMove(index);
            return true;
        });
        row.setOnClickListener(v -> toast("Order badalne ke liye arrows dabayen, ya long-press karein"));

        TextView num = u.text(String.valueOf(index + 1), 16, Ui.SILVER, Ui.head);
        num.setGravity(Gravity.CENTER);
        row.addView(num, Ui.lp(u.dp(28), -2));

        ImageView iv = new ImageView(this);
        iv.setScaleType(ImageView.ScaleType.CENTER_CROP);
        iv.setBackground(u.shape(Ui.STEEL, 10, 0));
        iv.setClipToOutline(true);
        iv.setRotation(it.rotation);
        iv.setContentDescription(it.name);
        it.iv = iv;
        if (it.thumb != null) iv.setImageBitmap(it.thumb);
        else if (!it.failed) loadThumb(it);
        row.addView(iv, Ui.lp(u.dp(64), u.dp(64)));

        LinearLayout right = u.col();
        right.setPadding(u.dp(10), 0, 0, 0);
        TextView name = u.text(it.failed ? it.name + "  (ye image read nahi ho rahi)" : it.name, 14,
                it.failed ? Ui.SILVER : Ui.PLATINUM, it.failed ? Ui.bodySemi : Ui.body);
        name.setMaxLines(2);
        name.setEllipsize(TextUtils.TruncateAt.END);
        name.setPadding(u.dp(2), 0, u.dp(8), 0);
        right.addView(name);
        LinearLayout acts = u.row();
        int n = items.size();
        acts.addView(u.iconButton(R.drawable.ic_rotate, "Rotate image " + (index + 1), true, v -> rotate(it)));
        acts.addView(u.iconButton(R.drawable.ic_up, "Move up", index > 0, v -> move(index, index - 1)));
        acts.addView(u.iconButton(R.drawable.ic_down, "Move down", index < n - 1, v -> move(index, index + 1)));
        acts.addView(u.iconButton(R.drawable.ic_close, "Remove image " + (index + 1), true, v -> remove(index)));
        right.addView(acts);
        row.addView(right, new LinearLayout.LayoutParams(0, -2, 1f));

        LinearLayout.LayoutParams rowLp = Ui.lp(-1, -2);
        rowLp.bottomMargin = u.dp(8);
        row.setLayoutParams(rowLp);
        return row;
    }

    private void loadThumb(final Item it) {
        if (it.thumbLoading) return;
        it.thumbLoading = true;
        final ContentResolver cr = getContentResolver();
        thumbExec.execute(() -> {
            Bitmap b = null;
            try {
                b = ImageUtil.load(cr, it.uri, 240, 0);
            } catch (Throwable ignored) {
            }
            final Bitmap fb = b;
            ui.post(() -> {
                it.thumbLoading = false;
                if (fb == null) {
                    it.failed = true;
                    refreshTool();
                } else {
                    it.thumb = fb;
                    if (it.iv != null) it.iv.setImageBitmap(fb);
                }
            });
        });
    }

    // ------------------------------------------------------------ list ops

    private void move(int from, int to) {
        if (busy || from < 0 || to < 0 || from >= items.size() || to >= items.size()) return;
        Item it = items.remove(from);
        items.add(to, it);
        refreshTool();
    }

    private void remove(int index) {
        if (busy || index < 0 || index >= items.size()) return;
        items.remove(index);
        refreshTool();
    }

    private void rotate(Item it) {
        if (busy) return;
        it.rotation = (it.rotation + 90) % 360;
        if (it.iv != null) it.iv.animate().rotation(it.rotation == 0 ? 360 : it.rotation).setDuration(180)
                .withEndAction(() -> { if (it.iv != null) it.iv.setRotation(it.rotation); }).start();
    }

    private void reverseOrder() {
        if (busy || items.size() < 2) return;
        Collections.reverse(items);
        refreshTool();
        toast("Order ulta kar diya");
    }

    private void sortByName() {
        if (busy || items.size() < 2) return;
        Collections.sort(items, (a, b) -> naturalCompare(a.name, b.name));
        refreshTool();
        toast("Naam ke hisaab se sort kar diya (1, 2, … 10)");
    }

    private void confirmClear() {
        if (busy || items.isEmpty()) return;
        new AlertDialog.Builder(this)
                .setTitle("Sab images hata dein?")
                .setMessage(items.size() + " images list se hat jayengi (aap ki gallery se delete nahi hongi).")
                .setPositiveButton("Haan, clear", (d, w) -> {
                    items.clear();
                    refreshTool();
                })
                .setNegativeButton("Cancel", null)
                .show();
    }

    private void askMove(final int index) {
        if (busy) return;
        final int n = items.size();
        final EditText input = new EditText(this);
        input.setInputType(InputType.TYPE_CLASS_NUMBER);
        input.setHint("1 se " + n + " tak");
        input.setText(String.valueOf(index + 1));
        input.setTextColor(Ui.PLATINUM);
        input.setHintTextColor(Ui.MUTED);
        input.selectAll();
        FrameLayout wrap = new FrameLayout(this);
        wrap.setPadding(u.dp(22), u.dp(8), u.dp(22), 0);
        wrap.addView(input);
        new AlertDialog.Builder(this)
                .setTitle("Image #" + (index + 1) + " ko kis number par le jayen?")
                .setView(wrap)
                .setPositiveButton("Move", (d, w) -> {
                    try {
                        int to = Integer.parseInt(input.getText().toString().trim()) - 1;
                        move(index, Math.max(0, Math.min(n - 1, to)));
                    } catch (NumberFormatException e) {
                        toast("Sahi number likhein");
                    }
                })
                .setNegativeButton("Cancel", null)
                .show();
    }

    static int naturalCompare(String a, String b) {
        int i = 0, j = 0;
        while (i < a.length() && j < b.length()) {
            char ca = a.charAt(i), cb = b.charAt(j);
            if (Character.isDigit(ca) && Character.isDigit(cb)) {
                int si = i, sj = j;
                while (i < a.length() && Character.isDigit(a.charAt(i))) i++;
                while (j < b.length() && Character.isDigit(b.charAt(j))) j++;
                String na = stripZeros(a.substring(si, i)), nb = stripZeros(b.substring(sj, j));
                if (na.length() != nb.length()) return na.length() - nb.length();
                int c = na.compareTo(nb);
                if (c != 0) return c;
            } else {
                int c = Character.compare(Character.toLowerCase(ca), Character.toLowerCase(cb));
                if (c != 0) return c;
                i++;
                j++;
            }
        }
        return (a.length() - i) - (b.length() - j);
    }

    private static String stripZeros(String s) {
        int k = 0;
        while (k < s.length() - 1 && s.charAt(k) == '0') k++;
        return s.substring(k);
    }

    // ------------------------------------------------------------ picking

    private void pickImages() {
        if (busy) return;
        new AlertDialog.Builder(this)
                .setTitle("Images kahan se lein?")
                .setItems(new String[]{"Gallery / Photos", "Files (File manager)"}, (d, w) -> {
                    if (w == 0) openGallery();
                    else openFiles();
                })
                .show();
    }

    private void openGallery() {
        Intent i;
        if (Build.VERSION.SDK_INT >= 33) {
            i = new Intent(MediaStore.ACTION_PICK_IMAGES);
            try {
                i.putExtra(MediaStore.EXTRA_PICK_IMAGES_MAX, MediaStore.getPickImagesMaxLimit());
            } catch (Throwable ignored) {
            }
        } else {
            i = new Intent(Intent.ACTION_GET_CONTENT);
            i.setType("image/*");
            i.addCategory(Intent.CATEGORY_OPENABLE);
            i.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
        }
        try {
            startActivityForResult(i, REQ_PICK);
        } catch (ActivityNotFoundException e) {
            openFiles();
        }
    }

    private void openFiles() {
        Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT);
        i.addCategory(Intent.CATEGORY_OPENABLE);
        i.setType("image/*");
        i.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
        try {
            startActivityForResult(i, REQ_PICK);
        } catch (ActivityNotFoundException e) {
            toast("Is phone par koi file picker nahi mila");
        }
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (resultCode != RESULT_OK || data == null) return;
        if (requestCode == REQ_PICK) {
            ArrayList<Uri> uris = new ArrayList<>();
            ClipData clip = data.getClipData();
            if (clip != null) {
                for (int i = 0; i < clip.getItemCount(); i++) {
                    Uri x = clip.getItemAt(i).getUri();
                    if (x != null) uris.add(x);
                }
            } else if (data.getData() != null) {
                uris.add(data.getData());
            }
            for (Uri x : uris) {
                try {
                    getContentResolver().takePersistableUriPermission(x, Intent.FLAG_GRANT_READ_URI_PERMISSION);
                } catch (Throwable ignored) {
                }
            }
            addUris(uris);
        } else if (requestCode == REQ_SAVE) {
            Uri dest = data.getData();
            if (dest != null) generate(dest);
        }
    }

    @SuppressWarnings("deprecation")
    private void handleShareIntent(Intent in) {
        if (in == null) return;
        String action = in.getAction();
        ArrayList<Uri> uris = new ArrayList<>();
        if (Intent.ACTION_SEND.equals(action)) {
            Uri x = in.getParcelableExtra(Intent.EXTRA_STREAM);
            if (x != null) uris.add(x);
        } else if (Intent.ACTION_SEND_MULTIPLE.equals(action)) {
            ArrayList<Uri> list = in.getParcelableArrayListExtra(Intent.EXTRA_STREAM);
            if (list != null) uris.addAll(list);
        } else {
            return;
        }
        if (uris.isEmpty() && in.getClipData() != null) {
            ClipData c = in.getClipData();
            for (int i = 0; i < c.getItemCount(); i++) if (c.getItemAt(i).getUri() != null) uris.add(c.getItemAt(i).getUri());
        }
        in.setAction(null);
        if (uris.isEmpty() || busy) return;
        if (screen != S_TOOL) openTool(false);
        addUris(uris);
    }

    private void addUris(ArrayList<Uri> uris) {
        if (uris.isEmpty()) return;
        for (Uri x : uris) items.add(new Item(x, displayName(x)));
        refreshTool();
        toast(uris.size() + (uris.size() == 1 ? " image add hui" : " images add huin"));
    }

    private String displayName(Uri uri) {
        try (Cursor c = getContentResolver().query(uri, new String[]{OpenableColumns.DISPLAY_NAME}, null, null, null)) {
            if (c != null && c.moveToFirst()) {
                String s = c.getString(0);
                if (s != null && !s.isEmpty()) return s;
            }
        } catch (Throwable ignored) {
        }
        String last = uri.getLastPathSegment();
        return last != null ? last : "image";
    }

    // ---------------------------------------------------------------- PDF

    private void startCreate() {
        if (busy) return;
        if (items.isEmpty()) {
            toast("Pehle images add karein");
            return;
        }
        String name = "NEXORA_" + new SimpleDateFormat("yyyyMMdd_HHmmss", Locale.US).format(new Date()) + ".pdf";
        Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT);
        i.addCategory(Intent.CATEGORY_OPENABLE);
        i.setType("application/pdf");
        i.putExtra(Intent.EXTRA_TITLE, name);
        try {
            startActivityForResult(i, REQ_SAVE);
        } catch (ActivityNotFoundException e) {
            toast("Is phone par save karne ka screen nahi khul saka");
        }
    }

    private View progressView(int n) {
        LinearLayout root = u.col();
        root.addView(topBar("Conversion progress", false, false));
        LinearLayout c = u.col();
        c.setGravity(Gravity.CENTER);
        c.setPadding(u.dp(24), 0, u.dp(24), u.dp(40));
        ring = new Ui.Ring(this);
        ring.setContentDescription("Conversion progress");
        c.addView(ring, Ui.lp(u.dp(190), u.dp(190)));
        TextView t = u.text("PDF ban rahi hai…", 20, Ui.PLATINUM, Ui.headMed);
        t.setPadding(0, u.dp(26), 0, u.dp(6));
        c.addView(t);
        progText = u.p("Page 0 / " + n);
        progText.setGravity(Gravity.CENTER);
        c.addView(progText);
        TextView w = u.text("App band na karein.", 13, Ui.MUTED, Ui.body);
        w.setPadding(0, u.dp(4), 0, 0);
        c.addView(w);
        root.addView(c, new LinearLayout.LayoutParams(-1, 0, 1f));
        return root;
    }

    private void setBusy(boolean b) {
        busy = b;
        if (b) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    }

    private void generate(final Uri dest) {
        final ArrayList<Item> list = new ArrayList<>(items);
        final int pageMode = pref("page", 0, PAGE_OPTS.length);
        final float margin = MARGINS[pref("margin", 1, MARGIN_OPTS.length)];
        final int q = pref("quality", 0, QUALITY_OPTS.length);
        final int n = list.size();
        final ContentResolver cr = getContentResolver();

        setBusy(true);
        screen = S_PROGRESS;
        showNav(false);
        setContent(progressView(n));
        ring.set(0);

        new Thread(() -> {
            String error = null;
            long size = 0;
            try (OutputStream raw = cr.openOutputStream(dest, "w")) {
                if (raw == null) throw new IOException("Save location open nahi hui");
                BufferedOutputStream out = new BufferedOutputStream(raw, 64 * 1024);
                PdfWriter pdf = new PdfWriter(out, n);
                for (int k = 0; k < n; k++) {
                    Item it = list.get(k);
                    Bitmap bmp;
                    try {
                        bmp = ImageUtil.load(cr, it.uri, Q_MAXPX[q], it.rotation);
                    } catch (Throwable t) {
                        throw new IOException("Image #" + (k + 1) + " (" + it.name + ") read nahi ho saki. Usay list se hata kar dobara try karein.");
                    }
                    ByteArrayOutputStream jpg = new ByteArrayOutputStream();
                    bmp.compress(Bitmap.CompressFormat.JPEG, Q_JPEG[q], jpg);
                    int w = bmp.getWidth(), h = bmp.getHeight();
                    bmp.recycle();

                    float pw, ph;
                    boolean landscape = w > h;
                    switch (pageMode) {
                        case 0: pw = landscape ? 842 : 595; ph = landscape ? 595 : 842; break;
                        case 1: pw = 595; ph = 842; break;
                        case 2: pw = landscape ? 792 : 612; ph = landscape ? 612 : 792; break;
                        default: {
                            float s = 842f / Math.max(w, h);
                            pw = w * s + 2 * margin;
                            ph = h * s + 2 * margin;
                        }
                    }
                    float s = Math.min((pw - 2 * margin) / w, (ph - 2 * margin) / h);
                    float dw = w * s, dh = h * s;
                    pdf.addPage(jpg.toByteArray(), w, h, pw, ph, (pw - dw) / 2f, (ph - dh) / 2f, dw, dh);

                    final int done = k + 1;
                    ui.post(() -> {
                        if (ring != null) ring.set(done / (float) n);
                        if (progText != null) progText.setText("Page " + done + " / " + n);
                    });
                }
                pdf.finish();
                out.flush();
                size = pdf.bytesWritten();
            } catch (Throwable t) {
                error = t.getMessage() != null ? t.getMessage() : t.toString();
                if (t instanceof OutOfMemoryError) error = "Memory kam pad gayi. Quality 'Medium' ya 'Low' kar ke dobara try karein.";
                try {
                    DocumentsContract.deleteDocument(cr, dest);
                } catch (Throwable ignored) {
                }
            }
            final String fError = error;
            final long fSize = size;
            ui.post(() -> {
                setBusy(false);
                if (fError != null) {
                    openTool(false);
                    new AlertDialog.Builder(this)
                            .setTitle("PDF nahi ban saki")
                            .setMessage(fError)
                            .setPositiveButton("Dobara try karein", (d, w) -> startCreate())
                            .setNegativeButton("Close", null)
                            .show();
                } else {
                    History.Entry e = new History.Entry();
                    e.uri = dest.toString();
                    e.name = displayName(dest);
                    e.pages = n;
                    e.size = fSize;
                    e.time = System.currentTimeMillis();
                    history.add(e);
                    doneUri = dest;
                    doneName = e.name;
                    donePages = n;
                    doneSize = fSize;
                    showDone();
                }
            });
        }, "pdf-writer").start();
    }

    private void showDone() {
        screen = S_DONE;
        showNav(false);
        LinearLayout root = u.col();
        root.addView(topBar("Conversion complete", true, true));
        ScrollView sv = new ScrollView(this);
        LinearLayout c = u.col();
        c.setGravity(Gravity.CENTER_HORIZONTAL);
        c.setPadding(u.dp(24), u.dp(28), u.dp(24), u.dp(24));
        sv.addView(c, new ScrollView.LayoutParams(-1, -2));
        Ui.CheckBadge badge = new Ui.CheckBadge(this);
        badge.setContentDescription("Success");
        c.addView(badge, Ui.lp(u.dp(116), u.dp(116)));
        TextView h = u.text("Your PDF is ready!", 24, Ui.PLATINUM, Ui.head);
        h.setGravity(Gravity.CENTER);
        h.setPadding(0, u.dp(20), 0, u.dp(8));
        c.addView(h);
        TextView name = u.text(doneName, 15, Ui.PLATINUM, Ui.bodySemi);
        name.setGravity(Gravity.CENTER);
        c.addView(name);
        TextView meta = u.p(donePages + (donePages == 1 ? " page" : " pages") + "  ·  " + humanSize(doneSize));
        meta.setGravity(Gravity.CENTER);
        meta.setPadding(0, u.dp(4), 0, 0);
        c.addView(meta);
        c.addView(u.primary("Open PDF", R.drawable.ic_open, v -> openPdf(doneUri)), u.lpMargins(-1, u.dp(54), 0, 28, 0, 0));
        c.addView(u.secondary("Share", R.drawable.ic_share, v -> sharePdf(doneUri)), u.lpMargins(-1, u.dp(50), 0, 10, 0, 0));
        c.addView(u.ghost("Convert another", R.drawable.ic_plus, v -> {
            items.clear();
            openTool(false);
        }), u.lpMargins(-1, u.dp(50), 0, 10, 0, 0));
        root.addView(sv, new LinearLayout.LayoutParams(-1, 0, 1f));
        setContent(root);
    }

    private void openEntry(History.Entry e) {
        Uri x = Uri.parse(e.uri);
        boolean ok;
        try (ParcelFileDescriptor fd = getContentResolver().openFileDescriptor(x, "r")) {
            ok = fd != null;
        } catch (Throwable t) {
            ok = false;
        }
        if (ok) {
            openPdf(x);
            return;
        }
        new AlertDialog.Builder(this)
                .setTitle("File nahi mili")
                .setMessage("\"" + e.name + "\" shayad delete ya move ho gayi hai.")
                .setPositiveButton("List se hata dein", (d, w) -> {
                    history.remove(e.uri);
                    showTab(tab);
                })
                .setNegativeButton("Close", null)
                .show();
    }

    private void openPdf(Uri pdf) {
        Intent v = new Intent(Intent.ACTION_VIEW);
        v.setDataAndType(pdf, "application/pdf");
        v.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
        try {
            startActivity(v);
        } catch (ActivityNotFoundException e) {
            toast("PDF kholne ke liye koi app nahi mili (Google Drive / PDF viewer install karein)");
        }
    }

    private void sharePdf(Uri pdf) {
        Intent s = new Intent(Intent.ACTION_SEND);
        s.setType("application/pdf");
        s.putExtra(Intent.EXTRA_STREAM, pdf);
        s.setClipData(ClipData.newRawUri("PDF", pdf));
        s.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
        try {
            startActivity(Intent.createChooser(s, "PDF share karein"));
        } catch (ActivityNotFoundException e) {
            toast("Share karne ke liye koi app nahi mili");
        }
    }

    static String humanSize(long b) {
        if (b < 1024) return b + " B";
        if (b < 1024 * 1024) return String.format(Locale.US, "%.0f KB", b / 1024f);
        return String.format(Locale.US, "%.1f MB", b / (1024f * 1024f));
    }

    private void toast(String s) {
        Toast.makeText(this, s, Toast.LENGTH_SHORT).show();
    }
}
