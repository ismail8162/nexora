package com.local.imagetopdf;

import android.content.Context;
import android.content.res.ColorStateList;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.LinearGradient;
import android.graphics.Paint;
import android.graphics.Path;
import android.graphics.RectF;
import android.graphics.Shader;
import android.graphics.SweepGradient;
import android.graphics.Typeface;
import android.graphics.drawable.Drawable;
import android.graphics.drawable.GradientDrawable;
import android.graphics.drawable.RippleDrawable;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.View;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextView;

/** NEXORA design system for the Android app: tokens + reusable components (mirrors web/index.html). */
final class Ui {
    // Approved palette (Titanium Silver). No blue / cyan / teal / purple.
    static final int OBSIDIAN = 0xFF090B0F;
    static final int GRAPHITE = 0xFF171A20;
    static final int PANEL = 0xFF1F232A;     // graphite-steel panel
    static final int STEEL = 0xFF343A43;
    static final int BORDER = 0xFF2C3139;
    static final int SILVER = 0xFFC0C6CE;
    static final int PLATINUM = 0xFFF4F6F8;
    static final int MUTED = 0xFF9AA1AA;
    static final int DIM = 0xFF5C636D;

    static Typeface head, headMed, body, bodySemi;

    final Context c;
    private final float density;

    Ui(Context c) {
        this.c = c;
        this.density = c.getResources().getDisplayMetrics().density;
        if (head == null) {
            head = font("SpaceGrotesk-Bold.ttf", Typeface.DEFAULT_BOLD);
            headMed = font("SpaceGrotesk-Medium.ttf", Typeface.DEFAULT_BOLD);
            body = font("Inter-Regular.ttf", Typeface.DEFAULT);
            bodySemi = font("Inter-SemiBold.ttf", Typeface.DEFAULT_BOLD);
        }
    }

    private Typeface font(String file, Typeface fallback) {
        try {
            return Typeface.createFromAsset(c.getAssets(), "fonts/" + file);
        } catch (Throwable t) {
            return fallback;
        }
    }

    int dp(float v) {
        return Math.round(v * density);
    }

    // ---------------------------------------------------------------- text

    TextView text(String s, float sp, int color, Typeface tf) {
        TextView t = new TextView(c);
        t.setText(s);
        t.setTextSize(TypedValue.COMPLEX_UNIT_SP, sp);
        t.setTextColor(color);
        t.setTypeface(tf);
        t.setIncludeFontPadding(true);
        return t;
    }

    TextView h1(String s) {
        TextView t = text(s, 26, PLATINUM, head);
        t.setLineSpacing(0, 1.05f);
        return t;
    }

    TextView h2(String s) {
        return text(s, 17, PLATINUM, headMed);
    }

    TextView p(String s) {
        TextView t = text(s, 14, MUTED, body);
        t.setLineSpacing(dp(2), 1f);
        return t;
    }

    /** NEXORA wordmark with a restrained silver gradient. */
    TextView wordmark(float sp) {
        final TextView t = text("NEXORA", sp, PLATINUM, head);
        t.setLetterSpacing(0.12f);
        t.addOnLayoutChangeListener((v, l, top, r, b, ol, ot, or, ob) -> {
            int h = b - top;
            if (h > 0) t.getPaint().setShader(new LinearGradient(0, 0, 0, h,
                    new int[]{PLATINUM, SILVER, 0xFF8A929C}, null, Shader.TileMode.CLAMP));
        });
        return t;
    }

    // ------------------------------------------------------------ surfaces

    GradientDrawable shape(int fill, float radiusDp, int stroke) {
        GradientDrawable g = new GradientDrawable();
        g.setColor(fill);
        g.setCornerRadius(dp(radiusDp));
        if (stroke != 0) g.setStroke(dp(1), stroke);
        return g;
    }

    Drawable card() {
        return shape(PANEL, 14, BORDER);
    }

    Drawable pressable(Drawable content, boolean onLight) {
        return new RippleDrawable(ColorStateList.valueOf(onLight ? 0x33171A20 : 0x2EC0C6CE), content, content);
    }

    GradientDrawable dashed() {
        GradientDrawable g = shape(OBSIDIAN, 16, 0);
        g.setStroke(dp(1.5f), 0x99C0C6CE, dp(7), dp(5));
        return g;
    }

