/* NEXORA shared app: runs as the web app and inside the Android APK (WebView).
   All conversion happens on the device. Libraries: pdf-lib, PDF.js, fflate. */
(() => {
'use strict';
const $ = id => document.getElementById(id);
const AND = window.NexoraAndroid || null;   // Android bridge (APK only)
if (AND) document.documentElement.classList.add('android');

// ------------------------------------------------------------ brand assets
const ICONS = {home:'M3 11l9-7 9 7M5 10v10h5v-6h4v6h5V10',tools:'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',files:'M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5',prefs:'M3 7h11M18 7h3M16 4v6M3 17h3M10 17h11M8 14v6',back:'M15 5l-7 7 7 7',upload:'M12 16V4M7 9l5-5 5 5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3',download:'M12 4v12M7 11l5 5 5-5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3',image:'M4 5h16v14H4zM4 16l5-5 4 4 2-2 5 5M15.5 8a1.5 1.5 0 1 0 0.01 0',check:'M5 12.5l4.5 4.5L19 7.5',share:'M12 3v12M8 7l4-4 4 4M5 13v6a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-6',open:'M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5',rotate:'M20 12a8 8 0 1 1-2.34-5.66M20 4v5h-5',up:'M6 15l6-6 6 6',down:'M6 9l6 6 6-6',left:'M15 6l-6 6 6 6',right:'M9 6l6 6-6 6',close:'M6 6l12 12M18 6L6 18',plus:'M12 5v14M5 12h14',sort:'M4 6h10M4 12h7M4 18h4M17 5v14M14 16l3 3 3-3',reverse:'M7 20V4M4 7l3-3 3 3M17 4v16M14 17l3 3 3-3',chevron:'M9 5l7 7-7 7',search:'M11 4a7 7 0 1 0 0.01 0M20 20l-4-4',merge:'M6 4v4c0 3 6 3 6 6v6M18 4v4c0 3-6 3-6 6M9 17l3 3 3-3',split:'M12 20v-6c0-3-6-3-6-6V4M12 14c0-3 6-3 6-6V4M9 7L6 4 3 7M21 7l-3-3-3 3',doc:'M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5M9 13h6M9 17h4',trash:'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13',extract:'M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h4M14 3v5h5M15 17h7M19 14l3 3-3 3',order:'M9 6h11M9 12h11M9 18h11M4 6h0.01M4 12h0.01M4 18h0.01',drop:'M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z',hash:'M5 9h14M5 15h14M10 4L8 20M16 4l-2 16',text:'M5 5h14M12 5v14M9 19h6',info:'M12 3a9 9 0 1 0 0.01 0M12 11v5M12 8h0.01',crop:'M6 2v14a2 2 0 0 0 2 2h14M2 6h14a2 2 0 0 1 2 2v14',resize:'M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7',compress:'M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7',swap:'M7 4L3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7'};
const LOGO = [['M20 30 L36 20 L80 70 L64 80 Z',20,25,80,75,'#4A5059','#C0C6CE'],['M20 84 L20 30 L36 20 L36 74 Z',28,20,28,84,'#F4F6F8','#8A929C'],['M64 80 L64 26 L80 16 L80 70 Z',72,16,72,80,'#8A929C','#F4F6F8']];
const ic = (n, st) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"${st ? ` style="${st}"` : ''}><path d="${ICONS[n]}"/></svg>`;
function paintIcons(root) {
  root.querySelectorAll('svg[data-i]').forEach(s => { s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); s.innerHTML = `<path d="${ICONS[s.dataset.i]}"/>`; s.removeAttribute('data-i'); s.classList.add('i'); });
}
paintIcons(document);
let lgN = 0;
document.querySelectorAll('svg.lg').forEach(s => { const k = ++lgN; s.innerHTML = '<defs>' + LOGO.map((p, i) => `<linearGradient id="l${k}${i}" gradientUnits="userSpaceOnUse" x1="${p[1]}" y1="${p[2]}" x2="${p[3]}" y2="${p[4]}"><stop offset="0" stop-color="${p[5]}"/><stop offset="1" stop-color="${p[6]}"/></linearGradient>`).join('') + '</defs>' + LOGO.map((p, i) => `<path d="${p[0]}" fill="url(#l${k}${i})"/>`).join(''); });

// ---------------------------------------------------------------- helpers
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const human = b => b < 1024 ? b + ' B' : b < 1048576 ? Math.round(b / 1024) + ' KB' : (b / 1048576).toFixed(1) + ' MB';
const store = (k, v) => { try { localStorage.setItem('nx_' + k, v); } catch (e) {} };
const recall = k => { try { return localStorage.getItem('nx_' + k); } catch (e) { return null; } };
const base = n => n.replace(/\.[^.]+$/, '') || 'file';
const extOf = n => ((n || '').match(/\.([^.\/]+)$/) || [, ''])[1].toLowerCase();
const MIME = {pdf: 'application/pdf', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', bmp: 'image/bmp', gif: 'image/gif', txt: 'text/plain', zip: 'application/zip', json: 'application/json'};
const pad2 = x => String(x).padStart(2, '0');
const stamp = () => { const d = new Date(); return `${d.getFullYear()}${pad2(d.getMonth() + 1)}${pad2(d.getDate())}_${pad2(d.getHours())}${pad2(d.getMinutes())}${pad2(d.getSeconds())}`; };
const sleep0 = () => new Promise(r => setTimeout(r, 0));
function toast(m) { const t = $('toast'); t.textContent = m; t.hidden = false; clearTimeout(toast.h); toast.h = setTimeout(() => t.hidden = true, 2800); }
class UserError extends Error {}
const fail = m => { throw new UserError(m); };

if (window.pdfjsLib) pdfjsLib.GlobalWorkerOptions.workerSrc = window.NX_WORKER_SRC || 'vendor/pdf.worker.min.js';

// --------------------------------------------------------------- dialogs
let onYes = null;
function dialog(t, p, o = {}) {
  $('dT').textContent = t; $('dP').textContent = p || ''; $('dP').hidden = !p;
  const inp = $('dIn'); inp.hidden = o.hint == null;
  if (o.hint != null) { inp.placeholder = o.hint; inp.value = o.val ?? ''; }
  onYes = o.yes || null; $('dNo').hidden = !o.yes; $('dNo').textContent = o.noText || 'Cancel';
  $('dYes').textContent = o.okText || (o.yes ? 'OK' : 'Close');
  $('dlg').hidden = false; (o.hint != null ? inp : $('dYes')).focus(); if (o.hint != null) inp.select();
}
const closeDlg = () => { $('dlg').hidden = true; onYes = null; };
$('dNo').onclick = closeDlg;
$('dYes').onclick = () => { const f = onYes; closeDlg(); f && f($('dIn').value); };
$('dIn').onkeydown = e => { if (e.key === 'Enter') $('dYes').click(); };
addEventListener('keydown', e => { if (e.key === 'Escape' && !$('dlg').hidden) closeDlg(); });

// ------------------------------------------------------------ page ranges
function parseRanges(s, n) {
  const out = [];
  for (const part of String(s).split(',').map(x => x.trim()).filter(Boolean)) {
    const m = part.match(/^(\d+)\s*(?:-\s*(\d*))?$/);
    if (!m) fail(`"${part}" samajh nahi aaya. Is tarah likhein: 1-3, 5, 8`);
    const a = +m[1], b = m[2] === undefined ? a : (m[2] === '' ? n : +m[2]);
    if (a < 1 || b > n || a > b) fail(`"${part}" ghalat hai. Is PDF mein 1 se ${n} tak pages hain.`);
    for (let i = a; i <= b; i++) out.push(i - 1);
  }
  return out;
}

// --------------------------------------------------------------- PDF core
async function plLoad(bytes) {
  try { return await PDFLib.PDFDocument.load(bytes, {updateMetadata: false}); }
  catch (e) {
    if (/encrypt/i.test(e.message || '')) fail('Yeh PDF password se protected hai. Is tool ke liye pehle password hatana hoga (Unlock PDF tool agle marhale mein aayega).');
    fail('PDF khul nahi saki. File kharab hai ya PDF nahi hai.');
  }
}
async function pjLoad(bytes) {
  try { return await pdfjsLib.getDocument({data: bytes.slice(0), isEvalSupported: false}).promise; }
  catch (e) {
    if (e && e.name === 'PasswordException') fail('Yeh PDF password se protected hai. Is tool ke liye pehle password hatana hoga.');
    fail('PDF khul nahi saki. File kharab hai ya PDF nahi hai.');
  }
}
const pdfBlob = bytes => new Blob([bytes], {type: MIME.pdf});
async function renderPage(doc, i, scale, bg) {
  const page = await doc.getPage(i + 1);
  let vp = page.getViewport({scale});
  const maxPx = 36e6; // keep canvases within device limits
  if (vp.width * vp.height > maxPx) vp = page.getViewport({scale: scale * Math.sqrt(maxPx / (vp.width * vp.height))});
  const c = document.createElement('canvas'); c.width = Math.floor(vp.width); c.height = Math.floor(vp.height);
  const g = c.getContext('2d');
  if (bg) { g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height); }
  await page.render({canvasContext: g, viewport: vp, background: bg || undefined}).promise;
  page.cleanup();
  return c;
}

// own JPEG-per-page PDF writer (same as the original Image to PDF)
function buildImagePdf(pages) {
  const te = new TextEncoder(), parts = [], off = []; let pos = 0;
  const put = s => { const b = typeof s === 'string' ? te.encode(s) : s; parts.push(b); pos += b.length; };
  const obj = k => { off[k] = pos; put(k + ' 0 obj\n'); }, f = v => v.toFixed(2);
  put('%PDF-1.4\n'); put(new Uint8Array([37, 226, 227, 207, 211, 10]));
  pages.forEach((p, k) => {
    const im = 4 + 3 * k, ct = 5 + 3 * k, pg = 6 + 3 * k;
    obj(im); put(`<< /Type /XObject /Subtype /Image /Width ${p.w} /Height ${p.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${p.jpg.length} >>\nstream\n`); put(p.jpg); put('\nendstream\nendobj\n');
    const c = `q ${f(p.dw)} 0 0 ${f(p.dh)} ${f(p.x)} ${f(p.y)} cm /Im0 Do Q\n`;
    obj(ct); put(`<< /Length ${c.length} >>\nstream\n${c}endstream\nendobj\n`);
    obj(pg); put(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${f(p.pw)} ${f(p.ph)}] /Resources << /XObject << /Im0 ${im} 0 R >> /ProcSet [/PDF /ImageC] >> /Contents ${ct} 0 R >>\nendobj\n`);
  });
  obj(1); put('<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
  obj(2); put(`<< /Type /Pages /Kids [${pages.map((_, k) => (6 + 3 * k) + ' 0 R').join(' ')}] /Count ${pages.length} >>\nendobj\n`);
  obj(3); put('<< /Producer (NEXORA) /Creator (NEXORA Image to PDF) >>\nendobj\n');
  const xref = pos, size = 4 + 3 * pages.length; let s = `xref\n0 ${size}\n0000000000 65535 f \n`;
  for (let i = 1; i < size; i++) s += String(off[i]).padStart(10, '0') + ' 00000 n \n';
  s += `trailer\n<< /Size ${size} /Root 1 0 R /Info 3 0 R >>\nstartxref\n${xref}\n%%EOF\n`; put(s);
  return new Blob(parts, {type: MIME.pdf});
}

// ------------------------------------------------------------- image core
async function decodeImage(file) {
  try { return await createImageBitmap(file); }
  catch (e) {
    const url = URL.createObjectURL(file);
    try { const img = new Image(); img.src = url; await img.decode(); return img; }
    catch (e2) { fail(`"${file.name}" khul nahi saki. Yeh format is device/browser par support nahi (JPG, PNG, WEBP, GIF, BMP chalte hain).`); }
    finally { setTimeout(() => URL.revokeObjectURL(url), 1000); }
  }
}
const dims = src => [src.naturalWidth || src.width, src.naturalHeight || src.height];
/** Draw src into a new canvas: optional crop {x,y,w,h}, output size, rotation (deg), flips, background. */
function draw(src, o = {}) {
  const [W, H] = dims(src);
  const cr = o.crop || {x: 0, y: 0, w: W, h: H};
  let w = Math.max(1, Math.round(o.w || cr.w)), h = Math.max(1, Math.round(o.h || cr.h));
  const rot = ((o.rot || 0) % 360 + 360) % 360, side = rot % 180 !== 0;
  const c = document.createElement('canvas'); c.width = side ? h : w; c.height = side ? w : h;
  const g = c.getContext('2d'); g.imageSmoothingQuality = 'high';
  if (o.bg) { g.fillStyle = o.bg; g.fillRect(0, 0, c.width, c.height); }
  g.translate(c.width / 2, c.height / 2); g.rotate(rot * Math.PI / 180); g.scale(o.flipH ? -1 : 1, o.flipV ? -1 : 1);
  g.drawImage(src, cr.x, cr.y, cr.w, cr.h, -w / 2, -h / 2, w, h);
  return c;
}
let webpOk = null;
function canWebp() { if (webpOk === null) { const c = document.createElement('canvas'); c.width = c.height = 1; webpOk = c.toDataURL('image/webp').startsWith('data:image/webp'); } return webpOk; }
function encodeBmp(c) {
  const w = c.width, h = c.height, d = c.getContext('2d').getImageData(0, 0, w, h).data;
  const row = (w * 3 + 3) & ~3, size = 54 + row * h, buf = new ArrayBuffer(size), v = new DataView(buf), u = new Uint8Array(buf);
  v.setUint16(0, 0x424D); v.setUint32(2, size, true); v.setUint32(10, 54, true); v.setUint32(14, 40, true);
  v.setInt32(18, w, true); v.setInt32(22, h, true); v.setUint16(26, 1, true); v.setUint16(28, 24, true); v.setUint32(34, row * h, true);
  v.setInt32(38, 2835, true); v.setInt32(42, 2835, true);
  for (let y = 0; y < h; y++) { let o = 54 + (h - 1 - y) * row, s = y * w * 4; for (let x = 0; x < w; x++, s += 4) { u[o++] = d[s + 2]; u[o++] = d[s + 1]; u[o++] = d[s]; } }
  return new Blob([buf], {type: MIME.bmp});
}
async function encode(c, fmt, q) {
  if (fmt === 'bmp') return encodeBmp(c);
  if (fmt === 'webp' && !canWebp()) fail('Yeh browser WEBP file nahi bana sakta. Chrome ya Android app istemal karein.');
  const b = await new Promise(r => c.toBlob(r, MIME[fmt], q));
  if (!b) fail('Image banane mein masla hua (shayad image bohat badi hai).');
  return b;
}
/** Output format for "keep format" tools. */
const keepFmt = name => ({jpg: 'jpg', jpeg: 'jpg', png: 'png', webp: 'webp', bmp: 'bmp'}[extOf(name)] || 'png');
const bgFor = fmt => (fmt === 'jpg' || fmt === 'bmp') ? '#ffffff' : null;
const outName = (name, suffix, fmt) => `${base(name)}${suffix}.${fmt}`;

// ---------------------------------------------------------- option fields
const F = {
  sel: (k, label, opts, def, x) => ({type: 'sel', k, label, opts, def, ...x}),
  num: (k, label, def, min, max, x) => ({type: 'num', k, label, def, min, max, ...x}),
  txt: (k, label, def, ph, x) => ({type: 'txt', k, label, def, ph, ...x}),
  rng: (k, label, def, min, max, unit, x) => ({type: 'rng', k, label, def, min, max, unit, ...x}),
  chk: (k, label, def, x) => ({type: 'chk', k, label, def, ...x}),
  file: (k, label, accept, x) => ({type: 'file', k, label, accept, def: null, ...x}),
};
const IMG_EXTS = ['jpg', 'jpeg', 'png', 'webp', 'gif', 'bmp'];
const IMG_LABEL = 'JPG, PNG, WEBP, GIF, BMP' + (AND ? ' · HEIC (Android 9+)' : '');
const PDF_IN = {exts: ['pdf'], label: 'PDF'};
const PAGE_OPTS = F.sel('page', 'Page size', ['A4 (auto portrait / landscape)', 'A4 Portrait (always)', 'Letter (auto portrait / landscape)', 'Same as image size'], 0, {g: 1});
const MARGIN_OPTS = F.sel('margin', 'Margin', ['No margin', 'Small margin', 'Large margin'], 1, {g: 1});
const QUALITY_OPTS = F.sel('quality', 'Quality', ['High quality', 'Medium (smaller file)', 'Low (smallest file)'], 0, {g: 1});
const DPI = F.sel('dpi', 'Resolution', ['72 DPI (chhoti file)', '150 DPI (normal)', '300 DPI (print quality)'], 1);
const DPI_V = [72, 150, 300];
const PAGESTR = F.txt('pages', 'Kaun se pages (khali = sab)', '', 'Jaise 1-3, 5');

// ------------------------------------------------------------------ tools
function imgConv(id, name, inExts, inLabel, fmt, desc) {
  return {id, cat: 'image', icon: 'swap', name, desc, exts: inExts, label: inLabel, multi: true,
    fields: fmt === 'jpg' || fmt === 'webp' ? [F.rng('q', 'Quality', 90, 40, 100, '%')] : [],
    run: async ctx => perImage(ctx, async (src, f) => {
      const c = draw(src, {bg: bgFor(fmt)});
      return {blob: await encode(c, fmt, (ctx.o.q || 90) / 100), name: outName(f.name, '', fmt)};
    })};
}
async function perImage(ctx, fn) {
  const outs = [];
  for (let i = 0; i < ctx.files.length; i++) {
    const f = ctx.files[i];
    ctx.progress(i / ctx.files.length, `Image ${i + 1} / ${ctx.files.length}`);
    const src = await decodeImage(f.file);
    const o = await fn(src, f);
    if (src.close) src.close();
    o.thumb = true; o.inSize = f.file.size;
    outs.push(o);
    await sleep0();
  }
  return outs;
}

const TOOLS = [
  // ------------------------------------------------------------------ PDF
  {id: 'image-to-pdf', cat: 'pdf', icon: 'image', name: 'Image to PDF', desc: 'Kai images ko sequence ke saath ek PDF mein badlein', exts: IMG_EXTS, label: IMG_LABEL, multi: true, order: true, rot: true,
    fields: [PAGE_OPTS, MARGIN_OPTS, QUALITY_OPTS], run: imagesToPdf},
  {id: 'jpg-to-pdf', cat: 'pdf', icon: 'image', name: 'JPG to PDF', desc: 'JPG photos ko ek PDF mein badlein', exts: ['jpg', 'jpeg'], label: 'JPG', multi: true, order: true, rot: true,
    fields: [PAGE_OPTS, MARGIN_OPTS, QUALITY_OPTS], run: imagesToPdf},
  {id: 'png-to-pdf', cat: 'pdf', icon: 'image', name: 'PNG to PDF', desc: 'PNG images ko ek PDF mein badlein', exts: ['png'], label: 'PNG', multi: true, order: true, rot: true,
    fields: [PAGE_OPTS, MARGIN_OPTS, QUALITY_OPTS], run: imagesToPdf},
  {id: 'merge-pdf', cat: 'pdf', icon: 'merge', name: 'Merge PDF', desc: 'Kai PDFs ko ek file mein jodein, aap ke order mein', ...PDF_IN, multi: true, min: 2, order: true, fields: [],
    run: async ctx => {
      const out = await PDFLib.PDFDocument.create();
      for (let i = 0; i < ctx.files.length; i++) {
        ctx.progress(i / ctx.files.length, `File ${i + 1} / ${ctx.files.length}`);
        let src; try { src = await plLoad(await ctx.files[i].file.arrayBuffer()); } catch (e) { fail(`"${ctx.files[i].name}": ${e.message}`); }
        (await out.copyPages(src, src.getPageIndices())).forEach(p => out.addPage(p));
      }
      return [{blob: pdfBlob(await out.save()), name: `NEXORA_merged_${stamp()}.pdf`}];
    }},
  {id: 'split-pdf', cat: 'pdf', icon: 'split', name: 'Split PDF', desc: 'PDF ko alag alag files mein todein', ...PDF_IN,
    fields: [F.sel('mode', 'Kaise todna hai', ['Har page alag file', 'Apni ranges se (jaise 1-3, 4-6)', 'Har N pages ki ek file'], 0),
      F.txt('ranges', 'Ranges (har range ek file)', '1-3, 4-6', 'Jaise 1-3, 4-6, 7', {when: o => o.mode === 1}),
      F.num('every', 'Har file mein kitne pages', 2, 1, 9999, {when: o => o.mode === 2})],
    run: async ctx => {
      const f = ctx.files[0], src = await plLoad(await f.file.arrayBuffer()), n = src.getPageCount(), o = ctx.o;
      let groups;
      if (o.mode === 0) groups = [...Array(n).keys()].map(i => [i]);
      else if (o.mode === 1) groups = String(o.ranges).split(',').filter(s => s.trim()).map(s => parseRanges(s, n));
      else { const k = Math.max(1, Math.floor(o.every) || 1); groups = []; for (let i = 0; i < n; i += k) groups.push([...Array(Math.min(k, n - i)).keys()].map(j => i + j)); }
      if (!groups.length) fail('Koi range nahi likhi.');
      const outs = [];
      for (let g = 0; g < groups.length; g++) {
        ctx.progress(g / groups.length, `File ${g + 1} / ${groups.length}`);
        const d = await PDFLib.PDFDocument.create();
        (await d.copyPages(src, groups[g])).forEach(p => d.addPage(p));
        const nm = groups[g].length === 1 ? `${base(f.name)}_page${groups[g][0] + 1}.pdf` : `${base(f.name)}_pages${groups[g][0] + 1}-${groups[g][groups[g].length - 1] + 1}.pdf`;
        outs.push({blob: pdfBlob(await d.save()), name: nm});
      }
      return outs;
    }},
  {id: 'rotate-pdf', cat: 'pdf', icon: 'rotate', name: 'Rotate PDF', desc: 'Chune hue pages ko ghumayen', ...PDF_IN, pages: 'select', allDefault: true,
    fields: [F.sel('angle', 'Kitna ghumana hai', ['90° right (clockwise)', '180°', '90° left'], 0)],
    run: async ctx => {
      const f = ctx.files[0], d = await plLoad(await f.file.arrayBuffer()), a = [90, 180, 270][ctx.o.angle];
      for (const i of ctx.sel) { const p = d.getPage(i); p.setRotation(PDFLib.degrees((p.getRotation().angle + a) % 360)); }
      return [{blob: pdfBlob(await d.save()), name: `${base(f.name)}_rotated.pdf`}];
    }},
  {id: 'delete-pages', cat: 'pdf', icon: 'trash', name: 'Delete PDF pages', desc: 'PDF se faltu pages hata dein', ...PDF_IN, pages: 'select', fields: [],
    run: async ctx => {
      const f = ctx.files[0], d = await plLoad(await f.file.arrayBuffer());
      if (ctx.sel.length >= d.getPageCount()) fail('Sab pages delete nahi ho sakte. Kam az kam ek page rehna chahiye.');
      [...ctx.sel].sort((a, b) => b - a).forEach(i => d.removePage(i));
      return [{blob: pdfBlob(await d.save()), name: `${base(f.name)}_edited.pdf`}];
    }},
  {id: 'extract-pages', cat: 'pdf', icon: 'extract', name: 'Extract PDF pages', desc: 'Chune hue pages ki nayi PDF banayein', ...PDF_IN, pages: 'select',
    fields: [F.chk('each', 'Har page alag file mein', false)],
    run: async ctx => {
      const f = ctx.files[0], src = await plLoad(await f.file.arrayBuffer()), sel = [...ctx.sel].sort((a, b) => a - b);
      const groups = ctx.o.each ? sel.map(i => [i]) : [sel], outs = [];
      for (const g of groups) {
        const d = await PDFLib.PDFDocument.create();
        (await d.copyPages(src, g)).forEach(p => d.addPage(p));
        outs.push({blob: pdfBlob(await d.save()), name: g.length === 1 ? `${base(f.name)}_page${g[0] + 1}.pdf` : `${base(f.name)}_extract.pdf`});
      }
      return outs;
    }},
  {id: 'reorder-pages', cat: 'pdf', icon: 'order', name: 'Reorder PDF pages', desc: 'Pages ki tarteeb badlein', ...PDF_IN, pages: 'order', fields: [],
    run: async ctx => {
      const f = ctx.files[0], src = await plLoad(await f.file.arrayBuffer()), d = await PDFLib.PDFDocument.create();
      (await d.copyPages(src, ctx.order)).forEach(p => d.addPage(p));
      return [{blob: pdfBlob(await d.save()), name: `${base(f.name)}_reordered.pdf`}];
    }},
  {id: 'watermark-pdf', cat: 'pdf', icon: 'drop', name: 'Add watermark', desc: 'Har page par text ya image watermark lagayen', ...PDF_IN,
    fields: [F.sel('kind', 'Watermark', ['Text', 'Image'], 0),
      F.txt('text', 'Text', 'CONFIDENTIAL', 'Watermark text', {when: o => o.kind === 0}),
      F.file('wimg', 'Watermark image (PNG/JPG)', 'image/*', {when: o => o.kind === 1}),
      F.rng('size', 'Text size', 60, 16, 140, ' pt', {when: o => o.kind === 0}),
      F.rng('scale', 'Image size (page ki chaurai ka)', 40, 10, 90, '%', {when: o => o.kind === 1}),
      F.sel('pos', 'Jagah', ['Beech mein, tircha', 'Beech mein', 'Upar', 'Neeche'], 0),
      F.sel('color', 'Rang', ['Grey', 'Black', 'Light grey'], 0, {when: o => o.kind === 0}),
      F.rng('op', 'Opacity', 25, 5, 100, '%')],
    run: async ctx => {
      const f = ctx.files[0], d = await plLoad(await f.file.arrayBuffer()), o = ctx.o, op = o.op / 100;
      let font, img, text = String(o.text || '').trim();
      if (o.kind === 0) {
        if (!text) fail('Watermark ka text likhein.');
        font = await d.embedFont(PDFLib.StandardFonts.HelveticaBold);
        try { font.encodeText(text); } catch (e) { fail('Watermark text mein sirf English/Roman harf, numbers aur aam nishan istemal karein (Urdu/Hindi script abhi support nahi).'); }
      } else {
        if (!o.wimg) fail('Watermark ke liye image chunein.');
        const c = draw(await decodeImage(o.wimg));
        img = await d.embedPng(new Uint8Array(await (await encode(c, 'png')).arrayBuffer()));
      }
      const col = [PDFLib.rgb(.5, .5, .5), PDFLib.rgb(0, 0, 0), PDFLib.rgb(.75, .75, .75)][o.color || 0];
      const pages = d.getPages();
      pages.forEach((p, i) => {
        ctx.progress(i / pages.length, `Page ${i + 1} / ${pages.length}`);
        const {width: W, height: H} = p.getSize(), diag = o.pos === 0;
        if (font) {
          const size = o.size, tw = font.widthOfTextAtSize(text, size), th = font.heightAtSize(size) * .7;
          const ang = diag ? Math.atan2(H, W) : 0, cs = Math.cos(ang), sn = Math.sin(ang);
          const cx = W / 2, cy = o.pos === 2 ? H - 40 - th : o.pos === 3 ? 40 : H / 2;
          const x = cx - (tw / 2 * cs - th / 2 * sn), y = cy - (tw / 2 * sn + th / 2 * cs);
          p.drawText(text, {x, y, size, font, color: col, opacity: op, rotate: PDFLib.degrees(ang * 180 / Math.PI)});
        } else {
          const w = W * o.scale / 100, h = w * img.height / img.width;
          const y = o.pos === 2 ? H - 30 - h : o.pos === 3 ? 30 : (H - h) / 2;
          p.drawImage(img, {x: (W - w) / 2, y, width: w, height: h, opacity: op});
        }
      });
      return [{blob: pdfBlob(await d.save()), name: `${base(f.name)}_watermark.pdf`}];
    }},
  {id: 'page-numbers', cat: 'pdf', icon: 'hash', name: 'Add page numbers', desc: 'Har page par number lagayen', ...PDF_IN,
    fields: [F.sel('pos', 'Jagah', ['Neeche beech mein', 'Neeche daayen', 'Neeche baayen', 'Upar beech mein', 'Upar daayen', 'Upar baayen'], 0),
      F.sel('fmt', 'Format', ['1', 'Page 1', 'Page 1 of 10', '1 / 10'], 0),
      F.num('start', 'Pehla number', 1, 0, 99999), F.rng('size', 'Size', 11, 7, 28, ' pt'),
      F.chk('skip', 'Pehle page (cover) par number na lagayen', false)],
    run: async ctx => {
      const f = ctx.files[0], d = await plLoad(await f.file.arrayBuffer()), o = ctx.o;
      const font = await d.embedFont(PDFLib.StandardFonts.Helvetica), pages = d.getPages();
      const count = pages.length - (o.skip ? 1 : 0), start = Math.floor(o.start) || 0, last = start + count - 1;
      pages.forEach((p, i) => {
        if (o.skip && i === 0) return;
        const n = start + i - (o.skip ? 1 : 0);
        const t = [`${n}`, `Page ${n}`, `Page ${n} of ${last}`, `${n} / ${last}`][o.fmt];
        const {width: W, height: H} = p.getSize(), tw = font.widthOfTextAtSize(t, o.size), m = 28;
        const col = o.pos % 3, top = o.pos >= 3;
        const x = col === 0 ? (W - tw) / 2 : col === 1 ? W - m - tw : m;
        p.drawText(t, {x, y: top ? H - m - o.size : m, size: o.size, font, color: PDFLib.rgb(0, 0, 0)});
      });
      return [{blob: pdfBlob(await d.save()), name: `${base(f.name)}_numbered.pdf`}];
    }},
  {id: 'pdf-to-jpg', cat: 'pdf', icon: 'image', name: 'PDF to JPG', desc: 'Har PDF page ko JPG image banayein', ...PDF_IN,
    fields: [DPI, F.rng('q', 'JPG quality', 85, 40, 100, '%'), PAGESTR], run: ctx => pdfToImages(ctx, 'jpg')},
  {id: 'pdf-to-png', cat: 'pdf', icon: 'image', name: 'PDF to PNG', desc: 'Har PDF page ko PNG image banayein', ...PDF_IN,
    fields: [DPI, PAGESTR], run: ctx => pdfToImages(ctx, 'png')},
  {id: 'pdf-to-text', cat: 'pdf', icon: 'text', name: 'Extract text from PDF', desc: 'PDF ka text nikaal kar TXT file banayein', ...PDF_IN,
    fields: [F.chk('marks', 'Har page ke shuru mein "Page 1" likhein', true)],
    run: async ctx => {
      const f = ctx.files[0], doc = await pjLoad(new Uint8Array(await f.file.arrayBuffer())), n = doc.numPages; let out = '', chars = 0;
      for (let i = 1; i <= n; i++) {
        ctx.progress((i - 1) / n, `Page ${i} / ${n}`);
        const tc = await (await doc.getPage(i)).getTextContent();
        let t = ''; for (const it of tc.items) { t += it.str; if (it.hasEOL) t += '\n'; }
        chars += t.trim().length;
        out += (ctx.o.marks ? `--- Page ${i} ---\n` : '') + t.trim() + '\n\n';
      }
      doc.destroy();
      const note = chars ? '' : 'Is PDF mein text nahi mila. Shayad yeh scan ki hui (photo wali) PDF hai; us ke liye OCR tool agle marhale mein aayega.';
      return {outs: [{blob: new Blob([out], {type: 'text/plain;charset=utf-8'}), name: `${base(f.name)}.txt`}], text: out, note};
    }},
  {id: 'pdf-metadata', cat: 'pdf', icon: 'info', name: 'PDF metadata viewer', desc: 'PDF ki maloomat dekhein: title, author, pages, size', ...PDF_IN, fields: [], btn: 'Show metadata',
    run: async ctx => {
      const f = ctx.files[0], bytes = new Uint8Array(await f.file.arrayBuffer()), doc = await pjLoad(bytes);
      const {info} = await doc.getMetadata(), p1 = (await doc.getPage(1)).getViewport({scale: 1});
      const dt = s => { let d = null; try { d = pdfjsLib.PDFDateString.toDateObject(s); } catch (e) {} return d ? d.toLocaleString(undefined, {day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit'}) : (s || ''); };
      const rows = [['File name', f.name], ['File size', human(f.file.size)], ['Pages', doc.numPages],
        ['Page size (page 1)', `${Math.round(p1.width / 72 * 25.4)} × ${Math.round(p1.height / 72 * 25.4)} mm`],
        ['PDF version', info.PDFFormatVersion], ['Title', info.Title], ['Author', info.Author], ['Subject', info.Subject], ['Keywords', info.Keywords],
        ['Creator (app)', info.Creator], ['Producer', info.Producer], ['Created', dt(info.CreationDate)], ['Modified', dt(info.ModDate)],
        ['Encrypted', info.EncryptFilterName ? 'Haan' : 'Nahi'], ['Form fields', info.IsAcroFormPresent ? 'Haan' : 'Nahi'], ['Fast web view', info.IsLinearized ? 'Haan' : 'Nahi']]
        .map(([k, v]) => [k, v === undefined || v === null || v === '' ? '—' : String(v)]);
      doc.destroy();
      const txt = rows.map(([k, v]) => `${k}: ${v}`).join('\n') + '\n';
      return {outs: [{blob: new Blob([txt], {type: 'text/plain;charset=utf-8'}), name: `${base(f.name)}_metadata.txt`}], table: rows, title: 'Metadata ready'};
    }},
  // ---------------------------------------------------------------- Image
  imgConv('jpg-to-png', 'JPG to PNG', ['jpg', 'jpeg'], 'JPG', 'png', 'JPG photos ko PNG mein badlein'),
  imgConv('png-to-jpg', 'PNG to JPG', ['png'], 'PNG', 'jpg', 'PNG ko JPG mein badlein (transparent hissa safed ho jayega)'),
  imgConv('jpg-to-webp', 'JPG to WEBP', ['jpg', 'jpeg'], 'JPG', 'webp', 'JPG ko halki WEBP image banayein'),
  imgConv('png-to-webp', 'PNG to WEBP', ['png'], 'PNG', 'webp', 'PNG ko halki WEBP image banayein'),
  imgConv('webp-to-jpg', 'WEBP to JPG', ['webp'], 'WEBP', 'jpg', 'WEBP ko JPG mein badlein'),
  imgConv('webp-to-png', 'WEBP to PNG', ['webp'], 'WEBP', 'png', 'WEBP ko PNG mein badlein'),
  {id: 'image-converter', cat: 'image', icon: 'swap', name: 'Image format converter', desc: 'Kisi bhi image ko JPG, PNG, WEBP ya BMP banayein', exts: IMG_EXTS, label: IMG_LABEL, multi: true,
    fields: [F.sel('fmt', 'Naya format', ['JPG', 'PNG', 'WEBP', 'BMP'], 0), F.rng('q', 'Quality', 90, 40, 100, '%', {when: o => o.fmt === 0 || o.fmt === 2})],
    run: ctx => perImage(ctx, async (src, f) => { const fmt = ['jpg', 'png', 'webp', 'bmp'][ctx.o.fmt]; return {blob: await encode(draw(src, {bg: bgFor(fmt)}), fmt, ctx.o.q / 100), name: outName(f.name, '', fmt)}; })},
  {id: 'image-compressor', cat: 'image', icon: 'compress', name: 'Image compressor', desc: 'Image ka size (KB/MB) kam karein', exts: IMG_EXTS, label: IMG_LABEL, multi: true,
    fields: [F.sel('fmt', 'Output format', ['JPG', 'WEBP'], 0), F.rng('q', 'Quality (kam = chhoti file)', 70, 10, 95, '%'),
      F.sel('max', 'Sab se lambi side zyada se zyada', ['Size na badlein', '3840 px', '2560 px', '1920 px', '1280 px', '1024 px', '800 px'], 3)],
    run: ctx => perImage(ctx, async (src, f) => {
      const fmt = ['jpg', 'webp'][ctx.o.fmt], lim = [0, 3840, 2560, 1920, 1280, 1024, 800][ctx.o.max];
      const [W, H] = dims(src), s = lim ? Math.min(1, lim / Math.max(W, H)) : 1;
      const blob = await encode(draw(src, {w: W * s, h: H * s, bg: '#ffffff'}), fmt, ctx.o.q / 100);
      return {blob, name: outName(f.name, '_compressed', fmt), note: blob.size >= f.file.size ? 'Original se chhoti nahi hui; quality kam kar ke try karein' : `${Math.round(100 - blob.size / f.file.size * 100)}% chhoti`};
    })},
  {id: 'image-resizer', cat: 'image', icon: 'resize', name: 'Image resizer', desc: 'Image ki lambai-chaurai (pixels) badlein', exts: IMG_EXTS, label: IMG_LABEL, multi: true,
    fields: [F.sel('mode', 'Kaise', ['Percentage se', 'Pixels mein (width × height)'], 0),
      F.rng('pct', 'Naya size', 50, 5, 200, '%', {when: o => o.mode === 0}),
      F.num('w', 'Width (px)', 1280, 1, 20000, {when: o => o.mode === 1}), F.num('h', 'Height (px)', 720, 1, 20000, {when: o => o.mode === 1}),
      F.chk('keep', 'Aspect ratio barqarar rakhein (width ke hisaab se)', true, {when: o => o.mode === 1})],
    run: ctx => perImage(ctx, async (src, f) => {
      const [W, H] = dims(src), o = ctx.o; let w, h;
      if (o.mode === 0) { w = W * o.pct / 100; h = H * o.pct / 100; }
      else { w = +o.w || W; h = o.keep ? w * H / W : (+o.h || H); }
      if (w * h > 1e8) fail('Itna bada size nahi ban sakta. Chhota size chunein.');
      const fmt = keepFmt(f.name);
      return {blob: await encode(draw(src, {w, h, bg: bgFor(fmt)}), fmt, .92), name: outName(f.name, `_${Math.round(w)}x${Math.round(h)}`, fmt)};
    })},
  {id: 'image-cropper', cat: 'image', icon: 'crop', name: 'Image cropper', desc: 'Image ka zaroori hissa kaat kar rakhein', exts: IMG_EXTS, label: IMG_LABEL, crop: true,
    fields: [F.sel('aspect', 'Shape', ['Free', '1:1 (square)', '4:3', '3:4', '16:9', '9:16'], 0)],
    run: async ctx => {
      const f = ctx.files[0], src = await decodeImage(f.file), fmt = keepFmt(f.name), r = ctx.crop;
      const blob = await encode(draw(src, {crop: r, bg: bgFor(fmt)}), fmt, .92);
      return [{blob, name: outName(f.name, '_cropped', fmt), thumb: true}];
    }},
  {id: 'image-rotator', cat: 'image', icon: 'rotate', name: 'Image rotator', desc: 'Images ko ghumayen ya ulta (flip) karein', exts: IMG_EXTS, label: IMG_LABEL, multi: true,
    fields: [F.sel('angle', 'Ghumayen', ['90° right', '180°', '90° left', 'Na ghumayen'], 0), F.sel('flip', 'Flip', ['Nahi', 'Horizontal (aaina)', 'Vertical'], 0)],
    run: ctx => perImage(ctx, async (src, f) => {
      const fmt = keepFmt(f.name), o = ctx.o;
      return {blob: await encode(draw(src, {rot: [90, 180, 270, 0][o.angle], flipH: o.flip === 1, flipV: o.flip === 2, bg: bgFor(fmt)}), fmt, .92), name: outName(f.name, '_rotated', fmt)};
    })},
];
const TOOL = Object.fromEntries(TOOLS.map(t => [t.id, t]));
const CATS = [['pdf', 'PDF tools'], ['image', 'Image tools']];
const POPULAR = ['image-to-pdf', 'merge-pdf', 'split-pdf', 'pdf-to-jpg', 'image-compressor', 'jpg-to-png'];

async function imagesToPdf(ctx) {
  const o = ctx.o, MARG = [0, 18, 36], MAXPX = [2400, 1600, 1100], JQ = [.9, .78, .62], pages = [], n = ctx.files.length;
  for (let k = 0; k < n; k++) {
    ctx.progress(k / n, `Page ${k + 1} / ${n}`);
    const it = ctx.files[k], src = await decodeImage(it.file), [W, H] = dims(src), s = Math.min(1, MAXPX[o.quality] / Math.max(W, H));
    const c = draw(src, {w: W * s, h: H * s, rot: it.rot, bg: '#ffffff'}); if (src.close) src.close();
    const blob = await encode(c, 'jpg', JQ[o.quality]), w = c.width, h = c.height, m = MARG[o.margin], land = w > h;
    let pw, ph;
    if (o.page === 0) { pw = land ? 842 : 595; ph = land ? 595 : 842; } else if (o.page === 1) { pw = 595; ph = 842; }
    else if (o.page === 2) { pw = land ? 792 : 612; ph = land ? 612 : 792; } else { const q = 842 / Math.max(w, h); pw = w * q + 2 * m; ph = h * q + 2 * m; }
    const sc = Math.min((pw - 2 * m) / w, (ph - 2 * m) / h), dw = w * sc, dh = h * sc;
    pages.push({jpg: new Uint8Array(await blob.arrayBuffer()), w, h, pw, ph, dw, dh, x: (pw - dw) / 2, y: (ph - dh) / 2});
  }
  return [{blob: buildImagePdf(pages), name: `NEXORA_${stamp()}.pdf`}];
}
async function pdfToImages(ctx, fmt) {
  const f = ctx.files[0], doc = await pjLoad(new Uint8Array(await f.file.arrayBuffer())), n = doc.numPages;
  const idx = String(ctx.o.pages || '').trim() ? parseRanges(ctx.o.pages, n) : [...Array(n).keys()];
  const scale = DPI_V[ctx.o.dpi] / 72, outs = [];
  for (let k = 0; k < idx.length; k++) {
    ctx.progress(k / idx.length, `Page ${idx[k] + 1} (${k + 1} / ${idx.length})`);
    const c = await renderPage(doc, idx[k], scale, '#ffffff');
    outs.push({blob: await encode(c, fmt, (ctx.o.q || 85) / 100), name: `${base(f.name)}_page${idx[k] + 1}.${fmt}`, thumb: true});
    c.width = c.height = 0;
  }
  doc.destroy();
  return outs;
}

// ----------------------------------------------------------- tool options
function optKey(t, fld) { return fld.g ? fld.k : `o_${t.id}_${fld.k}`; }
function loadOpts(t) {
  const o = {};
  for (const fld of t.fields) {
    let v = fld.type === 'file' ? null : recall(optKey(t, fld));
    if (fld.type === 'sel') { v = parseInt(v); o[fld.k] = v >= 0 && v < fld.opts.length ? v : fld.def; }
    else if (fld.type === 'num' || fld.type === 'rng') { v = parseFloat(v); o[fld.k] = isFinite(v) ? v : fld.def; }
    else if (fld.type === 'chk') o[fld.k] = v === null ? fld.def : v === '1';
    else if (fld.type === 'txt') o[fld.k] = v ?? fld.def;
    else o[fld.k] = null;
  }
  return o;
}
function renderOpts(el, t, o, onChange) {
  const vis = t.fields.filter(f => !f.when || f.when(o));
  if (!vis.length) { el.innerHTML = '<div class="opt"><span>Is tool mein koi option nahi. Seedha Convert dabayen.</span></div>'; return; }
  el.innerHTML = vis.map(f => {
    const id = `f_${el.id}_${t.id}_${f.k}`;
    if (f.type === 'sel') return `<label class="opt" for="${id}"><span>${esc(f.label)}</span><select id="${id}" data-k="${f.k}">${f.opts.map((x, i) => `<option value="${i}"${i === o[f.k] ? ' selected' : ''}>${esc(x)}</option>`).join('')}</select></label>`;
    if (f.type === 'rng') return `<label class="opt" for="${id}"><span>${esc(f.label)}<b>${o[f.k]}${f.unit || ''}</b></span><input type="range" id="${id}" data-k="${f.k}" min="${f.min}" max="${f.max}" value="${o[f.k]}"></label>`;
    if (f.type === 'num') return `<label class="opt" for="${id}"><span>${esc(f.label)}</span><input type="number" inputmode="numeric" id="${id}" data-k="${f.k}" min="${f.min}" max="${f.max}" value="${o[f.k]}"></label>`;
    if (f.type === 'txt') return `<label class="opt" for="${id}"><span>${esc(f.label)}</span><input type="text" id="${id}" data-k="${f.k}" value="${esc(o[f.k])}" placeholder="${esc(f.ph || '')}"></label>`;
    if (f.type === 'chk') return `<label class="opt ck" for="${id}"><input type="checkbox" id="${id}" data-k="${f.k}"${o[f.k] ? ' checked' : ''}><span>${esc(f.label)}</span></label>`;
    return `<div class="opt"><span>${esc(f.label)}</span><div style="display:flex;gap:8px;align-items:center"><button class="btn sec sm" data-file="${f.k}">${ic('image')}Image chunein</button><small class="mut" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${o[f.k] ? esc(o[f.k].name) : 'Koi image nahi'}</small></div></div>`;
  }).join('');
  el.oninput = el.onchange = e => {
    const k = e.target.dataset && e.target.dataset.k; if (!k) return;
    const f = t.fields.find(x => x.k === k), tg = e.target;
    const v = f.type === 'chk' ? tg.checked : f.type === 'txt' ? tg.value : f.type === 'sel' ? parseInt(tg.value) : parseFloat(tg.value);
    if (f.type !== 'txt' && f.type !== 'chk' && !isFinite(v)) return;
    o[k] = v; store(optKey(t, f), f.type === 'chk' ? (v ? '1' : '0') : String(v));
    if (f.type === 'rng') { const b = tg.closest('.opt').querySelector('b'); if (b) b.textContent = v + (f.unit || ''); }
    if (e.type === 'change' && (f.type === 'sel' || f.type === 'chk')) renderOpts(el, t, o, onChange);
    onChange && onChange(k);
  };
  el.onclick = e => {
    const b = e.target.closest('[data-file]'); if (!b) return;
    const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*';
    inp.onchange = () => { if (inp.files[0]) { o[b.dataset.file] = inp.files[0]; renderOpts(el, t, o, onChange); } };
    inp.click();
  };
}

// -------------------------------------------------------- history / files
const blobs = {};
const hist = () => { try { return JSON.parse(recall('history') || '[]'); } catch (e) { return []; } };
const setHist = h => store('history', JSON.stringify(h.slice(0, 60)));
if (AND && !recall('migrated')) {      // carry over settings and "My files" from NEXORA 2.0
  try {
    const L = JSON.parse(AND.legacy() || '{}');
    ['page', 'margin', 'quality'].forEach(k => { if (L[k] != null && recall(k) === null) store(k, String(L[k])); });
    if (L.history && L.history.length) setHist([...hist(), ...L.history.map(e => ({id: 'v2_' + e.time, name: e.name, size: e.size, time: e.time, uri: e.uri, tool: 'Image to PDF'}))]);
  } catch (e) {}
  store('migrated', '1');
}
function addHist(e) { setHist([e, ...hist().filter(x => x.id !== e.id)]); }
function patchHist(id, patch) { setHist(hist().map(x => x.id === id ? {...x, ...patch} : x)); }
function fileRow(e, rm) {
  const when = new Date(e.time).toLocaleString(undefined, {day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit'});
  const has = !!blobs[e.id], can = AND && e.uri;
  const acts = (can ? `<button class="ib" data-a="open" aria-label="Open">${ic('open')}</button><button class="ib" data-a="share" aria-label="Share">${ic('share')}</button>` : '')
    + (!can && has ? `<button class="ib" data-a="dl" aria-label="Download ${esc(e.name)}">${ic('download')}</button>` : '')
    + (rm ? `<button class="ib" data-a="rm" aria-label="Remove from list">${ic('close')}</button>` : '');
  const status = can ? '' : has ? (AND ? ' · abhi save nahi hui' : '') : ' · dobara banana hoga';
  return `<div class="card file" data-id="${esc(e.id)}"><span class="tile" style="width:44px;height:44px">${ic(e.name.endsWith('.pdf') ? 'doc' : 'image')}</span><div class="t"><b>${esc(e.name)}</b><small>${esc(when)} · ${human(e.size)}${esc(e.tool ? ' · ' + e.tool : '')}${status}</small></div>${acts}</div>`;
}
function renderFiles() {
  const h = hist();
  $('recentWrap').hidden = !h.length; $('recent').innerHTML = h.slice(0, 3).map(e => fileRow(e, false)).join('');
  $('filesP').textContent = AND ? 'Is app se bani aur save ki hui files. List se hatane par asal file delete nahi hoti.'
    : 'Is browser mein bani files. Page band karne ke baad file dobara download karne ke liye usay phir se banana hoga.';
  $('allFiles').innerHTML = h.length ? h.map(e => fileRow(e, true)).join('')
    : `<div class="card empty"><span class="tile" style="width:56px;height:56px">${ic('files')}</span><h2>Abhi koi file nahi bani</h2><p class="mut">Jo file aap banayenge woh yahan nazar aayegi.</p><a class="btn pri" href="#tools" style="margin-top:8px">${ic('tools')}Tools dekhein</a></div>`;
}
document.addEventListener('click', e => {
  const b = e.target.closest('.file[data-id] [data-a]'); if (!b) return;
  const id = b.closest('.file').dataset.id, en = hist().find(x => x.id === id);
  if (b.dataset.a === 'rm') { setHist(hist().filter(x => x.id !== id)); renderFiles(); toast('List se hata di (file delete nahi hui)'); }
  else if (b.dataset.a === 'dl' && blobs[id]) save(blobs[id], null);
  else if (en && b.dataset.a === 'open') { if (!AND.open(en.uri, MIME[extOf(en.name)] || '*/*')) toast('File nahi mili, shayad delete ya move ho gayi hai'); }
  else if (en && b.dataset.a === 'share') AND.share(en.uri, MIME[extOf(en.name)] || '*/*');
});

// ------------------------------------------------------------------ saving
const saveWaits = {};
window.__nxSaved = (id, status, uri) => { const w = saveWaits[id]; if (w) { delete saveWaits[id]; w({status, uri}); } };
function b64(u8) { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); }
async function androidSave(blob, name) {
  const id = AND.saveBegin(name, blob.type || MIME[extOf(name)] || 'application/octet-stream');
  const u8 = new Uint8Array(await blob.arrayBuffer()), CH = 3 * 256 * 1024;
  for (let i = 0; i < u8.length; i += CH) AND.saveChunk(id, b64(u8.subarray(i, i + CH)));
  return new Promise(r => { saveWaits[id] = r; AND.saveEnd(id); });
}
const dlP = (!AND && window.claude && window.claude.use) ? Promise.resolve(window.claude.use('downloads')).catch(() => null) : Promise.resolve(null);
const within = (p, ms) => Promise.race([p, new Promise(r => setTimeout(() => r(null), ms))]);
function direct(blob, name, msg) {
  const u = URL.createObjectURL(blob), a = document.createElement('a'); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  if (msg) { msg.textContent = 'Download shuru ho gaya. Agar file nahi aayi to '; const l = document.createElement('a'); l.href = u; l.download = name; l.textContent = 'yahan dabayen'; msg.append(l, '.'); }
}
/** Save one output. Returns {status:'saved'|'cancelled'|'error', uri?}. */
async function save(out, msg) {
  const {blob, name} = out;
  if (msg) msg.textContent = 'Save ho rahi hai…';
  if (AND) {
    const r = await androidSave(blob, name);
    if (msg) msg.textContent = r.status === 'saved' ? 'Save ho gayi ✓' : r.status === 'cancelled' ? 'Save cancel kar di gayi.' : 'Save nahi ho saki. Dobara try karein.';
    if (r.status === 'saved' && out.hid) patchHist(out.hid, {uri: r.uri});
    return r;
  }
  const dl = await within(dlP, 4000);
  if (!dl) { direct(blob, name, msg); return {status: 'saved'}; }
  try { await dl.save({filename: name, data: blob}); if (msg) msg.textContent = 'Save ho gayi ✓ (Downloads folder mein dekhein)'; return {status: 'saved'}; }
  catch (e) {
    const c = e && e.code;
    if (c === 'declined') { if (msg) msg.textContent = 'Save cancel kar di gayi. Dobara dabayen.'; return {status: 'cancelled'}; }
    if (c === 'rate_limited') { if (msg) msg.textContent = 'Thora ruk kar dobara dabayen.'; return {status: 'error'}; }
    if (c === 'host_unavailable') { if (msg) msg.textContent = 'Is app ke andar file save nahi hoti. Yeh link browser mein khol kar save karein.'; return {status: 'error'}; }
    direct(blob, name, msg); return {status: 'saved'};
  }
}

// ------------------------------------------------------------------- nav
const NAV = [['home', 'home', 'Home'], ['tools', 'tools', 'All tools'], ['files', 'files', 'My files'], ['options', 'prefs', 'Settings']];
document.querySelectorAll('nav').forEach(n => n.innerHTML = NAV.map(([h, i, l]) => `<a href="#${h}" data-r="${h}">${ic(i)}<span>${l}</span></a>`).join(''));
const toolCard = t => `<a class="card tool" href="#${t.id}"><span class="tile">${ic(t.icon)}</span><span><b>${esc(t.name)}</b><span>${esc(t.desc)}</span></span>${ic('chevron')}</a>`;
$('popular').innerHTML = POPULAR.map(id => toolCard(TOOL[id])).join('');
$('toolsCount').textContent = `${TOOLS.length} tools available. Har tool aap ke device par offline chalta hai.`;
function renderCats() {
  const q = $('q').value.trim().toLowerCase();
  const html = CATS.map(([c, label]) => {
    const ts = TOOLS.filter(t => t.cat === c && (!q || (t.name + ' ' + t.desc + ' ' + t.id).toLowerCase().includes(q)));
    return ts.length ? `<div class="lbl">${label} (${ts.length})</div><div class="grid">${ts.map(toolCard).join('')}</div>` : '';
  }).join('');
  $('toolCats').innerHTML = html || `<p class="mut" style="margin-top:22px">"${esc(q)}" se koi tool nahi mila.</p>`;
}
$('q').oninput = renderCats; renderCats();
$('ver').textContent = 'Version ' + (AND ? AND.version() : '3.0') + (AND ? ' (Android)' : ' (web)');
const defT = TOOL['image-to-pdf'];
renderOpts($('defOpts'), defT, loadOpts(defT));

// ----------------------------------------------------------------- state
let cur = null, opts = {}, files = [], uid = 0, busy = false, stage = 'edit', result = null;
let pg = {doc: null, n: 0, sel: new Set(), order: [], thumbs: [], token: 0};
let crop = null;

function route() {
  let v = location.hash.slice(1);
  if (busy) { if (v !== cur) { history.replaceState(null, '', '#' + cur); toast('Conversion chal rahi hai, thora intezar karein…'); } return; }
  const isTool = !!TOOL[v];
  if (!isTool && !['home', 'tools', 'files', 'options'].includes(v)) v = 'home';
  ['home', 'tools', 'files', 'options'].forEach(x => $('v-' + x).hidden = x !== v);
  $('v-tool').hidden = !isTool;
  document.querySelectorAll('nav a').forEach(a => a.toggleAttribute('aria-current', a.dataset.r === v || (isTool && a.dataset.r === 'tools')));
  if (v === 'home' || v === 'files') renderFiles();
  if (v === 'options') renderOpts($('defOpts'), defT, loadOpts(defT));
  if (isTool && v !== cur) openTool(v);
  else if (isTool && stage === 'done' && !result) showStage('edit');
  if (!isTool) cur = null;
  scrollTo({top: 0});
}
addEventListener('hashchange', route);

function openTool(id) {
  const t = TOOL[id]; cur = id; opts = loadOpts(t); files = []; result = null; crop = null; resetPages();
  $('tTitle').textContent = t.name; $('tDesc').textContent = t.desc;
  $('dropH').textContent = t.multi ? 'Files select karein' : 'File select karein';
  $('dropP').textContent = t.multi ? (t.order ? 'Yahan drag karein ya browse karein. Jis order mein list hogi, usi order mein kaam hoga.' : 'Yahan drag karein ya browse karein. Ek saath kai files chun sakte hain.') : 'Yahan drag karein ya browse karein.';
  $('dropB').textContent = t.exts.includes('pdf') ? 'Browse PDF' : (t.multi ? 'Browse images' : 'Browse image');
  $('dropS').textContent = `Supported: ${t.label}`;
  const p = $('pick'); p.accept = t.exts.map(e => '.' + e).join(',') + ',' + [...new Set(t.exts.map(e => MIME[e]).filter(Boolean))].join(','); p.multiple = !!t.multi;
  $('make').querySelector('span').textContent = t.btn || 'Convert now';
  renderOpts($('optCard'), t, opts, k => { if (k === 'aspect') resetCrop(); });
  showStage('edit'); renderTool();
}
function showStage(s) { stage = s; $('tEdit').hidden = s !== 'edit'; $('tProg').hidden = s !== 'prog'; $('tDone').hidden = s !== 'done'; }

function renderTool() {
  const t = TOOL[cur]; if (!t) return;
  const n = files.length;
  $('drop').hidden = n > 0;
  $('fileWrap').hidden = !n;
  $('more').hidden = !t.multi; $('listActs').hidden = !(t.order && n > 1); $('listHint').hidden = !(t.order && n > 1);
  $('moreT').textContent = 'Add more';
  if (!t.multi && n) { $('more').hidden = false; $('moreT').textContent = 'Doosri file'; }
  $('fileHead').textContent = t.id.endsWith('-to-pdf') && t.order ? (n === 1 ? '1 image → 1 page' : `${n} images → ${n} pages`) : (n === 1 ? '1 file' : `${n} files`);
  $('list').innerHTML = files.map((f, i) => {
    const img = f.url ? `<img src="${f.url}" alt="" style="transform:rotate(${f.rot}deg)">` : ic(extOf(f.name) === 'pdf' ? 'doc' : 'image');
    const btns = (t.rot ? `<button class="ib" data-a="rot" aria-label="Rotate">${ic('rotate')}</button>` : '')
      + (t.order ? `<button class="ib" data-a="up" aria-label="Move up" ${i ? '' : 'disabled'}>${ic('up')}</button><button class="ib" data-a="dn" aria-label="Move down" ${i < n - 1 ? '' : 'disabled'}>${ic('down')}</button>` : '')
      + `<button class="ib" data-a="rm" aria-label="Remove">${ic('close')}</button>`;
    return `<li class="card it" data-i="${i}">${t.order ? `<button class="num" data-a="mv" aria-label="Item ${i + 1}: move to another number">${i + 1}</button>` : ''}<div class="th">${img}</div><div class="r"><div class="nm">${esc(f.name)}<br><small>${human(f.file.size)}</small></div><div class="row">${btns}</div></div></li>`;
  }).join('');
  $('pagesWrap').hidden = !(t.pages && n && pg.n);
  $('cropWrap').hidden = !(t.crop && n);
  updateMake();
}
function updateMake() {
  const t = TOOL[cur]; if (!t) return;
  const n = files.length; let ok = n >= (t.min || 1) && !busy, label = t.btn || 'Convert now';
  if (t.pages === 'select') { ok = ok && pg.n > 0 && pg.sel.size > 0; if (pg.n) label += ` (${pg.sel.size} ${pg.sel.size === 1 ? 'page' : 'pages'})`; }
  else if (t.pages === 'order') ok = ok && pg.n > 0;
  else if (t.crop) ok = ok && !!crop;
  else if (n && t.multi) label += ` (${n} ${n === 1 ? 'file' : 'files'})`;
  if (t.min && n && n < t.min) label = `Kam az kam ${t.min} files chunein`;
  $('make').disabled = !ok; $('make').querySelector('span').textContent = label;
}

const accepts = (t, f) => t.exts.includes(extOf(f.name)) || (f.type && t.exts.some(e => MIME[e] === f.type));
function addFiles(list) {
  const t = TOOL[cur]; if (!t || busy) return;
  const all = [...list], ok = all.filter(f => accepts(t, f)), bad = all.length - ok.length;
  if (bad) toast(`${bad} file${bad > 1 ? 's' : ''} chhod di gayi (sirf ${t.label} chalegi)`);
  if (!ok.length) return;
  const isImg = f => IMG_EXTS.includes(extOf(f.name)) || (f.type || '').startsWith('image/');
  const mk = f => ({id: ++uid, file: f, name: f.name, rot: 0, url: isImg(f) ? URL.createObjectURL(f) : null});
  if (t.multi) files.push(...ok.map(mk));
  else { files.forEach(x => x.url && URL.revokeObjectURL(x.url)); files = [mk(ok[0])]; }
  showStage('edit');
  if (t.pages) loadPages(files[0].file); else if (t.crop) loadCrop(files[0]); else renderTool();
}
$('pick').onchange = e => { addFiles(e.target.files); e.target.value = ''; };
$('drop').onclick = () => $('pick').click();
$('drop').onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); $('pick').click(); } };
$('more').onclick = () => $('pick').click();
$('backBtn').onclick = $('doneBack').onclick = () => { location.hash = 'tools'; };
document.addEventListener('click', e => {           // home "Choose images": open picker in the same tap
  const a = e.target.closest('[data-pick]'); if (!a || busy) return;
  const t = TOOL[a.dataset.pick]; const p = $('pick');
  p.accept = t.exts.map(x => '.' + x).join(',') + ',image/*'; p.multiple = !!t.multi;
  if (location.hash.slice(1) !== t.id) { location.hash = t.id; route(); }
  p.click(); e.preventDefault();
}, true);
addEventListener('dragover', e => { if (cur) { e.preventDefault(); $('drop').classList.add('over'); } });
addEventListener('dragleave', e => { if (!e.relatedTarget) $('drop').classList.remove('over'); });
addEventListener('drop', e => { if (!cur) return; e.preventDefault(); $('drop').classList.remove('over'); addFiles(e.dataTransfer.files); });

function moveFile(a, b) { if (busy || b < 0 || b >= files.length) return; const [x] = files.splice(a, 1); files.splice(b, 0, x); renderTool(); }
$('list').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || busy) return;
  const i = +b.closest('li').dataset.i, a = b.dataset.a;
  if (a === 'up') moveFile(i, i - 1); else if (a === 'dn') moveFile(i, i + 1);
  else if (a === 'rm') { const [x] = files.splice(i, 1); if (x.url) URL.revokeObjectURL(x.url); if (!files.length) { resetPages(); crop = null; } renderTool(); }
  else if (a === 'rot') { files[i].rot = (files[i].rot + 90) % 360; const im = b.closest('li').querySelector('img'); if (im) im.style.transform = `rotate(${files[i].rot}deg)`; }
  else if (a === 'mv') dialog(`#${i + 1} ko kis number par le jayen?`, '', {hint: `1 se ${files.length} tak`, val: i + 1, okText: 'Move', yes: v => moveFile(i, Math.max(1, Math.min(files.length, parseInt(v) || i + 1)) - 1)});
});
$('sort').onclick = () => { if (!busy) { files.sort((x, y) => x.name.localeCompare(y.name, undefined, {numeric: true, sensitivity: 'base'})); renderTool(); } };
$('rev').onclick = () => { if (!busy) { files.reverse(); renderTool(); } };
$('clr').onclick = () => { if (!busy && files.length) dialog('Sab files hata dein?', `${files.length} files list se hat jayengi (aap ki asal files delete nahi hongi).`, {okText: 'Haan, clear', yes: () => { files.forEach(x => x.url && URL.revokeObjectURL(x.url)); files = []; renderTool(); }}); };

// ------------------------------------------------------------ page picker
function resetPages() { pg.token++; if (pg.doc) pg.doc.destroy(); pg.thumbs.forEach(u => u && URL.revokeObjectURL(u)); pg = {doc: null, n: 0, sel: new Set(), order: [], thumbs: [], token: pg.token}; $('pgrid').innerHTML = ''; }
async function loadPages(file) {
  resetPages(); renderTool();
  const tok = pg.token;
  try {
    const doc = await pjLoad(new Uint8Array(await file.arrayBuffer()));
    if (tok !== pg.token) { doc.destroy(); return; }
    const t = TOOL[cur];
    pg.doc = doc; pg.n = doc.numPages; pg.order = [...Array(pg.n).keys()];
    if (t.allDefault) pg.order.forEach(i => pg.sel.add(i));
    renderTool(); renderPages();
    for (let i = 0; i < pg.n && tok === pg.token; i++) {
      const c = await renderPage(doc, i, 0.3, '#ffffff');
      const b = await new Promise(r => c.toBlob(r, 'image/jpeg', .7));
      if (tok !== pg.token) return;
      pg.thumbs[i] = URL.createObjectURL(b);
      const pv = $('pgrid').querySelector(`[data-p="${i}"] .pv`); if (pv) pv.innerHTML = `<img src="${pg.thumbs[i]}" alt="Page ${i + 1}">`;
    }
  } catch (e) {
    if (tok !== pg.token) return;
    files = []; renderTool(); dialog('PDF nahi khuli', e instanceof UserError ? e.message : 'PDF khul nahi saki. File kharab hai ya PDF nahi hai.');
  }
}
function renderPages() {
  const t = TOOL[cur]; if (!t || !t.pages) return;
  const ord = t.pages === 'order';
  $('pSelBar').hidden = ord;
  $('pagesLbl').textContent = ord ? `${pg.n} pages · arrows se tarteeb badlein, number dabane se kisi bhi jagah bhejein`
    : `${pg.n} pages · ${pg.sel.size} chune gaye · page par tap kar ke chunein`;
  $('pgrid').innerHTML = (ord ? pg.order : [...Array(pg.n).keys()]).map((p, pos) => {
    const pv = `<div class="pv">${pg.thumbs[p] ? `<img src="${pg.thumbs[p]}" alt="Page ${p + 1}">` : p + 1}</div>`;
    if (ord) return `<div class="pc" data-p="${p}" data-pos="${pos}">${pv}<span>Page ${p + 1}${pos !== p ? ` → ${pos + 1}` : ''}</span><div class="mv"><button class="ib" data-a="l" aria-label="Move left" ${pos ? '' : 'disabled'}>${ic('left')}</button><button class="ib" data-a="to" aria-label="Move to position">${pos + 1}</button><button class="ib" data-a="r" aria-label="Move right" ${pos < pg.n - 1 ? '' : 'disabled'}>${ic('right')}</button></div></div>`;
    return `<div class="pc${pg.sel.has(p) ? ' sel' : ''}" data-p="${p}" role="checkbox" aria-checked="${pg.sel.has(p)}" tabindex="0">${pv}<span>Page ${p + 1}</span><span class="ck">${ic('check')}</span></div>`;
  }).join('');
  updateMake();
}
$('pgrid').addEventListener('click', e => {
  const t = TOOL[cur]; if (!t || busy) return;
  const card = e.target.closest('.pc'); if (!card) return;
  if (t.pages === 'order') {
    const b = e.target.closest('button'); if (!b) return;
    const pos = +card.dataset.pos, mv = to => { const [x] = pg.order.splice(pos, 1); pg.order.splice(to, 0, x); renderPages(); };
    if (b.dataset.a === 'l' && pos > 0) mv(pos - 1);
    else if (b.dataset.a === 'r' && pos < pg.n - 1) mv(pos + 1);
    else if (b.dataset.a === 'to') dialog(`Page ${+card.dataset.p + 1} ko kis jagah le jayen?`, '', {hint: `1 se ${pg.n} tak`, val: pos + 1, okText: 'Move', yes: v => mv(Math.max(1, Math.min(pg.n, parseInt(v) || pos + 1)) - 1)});
  } else {
    const p = +card.dataset.p; pg.sel.has(p) ? pg.sel.delete(p) : pg.sel.add(p);
    card.classList.toggle('sel', pg.sel.has(p)); card.setAttribute('aria-checked', pg.sel.has(p));
    $('pagesLbl').textContent = `${pg.n} pages · ${pg.sel.size} chune gaye · page par tap kar ke chunein`; updateMake();
  }
});
$('pgrid').addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && e.target.classList.contains('pc')) { e.preventDefault(); e.target.click(); } });
$('pAll').onclick = () => { pg.order.forEach(i => pg.sel.add(i)); renderPages(); };
$('pNone').onclick = () => { pg.sel.clear(); renderPages(); };
$('pApply').onclick = () => { try { pg.sel = new Set(parseRanges($('pRange').value, pg.n)); renderPages(); } catch (e) { dialog('Range theek karein', e.message); } };
$('pRange').onkeydown = e => { if (e.key === 'Enter') $('pApply').click(); };

