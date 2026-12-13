package com.local.imagetopdf;

import android.content.ContentResolver;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Matrix;
import android.graphics.Paint;
import android.media.ExifInterface;
import android.net.Uri;

import java.io.IOException;
import java.io.InputStream;

/** Loads images from content URIs: downscaled, EXIF-rotated, transparency flattened onto white. */
final class ImageUtil {
    private ImageUtil() {}

    static int readExifOrientation(ContentResolver cr, Uri uri) {
        try (InputStream in = cr.openInputStream(uri)) {
            if (in == null) return ExifInterface.ORIENTATION_NORMAL;
            ExifInterface exif = new ExifInterface(in);
            return exif.getAttributeInt(ExifInterface.TAG_ORIENTATION, ExifInterface.ORIENTATION_NORMAL);
        } catch (Throwable t) {
            return ExifInterface.ORIENTATION_NORMAL;
        }
    }

    /** True if this EXIF orientation swaps width and height. */
    static boolean swapsSides(int o) {
        return o == ExifInterface.ORIENTATION_ROTATE_90 || o == ExifInterface.ORIENTATION_ROTATE_270
                || o == ExifInterface.ORIENTATION_TRANSPOSE || o == ExifInterface.ORIENTATION_TRANSVERSE;
    }

    private static void applyOrientation(Matrix m, int o) {
        switch (o) {
            case ExifInterface.ORIENTATION_FLIP_HORIZONTAL: m.postScale(-1, 1); break;
            case ExifInterface.ORIENTATION_ROTATE_180: m.postRotate(180); break;
            case ExifInterface.ORIENTATION_FLIP_VERTICAL: m.postScale(1, -1); break;
            case ExifInterface.ORIENTATION_TRANSPOSE: m.postRotate(90); m.postScale(-1, 1); break;
            case ExifInterface.ORIENTATION_ROTATE_90: m.postRotate(90); break;
            case ExifInterface.ORIENTATION_TRANSVERSE: m.postRotate(270); m.postScale(-1, 1); break;
            case ExifInterface.ORIENTATION_ROTATE_270: m.postRotate(270); break;
            default: break;
        }
    }

    /**
     * Decodes the image so that its longest side is at most maxSide pixels,
     * upright according to EXIF, with any transparency painted onto white.
     * Extra rotation (0/90/180/270) chosen by the user is applied on top.
     */
    static Bitmap load(ContentResolver cr, Uri uri, int maxSide, int extraRotation) throws IOException {
        BitmapFactory.Options bounds = new BitmapFactory.Options();
        bounds.inJustDecodeBounds = true;
        try (InputStream in = cr.openInputStream(uri)) {
            if (in == null) throw new IOException("Cannot open image");
            BitmapFactory.decodeStream(in, null, bounds);
        }
        if (bounds.outWidth <= 0 || bounds.outHeight <= 0) throw new IOException("Not a readable image");

        int longest = Math.max(bounds.outWidth, bounds.outHeight);
        int sample = 1;
        while (longest / (sample * 2) >= maxSide) sample *= 2;

        BitmapFactory.Options opts = new BitmapFactory.Options();
        opts.inSampleSize = sample;
        opts.inPreferredConfig = Bitmap.Config.ARGB_8888;
        Bitmap bmp = null;
        for (int attempt = 0; attempt < 4 && bmp == null; attempt++) {
            try (InputStream in = cr.openInputStream(uri)) {
                bmp = BitmapFactory.decodeStream(in, null, opts);
                if (bmp == null) throw new IOException("Could not decode image");
            } catch (OutOfMemoryError oom) {
                opts.inSampleSize *= 2; // retry smaller
            }
        }
        if (bmp == null) throw new IOException("Image too large for memory");

        int orientation = readExifOrientation(cr, uri);
        Matrix m = new Matrix();
        float scale = 1f;
        int curLongest = Math.max(bmp.getWidth(), bmp.getHeight());
        if (curLongest > maxSide) scale = maxSide / (float) curLongest;
        if (scale != 1f) m.postScale(scale, scale);
        applyOrientation(m, orientation);
        if (extraRotation % 360 != 0) m.postRotate(extraRotation);

        Bitmap out = bmp;
        if (!m.isIdentity()) {
            out = Bitmap.createBitmap(bmp, 0, 0, bmp.getWidth(), bmp.getHeight(), m, true);
            if (out != bmp) bmp.recycle();
        }

        if (out.hasAlpha()) {
            Bitmap flat = Bitmap.createBitmap(out.getWidth(), out.getHeight(), Bitmap.Config.ARGB_8888);
            Canvas c = new Canvas(flat);
            c.drawColor(Color.WHITE);
            c.drawBitmap(out, 0, 0, new Paint(Paint.FILTER_BITMAP_FLAG));
            out.recycle();
            out = flat;
        }
        return out;
    }
}