    LinearLayout col() {
        LinearLayout l = new LinearLayout(c);
        l.setOrientation(LinearLayout.VERTICAL);
        return l;
    }

    LinearLayout row() {
        LinearLayout l = new LinearLayout(c);
        l.setOrientation(LinearLayout.HORIZONTAL);
        l.setGravity(Gravity.CENTER_VERTICAL);
        return l;
    }

    static LinearLayout.LayoutParams lp(int w, int h) {
        return new LinearLayout.LayoutParams(w, h);
    }

    LinearLayout.LayoutParams lpMargins(int w, int h, float l, float t, float r, float b) {
        LinearLayout.LayoutParams p = new LinearLayout.LayoutParams(w, h);
        p.setMargins(dp(l), dp(t), dp(r), dp(b));
        return p;
    }

    // --------------------------------------------------------------- icons

    ImageView icon(int res, int color, float sizeDp) {
        ImageView iv = new ImageView(c);
        iv.setImageResource(res);
        iv.setImageTintList(ColorStateList.valueOf(color));
        iv.setLayoutParams(lp(dp(sizeDp), dp(sizeDp)));
        return iv;
    }

    /** 44dp touch target with an outline icon. */
    ImageView iconButton(int res, String desc, boolean enabled, View.OnClickListener l) {
        ImageView iv = new ImageView(c);
        iv.setImageResource(res);
        iv.setImageTintList(ColorStateList.valueOf(enabled ? SILVER : DIM));
        iv.setScaleType(ImageView.ScaleType.CENTER);
        iv.setContentDescription(desc);
        iv.setBackground(pressable(shape(0x00000000, 12, 0), false));
        iv.setEnabled(enabled);
        if (enabled) iv.setOnClickListener(l);
        int pad = dp(10);
        iv.setPadding(pad, pad, pad, pad);
        iv.setLayoutParams(lp(dp(44), dp(44)));
        return iv;
    }

    /** Small steel square holding a tool/file icon. */
    View iconTile(int res, float sizeDp) {
        LinearLayout box = row();
        box.setGravity(Gravity.CENTER);
        box.setBackground(shape(STEEL, 12, 0));
        box.addView(icon(res, PLATINUM, sizeDp * 0.5f));
        box.setLayoutParams(lp(dp(sizeDp), dp(sizeDp)));
        return box;
    }

    // ------------------------------------------------------------- buttons

    /** Primary: subtle titanium-silver gradient, dark label. */
    LinearLayout primary(String label, int iconRes, View.OnClickListener l) {
        GradientDrawable g = new GradientDrawable(GradientDrawable.Orientation.TL_BR,
                new int[]{PLATINUM, SILVER, 0xFFA3AAB3});
        g.setCornerRadius(dp(14));
        return button(label, iconRes, g, true, GRAPHITE, l);
    }

    /** Secondary: steel fill, restrained silver border and text. */
    LinearLayout secondary(String label, int iconRes, View.OnClickListener l) {
        GradientDrawable g = shape(STEEL, 14, 0);
        g.setStroke(dp(1), 0x66C0C6CE);
        return button(label, iconRes, g, false, PLATINUM, l);
    }

    /** Ghost: graphite with a silver outline (e.g. "Convert another"). */
    LinearLayout ghost(String label, int iconRes, View.OnClickListener l) {
        GradientDrawable g = shape(0x00000000, 14, 0);
        g.setStroke(dp(1), 0x99C0C6CE);
        return button(label, iconRes, g, false, PLATINUM, l);
    }

    private LinearLayout button(String label, int iconRes, Drawable bg, boolean light, int fg, View.OnClickListener l) {
        LinearLayout b = row();
        b.setGravity(Gravity.CENTER);
        b.setBackground(pressable(bg, light));
        b.setPadding(dp(14), 0, dp(14), 0);
        b.setClickable(true);
        b.setFocusable(true);
        b.setContentDescription(label);
        if (iconRes != 0) {
            ImageView iv = icon(iconRes, fg, 20);
            LinearLayout.LayoutParams p = lp(dp(20), dp(20));
            p.rightMargin = dp(8);
            b.addView(iv, p);
        }
        TextView t = text(label, 15, fg, bodySemi);
        t.setSingleLine(true);
        b.addView(t);
        b.setOnClickListener(l);
        b.setMinimumHeight(dp(48));
        return b;
    }