// ------------------------------------------------------------------- crop
const ASPECTS = [0, 1, 4 / 3, 3 / 4, 16 / 9, 9 / 16];
let cropNat = null;
function loadCrop(f) {
  crop = null; renderTool();
  const img = $('cropImg');
  img.onload = () => { cropNat = [img.naturalWidth, img.naturalHeight]; resetCrop(); };
  img.onerror = () => { files = []; renderTool(); dialog('Image nahi khuli', `"${f.name}" yeh device/browser nahi khol saka.`); };
  img.src = f.url;
}
function resetCrop() {
  if (!cropNat) return;
  const [W, H] = cropNat, a = ASPECTS[opts.aspect || 0];
  let w = W * .8, h = H * .8;
  if (a) { if (w / h > a) w = h * a; else h = w / a; }
  crop = {x: (W - w) / 2, y: (H - h) / 2, w, h}; drawCrop(); updateMake();
}
function drawCrop() {
  if (!crop || !cropNat) return;
  const s = $('cropImg').clientWidth / cropNat[0], r = $('crect').style;
  r.left = crop.x * s + 'px'; r.top = crop.y * s + 'px'; r.width = crop.w * s + 'px'; r.height = crop.h * s + 'px';
  $('cropInfo').textContent = `Crop: ${Math.round(crop.w)} × ${Math.round(crop.h)} px (asal image ${cropNat[0]} × ${cropNat[1]} px)`;
}
addEventListener('resize', drawCrop);
(() => {
  let drag = null;
  $('crect').addEventListener('pointerdown', e => {
    if (!crop) return; e.preventDefault();
    drag = {h: e.target.dataset.h || 'move', sx: e.clientX, sy: e.clientY, c: {...crop}, s: $('cropImg').clientWidth / cropNat[0]};
    $('crect').setPointerCapture(e.pointerId);
  });
  $('crect').addEventListener('pointermove', e => {
    if (!drag) return;
    const [W, H] = cropNat, dx = (e.clientX - drag.sx) / drag.s, dy = (e.clientY - drag.sy) / drag.s, c = {...drag.c}, a = ASPECTS[opts.aspect || 0], MIN = 16;
    if (drag.h === 'move') { c.x = Math.min(Math.max(0, c.x + dx), W - c.w); c.y = Math.min(Math.max(0, c.y + dy), H - c.h); }
    else {
      const L = drag.h.includes('w'), T = drag.h.includes('n');
      let x1 = c.x, y1 = c.y, x2 = c.x + c.w, y2 = c.y + c.h;
      if (L) x1 = Math.min(Math.max(0, x1 + dx), x2 - MIN); else x2 = Math.max(Math.min(W, x2 + dx), x1 + MIN);
      if (T) y1 = Math.min(Math.max(0, y1 + dy), y2 - MIN); else y2 = Math.max(Math.min(H, y2 + dy), y1 + MIN);
      let w = x2 - x1, h = y2 - y1;
      if (a) { h = w / a; if (T) y1 = y2 - h; else y2 = y1 + h; if (y1 < 0 || y2 > H) { h = T ? y2 : H - y1; w = h * a; if (L) x1 = x2 - w; } }
      c.x = L ? x2 - w : x1; c.y = T ? y2 - h : y1; c.w = w; c.h = h;
    }
    crop = c; drawCrop();
  });
  const end = () => { drag = null; };
  $('crect').addEventListener('pointerup', end); $('crect').addEventListener('pointercancel', end);
})();

