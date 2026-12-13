package com.local.imagetopdf;

import java.io.IOException;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;

/**
 * Minimal streaming PDF writer: one JPEG image per page (DCTDecode),
 * so the JPEG bytes go into the PDF as-is and files stay small.
 *
 * Object numbers: 1 = Catalog, 2 = Pages, 3 = Info,
 * then for page k (0-based): image = 4+3k, content = 5+3k, page = 6+3k.
 */
final class PdfWriter {
    private final OutputStream out;
    private final int pageCount;
    private final long[] offsets;
    private long pos = 0;
    private int written = 0;

    PdfWriter(OutputStream out, int pageCount) throws IOException {
        this.out = out;
        this.pageCount = pageCount;
        this.offsets = new long[4 + 3 * pageCount];
        write("%PDF-1.4\n");
        writeBytes(new byte[]{'%', (byte) 0xE2, (byte) 0xE3, (byte) 0xCF, (byte) 0xD3, '\n'});
    }

    private void write(String s) throws IOException {
        writeBytes(s.getBytes(StandardCharsets.ISO_8859_1));
    }

    private void writeBytes(byte[] b) throws IOException {
        out.write(b);
        pos += b.length;
    }

    private void beginObj(int num) throws IOException {
        offsets[num] = pos;
        write(num + " 0 obj\n");
    }

    private static String f(float v) {
        return String.format(Locale.US, "%.2f", v);
    }

    /**
     * Adds a page of size pageW x pageH (points) showing the JPEG image
     * (imgPxW x imgPxH pixels) at x,y with drawn size drawW x drawH (points).
     */
    void addPage(byte[] jpeg, int imgPxW, int imgPxH,
                 float pageW, float pageH, float x, float y, float drawW, float drawH) throws IOException {
        if (written >= pageCount) throw new IllegalStateException("Too many pages");
        int k = written;
        int imgObj = 4 + 3 * k, contentObj = 5 + 3 * k, pageObj = 6 + 3 * k;

        beginObj(imgObj);
        write("<< /Type /XObject /Subtype /Image /Width " + imgPxW + " /Height " + imgPxH
                + " /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length "
                + jpeg.length + " >>\nstream\n");
        writeBytes(jpeg);
        write("\nendstream\nendobj\n");

        String content = "q " + f(drawW) + " 0 0 " + f(drawH) + " " + f(x) + " " + f(y) + " cm /Im0 Do Q\n";
        byte[] cb = content.getBytes(StandardCharsets.ISO_8859_1);
        beginObj(contentObj);
        write("<< /Length " + cb.length + " >>\nstream\n");
        writeBytes(cb);
        write("endstream\nendobj\n");

        beginObj(pageObj);
        write("<< /Type /Page /Parent 2 0 R /MediaBox [0 0 " + f(pageW) + " " + f(pageH) + "]"
                + " /Resources << /XObject << /Im0 " + imgObj + " 0 R >> /ProcSet [/PDF /ImageC] >>"
                + " /Contents " + contentObj + " 0 R >>\nendobj\n");
        written++;
    }

    long bytesWritten() {
        return pos;
    }

    void finish() throws IOException {
        if (written != pageCount) throw new IllegalStateException("Page count mismatch");

        beginObj(1);
        write("<< /Type /Catalog /Pages 2 0 R >>\nendobj\n");

        StringBuilder kids = new StringBuilder();
        for (int k = 0; k < pageCount; k++) kids.append(6 + 3 * k).append(" 0 R ");
        beginObj(2);
        write("<< /Type /Pages /Kids [" + kids + "] /Count " + pageCount + " >>\nendobj\n");

        String date = new SimpleDateFormat("yyyyMMddHHmmss", Locale.US).format(new Date());
        beginObj(3);
        write("<< /Producer (Image to PDF) /Creator (Image to PDF) /CreationDate (D:" + date + ") >>\nendobj\n");

        long xref = pos;
        int size = offsets.length;
        StringBuilder sb = new StringBuilder();
        sb.append("xref\n0 ").append(size).append('\n');
        sb.append("0000000000 65535 f \n");
        for (int i = 1; i < size; i++) {
            sb.append(String.format(Locale.US, "%010d 00000 n \n", offsets[i]));
        }
        sb.append("trailer\n<< /Size ").append(size).append(" /Root 1 0 R /Info 3 0 R >>\n");
        sb.append("startxref\n").append(xref).append("\n%%EOF\n");
        write(sb.toString());
        out.flush();
    }
}