    static void setEnabled(View v, boolean on) {
        v.setEnabled(on);
        v.setClickable(on);
        v.setAlpha(on ? 1f : 0.4f);
    }

    // -------------------------------------------------------- custom views

    /** Silver progress ring showing a real percentage (pages done / total). */
    static final class Ring extends View {
        private final Paint track = new Paint(Paint.ANTI_ALIAS_FLAG);
        private final Paint arc = new Paint(Paint.ANTI_ALIAS_FLAG);
        private final Paint txt = new Paint(Paint.ANTI_ALIAS_FLAG);
        private final RectF box = new RectF();
        private float frac;

        Ring(Context c) {
            super(c);
            float d = c.getResources().getDisplayMetrics().density;
            track.setStyle(Paint.Style.STROKE);
            track.setStrokeWidth(10 * d);
            track.setColor(STEEL);
            arc.setStyle(Paint.Style.STROKE);
            arc.setStrokeWidth(10 * d);
            arc.setStrokeCap(Paint.Cap.ROUND);
            txt.setColor(PLATINUM);
            txt.setTextAlign(Paint.Align.CENTER);
            txt.setTypeface(head);
        }

        void set(float f) {
            frac = Math.max(0, Math.min(1, f));
            invalidate();
        }

        @Override
        protected void onDraw(Canvas cv) {
            float w = getWidth(), h = getHeight(), s = Math.min(w, h), pad = track.getStrokeWidth();
            box.set((w - s) / 2 + pad, (h - s) / 2 + pad, (w + s) / 2 - pad, (h + s) / 2 - pad);
            cv.drawArc(box, 0, 360, false, track);
            arc.setShader(new SweepGradient(w / 2, h / 2, new int[]{0xFF8A929C, PLATINUM, SILVER, 0xFF8A929C}, null));
            cv.save();
            cv.rotate(-90, w / 2, h / 2);
            if (frac > 0) cv.drawArc(box, 0, 360 * frac, false, arc);
            cv.restore();
            txt.setTextSize(s * 0.22f);
            Paint.FontMetrics fm = txt.getFontMetrics();
            cv.drawText(Math.round(frac * 100) + "%", w / 2, h / 2 - (fm.ascent + fm.descent) / 2, txt);
        }
    }

    /** Polished silver disc with a dark check mark (success, shown only after a confirmed save). */
    static final class CheckBadge extends View {
        private final Paint disc = new Paint(Paint.ANTI_ALIAS_FLAG);
        private final Paint ring = new Paint(Paint.ANTI_ALIAS_FLAG);
        private final Paint mark = new Paint(Paint.ANTI_ALIAS_FLAG);
        private final Path path = new Path();

        CheckBadge(Context c) {
            super(c);
            ring.setStyle(Paint.Style.STROKE);
            ring.setColor(0x55C0C6CE);
            mark.setStyle(Paint.Style.STROKE);
            mark.setStrokeCap(Paint.Cap.ROUND);
            mark.setStrokeJoin(Paint.Join.ROUND);
            mark.setColor(GRAPHITE);
        }

        @Override
        protected void onDraw(Canvas cv) {
            float s = Math.min(getWidth(), getHeight()), cx = getWidth() / 2f, cy = getHeight() / 2f;
            ring.setStrokeWidth(s * 0.02f);
            cv.drawCircle(cx, cy, s * 0.48f, ring);
            disc.setShader(new LinearGradient(cx - s / 2, cy - s / 2, cx + s / 2, cy + s / 2,
                    new int[]{PLATINUM, SILVER, 0xFF7D858F}, null, Shader.TileMode.CLAMP));
            cv.drawCircle(cx, cy, s * 0.4f, disc);
            float u = s * 0.4f / 12f; // 24-unit icon in the disc
            path.reset();
            path.moveTo(cx + (5 - 12) * u, cy + (12.5f - 12) * u);
            path.lineTo(cx + (9.5f - 12) * u, cy + (17 - 12) * u);
            path.lineTo(cx + (19 - 12) * u, cy + (7.5f - 12) * u);
            mark.setStrokeWidth(2.4f * u);
            cv.drawPath(path, mark);
        }
    }

    static int alpha(int color, float a) {
        return Color.argb(Math.round(a * 255), Color.red(color), Color.green(color), Color.blue(color));
    }
}