// ----------------------------------------------------------------- convert
function setProg(fr, label) { fr = Math.max(0, Math.min(1, fr)); $('arc').setAttribute('stroke-dashoffset', (540.35 * (1 - fr)).toFixed(1)); $('pct').textContent = Math.round(fr * 100) + '%'; $('progT').textContent = label || ''; }
$('make').onclick = async () => {
  const t = TOOL[cur]; if (!t || busy || $('make').disabled) return;
  busy = true; if (AND) AND.busy(true);
  showStage('prog'); $('progH').textContent = t.name + '…'; setProg(0, ''); scrollTo({top: 0});
  let res, err = null;
  try {
    const ctx = {files: files.slice(), o: {...opts}, sel: [...pg.sel], order: pg.order.slice(), crop: crop && {...crop},
      progress: (fr, label) => setProg(fr, label)};
    res = await t.run(ctx);
    if (Array.isArray(res)) res = {outs: res};
    setProg(1, 'Mukammal');
  } catch (e) {
    err = e instanceof UserError ? e.message : 'Kuch ghalat ho gaya: ' + (e && e.message || e) + '. File check kar ke dobara try karein.';
    if (!(e instanceof UserError)) console.error(e);
  }
  busy = false; if (AND) AND.busy(false);
  if (err) { showStage('edit'); updateMake(); dialog('Conversion nahi ho saki', err, {okText: 'Dobara try karein', noText: 'Close', yes: () => $('make').click()}); return; }
  showDone(t, res);
};

function showDone(t, res) {
  result = res; const outs = res.outs;
  outs.forEach((o, i) => { o.hid = 'f' + Date.now().toString(36) + i; blobs[o.hid] = o; addHist({id: o.hid, name: o.name, size: o.blob.size, time: Date.now(), tool: t.name}); if (o.thumb) o.url = URL.createObjectURL(o.blob); });
  $('doneH').textContent = res.title || (outs.length > 1 ? `${outs.length} files ready!` : 'Your file is ready!');
  const total = outs.reduce((s, o) => s + o.blob.size, 0);
  $('doneP').textContent = res.note || (outs.length > 1 ? `Kul ${human(total)}` : '');
  $('outs').innerHTML = outs.map((o, i) => `<div class="card file" data-o="${i}"><span class="th">${o.url ? `<img src="${o.url}" alt="">` : ic(o.name.endsWith('.pdf') ? 'doc' : 'text')}</span><div class="t"><b>${esc(o.name)}</b><small>${human(o.blob.size)}${o.note ? ' · ' + esc(o.note) : ''}</small><div class="st"></div></div><button class="ib" data-a="save" aria-label="Download ${esc(o.name)}">${ic('download')}</button>${AND ? `<button class="ib" data-a="open" aria-label="Open" hidden>${ic('open')}</button><button class="ib" data-a="share" aria-label="Share" hidden>${ic('share')}</button>` : ''}</div>`).join('');
  let extra = '';
  if (res.text !== undefined) extra = `<div class="head" style="margin-top:14px"><h3>Text preview</h3><button class="btn sec sm" id="copyTxt">${ic('doc')}Copy text</button></div><pre class="pre">${esc(res.text.slice(0, 20000))}${res.text.length > 20000 ? '\n…' : ''}</pre>`;
  if (res.table) extra = `<div class="card tblwrap" style="margin-top:14px"><table class="kv"><tbody>${res.table.map(([k, v]) => `<tr><td>${esc(k)}</td><td>${esc(v)}</td></tr>`).join('')}</tbody></table></div>`;
  $('extra').innerHTML = extra;
  const cp = $('copyTxt'); if (cp) cp.onclick = async () => { try { if (AND) AND.copy(res.text); else await navigator.clipboard.writeText(res.text); toast('Text copy ho gaya'); } catch (e) { toast('Copy nahi ho saka; TXT file download kar lein'); } };
  $('zipAll').hidden = outs.length < 2;
  $('saveMsg').textContent = '';
  showStage('done'); scrollTo({top: 0});
}
$('outs').addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b || !result) return;
  const row = b.closest('[data-o]'), o = result.outs[+row.dataset.o], st = row.querySelector('.st');
  if (b.dataset.a === 'save') {
    const r = await save(o, st);
    if (AND && r.status === 'saved' && r.uri) { o.uri = r.uri; row.querySelectorAll('[data-a=open],[data-a=share]').forEach(x => x.hidden = false); }
  } else if (b.dataset.a === 'open' && o.uri) AND.open(o.uri, o.blob.type || '*/*');
  else if (b.dataset.a === 'share' && o.uri) AND.share(o.uri, o.blob.type || '*/*');
});
$('zipAll').onclick = async () => {
  if (!result) return;
  const seen = {}, data = {};
  for (const o of result.outs) { let n = o.name; while (seen[n]) n = base(n) + '_' + (++seen[o.name]) + '.' + extOf(o.name); seen[n] = 1; data[n] = new Uint8Array(await o.blob.arrayBuffer()); }
  const zip = fflate.zipSync(data, {level: 0});
  const z = {blob: new Blob([zip], {type: MIME.zip}), name: `NEXORA_${cur}_${stamp()}.zip`};
  z.hid = 'f' + Date.now().toString(36) + 'z'; blobs[z.hid] = z; addHist({id: z.hid, name: z.name, size: z.blob.size, time: Date.now(), tool: TOOL[cur].name});
  await save(z, $('saveMsg'));
};
$('again').onclick = () => { const id = cur; cur = null; result = null; openTool(id); scrollTo({top: 0}); };

// ------------------------------------------------------- Android plumbing
window.__nxBack = () => {
  if (busy) { toast('Conversion chal rahi hai, thora intezar karein…'); return 'busy'; }
  if (!$('dlg').hidden) { closeDlg(); return 'back'; }
  const v = location.hash.slice(1);
  if (!v || v === 'home') return 'exit';
  if (TOOL[v] || ['tools', 'files', 'options'].includes(v)) { location.hash = TOOL[v] ? 'tools' : 'home'; return 'back'; }
  location.hash = 'home'; return 'back';
};
window.__nxShared = async () => {        // images shared to the APK from the gallery
  if (!AND || busy) return;
  let list = []; try { list = JSON.parse(AND.sharedFiles() || '[]'); } catch (e) {}
  if (!list.length) return;
  const fs = [];
  for (const s of list) { try { const b = await (await fetch(s.url)).blob(); fs.push(new File([b], s.name, {type: s.type || b.type})); } catch (e) {} }
  if (!fs.length) return;
  const allImg = fs.every(f => IMG_EXTS.includes(extOf(f.name)) || f.type.startsWith('image/'));
  const allPdf = fs.every(f => extOf(f.name) === 'pdf' || f.type === MIME.pdf);
  const target = allImg ? 'image-to-pdf' : allPdf ? (fs.length > 1 ? 'merge-pdf' : 'split-pdf') : null;
  if (!target) { toast('Yeh file type abhi kisi tool mein nahi chalti'); return; }
  if (cur !== target) { location.hash = target; route(); }
  addFiles(fs);
};

if (/[?&]test\b/.test(location.search)) window.__nx = {get result() { return result; }, get stage() { return stage; }, get pg() { return pg; }, get crop() { return crop; }, TOOLS, opts: () => opts};

route();
if (AND) setTimeout(window.__nxShared, 50);
})();
