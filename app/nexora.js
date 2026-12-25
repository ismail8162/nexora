/* NEXORA shared app: runs as the web app and inside the Android APK (WebView).
   All conversion happens on the device. Libraries: pdf-lib, PDF.js, fflate. */
(() => {
'use strict';
const $ = id => document.getElementById(id);
const AND = window.NexoraAndroid || null;   // Android bridge (APK only)
if (AND) document.documentElement.classList.add('android');

// ------------------------------------------------------------ brand assets
const ICONS = {home:'M3 11l9-7 9 7M5 10v10h5v-6h4v6h5V10',tools:'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',files:'M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5',prefs:'M3 7h11M18 7h3M16 4v6M3 17h3M10 17h11M8 14v6',back:'M15 5l-7 7 7 7',upload:'M12 16V4M7 9l5-5 5 5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3',download:'M12 4v12M7 11l5 5 5-5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3',image:'M4 5h16v14H4zM4 16l5-5 4 4 2-2 5 5M15.5 8a1.5 1.5 0 1 0 0.01 0',check:'M5 12.5l4.5 4.5L19 7.5',share:'M12 3v12M8 7l4-4 4 4M5 13v6a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-6',open:'M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5',rotate:'M20 12a8 8 0 1 1-2.34-5.66M20 4v5h-5',up:'M6 15l6-6 6 6',down:'M6 9l6 6 6-6',left:'M15 6l-6 6 6 6',right:'M9 6l6 6-6 6',close:'M6 6l12 12M18 6L6 18',plus:'M12 5v14M5 12h14',sort:'M4 6h10M4 12h7M4 18h4M17 5v14M14 16l3 3 3-3',reverse:'M7 20V4M4 7l3-3 3 3M17 4v16M14 17l3 3 3-3',chevron:'M9 5l7 7-7 7',search:'M11 4a7 7 0 1 0 0.01 0M20 20l-4-4',merge:'M6 4v4c0 3 6 3 6 6v6M18 4v4c0 3-6 3-6 6M9 17l3 3 3-3',split:'M12 20v-6c0-3-6-3-6-6V4M12 14c0-3 6-3 6-6V4M9 7L6 4 3 7M21 7l-3-3-3 3',doc:'M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5M9 13h6M9 17h4',trash:'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13',extract:'M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h4M14 3v5h5M15 17h7M19 14l3 3-3 3',order:'M9 6h11M9 12h11M9 18h11M4 6h0.01M4 12h0.01M4 18h0.01',drop:'M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z',hash:'M5 9h14M5 15h14M10 4L8 20M16 4l-2 16',text:'M5 5h14M12 5v14M9 19h6',info:'M12 3a9 9 0 1 0 0.01 0M12 11v5M12 8h0.01',crop:'M6 2v14a2 2 0 0 0 2 2h14M2 6h14a2 2 0 0 1 2 2v14',resize:'M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7',compress:'M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7',swap:'M7 4L3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7',cycle:'M20.5 12a8.5 8.5 0 0 1-15 5.4M3.5 12a8.5 8.5 0 0 1 15-5.4M18.5 2.5v4.2h-4.2M5.5 21.5v-4.2h4.2',sheet:'M4 4h16v16H4zM4 9h16M4 14h16M10 4v16',zip:'M6 3h9l4 4v14H6zM11 3v2M11 7v2M11 11v2M10 15h2v3h-2z',scan:'M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M8 12h8',scale:'M12 3v18M7 21h10M5 7h14M5 7l-3 7a3 3 0 0 0 6 0zM19 7l-3 7a3 3 0 0 0 6 0z',json:'M8 4c-2 0-2 2-2 4s-2 4-2 4 2 0 2 4 0 4 2 4M16 4c2 0 2 2 2 4s2 4 2 4-2 0-2 4 0 4-2 4',code:'M8 7l-5 5 5 5M16 7l5 5-5 5',lock:'M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3',user:'M12 4a4 4 0 1 0 0.01 0M4 21c0-4 4-6 8-6s8 2 8 6',phone:'M8 3h8a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM11 18h2',arrow:'M5 12h14M13 6l6 6-6 6',sun:'M12 8a4 4 0 1 0 0.01 0M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',moon:'M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z',eye:'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0.01 0',star:'M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2-5.5-2.9-5.5 2.9 1-6.2L3 9.6l6.2-.9z'};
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
Object.assign(MIME, {csv: 'text/csv', tsv: 'text/tab-separated-values', xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', xls: 'application/vnd.ms-excel', ods: 'application/vnd.oasis.opendocument.spreadsheet', html: 'text/html', htm: 'text/html', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation', odt: 'application/vnd.oasis.opendocument.text', rtf: 'application/rtf', md: 'text/markdown', xml: 'application/xml', tif: 'image/tiff', tiff: 'image/tiff', svg: 'image/svg+xml'});
const iconFor = n => { const e = extOf(n); return ['pdf', 'docx', 'doc', 'odt', 'rtf', 'txt', 'md', 'log'].includes(e) ? 'doc' : ['xlsx', 'xls', 'ods', 'csv', 'tsv'].includes(e) ? 'sheet' : e === 'json' ? 'json' : ['html', 'htm', 'xml'].includes(e) ? 'code' : e === 'zip' ? 'zip' : ['jpg', 'jpeg', 'png', 'webp', 'gif', 'bmp', 'tif', 'tiff', 'svg', 'heic'].includes(e) ? 'image' : 'files'; };
const pad2 = x => String(x).padStart(2, '0');
const stamp = () => { const d = new Date(); return `${d.getFullYear()}${pad2(d.getMonth() + 1)}${pad2(d.getDate())}_${pad2(d.getHours())}${pad2(d.getMinutes())}${pad2(d.getSeconds())}`; };
const sleep0 = () => new Promise(r => setTimeout(r, 0));
function toast(m) { const t = $('toast'); t.textContent = m; t.hidden = false; clearTimeout(toast.h); toast.h = setTimeout(() => t.hidden = true, 2800); }
class UserError extends Error {}
const fail = m => { throw new UserError(m); };

// The big libraries load after the page is on screen, so NEXORA opens fast. Anything that needs them waits for libs().
const LIBS = [['PDFLib', 'vendor/pdf-lib.min.js'], ['pdfjsLib', 'vendor/pdf.min.js'], ['fflate', 'vendor/fflate.min.js'], ['XLSX', 'vendor/xlsx.full.min.js']];
let libsP = null;
function libs() {
  if (!libsP) libsP = Promise.all(LIBS.map(([g, src]) => window[g] ? 0 : new Promise((ok, no) => {
    const s = document.createElement('script'); s.src = src; s.onload = ok;
    s.onerror = () => { s.remove(); no(new Error('Part of NEXORA could not be loaded. Check your connection and try again.')); };
    document.head.appendChild(s);
  }))).then(() => { if (window.pdfjsLib) pdfjsLib.GlobalWorkerOptions.workerSrc = window.NX_WORKER_SRC || 'vendor/pdf.worker.min.js'; }, e => { libsP = null; throw e; });
  return libsP;
}

// --------------------------------------------------------------- dialogs
let onYes = null, dlgReturn = null;
function dialog(t, p, o = {}) {
  dlgReturn = document.activeElement;
  $('dT').textContent = t; $('dP').textContent = p || ''; $('dP').hidden = !p;
  const inp = $('dIn'); inp.hidden = o.hint == null;
  if (o.hint != null) { inp.placeholder = o.hint; inp.value = o.val ?? ''; }
  onYes = o.yes || null; $('dNo').hidden = !o.yes; $('dNo').textContent = o.noText || 'Cancel';
  $('dYes').textContent = o.okText || (o.yes ? 'OK' : 'Close');
  $('dlg').hidden = false; (o.hint != null ? inp : $('dYes')).focus(); if (o.hint != null) inp.select();
}
const closeDlg = () => { $('dlg').hidden = true; onYes = null; if (dlgReturn && dlgReturn.isConnected) dlgReturn.focus(); dlgReturn = null; };
$('dlg').addEventListener('keydown', e => {
  if (e.key !== 'Tab') return;
  const els = [...$('dlg').querySelectorAll('button:not([hidden]), input:not([hidden])')].filter(x => !x.disabled);
  if (!els.length) return;
  const first = els[0], last = els[els.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
});
$('dNo').onclick = closeDlg;
$('dYes').onclick = () => { const f = onYes; closeDlg(); f && f($('dIn').value); };
$('dIn').onkeydown = e => { if (e.key === 'Enter') $('dYes').click(); };
addEventListener('keydown', e => { if (e.key === 'Escape' && !$('dlg').hidden) closeDlg(); });

// ------------------------------------------------------------ page ranges
function parseRanges(s, n) {
  const out = [];
  for (const part of String(s).split(',').map(x => x.trim()).filter(Boolean)) {
    const m = part.match(/^(\d+)\s*(?:-\s*(\d*))?$/);
    if (!m) fail(`"${part}" is not a valid range. Write it like this: 1-3, 5, 8`);
    const a = +m[1], b = m[2] === undefined ? a : (m[2] === '' ? n : +m[2]);
    if (a < 1 || b > n || a > b) fail(`"${part}" is out of range. This PDF has pages 1 to ${n}.`);
    for (let i = a; i <= b; i++) if (!out.includes(i - 1)) out.push(i - 1);
  }
  return out;
}

// --------------------------------------------------------------- PDF core
async function plLoad(bytes) {
  try { return await PDFLib.PDFDocument.load(bytes, {updateMetadata: false}); }
  catch (e) {
    if (/encrypt/i.test(e.message || '')) fail('This PDF is password-protected. Remove the password first to use this tool.');
    fail('The PDF could not be opened. The file is damaged or is not a PDF.');
  }
}
async function pjLoad(bytes) {
  try { return await pdfjsLib.getDocument({data: bytes.slice(0), isEvalSupported: false}).promise; }
  catch (e) {
    if (e && e.name === 'PasswordException') fail('This PDF is password-protected. Remove the password first to use this tool.');
    fail('The PDF could not be opened. The file is damaged or is not a PDF.');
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
    catch (e2) { fail(`"${file.name}" could not be opened. This device or browser does not support its format (JPG, PNG, WEBP, GIF and BMP work).`); }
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
  if (fmt === 'webp' && !canWebp()) fail('This browser cannot create WEBP files. Use Chrome or the Android app.');
  const b = await new Promise(r => c.toBlob(r, MIME[fmt], q));
  if (!b) fail('The image could not be created (it may be too large).');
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
  area: (k, label, ph, x) => ({type: 'area', k, label, def: '', ph, ...x}),
  rng: (k, label, def, min, max, unit, x) => ({type: 'rng', k, label, def, min, max, unit, ...x}),
  chk: (k, label, def, x) => ({type: 'chk', k, label, def, ...x}),
  pw: (k, label, ph, x) => ({type: 'pw', k, label, def: '', ph, ...x}), // never stored
  file: (k, label, accept, x) => ({type: 'file', k, label, accept, def: null, ...x}),
};
const IMG_EXTS = ['jpg', 'jpeg', 'png', 'webp', 'gif', 'bmp'];
const IMG_LABEL = 'JPG, PNG, WEBP, GIF, BMP' + (AND ? ' · HEIC (Android 9+)' : '');
const PDF_IN = {exts: ['pdf'], label: 'PDF'};
const PAGE_OPTS = F.sel('page', 'Page size', ['A4 (auto portrait / landscape)', 'A4 Portrait (always)', 'Letter (auto portrait / landscape)', 'Same shape as image (full page)'], 0, {g: 1});
const MARGIN_OPTS = F.sel('margin', 'Margin', ['No margin', 'Small margin', 'Large margin'], 1, {g: 1});
const QUALITY_OPTS = F.sel('quality', 'Quality', ['High quality', 'Medium (smaller file)', 'Low (smallest file)'], 0, {g: 1});
const DPI = F.sel('dpi', 'Resolution', ['72 DPI (smaller file)', '150 DPI (normal)', '300 DPI (print quality)'], 1);
const DPI_V = [72, 150, 300];
const PAGESTR = F.txt('pages', 'Pages (leave empty for all)', '', 'For example 1-3, 5');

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
  const outs = [], bad = [];
  for (let i = 0; i < ctx.files.length; i++) {
    const f = ctx.files[i];
    ctx.progress(i / ctx.files.length, `Image ${i + 1} / ${ctx.files.length}`);
    try {
      const src = await decodeImage(f.file);
      let o;
      try { o = await fn(src, f); } finally { if (src.close) src.close(); }
      o.thumb = true; o.inSize = f.file.size;
      if (extOf(f.name) === 'gif' && !o.note) o.note = 'Animated GIF: only the first picture was used';
      outs.push(o);
    } catch (e) { if (ctx.files.length === 1) throw e; bad.push(f.name); }
    await sleep0();
  }
  if (!outs.length) fail(`None of the files could be opened: ${bad.join(', ')}`);
  return bad.length ? {outs, note: `${bad.length} file${bad.length > 1 ? 's were' : ' was'} skipped because ${bad.length > 1 ? 'they' : 'it'} could not be opened: ${bad.join(', ')}`} : outs;
}

function copyMeta(src, out) {
  try {
    if (src.getTitle()) out.setTitle(src.getTitle());
    if (src.getAuthor()) out.setAuthor(src.getAuthor());
    if (src.getSubject()) out.setSubject(src.getSubject());
    if (src.getKeywords()) out.setKeywords(src.getKeywords().split(/[,;]/).map(x => x.trim()).filter(Boolean));
    if (src.getCreator()) out.setCreator(src.getCreator());
  } catch (e) {}
  return out;
}
const TOOLS = [
  // ------------------------------------------------------------------ PDF
  {id: 'image-to-pdf', cat: 'pdf', icon: 'image', name: 'Image to PDF', desc: 'Combine images into one PDF, in the order you choose', exts: IMG_EXTS, label: IMG_LABEL, multi: true, order: true, rot: true,
    fields: [PAGE_OPTS, MARGIN_OPTS, QUALITY_OPTS], run: imagesToPdf},
  {id: 'jpg-to-pdf', cat: 'pdf', icon: 'image', name: 'JPG to PDF', desc: 'Turn JPG photos into one PDF', exts: ['jpg', 'jpeg'], label: 'JPG', multi: true, order: true, rot: true,
    fields: [PAGE_OPTS, MARGIN_OPTS, QUALITY_OPTS], run: imagesToPdf},
  {id: 'png-to-pdf', cat: 'pdf', icon: 'image', name: 'PNG to PDF', desc: 'Turn PNG images into one PDF', exts: ['png'], label: 'PNG', multi: true, order: true, rot: true,
    fields: [PAGE_OPTS, MARGIN_OPTS, QUALITY_OPTS], run: imagesToPdf},
  {id: 'merge-pdf', cat: 'pdf', icon: 'merge', name: 'Merge PDF', desc: 'Combine several PDFs into one file, in your order', ...PDF_IN, multi: true, min: 2, order: true, fields: [],
    run: async ctx => {
      const out = await PDFLib.PDFDocument.create();
      for (let i = 0; i < ctx.files.length; i++) {
        ctx.progress(i / ctx.files.length, `File ${i + 1} / ${ctx.files.length}`);
        let src; try { src = await plLoad(await ctx.files[i].file.arrayBuffer()); } catch (e) { fail(`"${ctx.files[i].name}": ${e.message}`); }
        (await out.copyPages(src, src.getPageIndices())).forEach(p => out.addPage(p));
        if (!i) copyMeta(src, out);
      }
      return [{blob: pdfBlob(await out.save()), name: `NEXORA_merged_${stamp()}.pdf`}];
    }},
  {id: 'split-pdf', cat: 'pdf', icon: 'split', name: 'Split PDF', desc: 'Split a PDF into separate files', ...PDF_IN,
    fields: [F.sel('mode', 'How to split', ['Every page as a separate file', 'By custom ranges (e.g. 1-3, 4-6)', 'One file every N pages'], 0),
      F.txt('ranges', 'Ranges (one file per range)', '1-3, 4-6', 'For example 1-3, 4-6, 7', {when: o => o.mode === 1}),
      F.num('every', 'Pages per file', 2, 1, 9999, {when: o => o.mode === 2})],
    run: async ctx => {
      const f = ctx.files[0], src = await plLoad(await f.file.arrayBuffer()), n = src.getPageCount(), o = ctx.o;
      let groups;
      if (o.mode === 0) groups = [...Array(n).keys()].map(i => [i]);
      else if (o.mode === 1) groups = String(o.ranges).split(',').filter(s => s.trim()).map(s => parseRanges(s, n));
      else { const k = Math.floor(o.every); if (!(k >= 1)) fail('Pages per file must be at least 1.'); groups = []; for (let i = 0; i < n; i += k) groups.push([...Array(Math.min(k, n - i)).keys()].map(j => i + j)); }
      if (!groups.length) fail('Enter at least one range.');
      const outs = [];
      for (let g = 0; g < groups.length; g++) {
        ctx.progress(g / groups.length, `File ${g + 1} / ${groups.length}`);
        const d = copyMeta(src, await PDFLib.PDFDocument.create());
        (await d.copyPages(src, groups[g])).forEach(p => d.addPage(p));
        const nm = groups[g].length === 1 ? `${base(f.name)}_page${groups[g][0] + 1}.pdf` : `${base(f.name)}_pages${groups[g][0] + 1}-${groups[g][groups[g].length - 1] + 1}.pdf`;
        outs.push({blob: pdfBlob(await d.save()), name: nm});
      }
      return outs;
    }},
  {id: 'rotate-pdf', cat: 'pdf', icon: 'rotate', name: 'Rotate PDF', desc: 'Rotate the pages you select', ...PDF_IN, pages: 'select', allDefault: true,
    fields: [F.sel('angle', 'Rotation', ['90° right (clockwise)', '180°', '90° left'], 0)],
    run: async ctx => {
      const f = ctx.files[0], d = await plLoad(await f.file.arrayBuffer()), a = [90, 180, 270][ctx.o.angle];
      for (const i of ctx.sel) { const p = d.getPage(i); p.setRotation(PDFLib.degrees((p.getRotation().angle + a) % 360)); }
      return [{blob: pdfBlob(await d.save()), name: `${base(f.name)}_rotated.pdf`}];
    }},
  {id: 'delete-pages', cat: 'pdf', icon: 'trash', name: 'Delete PDF pages', desc: 'Remove unwanted pages from a PDF', ...PDF_IN, pages: 'select', fields: [],
    run: async ctx => {
      const f = ctx.files[0], d = await plLoad(await f.file.arrayBuffer());
      if (ctx.sel.length >= d.getPageCount()) fail('You cannot delete every page. At least one page must remain.');
      [...ctx.sel].sort((a, b) => b - a).forEach(i => d.removePage(i));
      return [{blob: pdfBlob(await d.save()), name: `${base(f.name)}_edited.pdf`}];
    }},
  {id: 'extract-pages', cat: 'pdf', icon: 'extract', name: 'Extract PDF pages', desc: 'Make a new PDF from the pages you select', ...PDF_IN, pages: 'select',
    fields: [F.chk('each', 'Each page as a separate file', false)],
    run: async ctx => {
      const f = ctx.files[0], src = await plLoad(await f.file.arrayBuffer()), sel = [...ctx.sel].sort((a, b) => a - b);
      const groups = ctx.o.each ? sel.map(i => [i]) : [sel], outs = [];
      for (const g of groups) {
        const d = copyMeta(src, await PDFLib.PDFDocument.create());
        (await d.copyPages(src, g)).forEach(p => d.addPage(p));
        outs.push({blob: pdfBlob(await d.save()), name: g.length === 1 ? `${base(f.name)}_page${g[0] + 1}.pdf` : `${base(f.name)}_extract.pdf`});
      }
      return outs;
    }},
  {id: 'reorder-pages', cat: 'pdf', icon: 'order', name: 'Reorder PDF pages', desc: 'Change the order of pages', ...PDF_IN, pages: 'order', fields: [],
    run: async ctx => {
      const f = ctx.files[0], src = await plLoad(await f.file.arrayBuffer()), d = copyMeta(src, await PDFLib.PDFDocument.create());
      (await d.copyPages(src, ctx.order)).forEach(p => d.addPage(p));
      return [{blob: pdfBlob(await d.save()), name: `${base(f.name)}_reordered.pdf`}];
    }},
  {id: 'watermark-pdf', cat: 'pdf', icon: 'drop', name: 'Add watermark', desc: 'Add a text or image watermark to every page', ...PDF_IN,
    fields: [F.sel('kind', 'Watermark', ['Text', 'Image'], 0),
      F.txt('text', 'Text', 'CONFIDENTIAL', 'Watermark text', {when: o => o.kind === 0}),
      F.file('wimg', 'Watermark image (PNG/JPG)', 'image/*', {when: o => o.kind === 1}),
      F.rng('size', 'Text size', 60, 16, 140, ' pt', {when: o => o.kind === 0}),
      F.rng('scale', 'Image size (of page width)', 40, 10, 90, '%', {when: o => o.kind === 1}),
      F.sel('pos', 'Position', ['Centre, diagonal', 'Centre', 'Top', 'Bottom'], 0),
      F.sel('color', 'Colour', ['Grey', 'Black', 'Light grey'], 0, {when: o => o.kind === 0}),
      F.rng('op', 'Opacity', 25, 5, 100, '%')],
    run: async ctx => {
      const f = ctx.files[0], d = await plLoad(await f.file.arrayBuffer()), o = ctx.o, op = o.op / 100;
      let font, img, text = String(o.text || '').trim();
      if (o.kind === 0) {
        if (!text) fail('Enter the watermark text.');
        font = await d.embedFont(PDFLib.StandardFonts.HelveticaBold);
        try { font.encodeText(text); } catch (e) { fail('Watermark text can only use Latin letters, numbers and common symbols. Urdu and Hindi script are not supported yet.'); }
      } else {
        if (!o.wimg) fail('Choose an image for the watermark.');
        const c = draw(await decodeImage(o.wimg));
        img = await d.embedPng(new Uint8Array(await (await encode(c, 'png')).arrayBuffer()));
      }
      const col = [PDFLib.rgb(.5, .5, .5), PDFLib.rgb(0, 0, 0), PDFLib.rgb(.75, .75, .75)][o.color || 0];
      const pages = d.getPages();
      pages.forEach((p, i) => {
        ctx.progress(i / pages.length, `Page ${i + 1} / ${pages.length}`);
        const box = p.getCropBox(), rot = ((p.getRotation().angle % 360) + 360) % 360, side = rot % 180 !== 0;
        const W = side ? box.height : box.width, H = side ? box.width : box.height, diag = o.pos === 0;
        // (x, y) in viewed page coordinates -> PDF coordinates, honouring /Rotate
        const pt = (x, y) => rot === 90 ? [box.x + box.width - y, box.y + x] : rot === 180 ? [box.x + box.width - x, box.y + box.height - y] : rot === 270 ? [box.x + y, box.y + box.height - x] : [box.x + x, box.y + y];
        if (font) {
          let size = o.size;
          const fit = diag ? Math.hypot(W, H) * .92 : W * .92;
          while (size > 8 && font.widthOfTextAtSize(text, size) > fit) size -= 2;
          const tw = font.widthOfTextAtSize(text, size), th = font.heightAtSize(size) * .7;
          const ang = diag ? Math.atan2(H, W) : 0, cs = Math.cos(ang), sn = Math.sin(ang);
          const cx = W / 2, cy = o.pos === 2 ? H - 40 - th : o.pos === 3 ? 40 : H / 2;
          const [x, y] = pt(cx - (tw / 2 * cs - th / 2 * sn), cy - (tw / 2 * sn + th / 2 * cs));
          p.drawText(text, {x, y, size, font, color: col, opacity: op, rotate: PDFLib.degrees(rot + ang * 180 / Math.PI)});
        } else {
          const w = W * o.scale / 100, h = w * img.height / img.width;
          const y = o.pos === 2 ? H - 30 - h : o.pos === 3 ? 30 : (H - h) / 2;
          const ang = diag ? Math.atan2(H, W) : 0, cs = Math.cos(ang), sn = Math.sin(ang);
          const [x, yy] = pt(W / 2 - (w / 2 * cs - h / 2 * sn), (y + h / 2) - (w / 2 * sn + h / 2 * cs));
          p.drawImage(img, {x, y: yy, width: w, height: h, opacity: op, rotate: PDFLib.degrees(rot + ang * 180 / Math.PI)});
        }
      });
      return [{blob: pdfBlob(await d.save()), name: `${base(f.name)}_watermark.pdf`}];
    }},
  {id: 'page-numbers', cat: 'pdf', icon: 'hash', name: 'Add page numbers', desc: 'Add page numbers to every page', ...PDF_IN,
    fields: [F.sel('pos', 'Position', ['Bottom centre', 'Bottom right', 'Bottom left', 'Top centre', 'Top right', 'Top left'], 0),
      F.sel('fmt', 'Format', ['1', 'Page 1', 'Page 1 of 10', '1 / 10'], 0),
      F.num('start', 'Start numbering at', 1, 0, 99999), F.rng('size', 'Size', 11, 7, 28, ' pt'),
      F.chk('skip', 'Skip the first page (cover)', false)],
    run: async ctx => {
      const f = ctx.files[0], d = await plLoad(await f.file.arrayBuffer()), o = ctx.o;
      if (!(Math.floor(o.start) >= 0)) fail('Start numbering at 0 or more.');
      const font = await d.embedFont(PDFLib.StandardFonts.Helvetica), pages = d.getPages();
      const count = pages.length - (o.skip ? 1 : 0), start = Math.floor(o.start) || 0, last = start + count - 1;
      pages.forEach((p, i) => {
        if (o.skip && i === 0) return;
        const n = start + i - (o.skip ? 1 : 0);
        const t = [`${n}`, `Page ${n}`, `Page ${n} of ${last}`, `${n} / ${last}`][o.fmt];
        const box = p.getCropBox(), rot = ((p.getRotation().angle % 360) + 360) % 360, side = rot % 180 !== 0;
        const W = side ? box.height : box.width, H = side ? box.width : box.height;
        const tw = font.widthOfTextAtSize(t, o.size), m = 28;
        const col = o.pos % 3, top = o.pos >= 3;
        const vx = col === 0 ? (W - tw) / 2 : col === 1 ? W - m - tw : m, vy = top ? H - m - o.size : m;
        const [x, y] = rot === 90 ? [box.x + box.width - vy, box.y + vx] : rot === 180 ? [box.x + box.width - vx, box.y + box.height - vy] : rot === 270 ? [box.x + vy, box.y + box.height - vx] : [box.x + vx, box.y + vy];
        p.drawText(t, {x, y, size: o.size, font, color: PDFLib.rgb(0, 0, 0), rotate: PDFLib.degrees(rot)});
      });
      return {outs: [{blob: pdfBlob(await d.save()), name: `${base(f.name)}_numbered.pdf`}],
        note: o.skip && pages.length === 1 ? 'The only page was skipped as the cover, so no number was added.' : ''};
    }},
  {id: 'pdf-to-jpg', cat: 'pdf', icon: 'image', name: 'PDF to JPG', desc: 'Save every PDF page as a JPG image', ...PDF_IN,
    fields: [DPI, F.rng('q', 'JPG quality', 85, 40, 100, '%'), PAGESTR], run: ctx => pdfToImages(ctx, 'jpg')},
  {id: 'pdf-to-png', cat: 'pdf', icon: 'image', name: 'PDF to PNG', desc: 'Save every PDF page as a PNG image', ...PDF_IN,
    fields: [DPI, PAGESTR], run: ctx => pdfToImages(ctx, 'png')},
  {id: 'pdf-to-text', cat: 'pdf', icon: 'text', name: 'Extract text from PDF', desc: 'Pull the text out of a PDF into a TXT file', ...PDF_IN,
    fields: [F.chk('marks', 'Write "Page 1" etc. before each page', true)],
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
      const note = chars ? '' : 'No text was found in this PDF. It may be a scanned (photo) PDF: use the OCR PDF tool to read it.';
      return {outs: [{blob: new Blob([out], {type: 'text/plain;charset=utf-8'}), name: `${base(f.name)}.txt`}], text: out, note};
    }},
  {id: 'pdf-metadata', cat: 'pdf', icon: 'info', name: 'PDF metadata viewer', desc: 'See PDF details: title, author, pages, size', ...PDF_IN, fields: [], btn: 'Show metadata',
    run: async ctx => {
      const f = ctx.files[0], bytes = new Uint8Array(await f.file.arrayBuffer()), doc = await pjLoad(bytes);
      const {info} = await doc.getMetadata(), p1 = (await doc.getPage(1)).getViewport({scale: 1});
      const dt = s => { let d = null; try { d = pdfjsLib.PDFDateString.toDateObject(s); } catch (e) {} return d ? d.toLocaleString(undefined, {day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit'}) : (s || ''); };
      const rows = [['File name', f.name], ['File size', human(f.file.size)], ['Pages', doc.numPages],
        ['Page size (page 1)', `${Math.round(p1.width / 72 * 25.4)} × ${Math.round(p1.height / 72 * 25.4)} mm`],
        ['PDF version', info.PDFFormatVersion], ['Title', info.Title], ['Author', info.Author], ['Subject', info.Subject], ['Keywords', info.Keywords],
        ['Creator (app)', info.Creator], ['Producer', info.Producer], ['Created', dt(info.CreationDate)], ['Modified', dt(info.ModDate)],
        ['Encrypted', info.EncryptFilterName ? 'Yes' : 'No'], ['Form fields', info.IsAcroFormPresent ? 'Yes' : 'No'], ['Fast web view', info.IsLinearized ? 'Yes' : 'No']]
        .map(([k, v]) => [k, v === undefined || v === null || v === '' ? '—' : String(v)]);
      doc.destroy();
      const txt = rows.map(([k, v]) => `${k}: ${v}`).join('\n') + '\n';
      return {outs: [{blob: new Blob([txt], {type: 'text/plain;charset=utf-8'}), name: `${base(f.name)}_metadata.txt`}], table: rows, title: 'Metadata ready'};
    }},
  // ---------------------------------------------------------------- Image
  imgConv('jpg-to-png', 'JPG to PNG', ['jpg', 'jpeg'], 'JPG', 'png', 'Convert JPG photos to PNG'),
  imgConv('png-to-jpg', 'PNG to JPG', ['png'], 'PNG', 'jpg', 'Convert PNG to JPG (transparent areas become white)'),
  imgConv('jpg-to-webp', 'JPG to WEBP', ['jpg', 'jpeg'], 'JPG', 'webp', 'Convert JPG to a lighter WEBP image'),
  imgConv('png-to-webp', 'PNG to WEBP', ['png'], 'PNG', 'webp', 'Convert PNG to a lighter WEBP image'),
  imgConv('webp-to-jpg', 'WEBP to JPG', ['webp'], 'WEBP', 'jpg', 'Convert WEBP to JPG'),
  imgConv('webp-to-png', 'WEBP to PNG', ['webp'], 'WEBP', 'png', 'Convert WEBP to PNG'),
  {id: 'image-converter', cat: 'image', icon: 'swap', name: 'Image format converter', desc: 'Convert any image to JPG, PNG, WEBP or BMP', exts: IMG_EXTS, label: IMG_LABEL, multi: true,
    fields: [F.sel('fmt', 'New format', ['JPG', 'PNG', 'WEBP', 'BMP'], 0), F.rng('q', 'Quality', 90, 40, 100, '%', {when: o => o.fmt === 0 || o.fmt === 2})],
    run: ctx => perImage(ctx, async (src, f) => { const fmt = ['jpg', 'png', 'webp', 'bmp'][ctx.o.fmt]; return {blob: await encode(draw(src, {bg: bgFor(fmt)}), fmt, ctx.o.q / 100), name: outName(f.name, '', fmt)}; })},
  {id: 'image-compressor', cat: 'image', icon: 'compress', name: 'Image compressor', desc: 'Reduce image file size (KB/MB)', exts: IMG_EXTS, label: IMG_LABEL, multi: true,
    fields: [F.sel('fmt', 'Output format', ['JPG', 'WEBP'], 0), F.rng('q', 'Quality (lower = smaller file)', 70, 10, 95, '%'),
      F.sel('max', 'Longest side at most', ['Keep size', '3840 px', '2560 px', '1920 px', '1280 px', '1024 px', '800 px'], 3)],
    run: ctx => perImage(ctx, async (src, f) => {
      const fmt = ['jpg', 'webp'][ctx.o.fmt], lim = [0, 3840, 2560, 1920, 1280, 1024, 800][ctx.o.max];
      const [W, H] = dims(src), s = lim ? Math.min(1, lim / Math.max(W, H)) : 1;
      const blob = await encode(draw(src, {w: W * s, h: H * s, bg: bgFor(fmt)}), fmt, ctx.o.q / 100);
      return {blob, name: outName(f.name, '_compressed', fmt), note: blob.size >= f.file.size ? 'Not smaller than the original; try a lower quality' : `${Math.min(99, Math.round(100 - blob.size / f.file.size * 100))}% smaller`};
    })},
  {id: 'image-resizer', cat: 'image', icon: 'resize', name: 'Image resizer', desc: 'Change image width and height (pixels)', exts: IMG_EXTS, label: IMG_LABEL, multi: true,
    fields: [F.sel('mode', 'Resize by', ['Percentage', 'Pixels (width × height)'], 0),
      F.rng('pct', 'New size', 50, 5, 200, '%', {when: o => o.mode === 0}),
      F.num('w', 'Width (px)', 1280, 1, 20000, {when: o => o.mode === 1}), F.num('h', 'Height (px)', 720, 1, 20000, {when: o => o.mode === 1}),
      F.chk('keep', 'Keep aspect ratio (based on width)', true, {when: o => o.mode === 1})],
    run: ctx => perImage(ctx, async (src, f) => {
      const [W, H] = dims(src), o = ctx.o; let w, h;
      if (o.mode === 0) { w = W * o.pct / 100; h = H * o.pct / 100; }
      else {
        if (!(+o.w >= 1) || (!o.keep && !(+o.h >= 1))) fail('Width and height must be at least 1 px.');
        w = +o.w; h = o.keep ? w * H / W : +o.h;
      }
      w = Math.max(1, Math.round(w)); h = Math.max(1, Math.round(h));
      if (w * h > 1e8) fail('That size is too large. Choose a smaller size.');
      const fmt = keepFmt(f.name);
      return {blob: await encode(draw(src, {w, h, bg: bgFor(fmt)}), fmt, .92), name: outName(f.name, `_${w}x${h}`, fmt)};
    })},
  {id: 'image-cropper', cat: 'image', icon: 'crop', name: 'Image cropper', desc: 'Cut out the part of an image you need', exts: IMG_EXTS, label: IMG_LABEL, crop: true,
    fields: [F.sel('aspect', 'Shape', ['Free', '1:1 (square)', '4:3', '3:4', '16:9', '9:16'], 0)],
    run: async ctx => {
      const f = ctx.files[0], src = await decodeImage(f.file), fmt = keepFmt(f.name), r = ctx.crop;
      const blob = await encode(draw(src, {crop: r, bg: bgFor(fmt)}), fmt, .92);
      return [{blob, name: outName(f.name, '_cropped', fmt), thumb: true, note: extOf(f.name) === 'gif' ? 'Animated GIF: only the first picture was used' : ''}];
    }},
  {id: 'image-rotator', cat: 'image', icon: 'rotate', name: 'Image rotator', desc: 'Rotate or flip images', exts: IMG_EXTS, label: IMG_LABEL, multi: true,
    fields: [F.sel('angle', 'Rotate', ['90° right', '180°', '90° left', 'No rotation'], 0), F.sel('flip', 'Flip', ['No', 'Horizontal (mirror)', 'Vertical'], 0)],
    run: ctx => perImage(ctx, async (src, f) => {
      const fmt = keepFmt(f.name), o = ctx.o;
      return {blob: await encode(draw(src, {rot: [90, 180, 270, 0][o.angle], flipH: o.flip === 1, flipV: o.flip === 2, bg: bgFor(fmt)}), fmt, .92), name: outName(f.name, '_rotated', fmt)};
    })},
];
// =========================================================== PHASE 2
// Excel / spreadsheet, Word & document, utilities, and PDF image extraction.

// ---------------------------------------------------------- shared helpers
async function readText(file) {
  const u = new Uint8Array(await file.arrayBuffer());
  if (u[0] === 0xFF && u[1] === 0xFE) return new TextDecoder('utf-16le').decode(u.subarray(2));
  if (u[0] === 0xFE && u[1] === 0xFF) return new TextDecoder('utf-16be').decode(u.subarray(2));
  try { return new TextDecoder('utf-8', {fatal: true}).decode(u).replace(/^﻿/, ''); }
  catch (e) {
    const t = new TextDecoder('windows-1252').decode(u);
    const ctrl = (t.match(/[\u0000-\u0008\u000B\u000E-\u001F\u007F]/g) || []).length;
    if (t.length > 20 && ctrl / t.length > .02) fail('This file does not look like a text file. It may be damaged or in a different format.');
    return t;
  }
}
const textBlob = (s, type = 'text/plain') => new Blob([s], {type: type + ';charset=utf-8'});
const RTL_RE = /[֐-ࣿיִ-﷿ﹰ-﻿]/;
const isRtl = s => { const m = String(s).match(/[A-Za-zÀ-ɏ֐-ࣿיִ-﷿ﹰ-﻿]/); return !!m && RTL_RE.test(m[0]); };
const xmlEsc = s => String(s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F￾￿]/g, '').replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
const u8 = s => fflate.strToU8(s);
const fromU8 = b => fflate.strFromU8(b);
function unzip(bytes, name, filter) {
  try { return fflate.unzipSync(bytes, filter ? {filter} : undefined); }
  catch (e) { fail(`"${name}" could not be opened. It is not a valid ZIP or Office file, or it is password-protected.`); }
}
const parseXml = s => new DOMParser().parseFromString(s, 'application/xml');
const byLocal = (root, n) => Array.from(root.getElementsByTagNameNS('*', n));
function needXlsx() { if (!window.XLSX) fail('The Excel library did not load. Reload the page.'); }
/** Date as the calendar date the sheet shows (no time-zone shift): 2026-01-15, or 2026-01-15 14:30 when it has a time. */
const localStamp = d => { const p = x => String(x).padStart(2, '0'), day = `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`; return d.getHours() || d.getMinutes() || d.getSeconds() ? `${day} ${p(d.getHours())}:${p(d.getMinutes())}${d.getSeconds() ? ':' + p(d.getSeconds()) : ''}` : day; };
const safeName = s => String(s).replace(/[\\\/:*?"<>|\u0000-\u001F]/g, '_').trim() || 'sheet';

// ----------------------------------------------------- spreadsheet helpers
const SEPS = [',', ';', '\t'];
function detectSep(t) {
  const line = t.slice(0, 5000).split(/\r?\n/).find(l => l.trim()) || '';
  const clean = line.replace(/"[^"]*"/g, '');
  let best = ',', n = 0;
  for (const c of [',', ';', '\t', '|']) { const k = clean.split(c).length - 1; if (k > n) { n = k; best = c; } }
  return best;
}
async function readBook(f, o = {}) {
  needXlsx();
  const ext = extOf(f.name);
  try {
    let wb;
    if (['csv', 'tsv', 'txt'].includes(ext)) {
      if (!f.file.size) fail(`"${f.name}" is empty.`);
      const t = await readText(f.file);
      const FS = o.sep ? SEPS[o.sep - 1] : (ext === 'tsv' ? '\t' : detectSep(t));
      wb = XLSX.read(t, {type: 'string', raw: !o.types, FS, cellDates: true});
    } else {
      const h = new Uint8Array(await f.file.arrayBuffer());
      const zip = h[0] === 0x50 && h[1] === 0x4B && h[2] === 0x03 && h[3] === 0x04;
      const ole = h[0] === 0xD0 && h[1] === 0xCF && h[2] === 0x11 && h[3] === 0xE0;
      if (!h.length || (ext === 'xls' ? !(ole || zip) : !zip))
        fail(`"${f.name}" could not be opened. The file is damaged or is not a valid Excel file.`);
      wb = XLSX.read(h, o.styles ? {type: 'array', cellDates: false, cellNF: true, cellStyles: true} : {type: 'array', cellDates: true});
    }
    for (const name of wb.SheetNames) {
      const ws = wb.Sheets[name];
      if (!ws || !ws['!ref']) continue;
      const r = XLSX.utils.decode_range(ws['!ref']);
      if ((r.e.r - r.s.r + 1) * (r.e.c - r.s.c + 1) > 2000000)
        fail(`The sheet "${name}" in "${f.name}" is too large to convert on this device (over 2 million cells). Split it into smaller sheets and try again.`);
    }
    return wb;
  } catch (e) {
    if (e instanceof UserError) throw e;
    if (/password|encrypt/i.test(e.message || '')) fail(`"${f.name}" is password-protected. Remove the password in Excel and save it first.`);
    fail(`"${f.name}" could not be opened. The file is damaged or is not a valid Excel or CSV file.`);
  }
}
const sheetsOf = (wb, which) => { const n = wb.SheetNames.filter(s => wb.Sheets[s]); if (!n.length) fail('No sheets were found in this file.'); return which === 1 ? n.slice(0, 1) : n; };
function sheetRows(ws) {
  const rows = XLSX.utils.sheet_to_json(ws, {header: 1, raw: false, defval: '', blankrows: false}).map(r => r.map(c => c == null ? '' : String(c)));
  if (ws['!ref']) {  // dates as ISO (2026-01-15), not ambiguous US m/d/yy
    const rg = XLSX.utils.decode_range(ws['!ref']);
    for (let r = rg.s.r; r <= rg.e.r && r - rg.s.r < rows.length; r++)
      for (let c = rg.s.c; c <= rg.e.c; c++) {
        const cell = ws[XLSX.utils.encode_cell({r, c})];
        if (cell && cell.t === 'd' && cell.v instanceof Date && rows[r - rg.s.r]) rows[r - rg.s.r][c - rg.s.c] = localStamp(cell.v);
      }
  }
  let w = 0; rows.forEach(r => { for (let i = r.length - 1; i >= 0; i--) if (r[i].trim() !== '') { w = Math.max(w, i + 1); break; } });
  return rows.map(r => { const x = r.slice(0, w); while (x.length < w) x.push(''); return x; }).filter(r => r.some(c => c.trim() !== ''));
}
function autoWidth(ws) {
  const rows = XLSX.utils.sheet_to_json(ws, {header: 1, raw: false, defval: ''}), w = [];
  rows.slice(0, 2000).forEach(r => r.forEach((c, i) => { w[i] = Math.max(w[i] || 6, Math.min(60, String(c).length + 2)); }));
  ws['!cols'] = w.map(x => ({wch: x || 8}));
  return ws;
}
const writeXlsx = wb => new Blob([XLSX.write(wb, {bookType: 'xlsx', type: 'array', compression: true})], {type: MIME.xlsx});
function uniqueSheet(wb, name) { let n = safeName(name).replace(/[\[\]]/g, '_').slice(0, 31), k = 2; while (wb.SheetNames.includes(n)) n = (safeName(name).slice(0, 27) + ' (' + k++ + ')'); return n; }

// ------------------------------------------------- PDF page renderer (text)
// Pages are lists of drawing ops in points, origin top-left. If every string fits the standard PDF
// font (Latin), real selectable text is written; otherwise (Urdu, Hindi, Chinese…) pages are drawn
// with the device's own fonts and placed in the PDF as images, so every script shows correctly.
const FONT_STACK = '"Inter","Segoe UI","Noto Sans","Noto Naskh Arabic","Noto Nastaliq Urdu","Noto Sans Devanagari",Arial,sans-serif';
async function makeMeasurer(doc, strings) {
  const reg = await doc.embedFont(PDFLib.StandardFonts.Helvetica), bold = await doc.embedFont(PDFLib.StandardFonts.HelveticaBold);
  let latin = true;
  for (const s of strings) { if (!s) continue; try { reg.encodeText(clean(s).replace(/\n/g, ' ')); } catch (e) { latin = false; break; } }
  if (latin) return {latin, reg, bold, w: (s, size, b) => s ? (b ? bold : reg).widthOfTextAtSize(clean(s).replace(/\n/g, ' '), size) : 0};
  const g = document.createElement('canvas').getContext('2d');
  return {latin, w: (s, size, b) => { if (!s) return 0; g.font = `${b ? 600 : 400} ${size}px ${FONT_STACK}`; return g.measureText(s).width; }};
}
const clean = s => String(s).replace(/\t/g, '    ').replace(/[\u0000-\u0008\u000B\u000E-\u001F\u007F]/g, '');
function wrapText(s, maxW, size, bold, M) {
  s = clean(s).replace(/\s*\n\s*/g, ' ');
  if (M.w(s, size, bold) <= maxW) return [s];
  const out = []; let line = '';
  for (const tok of s.split(/(\s+)/)) {
    if (!tok) continue;
    const test = line + tok;
    if (M.w(test, size, bold) <= maxW) { line = test; continue; }
    if (line.trim()) { out.push(line.trimEnd()); line = ''; }
    let t = tok.replace(/^\s+/, '');
    while (t && M.w(t, size, bold) > maxW) {              // a single word wider than the line
      let k = 1; while (k < t.length && M.w(t.slice(0, k + 1), size, bold) <= maxW) k++;
      out.push(t.slice(0, k)); t = t.slice(k);
    }
    line = t;
  }
  if (line.trim() || !out.length) out.push(line.trimEnd());
  return out;
}
async function renderOps(doc, M, pages, W, H, progress) {
  const G = PDFLib.rgb, gray = v => G(v, v, v);
  for (let i = 0; i < pages.length; i++) {
    progress && progress(i / pages.length, `Page ${i + 1} / ${pages.length}`);
    const page = doc.addPage([W, H]), ops = pages[i];
    if (M.latin) {
      for (const op of ops) {
        if (op.t === 'rect') page.drawRectangle({x: op.x, y: H - op.y - op.h, width: op.w, height: op.h, color: op.fill != null ? gray(op.fill) : undefined, borderColor: op.stroke != null ? gray(op.stroke) : undefined, borderWidth: op.stroke != null ? (op.lw || .5) : 0});
        else if (op.t === 'text') {
          const w = M.w(op.s, op.size, op.bold), x = op.align === 'right' ? op.x - w : op.align === 'center' ? op.x - w / 2 : op.x;
          page.drawText(clean(op.s).replace(/\n/g, ' '), {x, y: H - op.y, size: op.size, font: op.bold ? M.bold : M.reg, color: gray(op.c ?? 0)});
        }
      }
    } else {
      const S = 2.5, c = document.createElement('canvas'); c.width = Math.round(W * S); c.height = Math.round(H * S);
      const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.scale(S, S); g.textBaseline = 'alphabetic';
      const css = v => `rgb(${Math.round(v * 255)},${Math.round(v * 255)},${Math.round(v * 255)})`;
      for (const op of ops) {
        if (op.t === 'rect') { if (op.fill != null) { g.fillStyle = css(op.fill); g.fillRect(op.x, op.y, op.w, op.h); } if (op.stroke != null) { g.strokeStyle = css(op.stroke); g.lineWidth = op.lw || .5; g.strokeRect(op.x, op.y, op.w, op.h); } }
        else if (op.t === 'text') {
          g.font = `${op.bold ? 600 : 400} ${op.size}px ${FONT_STACK}`; g.fillStyle = css(op.c ?? 0);
          g.direction = op.rtl ? 'rtl' : 'ltr'; g.textAlign = op.align === 'right' ? 'right' : op.align === 'center' ? 'center' : 'left';
          g.fillText(op.s, op.x, op.y);
        }
      }
      const jpg = await new Promise(r => c.toBlob(r, 'image/jpeg', .92));
      const img = await doc.embedJpg(new Uint8Array(await jpg.arrayBuffer()));
      page.drawImage(img, {x: 0, y: 0, width: W, height: H}); c.width = c.height = 0;
    }
    await sleep0();
  }
}
const PAGE_SIZES = [[595.28, 841.89], [612, 792]];

/** Lays out plain text (paragraphs, wrapping, right-to-left lines) into PDF pages. */
async function textToPdf(text, o, title) {
  const doc = await PDFLib.PDFDocument.create(); doc.setTitle(title); doc.setProducer('NEXORA'); doc.setCreator('NEXORA');
  const [W, H] = PAGE_SIZES[o.page || 0], m = 56, size = [10, 11, 12, 14][o.size ?? 1], lh = size * 1.45;
  const paras = clean(text.replace(/\r\n?/g, '\n')).split('\n');
  const M = await makeMeasurer(doc, paras);
  const pages = []; let ops = [], y = m + size;
  const newPage = () => { pages.push(ops); ops = []; y = m + size; };
  for (const p0 of paras) {
    const parts = p0.split('\f');
    for (let pi = 0; pi < parts.length; pi++) {
    if (pi) newPage();
    const p = parts[pi];
    const rtl = isRtl(p);
    for (const line of wrapText(p, W - 2 * m, size, false, M)) {
      if (y > H - m) newPage();
      if (line) ops.push({t: 'text', s: line, x: rtl ? W - m : m, y, size, align: rtl ? 'right' : 'left', rtl});
      y += lh;
    }
    }
  }
  pages.push(ops);
  if (o.nums) pages.forEach((p, i) => p.push({t: 'text', s: `${i + 1} / ${pages.length}`, x: W / 2, y: H - 28, size: 8, c: .45, align: 'center'}));
  return {doc, M, pages, W, H};
}

/** Lays out spreadsheet rows as a table into PDF pages (header row repeated on every page). */
async function tablesToPdf(sheets, o, title, progress) {
  const doc = await PDFLib.PDFDocument.create(); doc.setTitle(title); doc.setProducer('NEXORA'); doc.setCreator('NEXORA');
  const fs = [7, 8, 9, 10, 11][o.fs ?? 2], pad = 3, lh = fs * 1.3, m = 30;
  const all = []; sheets.forEach(s => { all.push(s.name); s.rows.forEach(r => r.forEach(c => all.push(c))); });
  const M = await makeMeasurer(doc, all), pages = [];
  let pageW = PAGE_SIZES[0][0], pageH = PAGE_SIZES[0][1];
  for (const sh of sheets) {
    const rows = sh.rows; if (!rows.length) continue;
    const cols = rows[0].length, nat = [];
    for (let c = 0; c < cols; c++) { let w = 20; for (let r = 0; r < rows.length && r < 3000; r++) w = Math.max(w, M.w(clean(rows[r][c]), fs, o.head && r === 0) + 2 * pad + 1); nat[c] = Math.min(w, 220); }
    const natSum = nat.reduce((a, b) => a + b, 0);
    const land = o.orient === 2 || (o.orient === 0 && natSum > PAGE_SIZES[0][0] - 2 * m);
    const [W, H] = land ? [PAGE_SIZES[0][1], PAGE_SIZES[0][0]] : PAGE_SIZES[0]; pageW = W; pageH = H;
    const avail = W - 2 * m, k = natSum > avail ? avail / natSum : 1, cw = nat.map(w => w * k);
    const num = /^[-+]?[\d\s.,]*\d[\d\s.,]*%?$|^[-+]?[$€£¥₹]\s?[\d.,]+$/;
    let ops = [], y = m;
    const title1 = sheets.length > 1 || o.title ? sh.name : '';
    if (title1) { ops.push({t: 'text', s: clean(title1), x: m, y: y + 11, size: 11, bold: true, rtl: isRtl(title1), align: isRtl(title1) ? 'right' : 'left'}); if (isRtl(title1)) ops[ops.length - 1].x = W - m; y += 20; }
    const rowOps = (r, ri, y0) => {
      const bold = o.head && ri === 0, cells = r.map((v, c) => wrapText(v, Math.max(4, cw[c] - 2 * pad), fs, bold, M));
      const nl = Math.max(1, ...cells.map(l => l.length)), h = Math.min(nl * lh + 2 * pad, H - 2 * m - 30);
      const out = []; let x = m;
      if (bold) out.push({t: 'rect', x: m, y: y0, w: cw.reduce((a, b) => a + b, 0), h, fill: .91});
      cells.forEach((lines, c) => {
        if (o.grid) out.push({t: 'rect', x, y: y0, w: cw[c], h, stroke: .72, lw: .5});
        const v = r[c], rtl = isRtl(v), right = !bold && (rtl || num.test(String(v).trim()));
        lines.forEach((s, li) => { const ty = y0 + pad + fs + li * lh - fs * .2; if (s && ty < y0 + h) out.push({t: 'text', s, x: right ? x + cw[c] - pad : x + pad, y: ty, size: fs, bold, rtl, align: right ? 'right' : 'left'}); });
        x += cw[c];
      });
      return {out, h};
    };
    const head = o.head ? rowOps(rows[0], 0, 0) : null;
    for (let ri = 0; ri < rows.length; ri++) {
      if (ri % 200 === 0) { progress && progress(.6 * ri / rows.length, `${sh.name}: row ${ri + 1} / ${rows.length}`); await sleep0(); }
      let r = rowOps(rows[ri], ri, y);
      if (y + r.h > H - m - 14 && ops.some(op => op.t === 'text' || op.t === 'rect')) {
        pages.push({ops, W, H, name: sh.name}); ops = []; y = m;
        if (head && ri > 0) { const hh = rowOps(rows[0], 0, y); ops.push(...hh.out); y += hh.h; }
        r = rowOps(rows[ri], ri, y);
      }
      ops.push(...r.out); y += r.h;
    }
    pages.push({ops, W, H, name: sh.name});
  }
  if (!pages.length) fail('The sheet has no data.');
  pages.forEach((p, i) => p.ops.push({t: 'text', s: `${clean(p.name)} · ${i + 1} / ${pages.length}`, x: p.W / 2, y: p.H - 14, size: 7, c: .5, align: 'center'}));
  // render, keeping each page's own size
  for (let i = 0; i < pages.length; i++) { progress && progress(.6 + .4 * i / pages.length, `Page ${i + 1} / ${pages.length}`); await renderOps(doc, M, [pages[i].ops], pages[i].W, pages[i].H); }
  doc._nxNote = M.latin ? '' : 'This file has text such as Urdu or Hindi, so pages were saved as images (text cannot be selected).';
  return doc;
}

// ---------------------------------------------------------- DOCX helpers
function docxText(bytes, name) {
  const z = unzip(bytes, name, f => f.name === 'word/document.xml' || f.name === 'word/_rels/document.xml.rels' || /^word\/(header|footer)\d*\.xml$/.test(f.name));
  if (!z['word/document.xml']) fail(`"${name}" does not look like a valid DOCX (old .doc files are not supported).`);
  const rels = {};
  if (z['word/_rels/document.xml.rels']) for (const r of byLocal(parseXml(fromU8(z['word/_rels/document.xml.rels'])), 'Relationship'))
    rels[r.getAttribute('Id')] = r.getAttribute('Target');
  const doc = parseXml(fromU8(z['word/document.xml'])), body = byLocal(doc, 'body')[0];
  if (!body) return '';
  const SKIP = new Set(['rPr', 'pPr', 'tblPr', 'trPr', 'tcPr', 'sectPr', 'delText', 'instrText', 'Fallback', 'fldChar', 'tblGrid', 'bookmarkStart', 'bookmarkEnd', 'proofErr']);
  const walk = node => {
    let s = '';
    for (const c of node.childNodes) {
      if (c.nodeType !== 1) continue;
      const n = c.localName;
      if (n === 't') s += c.textContent;
      else if (n === 'tab') s += '\t';
      else if (n === 'br' || n === 'cr') s += '\n';
      else if (n === 'noBreakHyphen') s += '-';
      else if (n === 'hyperlink') { const t = walk(c), url = rels[c.getAttribute('r:id')]; s += t + (url && /^https?:/i.test(url) && !t.includes(url) ? ` (${url})` : ''); }
      else if (n === 'p') s += walk(c) + '\n';
      else if (n === 'tbl') s += byLocal(c, 'tr').filter(tr => tr.parentNode === c || tr.parentNode.parentNode === c)
        .map(tr => Array.from(tr.childNodes).filter(tc => tc.localName === 'tc').map(tc => walk(tc).trim().replace(/\s*\n\s*/g, ' ')).join('\t')).join('\n') + '\n';
      else if (!SKIP.has(n)) s += walk(c);
    }
    return s;
  };
  let out = walk(body);
  for (const part of Object.keys(z).filter(k => /^word\/(header|footer)\d*\.xml$/.test(k)).sort()) {
    const hb = byLocal(parseXml(fromU8(z[part])), 'body')[0] || parseXml(fromU8(z[part])).documentElement;
    const t = hb ? walk(hb).trim() : '';
    if (t) out += `\n--- ${part.includes('header') ? 'Header' : 'Footer'} ---\n${t}\n`;
  }
  return out.replace(/\n{3,}/g, '\n\n').trimEnd() + '\n';
}
function makeDocx(text, o, title) {
  const font = ['Calibri', 'Arial', 'Times New Roman', 'Courier New'][o.font || 0], sz = [10, 11, 12, 14][o.size ?? 1] * 2;
  const runXml = (r, rtl) => {
    const pr = (r.b ? '<w:b/>' : '') + (r.i ? '<w:i/>' : '') + (r.u ? '<w:u w:val="single"/>' : '') + (rtl ? '<w:rtl/>' : ''), rp = pr ? `<w:rPr>${pr}</w:rPr>` : '';
    return r.t.split(/(\t|\n)/).map(seg => seg === '\t' ? `<w:r>${rp}<w:tab/></w:r>` : seg === '\n' ? `<w:r>${rp}<w:br/></w:r>` : seg ? `<w:r>${rp}<w:t xml:space="preserve">${xmlEsc(seg)}</w:t></w:r>` : '').join('');
  };
  const paras = Array.isArray(text) ? text.map(runs => { const rtl = isRtl(runs.map(r => r.t).join('')); return `<w:p>${rtl ? '<w:pPr><w:bidi/></w:pPr>' : ''}${runs.map(r => runXml(r, rtl)).join('')}</w:p>`; }).join('')
  : String(text).replace(/\r\n?/g, '\n').split('\n').map(line => {
    if (line === '\f') return '<w:p><w:r><w:br w:type="page"/></w:r></w:p>';
    const rtl = isRtl(line), rp = rtl ? '<w:rPr><w:rtl/></w:rPr>' : '';
    const runs = line.split('\t').map((seg, i) => (i ? '<w:r><w:tab/></w:r>' : '') + (seg ? `<w:r>${rp}<w:t xml:space="preserve">${xmlEsc(seg)}</w:t></w:r>` : '')).join('');
    return `<w:p>${rtl ? '<w:pPr><w:bidi/></w:pPr>' : ''}${runs}</w:p>`;
  }).join('');
  const W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"', now = new Date().toISOString().replace(/\.\d+Z$/, 'Z');
  const files = {
    '[Content_Types].xml': `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>`,
    '_rels/.rels': `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>`,
    'word/_rels/document.xml.rels': `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`,
    'word/styles.xml': `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles ${W}><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="${font}" w:hAnsi="${font}" w:eastAsia="${font}" w:cs="${font}"/><w:sz w:val="${sz}"/><w:szCs w:val="${sz}"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="0" w:line="276" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style></w:styles>`,
    'word/document.xml': `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document ${W}><w:body>${paras}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr></w:body></w:document>`,
    'docProps/core.xml': `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:title>${xmlEsc(title)}</dc:title><dc:creator>NEXORA</dc:creator><dcterms:created xsi:type="dcterms:W3CDTF">${now}</dcterms:created><dcterms:modified xsi:type="dcterms:W3CDTF">${now}</dcterms:modified></cp:coreProperties>`,
  };
  const z = {}; for (const [k, v] of Object.entries(files)) z[k] = u8(v);
  return new Blob([fflate.zipSync(z, {level: 6})], {type: MIME.docx});
}

// ------------------------------------------------------ text extraction
function pptxText(bytes, name) {
  const z = unzip(bytes, name, f => /^ppt\/(slides\/slide|notesSlides\/notesSlide)\d+\.xml$/.test(f.name));
  const slides = Object.keys(z).filter(k => k.includes('/slides/')).sort((a, b) => parseInt(a.match(/\d+/)[0]) - parseInt(b.match(/\d+/)[0]));
  if (!slides.length) fail(`"${name}" does not look like a valid PPTX.`);
  const txt = k => byLocal(parseXml(fromU8(z[k])), 'p').map(p => byLocal(p, 't').map(t => t.textContent).join('')).filter(s => s.trim()).join('\n');
  return slides.map((k, i) => {
    const notes = z[`ppt/notesSlides/notesSlide${k.match(/\d+/)[0]}.xml`] ? txt(`ppt/notesSlides/notesSlide${k.match(/\d+/)[0]}.xml`) : '';
    return `--- Slide ${i + 1} ---\n` + txt(k) + (notes ? `\nNotes: ${notes}` : '');
  }).join('\n\n') + '\n';
}
function odfText(bytes, name) {
  const z = unzip(bytes, name, f => f.name === 'content.xml');
  if (!z['content.xml']) fail(`"${name}" does not look like a valid ODT or ODS file.`);
  const walk = n => { let s = ''; for (const c of n.childNodes) { if (c.nodeType === 3) s += c.nodeValue; else if (c.nodeType === 1) { const l = c.localName; if (l === 'tab') s += '\t'; else if (l === 'line-break') s += '\n'; else if (l === 's') s += ' '.repeat(+(c.getAttribute('text:c') || 1)); else if (l === 'p' || l === 'h') s += walk(c) + '\n'; else if (l === 'table-cell') s += walk(c).trim() + '\t'; else if (l === 'table-row') s += walk(c).replace(/\t$/, '') + '\n'; else if (!['annotation', 'tracked-changes'].includes(l)) s += walk(c); } } return s; };
  const body = byLocal(parseXml(fromU8(z['content.xml'])), 'body')[0];
  return body ? walk(body).replace(/\n{3,}/g, '\n\n') : '';
}
function htmlText(html) {
  const d = new DOMParser().parseFromString(html, 'text/html');
  d.querySelectorAll('script,style,noscript,template').forEach(e => e.remove());
  d.querySelectorAll('img[alt]').forEach(e => { if (e.alt.trim()) e.replaceWith(`[Image: ${e.alt.trim()}]`); });
  d.querySelectorAll('a[href]').forEach(e => { const h = e.getAttribute('href'); if (h && /^https?:/i.test(h) && !e.textContent.includes(h)) e.append(` (${h})`); });
  d.querySelectorAll('pre').forEach(e => e.replaceWith('\n' + e.textContent.replace(/\n+$/, '') + '\n'));
  d.querySelectorAll('br').forEach(e => e.replaceWith('\n'));
  d.querySelectorAll('p,div,li,h1,h2,h3,h4,h5,h6,tr,section,article,header,footer,pre,blockquote,table,ul,ol').forEach(e => e.append('\n'));
  d.querySelectorAll('td,th').forEach(e => e.append('\t'));
  return (d.body ? d.body.textContent : '').split('\n').map(l => /^ {2,}\S/.test(l) ? l.trimEnd() : l.replace(/[ \u00a0]+/g, ' ').trim()).join('\n').replace(/\n{3,}/g, '\n\n').replace(/^\n+|\n+$/g, '') + '\n';
}
function rtfText(rtf) {
  let out = '', i = 0, depth = 0; const skipAt = [];  // depth at which a skipped group started
  const DEST = /^(fonttbl|colortbl|stylesheet|info|pict|header|footer|headerl|headerr|footerl|footerr|object|themedata|colorschememapping|datastore|latentstyles|listtable|listoverridetable|rsidtbl|generator|xmlnstbl|mmathPr|filetbl)$/;
  let uc = 1, skipChars = 0;
  const emit = s => { if (skipAt.length) return; if (skipChars > 0) { skipChars--; return; } out += s; };
  while (i < rtf.length) {
    const ch = rtf[i];
    if (ch === '{') { depth++; i++; if (rtf.startsWith('\\*', i)) skipAt.push(depth); continue; }
    if (ch === '}') { if (skipAt[skipAt.length - 1] === depth) skipAt.pop(); depth--; i++; continue; }
    if (ch === '\\') {
      const nx = rtf[i + 1];
      if (nx === '\\' || nx === '{' || nx === '}') { emit(nx); i += 2; continue; }
      if (nx === "'") { const b = parseInt(rtf.substr(i + 2, 2), 16); emit(new TextDecoder('windows-1252').decode(new Uint8Array([b]))); i += 4; continue; }
      if (nx === '~') { emit(' '); i += 2; continue; }
      if (nx === '-' || nx === '_') { i += 2; continue; }
      const m = /^\\([a-zA-Z]+)(-?\d+)? ?/.exec(rtf.slice(i, i + 40));
      if (!m) { i++; continue; }
      const w = m[1], n = m[2];
      i += m[0].length;
      if (DEST.test(w)) { if (skipAt[skipAt.length - 1] !== depth) skipAt.push(depth); continue; }
      if (w === 'par' || w === 'line' || w === 'sect' || w === 'page') emit('\n');
      else if (w === 'tab' || w === 'cell') emit('\t');
      else if (w === 'row') emit('\n');
      else if (w === 'uc') uc = +n;
      else if (w === 'u') { let c = +n; if (c < 0) c += 65536; if (!skipAt.length) out += String.fromCharCode(c); skipChars = uc; }
      else if (w === 'emdash') emit('—'); else if (w === 'endash') emit('–'); else if (w === 'bullet') emit('•');
      else if (w === 'lquote') emit('‘'); else if (w === 'rquote') emit('’'); else if (w === 'ldblquote') emit('“'); else if (w === 'rdblquote') emit('”');
      continue;
    }
    if (ch === '\r' || ch === '\n') { i++; continue; }
    emit(ch); i++;
  }
  return out.replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim() + '\n';
}
async function pdfAllText(bytes, progress) {
  const doc = await pjLoad(bytes), n = doc.numPages; let out = '';
  for (let i = 1; i <= n; i++) {
    progress && progress((i - 1) / n, `Page ${i} / ${n}`);
    const tc = await (await doc.getPage(i)).getTextContent();
    let t = ''; for (const it of tc.items) { t += it.str; if (it.hasEOL) t += '\n'; }
    out += `--- Page ${i} ---\n${t.trim()}\n\n`;
  }
  doc.destroy(); return out;
}
const TEXT_EXTS = ['pdf', 'docx', 'xlsx', 'xls', 'ods', 'csv', 'tsv', 'pptx', 'odt', 'txt', 'md', 'html', 'htm', 'json', 'xml', 'rtf', 'log'];
async function extractText(f, progress) {
  const e = extOf(f.name);
  if (e === 'pdf') return pdfAllText(new Uint8Array(await f.file.arrayBuffer()), progress);
  if (e === 'docx') return docxText(new Uint8Array(await f.file.arrayBuffer()), f.name);
  if (e === 'pptx') return pptxText(new Uint8Array(await f.file.arrayBuffer()), f.name);
  if (e === 'odt') return odfText(new Uint8Array(await f.file.arrayBuffer()), f.name);
  if (['xlsx', 'xls', 'ods', 'csv', 'tsv'].includes(e)) { const wb = await readBook(f); return sheetsOf(wb, 0).map(s => (wb.SheetNames.length > 1 ? `--- ${s} ---\n` : '') + sheetRows(wb.Sheets[s]).map(r => r.join('\t')).join('\n')).join('\n\n') + '\n'; }
  const t = await readText(f.file);
  if (e === 'html' || e === 'htm') return htmlText(t);
  if (e === 'rtf' || t.startsWith('{\\rtf')) return rtfText(t);
  return t;
}

// ------------------------------------------------------------ statistics
function textStats(t) {
  const words = t.match(/[\p{L}\p{N}][\p{L}\p{N}\p{M}'’_\-]*/gu) || [];
  const sentences = (t.match(/[^.!?؟۔\n]*[\p{L}\p{N}][^.!?؟۔\n]*[.!?؟۔]+/gu) || []).length;
  const paras = t.split(/\n\s*\n/).filter(p => p.trim()).length;
  const freq = {}; words.forEach(w => { const k = w.toLowerCase(); if ([...k].length >= 3) freq[k] = (freq[k] || 0) + 1; });
  const top = Object.entries(freq).filter(e => e[1] > 1).sort((a, b) => b[1] - a[1]).slice(0, 10);
  const mins = x => x < 1 ? `${Math.max(1, Math.round(x * 60))} sec` : `${Math.round(x)} min`;
  return {words: words.length, chars: [...t].length, noSpace: [...t.replace(/\s/g, '')].length, sentences: sentences || (words.length ? 1 : 0), paras: paras, lines: t ? t.replace(/\n$/, '').split('\n').length : 0,
    read: mins(words.length / 200), speak: mins(words.length / 130), top};
}

// ----------------------------------------------------- format detection
async function sniff(file) {
  const head = new Uint8Array(await file.slice(0, 4096).arrayBuffer());
  const b = (i, ...v) => v.every((x, k) => head[i + k] === x), s = (i, str) => [...str].every((ch, k) => head[i + k] === ch.charCodeAt(0));
  if (!head.length) return ['Empty file (0 bytes)', ''];
  if (s(0, '%PDF')) return ['PDF document', 'pdf'];
  if (b(0, 0x89, 0x50, 0x4E, 0x47)) return ['PNG image', 'png'];
  if (b(0, 0xFF, 0xD8, 0xFF)) return ['JPEG image', 'jpg'];
  if (s(0, 'GIF87a') || s(0, 'GIF89a')) return ['GIF image', 'gif'];
  if (s(0, 'RIFF') && s(8, 'WEBP')) return ['WEBP image', 'webp'];
  if (s(0, 'RIFF') && s(8, 'WAVE')) return ['WAV audio', 'wav'];
  if (s(0, 'RIFF') && s(8, 'AVI ')) return ['AVI video', 'avi'];
  if (s(0, 'BM') && head.length > 26) return ['BMP image', 'bmp'];
  if (b(0, 0x49, 0x49, 0x2A, 0x00) || b(0, 0x4D, 0x4D, 0x00, 0x2A)) return ['TIFF image', 'tif'];
  if (b(0, 0x00, 0x00, 0x01, 0x00)) return ['ICO icon', 'ico'];
  if (s(0, '8BPS')) return ['Photoshop PSD', 'psd'];
  if (s(4, 'ftyp')) {
    const brand = String.fromCharCode(...head.subarray(8, 12));
    if (/hei[cx]|mif1|msf1|hevc/.test(brand)) return ['HEIC/HEIF image', 'heic'];
    if (/avif/.test(brand)) return ['AVIF image', 'avif'];
    if (/qt/.test(brand)) return ['QuickTime video (MOV)', 'mov'];
    if (/M4A/.test(brand)) return ['M4A audio', 'm4a'];
    if (/3gp/.test(brand)) return ['3GP video', '3gp'];
    return ['MP4 video', 'mp4'];
  }
  if (s(0, 'ID3') || b(0, 0xFF, 0xFB) || b(0, 0xFF, 0xF3) || b(0, 0xFF, 0xF2)) return ['MP3 audio', 'mp3'];
  if (s(0, 'OggS')) return ['OGG audio/video', 'ogg'];
  if (s(0, 'fLaC')) return ['FLAC audio', 'flac'];
  if (b(0, 0x1A, 0x45, 0xDF, 0xA3)) return ['Matroska/WEBM video', 'mkv'];
  if (b(0, 0xD0, 0xCF, 0x11, 0xE0, 0xA1, 0xB1, 0x1A, 0xE1)) return ['Microsoft Office 97-2003 (DOC/XLS/PPT) or MSG', 'doc'];
  if (s(0, 'Rar!')) return ['RAR archive', 'rar'];
  if (b(0, 0x37, 0x7A, 0xBC, 0xAF, 0x27, 0x1C)) return ['7-Zip archive', '7z'];
  if (b(0, 0x1F, 0x8B)) return ['GZIP archive', 'gz'];
  if (s(0, 'SQLite format 3')) return ['SQLite database', 'sqlite'];
  if (s(0, 'MZ')) return ['Windows program (EXE/DLL)', 'exe'];
  if (b(0, 0x7F, 0x45, 0x4C, 0x46)) return ['Linux/Android program (ELF)', 'elf'];
  if (s(0, 'wOFF') || s(0, 'wOF2')) return ['Web font (WOFF)', 'woff'];
  if (b(0, 0x00, 0x01, 0x00, 0x00) || s(0, 'OTTO')) return ['Font (TTF/OTF)', 'ttf'];
  if (s(0, '{\\rtf')) return ['RTF document', 'rtf'];
  if (b(0, 0x50, 0x4B, 0x03, 0x04) || b(0, 0x50, 0x4B, 0x05, 0x06)) {
    let names = [], zipErr = false;
    try { const z = fflate.unzipSync(new Uint8Array(await file.arrayBuffer()), {filter: f => { names.push(f.name); return f.name === 'mimetype'; }}); if (z.mimetype) { const mt = fromU8(z.mimetype); if (mt.includes('opendocument.text')) return ['OpenDocument text (ODT)', 'odt']; if (mt.includes('opendocument.spreadsheet')) return ['OpenDocument spreadsheet (ODS)', 'ods']; if (mt.includes('opendocument.presentation')) return ['OpenDocument presentation (ODP)', 'odp']; if (mt.includes('epub')) return ['EPUB e-book', 'epub']; } } catch (e) { zipErr = true; }
    if (names.some(n => n.startsWith('word/'))) return ['Word document (DOCX)', 'docx'];
    if (names.some(n => n.startsWith('xl/'))) return ['Excel workbook (XLSX)', 'xlsx'];
    if (names.some(n => n.startsWith('ppt/'))) return ['PowerPoint (PPTX)', 'pptx'];
    if (names.includes('AndroidManifest.xml')) return ['Android app (APK)', 'apk'];
    if (names.includes('META-INF/MANIFEST.MF')) return ['Java archive (JAR)', 'jar'];
    return zipErr ? ['Damaged ZIP archive', 'zip'] : ['ZIP archive', 'zip'];
  }
  // text based
  let txt; try { txt = new TextDecoder('utf-8', {fatal: true}).decode(head.length === 4096 ? head.subarray(0, 4000) : head); } catch (e) { txt = null; }
  if (txt !== null || b(0, 0xFF, 0xFE) || b(0, 0xFE, 0xFF)) {
    const t = (txt || '').replace(/^﻿/, '').trimStart(), lo = t.slice(0, 300).toLowerCase();
    if (lo.startsWith('<?xml') && lo.includes('<svg') || lo.startsWith('<svg')) return ['SVG image', 'svg'];
    if (lo.startsWith('<!doctype html') || lo.startsWith('<html')) return ['HTML page', 'html'];
    if (lo.startsWith('<?xml')) return ['XML document', 'xml'];
    if (/^[\[{]/.test(t)) { try { JSON.parse(await readText(file)); return ['JSON data', 'json']; } catch (e) {} }
    const lines = t.split(/\r?\n/).filter(Boolean).slice(0, 5);
    if (lines.length > 1 && [',', ';', '\t'].some(c => { const k = lines[0].split(c).length; return k > 1 && lines.every(l => l.split(c).length === k); })) return ['CSV / table text', 'csv'];
    return ['Plain text (TXT)', 'txt'];
  }
  return ['Not recognised (binary data)', ''];
}
const SAME = {jpg: ['jpeg', 'jfif'], tif: ['tiff'], doc: ['xls', 'ppt', 'msg', 'dot', 'xlt', 'pps'], mkv: ['webm'], txt: ['log', 'md', 'ini', 'cfg', 'text', 'srt', 'csv', 'tsv'], html: ['htm'], csv: ['tsv', 'txt'], mp4: ['m4v'], ogg: ['oga', 'ogv', 'opus'], ttf: ['otf'], zip: ['docx', 'xlsx', 'pptx'], heic: ['heif'], xml: ['xlf', 'plist', 'rss'], json: ['geojson'], exe: ['dll'], gz: ['tgz']};
const extMatches = (ext, det) => !det || ext === det || (SAME[det] || []).includes(ext);

// ------------------------------------------------------------ EXIF (JPEG)
function exifOf(u) {
  if (u[0] !== 0xFF || u[1] !== 0xD8) return null;
  let p = 2;
  while (p + 4 < u.length) {
    if (u[p] !== 0xFF) return null;
    const mk = u[p + 1], len = (u[p + 2] << 8) | u[p + 3];
    if (mk === 0xE1 && u[p + 4] === 0x45 && u[p + 5] === 0x78) {
      const t = p + 10, le = u[t] === 0x49, dv = new DataView(u.buffer, u.byteOffset);
      const r16 = o => dv.getUint16(t + o, le), r32 = o => dv.getUint32(t + o, le);
      const str = (o, n) => String.fromCharCode(...u.subarray(t + o, t + o + n)).replace(/\0.*$/, '').trim();
      const out = {}, NAMES = {0x010F: 'Camera make', 0x0110: 'Camera model', 0x0131: 'Software', 0x0132: 'Modified (camera)', 0x9003: 'Photo taken', 0x0112: 'Orientation'};
      const ifd = (o, depth) => {
        if (depth > 2 || t + o + 2 > u.length) return;
        const n = r16(o);
        for (let k = 0; k < n; k++) {
          const e = o + 2 + k * 12; if (t + e + 12 > u.length) return;
          const tag = r16(e), type = r16(e + 2), cnt = r32(e + 4), voff = cnt > 4 ? r32(e + 8) : e + 8;
          if (tag === 0x8769) ifd(r32(e + 8), depth + 1);
          else if (tag === 0x8825) out['GPS location'] = 'Yes, this photo contains a location';
          else if (NAMES[tag]) out[NAMES[tag]] = type === 2 ? str(voff, cnt) : type === 3 ? String(r16(e + 8)) : '';
        }
      };
      try { ifd(r32(4), 0); } catch (e) {}
      return out;
    }
    if (mk === 0xDA) return null;
    p += 2 + len;
  }
  return null;
}
function xmlProps(xml, map) {
  const d = parseXml(xml), out = [];
  for (const [tag, label] of map) { const el = byLocal(d, tag)[0]; if (el && el.textContent.trim()) out.push([label, el.textContent.trim()]); }
  return out;
}
const fmtDate = s => { const d = new Date(s); return isNaN(d) ? s : d.toLocaleString(undefined, {day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit'}); };

// ------------------------------------------------- PDF embedded images
async function pdfImages(ctx) {
  const f = ctx.files[0], doc = await pjLoad(new Uint8Array(await f.file.arrayBuffer())), n = doc.numPages, O = pdfjsLib.OPS;
  const idx = String(ctx.o.pages || '').trim() ? parseRanges(ctx.o.pages, n) : [...Array(n).keys()];
  const min = [0, 50, 150][ctx.o.min ?? 1], fmt = ['png', 'jpg'][ctx.o.fmt || 0], seen = new Set(), hashes = new Set(), outs = [];
  const digest = async b => { try { return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', await b.arrayBuffer()))).join(','); } catch (e) { return null; } };
  let small = 0;
  for (let k = 0; k < idx.length; k++) {
    ctx.progress(k / idx.length, `Page ${idx[k] + 1} (${k + 1} / ${idx.length})`);
    const page = await doc.getPage(idx[k] + 1), ol = await page.getOperatorList();
    let no = 0;
    for (let j = 0; j < ol.fnArray.length; j++) {
      const fn = ol.fnArray[j];
      if (fn !== O.paintImageXObject && fn !== O.paintInlineImageXObject && fn !== O.paintImageXObjectRepeat) continue;
      let img = ol.argsArray[j][0];
      if (typeof img === 'string') {
        if (seen.has(img)) continue; seen.add(img);
        const store = img.startsWith('g_') ? page.commonObjs : page.objs;
        img = await new Promise(r => { try { store.get(img, r); } catch (e) { r(null); } });
      }
      if (!img || !img.width) continue;
      if (img.width < min && img.height < min) { small++; continue; }
      const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
      const g = c.getContext('2d');
      if (img.bitmap) g.drawImage(img.bitmap, 0, 0);
      else if (img.data) {
        const id = g.createImageData(img.width, img.height), d = id.data, s = img.data, px = img.width * img.height;
        if (img.kind === 3) d.set(s.subarray(0, px * 4));
        else if (img.kind === 2) for (let i = 0, o = 0; i < px; i++, o += 3) { d[i * 4] = s[o]; d[i * 4 + 1] = s[o + 1]; d[i * 4 + 2] = s[o + 2]; d[i * 4 + 3] = 255; }
        else { const rowB = (img.width + 7) >> 3; for (let y = 0; y < img.height; y++) for (let x = 0; x < img.width; x++) { const v = (s[y * rowB + (x >> 3)] >> (7 - (x & 7))) & 1 ? 255 : 0, i = (y * img.width + x) * 4; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; } }
        g.putImageData(id, 0, 0);
      } else continue;
      let out = c;
      if (fmt === 'jpg') out = draw(c, {bg: '#ffffff'});
      const blob = await encode(out, fmt, .92), h = await digest(blob);
      c.width = c.height = 0;
      if (h && hashes.has(h)) continue;              // same picture used again on another page
      if (h) hashes.add(h);
      no++;
      outs.push({blob, name: `${base(f.name)}_page${idx[k] + 1}_img${no}.${fmt}`, thumb: true, note: `${img.width} × ${img.height} px`});
    }
    page.cleanup();
  }
  doc.destroy();
  if (!outs.length) fail(small ? `Only small images (${small}) were found, and the filter skipped them. Choose "Keep all images" and try again.` : 'No images were found in this PDF. (For a scanned PDF, use "PDF to JPG".)');
  return {outs, note: `${outs.length} image${outs.length > 1 ? 's' : ''} found${small ? ` · ${small} small skipped` : ''}`};
}

// ----------------------------------------------------------------- tools
const XL_IN = ['xlsx', 'xls', 'ods'], XL_LABEL = 'XLSX, XLS, ODS';
const SHEETS = F.sel('sheets', 'Sheets', ['All sheets', 'First sheet only'], 0);
const SEP_IN = F.sel('sep', 'Column separator', ['Detect automatically', 'Comma (,)', 'Semicolon (;)', 'Tab'], 0);
const TABLE_OPTS = [F.sel('orient', 'Page', ['Auto (landscape for wide tables)', 'Portrait', 'Landscape'], 0), F.sel('fs', 'Text size', ['7 pt', '8 pt', '9 pt', '10 pt', '11 pt'], 2), F.chk('head', 'First row is a header (bold, on every page)', true), F.chk('grid', 'Grid lines', true)];

TOOLS.push(
  {id: 'extract-images-pdf', cat: 'pdf', icon: 'image', name: 'Extract images from PDF', desc: 'Save the pictures inside a PDF as separate files', kw: 'photos pictures', exts: ['pdf'], label: 'PDF',
    fields: [F.sel('fmt', 'Format', ['PNG (full quality)', 'JPG (smaller file)'], 0), F.sel('min', 'Small images (icons, lines)', ['Keep all images', 'Skip images under 50 px', 'Skip images under 150 px'], 1), PAGESTR], run: pdfImages},

  // ------------------------------------------------------------ Excel
  {id: 'xlsx-to-csv', cat: 'excel', icon: 'sheet', name: 'XLSX to CSV', desc: 'Convert Excel sheets to CSV files', kw: 'excel xls ods', exts: XL_IN, label: XL_LABEL, multi: true, browse: 'Browse Excel',
    fields: [F.sel('sheets', 'Sheets', ['All sheets (one CSV per sheet)', 'First sheet only'], 0), F.sel('sepOut', 'Column separator', ['Comma (,)', 'Semicolon (;)', 'Tab'], 0), F.chk('bom', 'Show Urdu/Hindi correctly in Excel (UTF-8 BOM)', true)],
    run: async ctx => {
      const outs = [];
      for (let i = 0; i < ctx.files.length; i++) {
        const f = ctx.files[i]; ctx.progress(i / ctx.files.length, f.name);
        const wb = await readBook(f), names = sheetsOf(wb, ctx.o.sheets);
        for (const s of names) {
          const ws = wb.Sheets[s];
          for (const addr of Object.keys(ws)) {  // ISO dates; neutralise CSV formula injection
            if (addr[0] === '!') continue;
            const cell = ws[addr];
            if (cell.t === 'd' && cell.v instanceof Date) { cell.t = 's'; cell.v = localStamp(cell.v); delete cell.w; }
            else if (cell.f && typeof cell.v !== 'number') { cell.t = 's'; cell.v = "'=" + cell.f; delete cell.f; delete cell.w; }
            else if (cell.t === 's' && /^[=+\-@\t\r]/.test(cell.v)) { cell.v = "'" + cell.v; delete cell.w; }
          }
          const csv = XLSX.utils.sheet_to_csv(ws, {FS: SEPS[ctx.o.sepOut || 0], blankrows: false});
          outs.push({blob: textBlob((ctx.o.bom ? '﻿' : '') + csv, 'text/csv'), name: names.length > 1 ? `${base(f.name)}_${safeName(s)}.csv` : `${base(f.name)}.csv`});
        }
      }
      return outs;
    }},
  {id: 'csv-to-xlsx', cat: 'excel', icon: 'sheet', name: 'CSV to XLSX', desc: 'Convert CSV files to Excel (XLSX)', kw: 'excel spreadsheet', exts: ['csv', 'tsv', 'txt'], label: 'CSV, TSV, TXT', multi: true, browse: 'Browse CSV',
    fields: [SEP_IN, F.chk('types', 'Detect numbers and dates', true), F.sel('combine', 'With several CSV files', ['One XLSX (one sheet per CSV)', 'A separate XLSX for each CSV'], 0)],
    run: async ctx => {
      const outs = [], all = XLSX.utils.book_new();
      for (let i = 0; i < ctx.files.length; i++) {
        const f = ctx.files[i]; ctx.progress(i / ctx.files.length, f.name);
        const wb = await readBook(f, {sep: ctx.o.sep, types: ctx.o.types}), ws = wb.Sheets[wb.SheetNames[0]];
        if (ctx.o.types) {  // keep codes like 00123 and +923001234567 as text, not numbers
          const raw = await readBook(f, {sep: ctx.o.sep, types: false}), rws = raw.Sheets[raw.SheetNames[0]];
          for (const addr of Object.keys(rws)) {
            if (addr[0] === '!' || !ws[addr]) continue;
            const v = rws[addr].v;
            if (typeof v === 'string' && (/^0\d/.test(v.trim()) || /^\+\d/.test(v.trim()))) ws[addr] = {t: 's', v: v.trim()};
          }
        }
        autoWidth(ws);
        if (ctx.o.combine === 1 || ctx.files.length === 1) { const one = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(one, ws, uniqueSheet(one, base(f.name))); outs.push({blob: writeXlsx(one), name: `${base(f.name)}.xlsx`}); }
        else XLSX.utils.book_append_sheet(all, ws, uniqueSheet(all, base(f.name)));
      }
      if (all.SheetNames.length) outs.push({blob: writeXlsx(all), name: `NEXORA_combined_${stamp()}.xlsx`, note: `${all.SheetNames.length} sheets`});
      return outs;
    }},
  {id: 'xls-to-xlsx', cat: 'excel', icon: 'sheet', name: 'XLS to XLSX', desc: 'Convert old Excel (XLS) files to XLSX. Data, formulas and sheets are kept; some formatting may be lost', kw: 'excel 97 2003 ods', exts: ['xls', 'ods'], label: 'XLS, ODS', multi: true, browse: 'Browse Excel', fields: [],
    run: async ctx => {
      const outs = [];
      for (let i = 0; i < ctx.files.length; i++) {
        const f = ctx.files[i]; ctx.progress(i / ctx.files.length, f.name);
        const wb = await readBook(f, {styles: true});
        outs.push({blob: new Blob([XLSX.write(wb, {bookType: 'xlsx', type: 'array', compression: true, cellStyles: true})], {type: MIME.xlsx}), name: `${base(f.name)}.xlsx`, note: `${wb.SheetNames.length} sheet${wb.SheetNames.length > 1 ? 's' : ''}`});
      }
      return outs;
    }},
  {id: 'xlsx-to-pdf', cat: 'excel', icon: 'doc', name: 'Excel to PDF', desc: 'Turn Excel sheets into a printable PDF table', kw: 'xlsx to pdf xls to pdf spreadsheet print', exts: XL_IN, label: XL_LABEL, browse: 'Browse Excel',
    fields: [SHEETS, ...TABLE_OPTS],
    run: async ctx => {
      const f = ctx.files[0], wb = await readBook(f), sheets = sheetsOf(wb, ctx.o.sheets).map(s => ({name: s, rows: sheetRows(wb.Sheets[s])})).filter(s => s.rows.length);
      if (!sheets.length) fail('The sheet is empty, so there is nothing to put in the PDF.');
      const doc = await tablesToPdf(sheets, {...ctx.o, title: true}, base(f.name), ctx.progress);
      return {outs: [{blob: pdfBlob(await doc.save()), name: `${base(f.name)}.pdf`}], note: doc._nxNote};
    }},
  {id: 'csv-to-pdf', cat: 'excel', icon: 'doc', name: 'CSV to PDF', desc: 'Turn CSV data into a clean PDF table', kw: 'table print', exts: ['csv', 'tsv', 'txt'], label: 'CSV, TSV, TXT', browse: 'Browse CSV',
    fields: [SEP_IN, ...TABLE_OPTS],
    run: async ctx => {
      const f = ctx.files[0], wb = await readBook(f, {sep: ctx.o.sep}), rows = sheetRows(wb.Sheets[wb.SheetNames[0]]);
      if (!rows.length) fail('The CSV file is empty.');
      const doc = await tablesToPdf([{name: base(f.name), rows}], ctx.o, base(f.name), ctx.progress);
      return {outs: [{blob: pdfBlob(await doc.save()), name: `${base(f.name)}.pdf`}], note: doc._nxNote};
    }},
  {id: 'excel-to-json', cat: 'excel', icon: 'json', name: 'Excel to JSON', desc: 'Convert Excel or CSV data to JSON (for apps and websites)', kw: 'xlsx csv api data', exts: [...XL_IN, 'csv'], label: XL_LABEL + ', CSV', multi: true, browse: 'Browse Excel',
    fields: [SHEETS, F.sel('shape', 'Structure', ['Each row as an object (first row = names)', 'Each row as a list (array)'], 0), F.chk('pretty', 'Readable formatting', true)],
    run: async ctx => {
      const outs = []; let preview = '';
      for (let i = 0; i < ctx.files.length; i++) {
        const f = ctx.files[i]; ctx.progress(i / ctx.files.length, f.name);
        const wb = await readBook(f, {types: true}), names = sheetsOf(wb, ctx.o.sheets);
        const conv = s => { const rows = XLSX.utils.sheet_to_json(wb.Sheets[s], ctx.o.shape === 1 ? {header: 1, defval: null, blankrows: true} : {defval: null, blankrows: true});
          while (rows.length && Object.values(rows[rows.length - 1]).every(v => v == null || v === '')) rows.pop();
          return rows; };
        const data = names.length === 1 ? conv(names[0]) : Object.fromEntries(names.map(s => [s, conv(s)]));
        const fixDates = v => v instanceof Date ? localStamp(v) : v === '' ? null : Array.isArray(v) ? v.map(fixDates) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, fixDates(x)])) : v;
        const json = JSON.stringify(fixDates(data), null, ctx.o.pretty ? 2 : 0);
        if (!preview) preview = json;
        outs.push({blob: textBlob(json, 'application/json'), name: `${base(f.name)}.json`});
      }
      return {outs, text: preview};
    }},
  {id: 'json-to-excel', cat: 'excel', icon: 'sheet', name: 'JSON to Excel', desc: 'Turn JSON data into an Excel (XLSX) table', kw: 'xlsx api data', exts: ['json'], label: 'JSON', multi: true, browse: 'Browse JSON', fields: [],
    run: async ctx => {
      needXlsx();
      const outs = [];
      const flat = (o, p = '', r = Object.create(null)) => { for (const [k, v] of Object.entries(o)) { const key = p ? p + '.' + k : k; if (v && typeof v === 'object' && !Array.isArray(v) && !(v instanceof Date)) flat(v, key, r); else r[key] = Array.isArray(v) ? (v.every(x => x === null || typeof x !== 'object') ? v.join(', ') : JSON.stringify(v)) : v; } return r; };
      const toSheet = arr => {
        if (!Array.isArray(arr)) arr = [arr];
        if (arr.every(Array.isArray)) return XLSX.utils.aoa_to_sheet(arr.map(r => r.map(c => c && typeof c === 'object' ? JSON.stringify(c) : c)));
        if (arr.every(x => x && typeof x === 'object')) return XLSX.utils.json_to_sheet(arr.map(x => flat(x)));
        return XLSX.utils.aoa_to_sheet([['value'], ...arr.map(v => [v && typeof v === 'object' ? JSON.stringify(v) : v])]);
      };
      for (let i = 0; i < ctx.files.length; i++) {
        const f = ctx.files[i]; ctx.progress(i / ctx.files.length, f.name);
        let data; try { data = JSON.parse(await readText(f.file)); } catch (e) { fail(`"${f.name}" is not valid JSON: ${e.message}`); }
        const wb = XLSX.utils.book_new();
        const isMap = data && typeof data === 'object' && !Array.isArray(data) && Object.values(data).length && Object.values(data).every(Array.isArray);
        if (isMap) for (const [k, v] of Object.entries(data)) XLSX.utils.book_append_sheet(wb, autoWidth(toSheet(v)), uniqueSheet(wb, k));
        else XLSX.utils.book_append_sheet(wb, autoWidth(toSheet(data)), 'Sheet1');
        outs.push({blob: writeXlsx(wb), name: `${base(f.name)}.xlsx`, note: `${wb.SheetNames.length} sheet${wb.SheetNames.length > 1 ? 's' : ''}`});
      }
      return outs;
    }},
  {id: 'xlsx-to-html', cat: 'excel', icon: 'code', name: 'XLSX to HTML', desc: 'Turn Excel sheets into a web page (HTML table)', kw: 'excel web table', exts: [...XL_IN, 'csv'], label: XL_LABEL + ', CSV', multi: true, browse: 'Browse Excel', fields: [SHEETS],
    run: async ctx => {
      const outs = [];
      for (let i = 0; i < ctx.files.length; i++) {
        const f = ctx.files[i]; ctx.progress(i / ctx.files.length, f.name);
        const wb = await readBook(f), names = sheetsOf(wb, ctx.o.sheets);
        const body = names.map(s => `<section>${names.length > 1 ? `<h2>${esc(s)}</h2>` : ''}${XLSX.utils.sheet_to_html(wb.Sheets[s], {header: '', footer: ''}).replace(/href="(?!https?:|mailto:|#)[^"]*"/gi, 'href="#"')}</section>`).join('\n');
        const html = `<!DOCTYPE html>\n<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(base(f.name))}</title><style>body{font-family:Arial,Helvetica,sans-serif;margin:24px;color:#1b1e23}h1{font-size:20px}h2{font-size:17px;margin:28px 0 8px}table{border-collapse:collapse;font-size:13px}td,th{border:1px solid #c9ced6;padding:4px 8px;vertical-align:top}tr:first-child td{background:#eef0f3;font-weight:bold}section{overflow-x:auto}</style></head><body><h1>${esc(base(f.name))}</h1>\n${body}\n</body></html>\n`;
        outs.push({blob: textBlob(html, 'text/html'), name: `${base(f.name)}.html`});
      }
      return outs;
    }},

  // ----------------------------------------------------- Word & document
  {id: 'docx-to-txt', cat: 'doc', icon: 'text', name: 'DOCX to TXT', desc: 'Save all the text from a Word (DOCX) file as TXT', kw: 'word text', exts: ['docx'], label: 'DOCX', multi: true, browse: 'Browse Word', fields: [],
    run: async ctx => {
      const outs = []; let preview = '';
      for (let i = 0; i < ctx.files.length; i++) {
        const f = ctx.files[i]; ctx.progress(i / ctx.files.length, f.name);
        const t = docxText(new Uint8Array(await f.file.arrayBuffer()), f.name);
        if (!preview) preview = t;
        outs.push({blob: textBlob(t), name: `${base(f.name)}.txt`});
      }
      return {outs, text: preview};
    }},
  {id: 'txt-to-docx', cat: 'doc', icon: 'doc', name: 'TXT to DOCX', desc: 'Turn a text file into a Word (DOCX) document. Urdu lines stay right-to-left', kw: 'word text', exts: ['txt', 'md', 'log'], label: 'TXT', multi: true, browse: 'Browse TXT',
    fields: [F.sel('font', 'Font', ['Calibri', 'Arial', 'Times New Roman', 'Courier New'], 0), F.sel('size', 'Size', ['10 pt', '11 pt', '12 pt', '14 pt'], 1)],
    run: async ctx => {
      const outs = [];
      for (let i = 0; i < ctx.files.length; i++) { const f = ctx.files[i]; ctx.progress(i / ctx.files.length, f.name); outs.push({blob: makeDocx(await readText(f.file), ctx.o, base(f.name)), name: `${base(f.name)}.docx`}); }
      return outs;
    }},
  {id: 'txt-to-pdf', cat: 'doc', icon: 'doc', name: 'TXT to PDF', desc: 'Turn a text file into a PDF', kw: 'text', exts: ['txt', 'md', 'log', 'csv'], label: 'TXT', browse: 'Browse TXT',
    fields: [F.sel('page', 'Page size', ['A4', 'Letter'], 0), F.sel('size', 'Text size', ['10 pt', '11 pt', '12 pt', '14 pt'], 1), F.chk('nums', 'Page numbers at the bottom', true)],
    run: async ctx => {
      const f = ctx.files[0], L = await textToPdf(await readText(f.file), ctx.o, base(f.name));
      await renderOps(L.doc, L.M, L.pages, L.W, L.H, ctx.progress);
      return {outs: [{blob: pdfBlob(await L.doc.save()), name: `${base(f.name)}.pdf`}], note: L.M.latin ? '' : 'This text has letters such as Urdu or Hindi, so pages were saved as images (text cannot be selected).'};
    }},

  // ------------------------------------------------------------ Utilities
  {id: 'word-counter', cat: 'util', icon: 'hash', name: 'Word counter', desc: 'Count words, characters, sentences and reading time', kw: 'count characters letters', exts: ['txt', 'docx', 'pdf', 'md'], label: 'TXT, DOCX, PDF', textOk: true, btn: 'Count words',
    fields: [F.area('text', 'Paste text here (or choose a file above)', 'Type or paste your text here…')],
    run: async ctx => {
      let t = String(ctx.o.text || ''), src = 'Typed text';
      if (ctx.files.length) { const f = ctx.files[0]; t = (await extractText(f, ctx.progress)).replace(/^--- Page \d+ ---$/gm, ''); src = f.name; }
      if (!t.trim()) fail('There is no text to count.');
      const s = textStats(t);
      const stats = [['Words', s.words.toLocaleString()], ['Characters', s.chars.toLocaleString()], ['Without spaces', s.noSpace.toLocaleString()], ['Sentences', s.sentences.toLocaleString()], ['Paragraphs', s.paras.toLocaleString()], ['Lines', s.lines.toLocaleString()], ['Reading time', s.read], ['Speaking time', s.speak]];
      const rep = `NEXORA Word counter\nSource: ${src}\n\n` + stats.map(([k, v]) => `${k}: ${v}`).join('\n') + (s.top.length ? '\n\nMost frequent words:\n' + s.top.map(([w, n]) => `${w}: ${n}`).join('\n') : '') + '\n';
      return {outs: [{blob: textBlob(rep), name: src === 'Typed text' ? `NEXORA_word_count_${stamp()}.txt` : `${base(src)}_word_count.txt`}], stats, title: `${s.words.toLocaleString()} words`, note: src,
        grid: s.top.length ? {head: ['Most frequent words', 'Times'], rows: s.top.map(([w, n]) => [w, String(n)])} : null};
    }},
  {id: 'text-extractor', cat: 'util', icon: 'text', name: 'Text extractor', desc: 'Pull all text out of PDF, Word, Excel, PowerPoint, HTML and more', kw: 'pptx odt rtf html extract text', exts: TEXT_EXTS, label: 'PDF, DOCX, XLSX, PPTX, ODT, RTF, HTML, TXT, CSV, JSON', multi: true, browse: 'Browse files',
    fields: [F.chk('one', 'Put the text of all files in one TXT', false)],
    run: async ctx => {
      const parts = [];
      for (let i = 0; i < ctx.files.length; i++) { const f = ctx.files[i]; ctx.progress(i / ctx.files.length, f.name); parts.push([f.name, await extractText(f)]); }
      const outs = ctx.o.one && parts.length > 1 ? [{blob: textBlob(parts.map(([n, t]) => `===== ${n} =====\n${t}`).join('\n')), name: `NEXORA_text_${stamp()}.txt`}]
        : parts.map(([n, t]) => ({blob: textBlob(t), name: `${base(n)}.txt`, note: `${(textStats(t).words).toLocaleString()} words`}));
      const empty = parts.filter(([, t]) => !t.replace(/--- (Page|Slide) \d+ ---/g, '').trim()).map(([n]) => n);
      return {outs, text: parts[0][1], note: empty.length ? `No text found in: ${empty.join(', ')} (they may be scanned files)` : ''};
    }},
  {id: 'doc-metadata', cat: 'util', icon: 'info', name: 'Document metadata viewer', desc: 'See the details of any document or photo: author, dates, pages, camera', kw: 'properties exif author', exts: ['*'], label: 'Any file', btn: 'Show metadata', browse: 'Browse file', fields: [],
    run: async ctx => {
      const f = ctx.files[0], e = extOf(f.name), [kind] = await sniff(f.file);
      let rows = [['File name', f.name], ['Size', `${human(f.file.size)} (${f.file.size.toLocaleString()} bytes)`], ['Actual format', kind]];
      if (f.file.lastModified) rows.push(['Last modified', fmtDate(f.file.lastModified)]);
      const bytes = new Uint8Array(await f.file.arrayBuffer());
      if (kind.startsWith('PDF')) {
        const doc = await pjLoad(bytes), {info} = await doc.getMetadata(), p1 = (await doc.getPage(1)).getViewport({scale: 1});
        const d = s => { try { const x = pdfjsLib.PDFDateString.toDateObject(s); return x ? fmtDate(x) : ''; } catch (er) { return ''; } };
        rows.push(['Pages', doc.numPages], ['Page size', `${Math.round(p1.width / 72 * 25.4)} × ${Math.round(p1.height / 72 * 25.4)} mm`], ['PDF version', info.PDFFormatVersion], ['Title', info.Title], ['Author', info.Author], ['Subject', info.Subject], ['Keywords', info.Keywords], ['Creator (app)', info.Creator], ['Producer', info.Producer], ['Created', d(info.CreationDate)], ['Modified', d(info.ModDate)]);
        doc.destroy();
      } else if (/DOCX|XLSX|PPTX/.test(kind)) {
        const z = unzip(bytes, f.name, x => x.name === 'docProps/core.xml' || x.name === 'docProps/app.xml');
        if (z['docProps/core.xml']) rows.push(...xmlProps(fromU8(z['docProps/core.xml']), [['title', 'Title'], ['subject', 'Subject'], ['creator', 'Author'], ['keywords', 'Keywords'], ['description', 'Description'], ['lastModifiedBy', 'Last saved by'], ['revision', 'Revision'], ['category', 'Category']]),
          ...xmlProps(fromU8(z['docProps/core.xml']), [['created', 'Created'], ['modified', 'Modified'], ['lastPrinted', 'Last printed']]).map(([k, v]) => [k, fmtDate(v)]));
        if (z['docProps/app.xml']) rows.push(...xmlProps(fromU8(z['docProps/app.xml']), [['Application', 'App'], ['AppVersion', 'App version'], ['Company', 'Company'], ['Pages', 'Pages'], ['Words', 'Words'], ['Characters', 'Characters'], ['Slides', 'Slides'], ['Notes', 'Notes'], ['TotalTime', 'Editing time (min)']]));
        if (/XLSX/.test(kind)) { try { const wb = XLSX.read(bytes, {type: 'array', bookSheets: true}); rows.push(['Sheets', `${wb.SheetNames.length}: ${wb.SheetNames.join(', ')}`]); } catch (er) {} }
      } else if (/OpenDocument/.test(kind)) {
        const z = unzip(bytes, f.name, x => x.name === 'meta.xml');
        if (z['meta.xml']) { rows.push(...xmlProps(fromU8(z['meta.xml']), [['title', 'Title'], ['subject', 'Subject'], ['initial-creator', 'Author'], ['creator', 'Last saved by'], ['generator', 'App']])); rows.push(...xmlProps(fromU8(z['meta.xml']), [['creation-date', 'Created'], ['date', 'Modified']]).map(([k, v]) => [k, fmtDate(v)])); const st = byLocal(parseXml(fromU8(z['meta.xml'])), 'document-statistic')[0]; if (st) for (const a of st.attributes) rows.push([a.localName.replace(/-count$/, '').replace(/^./, c => c.toUpperCase()), a.value]); }
      } else if (/image/i.test(kind) && !/TIFF|PSD|ICO|HEIC|AVIF/.test(kind)) {
        try { const im = await createImageBitmap(f.file); rows.push(['Dimensions', `${im.width} × ${im.height} px`], ['Megapixels', (im.width * im.height / 1e6).toFixed(1) + ' MP']); im.close(); } catch (er) {}
        const ex = exifOf(bytes); if (ex) rows.push(...Object.entries(ex));
      } else if (/ZIP|APK|JAR|EPUB/.test(kind)) {
        try { const n = []; fflate.unzipSync(bytes, {filter: x => { n.push(x); return false; }}); rows.push(['Files inside', n.filter(x => !x.name.endsWith('/')).length], ['Total size inside', human(n.reduce((a, x) => a + (x.originalSize || 0), 0))]); } catch (er) {}
      } else if (/text|CSV|JSON|HTML|XML|RTF/i.test(kind)) {
        const t = await extractText(f), s = textStats(t); rows.push(['Lines', s.lines], ['Words', s.words], ['Characters', s.chars]);
      }
      rows = rows.map(([k, v]) => [k, v === undefined || v === null || v === '' ? '—' : String(v)]).filter(([k, v]) => !(v === '—' && !['Title', 'Author'].includes(k)));
      return {outs: [{blob: textBlob(rows.map(([k, v]) => `${k}: ${v}`).join('\n') + '\n'), name: `${base(f.name)}_metadata.txt`}], table: rows, title: 'Metadata ready'};
    }},
  {id: 'file-size-checker', cat: 'util', icon: 'scale', name: 'File size checker', desc: 'See file sizes and check them against an upload limit', kw: 'mb kb bytes limit upload', exts: ['*'], label: 'Any file', multi: true, btn: 'Check sizes', browse: 'Browse files',
    fields: [F.num('limit', 'Limit (MB): larger files are flagged. 0 = no limit', 0, 0, 100000)],
    run: async ctx => {
      const lim = Math.max(0, +ctx.o.limit || 0) * 1048576, total = ctx.files.reduce((a, f) => a + f.file.size, 0);
      const rows = ctx.files.map((f, i) => { const sz = f.file.size, over = lim && sz > lim; const r = [String(i + 1), f.name, human(sz), sz.toLocaleString(), lim ? (over ? 'Over limit' : 'OK') : '—']; r.flag = over; r.bytes = sz; return r; });
      const over = rows.filter(r => r.flag).length;
      const csv = '﻿' + [['#', 'File', 'Size', 'Bytes', 'Status'], ...rows.map(r => [r[0], r[1], r[2], r.bytes, r[4]])].map(r => r.map(c => `"${String(c).replace(/"/g, '""').replace(/^[=+\-@\t\r]/, "'$&")}"`).join(',')).join('\r\n') + `\r\n"","Total","${human(total)}","${total}",""\r\n`;
      return {outs: [{blob: textBlob(csv, 'text/csv'), name: `NEXORA_file_sizes_${stamp()}.csv`}], title: `Total ${human(total)}`, note: `${ctx.files.length} files${lim ? ` · ${over ? over + ' over the limit' : 'all within the limit'}` : ''}`,
        grid: {head: ['#', 'File', 'Size', 'Bytes', 'Status'], rows}};
    }},
  {id: 'format-detector', cat: 'util', icon: 'scan', name: 'File format detector', desc: 'Find a file\'s real format, even if the extension is wrong', kw: 'type extension mime magic', exts: ['*'], label: 'Any file', multi: true, btn: 'Detect format', browse: 'Browse files', fields: [],
    run: async ctx => {
      const rows = [];
      for (let i = 0; i < ctx.files.length; i++) {
        const f = ctx.files[i]; ctx.progress(i / ctx.files.length, f.name);
        const [kind, det] = await sniff(f.file), ext = extOf(f.name), ok = extMatches(ext, det);
        const r = [f.name, ext ? '.' + ext : '(none)', kind, ok ? 'Correct' : `Wrong — actually .${det}`]; r.flag = !ok; rows.push(r);
      }
      const bad = rows.filter(r => r.flag).length;
      const rep = 'NEXORA File format detector\n\n' + rows.map(r => `${r[0]}\n  Extension: ${r[1]}\n  Actual format: ${r[2]}\n  Result: ${r[3]}`).join('\n\n') + '\n';
      return {outs: [{blob: textBlob(rep), name: `NEXORA_formats_${stamp()}.txt`}], title: bad ? `${bad} file${bad > 1 ? 's have' : ' has'} the wrong extension` : 'All extensions are correct', grid: {head: ['File', 'Extension', 'Actual format', 'Result'], rows}};
    }},
  {id: 'zip-creator', cat: 'util', icon: 'zip', name: 'ZIP creator', desc: 'Pack several files into one ZIP file', kw: 'archive compress pack', exts: ['*'], label: 'Any file', multi: true, btn: 'Create ZIP', browse: 'Browse files',
    fields: [F.txt('zname', 'ZIP file name', 'NEXORA_files', 'For example my_documents'), F.sel('level', 'Compression', ['Normal', 'Maximum (slower)', 'No compression (fastest)'], 0)],
    run: async ctx => {
      const data = {}, seen = {};
      for (let i = 0; i < ctx.files.length; i++) {
        const f = ctx.files[i]; ctx.progress(.6 * i / ctx.files.length, `Reading: ${f.name}`);
        let n = safeName(f.name), k = 2; while (seen[n.toLowerCase()]) n = `${base(safeName(f.name))} (${k++})${extOf(f.name) ? '.' + extOf(f.name) : ''}`; seen[n.toLowerCase()] = 1;
        data[n] = [new Uint8Array(await f.file.arrayBuffer()), {mtime: f.file.lastModified || Date.now()}];
      }
      ctx.progress(.7, 'Creating ZIP…'); await sleep0();
      const zip = fflate.zipSync(data, {level: [6, 9, 0][ctx.o.level || 0]});
      const name = (safeName(String(ctx.o.zname || '').trim() || 'NEXORA_files').replace(/^[._]+/, '') || 'NEXORA_files').replace(/\.zip$/i, '') + '.zip', total = ctx.files.reduce((a, f) => a + f.file.size, 0);
      return {outs: [{blob: new Blob([zip], {type: MIME.zip}), name, note: `${ctx.files.length} files · original ${human(total)}`}]};
    }},
  {id: 'zip-extractor', cat: 'util', icon: 'zip', name: 'ZIP extractor', desc: 'Open a ZIP file and save the files inside it', kw: 'unzip archive open', exts: ['zip'], label: 'ZIP', btn: 'Extract', browse: 'Browse ZIP', fields: [],
    run: async ctx => {
      const f = ctx.files[0]; ctx.progress(.3, 'Opening ZIP…'); await sleep0();
      const bytes = new Uint8Array(await f.file.arrayBuffer());
      // Read the central directory first: total size (zip bombs), encryption flags, symlinks.
      const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
      let total = 0, encrypted = 0; const links = new Set();
      for (let p = bytes.length - 22; p >= 0 && bytes.length - p <= 65558; p--) {
        if (dv.getUint32(p, true) !== 0x06054b50) continue;
        const count = dv.getUint16(p + 10, true); let cd = dv.getUint32(p + 16, true);
        for (let k = 0; k < count && cd + 46 <= bytes.length && dv.getUint32(cd, true) === 0x02014b50; k++) {
          const flags = dv.getUint16(cd + 8, true), size = dv.getUint32(cd + 24, true);
          const nl = dv.getUint16(cd + 28, true), xl = dv.getUint16(cd + 30, true), cl = dv.getUint16(cd + 32, true);
          const mode = dv.getUint32(cd + 38, true) >>> 16;
          const nm = new TextDecoder().decode(bytes.subarray(cd + 46, cd + 46 + nl));
          total += size; if (flags & 1) encrypted++;
          if ((mode & 0o170000) === 0o120000) links.add(nm);
          cd += 46 + nl + xl + cl;
        }
        break;
      }
      if (encrypted) fail(`"${f.name}" is password-protected. NEXORA cannot open password-protected ZIP files.`);
      if (total > 500 * 1048576) fail(`This ZIP expands to ${human(total)}, which is too large to open safely on this device.`);
      const ents = [];
      try {
        const uz = new fflate.Unzip(); uz.register(fflate.UnzipInflate);
        let zerr = null;
        uz.onfile = file => {
          const chunks = [];
          file.ondata = (err, data, fin) => { if (err) zerr = err; else { chunks.push(data); if (fin) ents.push([file.name, chunks]); } };
          file.start();
        };
        uz.push(bytes, true);
        if (zerr) throw zerr;
      } catch (e) { fail(`"${f.name}" could not be opened. The ZIP is damaged or uses unsupported compression.`); }
      const files = ents.filter(([n]) => !n.endsWith('/') && !n.startsWith('__MACOSX/') && !/(^|\/)\.DS_Store$/.test(n) && !links.has(n));
      if (!files.length) fail(ents.length ? 'This ZIP has no files.' : `"${f.name}" could not be opened. The ZIP is damaged.`);
      const seen = {}, outs = files.map(([path, chunks]) => {
        const data = new Uint8Array(chunks.reduce((a, c) => a + c.length, 0));
        let off = 0; for (const c of chunks) { data.set(c, off); off += c.length; }
        let nm = safeName(path).replace(/^[._]+/, '') || 'file';
        const e = extOf(nm); let k = 2;
        while (seen[nm.toLowerCase()]) nm = `${base(safeName(path))} (${k++})${e ? '.' + e : ''}`;
        seen[nm.toLowerCase()] = 1;
        return {blob: new Blob([data], {type: MIME[e] || 'application/octet-stream'}), name: nm, show: path, thumb: ['jpg', 'jpeg', 'png', 'webp', 'gif', 'bmp'].includes(e)};
      });
      return {outs, noZip: true, note: `${outs.length} files · total ${human(outs.reduce((a, o) => a + o.blob.size, 0))}` + (links.size ? ` · ${links.size} link(s) inside were skipped for safety` : '')};
    }},
);

// =========================================================== PHASE 3 (part 1)
// Compress, repair and convert PDFs (to Word and Excel), and more document formats. All on the device.

// Text of a PDF page as lines: pdf.js items grouped by their baseline, left to right.
async function pdfLines(page) {
  const tc = await page.getTextContent(), rows = [];
  for (const it of tc.items) {
    if (!it.str || !it.str.trim()) continue; // pdf.js fills gaps with space items; the gaps themselves mark spaces and columns
    const x = it.transform[4], y = it.transform[5], h = Math.abs(it.transform[3]) || it.height || 10;
    let r = rows.find(q => Math.abs(q.y - y) < Math.max(q.h, h) * 0.5);
    if (!r) rows.push(r = {y, h, items: []});
    r.items.push({x, w: it.width || 0, s: it.str, h});
  }
  rows.sort((a, b) => b.y - a.y);
  rows.forEach(r => r.items.sort((a, b) => a.x - b.x));
  return rows;
}
function rowText(r) {
  let s = '', end = null;
  for (const it of r.items) {
    if (end !== null && it.x - end > it.h * 0.15 && !/\s$/.test(s) && !/^\s/.test(it.s)) s += ' ';
    s += it.s; end = it.x + it.w;
  }
  return s.replace(/\s+$/, '');
}
// A wide gap between pieces of text on one line starts a new cell; cells line up into columns by where they start.
function rowCells(r) {
  const cells = []; let cur = null, end = null;
  for (const it of r.items) {
    const gap = end === null ? Infinity : it.x - end;
    if (!cur || gap > Math.max(it.h * 1.2, 8)) cells.push(cur = {x: it.x, s: it.s});
    else cur.s += (gap > it.h * 0.15 && !/\s$/.test(cur.s) && !/^\s/.test(it.s) ? ' ' : '') + it.s;
    end = it.x + it.w;
  }
  return cells.map(c => ({x: c.x, s: c.s.trim()})).filter(c => c.s);
}
function tableOf(rows) {
  const all = rows.map(rowCells), xs = all.flat().map(c => c.x).sort((a, b) => a - b), cols = [];
  for (const x of xs) if (!cols.length || x - cols[cols.length - 1] > 12) cols.push(x);
  return all.filter(c => c.length).map(cells => {
    const row = [];
    for (const c of cells) { let k = 0; for (let j = 0; j < cols.length; j++) if (cols[j] <= c.x + 6) k = j; while (row[k] !== undefined) k++; row[k] = c.s; }
    return Array.from(row, v => v === undefined ? '' : /^-?\d+(\.\d+)?$/.test(v) ? +v : v);
  });
}
const NO_TEXT = 'No text was found in this PDF. It may be a scanned (photo) PDF: use the OCR PDF tool first.';
const pageList = (o, n) => String(o.pages || '').trim() ? parseRanges(o.pages, n) : [...Array(n).keys()];

// Word runs (bold, italic, underline) from a DOCX, paragraph by paragraph.
function docxRuns(bytes, name) {
  const z = unzip(bytes, name, f => f.name === 'word/document.xml');
  if (!z['word/document.xml']) fail(`"${name}" does not look like a valid DOCX (old .doc files are not supported).`);
  const body = byLocal(parseXml(fromU8(z['word/document.xml'])), 'body')[0], paras = [];
  if (!body) return paras;
  for (const p of byLocal(body, 'p')) {
    const runs = [];
    for (const r of byLocal(p, 'r')) {
      const pr = byLocal(r, 'rPr')[0], tag = n => pr && byLocal(pr, n)[0];
      const on = n => { const e = tag(n); return !!e && !['0', 'false', 'none'].includes(e.getAttribute('w:val')); };
      let t = '';
      for (const c of r.childNodes) { if (c.nodeType !== 1) continue; const n = c.localName; if (n === 't') t += c.textContent; else if (n === 'tab') t += '\t'; else if (n === 'br' || n === 'cr') t += '\n'; }
      if (t) runs.push({t, b: on('b'), i: on('i'), u: on('u')});
    }
    paras.push(runs);
  }
  return paras;
}
const rtfEsc = s => Array.from(s).map(ch => {
  const c = ch.codePointAt(0);
  if (ch === '\\' || ch === '{' || ch === '}') return '\\' + ch;
  if (ch === '\t') return '\\tab ';
  if (ch === '\n') return '\\line ';
  if (c < 128) return ch;
  if (c < 0x10000) return `\\u${c > 32767 ? c - 65536 : c}?`;
  const h = 0xD800 + ((c - 0x10000) >> 10), l = 0xDC00 + ((c - 0x10000) & 1023);
  return `\\u${h - 65536}?\\u${l - 65536}?`;
}).join('');
function makeRtf(paras) {
  return '{\\rtf1\\ansi\\ansicpg1252\\deff0\\uc1{\\fonttbl{\\f0\\fswiss Calibri;}}\\f0\\fs22\n'
    + paras.map(runs => (isRtl(runs.map(r => r.t).join('')) ? '\\pard\\rtlpar ' : '\\pard ')
      + runs.map(r => `{${r.b ? '\\b ' : ''}${r.i ? '\\i ' : ''}${r.u ? '\\ul ' : ''}${rtfEsc(r.t)}}`).join('') + '\\par\n').join('') + '}';
}
// Reads the text of an RTF file, keeping bold, italic and underline.
function rtfParse(s) {
  if (!/^\s*\{\\rtf/.test(s)) fail('This file is not an RTF document.');
  const paras = [[]], stack = [], DEST = new Set(['fonttbl', 'colortbl', 'stylesheet', 'info', 'pict', 'object', 'header', 'footer', 'headerl', 'headerr', 'headerf', 'footerl', 'footerr', 'footerf', 'footnote', 'fldinst', 'themedata', 'colorschememapping', 'latentstyles', 'datastore', 'xmlnstbl', 'listtable', 'listoverridetable', 'rsidtbl', 'generator', 'shppict', 'nonshppict', 'filetbl', 'revtbl', 'listtext', 'pntext']);
  let st = {b: false, i: false, u: false, skip: false, uc: 1}, i = 0, skipN = 0, dec = new TextDecoder('windows-1252');
  const add = t => {
    if (st.skip || !t) return;
    const p = paras[paras.length - 1], last = p[p.length - 1];
    if (last && last.b === st.b && last.i === st.i && last.u === st.u) last.t += t; else p.push({t, b: st.b, i: st.i, u: st.u});
  };
  const para = () => { if (!st.skip) paras.push([]); };
  const WORDS = {line: '\n', tab: '\t', cell: '\t', emdash: '—', endash: '–', bullet: '•', lquote: '‘', rquote: '’', ldblquote: '“', rdblquote: '”', emspace: ' ', enspace: ' '};
  while (i < s.length) {
    const ch = s[i];
    if (ch === '{') { stack.push({...st}); i++; continue; }
    if (ch === '}') { st = stack.pop() || st; i++; continue; }
    if (ch === '\r' || ch === '\n') { i++; continue; }
    if (ch !== '\\') { if (skipN) skipN--; else add(ch); i++; continue; }
    const nx = s[i + 1];
    if (nx === '\\' || nx === '{' || nx === '}') { if (skipN) skipN--; else add(nx); i += 2; continue; }
    if (nx === "'") { const h = parseInt(s.substr(i + 2, 2), 16); if (skipN) skipN--; else if (!isNaN(h)) add(dec.decode(Uint8Array.of(h))); i += 4; continue; }
    if (nx === '*') { st.skip = true; i += 2; continue; }
    if (nx === '~') { add(' '); i += 2; continue; }
    if (nx === '_') { add('-'); i += 2; continue; }
    if (nx === '\n' || nx === '\r') { para(); i += 2; continue; }
    const m = /^([a-zA-Z]+)(-?\d+)? ?/.exec(s.slice(i + 1, i + 48));
    if (!m) { i += 2; continue; }
    i += 1 + m[0].length;
    const w = m[1], n = m[2] === undefined ? null : +m[2];
    if (w === 'par' || w === 'sect' || w === 'row' || w === 'page') para();
    else if (WORDS[w]) add(WORDS[w]);
    else if (w === 'b') st.b = n !== 0; else if (w === 'i') st.i = n !== 0;
    else if (w === 'ul') st.u = n !== 0; else if (w === 'ulnone') st.u = false;
    else if (w === 'plain') st.b = st.i = st.u = false;
    else if (w === 'u' && n !== null) { add(String.fromCharCode(n < 0 ? n + 65536 : n)); skipN = st.uc; }
    else if (w === 'uc') st.uc = n ?? 1;
    else if (w === 'ansicpg' && n) { try { dec = new TextDecoder('windows-' + n); } catch (e) {} }
    else if (DEST.has(w)) st.skip = true;
  }
  while (paras.length > 1 && !paras[paras.length - 1].length) paras.pop();
  return paras;
}
const runsText = paras => paras.map(r => r.map(x => x.t).join('')).join('\n');

// When the lost tail held the catalogue and page tree (common: many writers put them last),
// rebuild pages from the content streams that survived, with a standard font standing in.
async function salvageContentStreams(str, objs, name) {
  try {
    const contents = [];
    for (const [num, off] of objs) {
      const end = str.indexOf('endobj', off), seg = str.slice(off, end);
      const sm = seg.indexOf('stream\n'); if (sm < 0) continue;
      const em = seg.lastIndexOf('\nendstream'); if (em < sm) continue;
      let data = Uint8Array.from(seg.slice(sm + 7, em), c => c.charCodeAt(0) & 255);
      if (/FlateDecode/.test(seg.slice(0, sm))) { try { data = fflate.decompressSync(data); } catch (e) { continue; } }
      const text = new TextDecoder('latin1').decode(data);
      if (/\bBT\b/.test(text) && /\b(Tj|TJ)\b/.test(text)) contents.push({data, text});
    }
    if (!contents.length) return null;
    const doc = await PDFLib.PDFDocument.create();
    const font = await doc.embedFont(PDFLib.StandardFonts.Helvetica);
    let kept = 0;
    for (const c of contents) {
      try {
        const page = doc.addPage([595, 842]);
        const fonts = {};
        for (const m of c.text.matchAll(/\/([A-Za-z0-9]+)\s+[\d.]+\s+Tf/g)) fonts[m[1]] = font.ref;
        if (!Object.keys(fonts).length) fonts.F1 = font.ref;
        page.node.set(PDFLib.PDFName.of('Resources'), doc.context.obj({Font: fonts}));
        page.node.set(PDFLib.PDFName.of('Contents'), doc.context.register(doc.context.flateStream(c.data)));
        kept++;
      } catch (e) {}
    }
    if (!kept) return null;
    const saved = await doc.save();
    const check = await pdfjsLib.getDocument({data: saved.slice(0), isEvalSupported: false}).promise;
    let readable = 0;
    for (let i = 1; i <= check.numPages; i++) { const tc = await (await check.getPage(i)).getTextContent(); if (tc.items.length) readable++; }
    check.destroy();
    if (!readable) return null;
    return {outs: [{blob: pdfBlob(saved), name: `${base(name || 'file')}_repaired.pdf`}],
      note: `The file was cut short, so NEXORA rebuilt ${kept} page${kept === 1 ? '' : 's'} from the content that survived. Page sizes and fonts may differ from the original, so check the result before you use it.`};
  } catch (e) { return null; }
}

// Salvages a truncated PDF: trims to the last complete object, rebuilds the xref table from
// scanned object offsets, then keeps only pages that copy and reopen cleanly. Returns a tool
// result or null. (Catalogues packed in object streams cannot be found this way.)
async function salvageTruncated(bytes, progress, name) {
  try {
    let str = ''; for (let i = 0; i < bytes.length; i += 32768) str += String.fromCharCode(...bytes.subarray(i, i + 32768));
    const lastEnd = str.lastIndexOf('endobj');
    if (lastEnd < 0) return null;
    str = str.slice(0, lastEnd + 6);
    const objs = new Map(), re = /(?:^|\n)(\d+) (\d+) obj\b/g;
    let m;
    while ((m = re.exec(str))) objs.set(+m[1], m.index + (str[m.index] === '\n' ? 1 : 0));
    let root = null, info = null;
    for (const [num, off] of objs) {
      const seg = str.slice(off, off + 600);
      if (!root && /\/Type\s*\/Catalog/.test(seg)) root = num;
      if (!info && /\/Title\s*\(/.test(seg)) info = num;
    }
    if (!root) return salvageContentStreams(str, objs, name);
    if (objs.size < 3) return null;
    const max = Math.max(...objs.keys());
    let out = str + '\n';
    const xrefPos = out.length;
    out += `xref\n0 ${max + 1}\n0000000000 65535 f \n`;
    for (let i = 1; i <= max; i++) out += objs.has(i) ? String(objs.get(i)).padStart(10, '0') + ' 00000 n \n' : '0000000000 65535 f \n';
    out += `trailer\n<< /Size ${max + 1} /Root ${root} 0 R${info ? ` /Info ${info} 0 R` : ''} >>\nstartxref\n${xrefPos}\n%%EOF\n`;
    const rebuilt = Uint8Array.from(out, c => c.charCodeAt(0) & 255);
    const src = await PDFLib.PDFDocument.load(rebuilt, {updateMetadata: false, throwOnInvalidObject: false});
    const total = src.getPageCount();
    if (!total) return null;
    const keep = [];
    for (let i = 0; i < total; i++) {
      progress && progress(i / total, `Recovering page ${i + 1} / ${total}`);
      try {
        const one = await PDFLib.PDFDocument.create();
        const [pg] = await one.copyPages(src, [i]); one.addPage(pg);
        const saved = await one.save();
        const check = await pdfjsLib.getDocument({data: saved.slice(0), isEvalSupported: false}).promise;
        const page = await check.getPage(1);
        await page.getTextContent();
        check.destroy();
        keep.push(i);
      } catch (e) {}
    }
    if (!keep.length) return null;
    const doc = copyMeta(src, await PDFLib.PDFDocument.create());
    (await doc.copyPages(src, keep)).forEach(pg => doc.addPage(pg));
    return {outs: [{blob: pdfBlob(await doc.save()), name: `${base(name || 'file')}_repaired.pdf`}],
      note: `The file was cut short, so NEXORA recovered the ${keep.length} complete page${keep.length === 1 ? '' : 's'} it could read${keep.length < total ? ` (of ${total})` : ''}. Check the result before you use it.`};
  } catch (e) { return null; }
}

TOOLS.push(
  {id: 'compress-pdf', cat: 'pdf', icon: 'compress', name: 'Compress PDF', desc: 'Make a PDF file smaller', kw: 'reduce size shrink', ...PDF_IN,
    fields: [F.sel('level', 'Compression', ['Light: keeps text and quality', 'Strong: pages become images (smallest)'], 0),
      F.sel('img', 'Image quality (Strong only)', ['Good (150 DPI)', 'Smaller (110 DPI)', 'Smallest (80 DPI)'], 0)],
    run: async ctx => {
      const f = ctx.files[0], bytes = new Uint8Array(await f.file.arrayBuffer()); let blob;
      if (ctx.o.level === 0) {
        ctx.progress(.3, 'Rebuilding the file');
        const d = await plLoad(bytes); blob = pdfBlob(await d.save({useObjectStreams: true}));
      } else {
        const doc = await pjLoad(bytes), n = doc.numPages, dpi = [150, 110, 80][ctx.o.img], q = [.72, .62, .5][ctx.o.img], pages = [];
        for (let i = 0; i < n; i++) {
          ctx.progress(i / n, `Page ${i + 1} / ${n}`);
          const vp = (await doc.getPage(i + 1)).getViewport({scale: 1}), c = await renderPage(doc, i, dpi / 72, '#ffffff');
          const jpg = new Uint8Array(await (await encode(c, 'jpg', q)).arrayBuffer());
          pages.push({jpg, w: c.width, h: c.height, pw: vp.width, ph: vp.height, dw: vp.width, dh: vp.height, x: 0, y: 0}); c.width = c.height = 0;
        }
        doc.destroy(); blob = buildImagePdf(pages);
      }
      const saved = f.file.size - blob.size;
      if (saved <= 0) fail(ctx.o.level === 0 ? 'Light compression could not make this PDF smaller; it is already compact. Try Strong compression.' : 'Strong compression did not make this PDF smaller; it is already small.');
      return {outs: [{blob, name: `${base(f.name)}_compressed.pdf`}],
        note: `${human(f.file.size)} → ${human(blob.size)} (${saved / f.file.size < .005 ? 'less than 1' : Math.min(99, Math.round(saved / f.file.size * 100))}% smaller).` + (ctx.o.level === 1 ? ' The pages are now pictures, so the text cannot be selected or searched.' : '')};
    }},
  {id: 'pdf-to-word', cat: 'pdf', icon: 'doc', name: 'PDF to Word', desc: 'Turn the text of a PDF into an editable Word (DOCX) file', kw: 'docx doc editable', ...PDF_IN,
    fields: [F.sel('font', 'Font', ['Calibri', 'Arial', 'Times New Roman', 'Courier New'], 0), F.sel('size', 'Size', ['10 pt', '11 pt', '12 pt', '14 pt'], 1), PAGESTR],
    run: async ctx => {
      const f = ctx.files[0], doc = await pjLoad(new Uint8Array(await f.file.arrayBuffer())), n = doc.numPages, idx = pageList(ctx.o, n);
      let text = '', chars = 0;
      for (let k = 0; k < idx.length; k++) {
        ctx.progress(k / idx.length, `Page ${idx[k] + 1} / ${n}`);
        const rows = await pdfLines(await doc.getPage(idx[k] + 1)); let t = '', prev = null;
        for (const r of rows) { if (prev && prev.y - r.y > Math.max(prev.h, r.h) * 1.9) t += '\n'; t += rowText(r) + '\n'; prev = r; }
        chars += t.trim().length; text += (k ? '\f\n' : '') + t;
      }
      doc.destroy();
      if (!chars) fail(NO_TEXT);
      return {outs: [{blob: makeDocx(text.replace(/\n+$/, ''), ctx.o, base(f.name)), name: `${base(f.name)}.docx`}],
        note: 'The text was copied line by line, one PDF page per Word page. Pictures, tables, fonts and exact layout are not copied, so check the document before you use it.'};
    }},
  {id: 'pdf-to-excel', cat: 'pdf', icon: 'sheet', name: 'PDF to Excel', desc: 'Put the text and tables of a PDF into an Excel (XLSX) sheet', kw: 'xlsx table spreadsheet', ...PDF_IN,
    fields: [F.sel('sheets', 'Sheets', ['One sheet per page', 'All pages in one sheet'], 0), PAGESTR],
    run: async ctx => {
      const f = ctx.files[0], doc = await pjLoad(new Uint8Array(await f.file.arrayBuffer())), n = doc.numPages, idx = pageList(ctx.o, n);
      const wb = XLSX.utils.book_new(), all = []; let cells = 0;
      for (let k = 0; k < idx.length; k++) {
        ctx.progress(k / idx.length, `Page ${idx[k] + 1} / ${n}`);
        const t = tableOf(await pdfLines(await doc.getPage(idx[k] + 1)));
        cells += t.flat().filter(v => v !== '').length;
        if (ctx.o.sheets === 0) XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(t.length ? t : [['']]), `Page ${idx[k] + 1}`);
        else all.push(...t, []);
      }
      doc.destroy();
      if (!cells) fail(NO_TEXT);
      if (ctx.o.sheets === 1) XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(all), 'PDF');
      return {outs: [{blob: writeXlsx(wb), name: `${base(f.name)}.xlsx`}],
        note: 'Each line of text became a row, and text after a wide gap went into the next column. Tables with merged cells or without clear gaps may need some fixing.'};
    }},
  {id: 'pdf-repair', cat: 'pdf', icon: 'check', name: 'Repair PDF', desc: 'Try to fix a damaged PDF that will not open', kw: 'fix broken corrupt recover', ...PDF_IN, fields: [],
    run: async ctx => {
      const f = ctx.files[0], bytes = new Uint8Array(await f.file.arrayBuffer());
      try {
        ctx.progress(.2, 'Rebuilding the file');
        const d = await PDFLib.PDFDocument.load(bytes, {updateMetadata: false, throwOnInvalidObject: false});
        if (!d.getPageCount()) throw new Error('no pages');
        return {outs: [{blob: pdfBlob(await d.save()), name: `${base(f.name)}_repaired.pdf`}], note: 'The structure of the PDF was rebuilt. Text, pictures and links are kept.'};
      } catch (e) {
        if (/encrypt/i.test((e && e.message) || '')) fail('This PDF is password-protected. NEXORA cannot repair protected PDFs.');
      }
      let doc;
      try { doc = await pdfjsLib.getDocument({data: bytes.slice(0), isEvalSupported: false, stopAtErrors: false}).promise; }
      catch (e) {
        if (e && e.name === 'PasswordException') fail('This PDF is password-protected. NEXORA cannot repair protected PDFs.');
        // Truncated file: trim to the last complete object, rebuild the xref table by scanning
        // object offsets, then keep only the pages that still copy and open cleanly.
        const salvaged = await salvageTruncated(bytes, ctx.progress, f.name);
        if (salvaged) return salvaged;
        fail('This PDF is too damaged to repair. NEXORA could not find any readable pages in it.');
      }
      const n = doc.numPages, pages = [];
      for (let i = 0; i < n; i++) {
        ctx.progress(i / n, `Page ${i + 1} / ${n}`);
        try {
          const vp = (await doc.getPage(i + 1)).getViewport({scale: 1}), c = await renderPage(doc, i, 150 / 72, '#ffffff');
          pages.push({jpg: new Uint8Array(await (await encode(c, 'jpg', .85)).arrayBuffer()), w: c.width, h: c.height, pw: vp.width, ph: vp.height, dw: vp.width, dh: vp.height, x: 0, y: 0}); c.width = c.height = 0;
        } catch (e) {}
      }
      doc.destroy();
      if (!pages.length) fail('This PDF is too damaged to repair. NEXORA could not find any readable pages in it.');
      return {outs: [{blob: buildImagePdf(pages), name: `${base(f.name)}_repaired.pdf`}],
        note: `The PDF was rebuilt from its readable pages (${pages.length} of ${n}) as pictures, so the text cannot be selected.`};
    }},
  {id: 'docx-to-rtf', cat: 'doc', icon: 'doc', name: 'DOCX to RTF', desc: 'Turn a Word (DOCX) file into RTF, keeping bold, italic and underline', kw: 'word rich text', exts: ['docx'], label: 'DOCX', multi: true, browse: 'Browse Word', fields: [],
    run: async ctx => {
      const outs = [];
      for (let i = 0; i < ctx.files.length; i++) { const f = ctx.files[i]; ctx.progress(i / ctx.files.length, f.name); outs.push({blob: new Blob([makeRtf(docxRuns(new Uint8Array(await f.file.arrayBuffer()), f.name))], {type: MIME.rtf}), name: `${base(f.name)}.rtf`}); }
      return {outs, note: 'Text, line breaks, bold, italic and underline were kept. Pictures, tables and page layout are not copied.'};
    }},
  {id: 'rtf-to-docx', cat: 'doc', icon: 'doc', name: 'RTF to DOCX', desc: 'Turn an RTF document into Word (DOCX), keeping bold, italic and underline', kw: 'word rich text', exts: ['rtf'], label: 'RTF', multi: true, browse: 'Browse RTF',
    fields: [F.sel('font', 'Font', ['Calibri', 'Arial', 'Times New Roman', 'Courier New'], 0), F.sel('size', 'Size', ['10 pt', '11 pt', '12 pt', '14 pt'], 1)],
    run: async ctx => {
      const outs = []; let preview = '';
      for (let i = 0; i < ctx.files.length; i++) {
        const f = ctx.files[i]; ctx.progress(i / ctx.files.length, f.name);
        const paras = rtfParse(new TextDecoder('latin1').decode(new Uint8Array(await f.file.arrayBuffer())));
        if (!preview) preview = runsText(paras);
        outs.push({blob: makeDocx(paras, ctx.o, base(f.name)), name: `${base(f.name)}.docx`});
      }
      return {outs, text: preview, note: 'Text, bold, italic and underline were kept. Pictures, tables and page layout are not copied.'};
    }},
  {id: 'odt-to-docx', cat: 'doc', icon: 'doc', name: 'ODT to DOCX', desc: 'Turn an OpenDocument text (ODT) file into Word (DOCX)', kw: 'libreoffice openoffice word', exts: ['odt'], label: 'ODT', multi: true, browse: 'Browse ODT',
    fields: [F.sel('font', 'Font', ['Calibri', 'Arial', 'Times New Roman', 'Courier New'], 0), F.sel('size', 'Size', ['10 pt', '11 pt', '12 pt', '14 pt'], 1)],
    run: async ctx => {
      const outs = []; let preview = '';
      for (let i = 0; i < ctx.files.length; i++) {
        const f = ctx.files[i]; ctx.progress(i / ctx.files.length, f.name);
        const t = odfText(new Uint8Array(await f.file.arrayBuffer()), f.name);
        if (!preview) preview = t;
        outs.push({blob: makeDocx(t.replace(/\n+$/, ''), ctx.o, base(f.name)), name: `${base(f.name)}.docx`});
      }
      return {outs, text: preview, note: 'The text, paragraphs and tabs were kept. Formatting, pictures and page layout are not copied.'};
    }},
  {id: 'html-to-pdf', cat: 'doc', icon: 'code', name: 'HTML to PDF', desc: 'Turn the text of a web page (HTML file) into a PDF', kw: 'web page htm', exts: ['html', 'htm'], label: 'HTML', browse: 'Browse HTML',
    fields: [F.sel('page', 'Page size', ['A4', 'Letter'], 0), F.sel('size', 'Text size', ['10 pt', '11 pt', '12 pt', '14 pt'], 1), F.chk('nums', 'Page numbers at the bottom', true)],
    run: async ctx => {
      const f = ctx.files[0], text = htmlText(await readText(f.file));
      if (!text.trim()) fail('No text was found in this HTML file.');
      const L = await textToPdf(text, ctx.o, base(f.name));
      await renderOps(L.doc, L.M, L.pages, L.W, L.H, ctx.progress);
      return {outs: [{blob: pdfBlob(await L.doc.save()), name: `${base(f.name)}.pdf`}],
        note: 'The text of the page was kept in order. Pictures, colours and the page design are not copied.' + (L.M.latin ? '' : ' This text has letters such as Urdu or Hindi, so pages were saved as images (text cannot be selected).')};
    }},
);

// ------------------------------------------------ PDF passwords (AES-256 lock, RC4/AES unlock)
const cat = (...a) => { const r = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let o = 0; for (const x of a) { r.set(x, o); o += x.length; } return r; };
const same = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
const EMPTY = new Uint8Array(0), ZERO16 = new Uint8Array(16);
const rand = n => crypto.getRandomValues(new Uint8Array(n));
const toHex = b => Array.from(b, x => x.toString(16).padStart(2, '0')).join('');
function md5(d) {
  const K = [], S = [7, 12, 17, 22, 5, 9, 14, 20, 4, 11, 16, 23, 6, 10, 15, 21];
  for (let i = 0; i < 64; i++) K[i] = Math.floor(Math.abs(Math.sin(i + 1)) * 4294967296) >>> 0;
  const n = ((d.length + 8 >> 6) + 1) * 64, m = new Uint8Array(n); m.set(d); m[d.length] = 0x80;
  const bits = d.length * 8; for (let i = 0; i < 4; i++) m[n - 8 + i] = bits >>> 8 * i & 255; m[n - 4] = Math.floor(d.length / 536870912) & 255;
  let a0 = 0x67452301, b0 = 0xefcdab89, c0 = 0x98badcfe, d0 = 0x10325476;
  for (let o = 0; o < n; o += 64) {
    const M = []; for (let i = 0; i < 16; i++) M[i] = m[o + i * 4] | m[o + i * 4 + 1] << 8 | m[o + i * 4 + 2] << 16 | m[o + i * 4 + 3] << 24;
    let A = a0, B = b0, C = c0, D = d0;
    for (let i = 0; i < 64; i++) {
      let F, g;
      if (i < 16) { F = B & C | ~B & D; g = i; } else if (i < 32) { F = D & B | ~D & C; g = (5 * i + 1) % 16; }
      else if (i < 48) { F = B ^ C ^ D; g = (3 * i + 5) % 16; } else { F = C ^ (B | ~D); g = 7 * i % 16; }
      F = F + A + K[i] + M[g] | 0; A = D; D = C; C = B;
      const s = S[(i >> 4) * 4 + i % 4]; B = B + (F << s | F >>> 32 - s) | 0;
    }
    a0 = a0 + A | 0; b0 = b0 + B | 0; c0 = c0 + C | 0; d0 = d0 + D | 0;
  }
  const r = new Uint8Array(16); [a0, b0, c0, d0].forEach((v, i) => { for (let j = 0; j < 4; j++) r[i * 4 + j] = v >>> 8 * j & 255; });
  return r;
}
function rc4(key, data) {
  const s = new Uint8Array(256).map((_, i) => i), out = new Uint8Array(data.length);
  for (let i = 0, j = 0; i < 256; i++) { j = j + s[i] + key[i % key.length] & 255; const t = s[i]; s[i] = s[j]; s[j] = t; }
  for (let k = 0, i = 0, j = 0; k < data.length; k++) { i = i + 1 & 255; j = j + s[i] & 255; const t = s[i]; s[i] = s[j]; s[j] = t; out[k] = data[k] ^ s[s[i] + s[j] & 255]; }
  return out;
}
const sha = async (alg, b) => new Uint8Array(await crypto.subtle.digest(alg, b));
async function aes(key, iv, data, enc, pad = true) {
  const k = await crypto.subtle.importKey('raw', key, 'AES-CBC', false, ['encrypt', 'decrypt']);
  if (enc) { const r = new Uint8Array(await crypto.subtle.encrypt({name: 'AES-CBC', iv}, k, data)); return pad ? r : r.subarray(0, data.length); }
  if (!pad) { // add one valid padding block so the browser accepts data that has none
    const last = data.length ? data.subarray(data.length - 16) : iv;
    data = cat(data, new Uint8Array(await crypto.subtle.encrypt({name: 'AES-CBC', iv: last}, k, new Uint8Array(16).fill(16))).subarray(0, 16));
  }
  return new Uint8Array(await crypto.subtle.decrypt({name: 'AES-CBC', iv}, k, data));
}
const PAD32 = Uint8Array.of(0x28, 0xBF, 0x4E, 0x5E, 0x4E, 0x75, 0x8A, 0x41, 0x64, 0x00, 0x4E, 0x56, 0xFF, 0xFA, 0x01, 0x08, 0x2E, 0x2E, 0x00, 0xB6, 0xD0, 0x68, 0x3E, 0x80, 0x2F, 0x0C, 0xA9, 0xFE, 0x64, 0x53, 0x69, 0x7A);
const pwUtf8 = s => new TextEncoder().encode(String(s).normalize('NFKC')).subarray(0, 127);
const pwLatin = s => Uint8Array.from(Array.from(String(s)).slice(0, 32), c => c.charCodeAt(0) & 255);
// ISO 32000-2 hash (algorithm 2.B) used by 256-bit AES; revision 5 used plain SHA-256.
async function hash2B(pw, salt, udata, r) {
  let K = await sha('SHA-256', cat(pw, salt, udata));
  if (r === 5) return K;
  for (let round = 0; ; round++) {
    const one = cat(pw, K, udata), K1 = new Uint8Array(one.length * 64);
    for (let i = 0; i < 64; i++) K1.set(one, i * one.length);
    const E = await aes(K.subarray(0, 16), K.subarray(16, 32), K1, true, false);
    let m = 0; for (let i = 0; i < 16; i++) m += E[i];
    K = await sha(['SHA-256', 'SHA-384', 'SHA-512'][m % 3], E);
    if (round >= 63 && E[E.length - 1] <= round - 31) break;
  }
  return K.subarray(0, 32);
}
const pdfBytes = o => o && o.asBytes ? o.asBytes() : EMPTY;
function readEncrypt(doc) {
  const t = doc.context.trailerInfo; if (!t.Encrypt) return null;
  const P = PDFLib, e = doc.context.lookup(t.Encrypt, P.PDFDict), get = n => e.get(P.PDFName.of(n)), num = n => { const v = get(n); return v instanceof P.PDFNumber ? v.asNumber() : undefined; };
  const filt = get('Filter'); if (filt && filt.toString() !== '/Standard') fail('This PDF is locked with a certificate, not a password. NEXORA cannot unlock it.');
  const V = num('V') || 0, R = num('R') || 2, cf = n => {
    const name = get(n); if (!name || V < 4) return 'RC4';
    if (name.toString() === '/Identity') return 'None';
    const all = e.lookup(P.PDFName.of('CF')), d = all && all.lookup(name), m = d && d.get(P.PDFName.of('CFM'));
    return !m ? 'None' : {'/V2': 'RC4', '/AESV2': 'AESV2', '/AESV3': 'AESV3'}[m.toString()] || 'None';
  };
  const em = get('EncryptMetadata'), ids = t.ID && doc.context.lookup(t.ID);
  return {ref: t.Encrypt, V, R, len: (num('Length') || 40) / 8, O: pdfBytes(get('O')), U: pdfBytes(get('U')), OE: pdfBytes(get('OE')), UE: pdfBytes(get('UE')), P: num('P') | 0,
    em: !(em && em.toString() === 'false'), stm: cf('StmF'), str: cf('StrF'), id0: ids && ids.get ? pdfBytes(ids.get(0)) : EMPTY};
}
async function fileKey(enc, pw) {
  if (enc.R >= 5) {
    const p = pwUtf8(pw), U = enc.U.subarray(0, 48), O = enc.O;
    if (same(await hash2B(p, O.subarray(32, 40), U, enc.R), O.subarray(0, 32))) return aes(await hash2B(p, O.subarray(40, 48), U, enc.R), ZERO16, enc.OE, false, false);
    if (same(await hash2B(p, U.subarray(32, 40), EMPTY, enc.R), U.subarray(0, 32))) return aes(await hash2B(p, U.subarray(40, 48), EMPTY, enc.R), ZERO16, enc.UE, false, false);
    return null;
  }
  const n = enc.R === 2 ? 5 : enc.len, padPw = p => cat(p.subarray(0, 32), PAD32.subarray(0, 32 - Math.min(32, p.length)));
  const pb = Uint8Array.of(enc.P & 255, enc.P >> 8 & 255, enc.P >> 16 & 255, enc.P >>> 24);
  const userKey = up => { let k = md5(cat(padPw(up), enc.O, pb, enc.id0, enc.R >= 4 && !enc.em ? Uint8Array.of(255, 255, 255, 255) : EMPTY)); if (enc.R >= 3) for (let i = 0; i < 50; i++) k = md5(k.subarray(0, n)); return k.subarray(0, n); };
  const xk = (k, i) => k.map(b => b ^ i);
  const check = k => { if (enc.R === 2) return same(rc4(k, PAD32), enc.U.subarray(0, 32)); let x = rc4(k, md5(cat(PAD32, enc.id0))); for (let i = 1; i < 20; i++) x = rc4(xk(k, i), x); return same(x, enc.U.subarray(0, 16)); };
  let k = userKey(pwLatin(pw)); if (check(k)) return k;
  let ok = md5(padPw(pwLatin(pw))); if (enc.R >= 3) for (let i = 0; i < 50; i++) ok = md5(ok); ok = ok.subarray(0, n);
  let up = enc.O; if (enc.R === 2) up = rc4(ok, up); else for (let i = 19; i >= 0; i--) up = rc4(xk(ok, i), up);
  k = userKey(up); return check(k) ? k : null;
}
const refBytes = ref => Uint8Array.of(ref.objectNumber & 255, ref.objectNumber >> 8 & 255, ref.objectNumber >> 16 & 255, ref.generationNumber & 255, ref.generationNumber >> 8 & 255);
async function decryptWith(key, data, ref, method) {
  if (method === 'None') return data;
  if (method === 'AESV3' || method === 'AESV2') {
    const k = method === 'AESV3' ? key : md5(cat(key, refBytes(ref), Uint8Array.of(0x73, 0x41, 0x6C, 0x54))).subarray(0, Math.min(key.length + 5, 16));
    if (data.length < 32 || data.length % 16) return data.length < 16 ? EMPTY : data;
    try { return await aes(k, data.subarray(0, 16), data.subarray(16), false); } catch (e) { return aes(k, data.subarray(0, 16), data.subarray(16), false, false); }
  }
  return rc4(md5(cat(key, refBytes(ref))).subarray(0, Math.min(key.length + 5, 16)), data);
}
// Runs fn over every string and stream of the document's objects (not the Encrypt dictionary itself).
// Strings of objects that were packed in object streams are plain already (their stream was encrypted).
async function cryptObjects(doc, fn, skip, packed) {
  const P = PDFLib, list = doc.context.enumerateIndirectObjects();
  const visit = async (o, ref) => {
    if (o instanceof P.PDFString || o instanceof P.PDFHexString) return P.PDFHexString.of(toHex(await fn(o.asBytes(), ref, 'str')));
    if (o instanceof P.PDFDict) { for (const [k, v] of o.entries()) { const n = await visit(v, ref); if (n) o.set(k, n); } }
    else if (o instanceof P.PDFArray) { for (let i = 0; i < o.size(); i++) { const n = await visit(o.get(i), ref); if (n) o.set(i, n); } }
    return null;
  };
  for (let i = 0; i < list.length; i++) {
    const [ref, obj] = list[i];
    if (skip && ref === skip) continue;
    if (obj instanceof P.PDFRawStream) {
      const type = obj.dict.get(P.PDFName.of('Type'));
      if (type && type.toString() === '/XRef') continue;
      await visit(obj.dict, ref);
      if (!(type && type.toString() === '/Metadata' && fn.keepMeta)) obj.contents = await fn(obj.contents, ref, 'stm');
    } else if (!(packed && packed.has(ref.toString()))) await visit(obj, ref);
    if (i % 200 === 199) await sleep0();
  }
}
async function unlockPdf(bytes, pw) {
  const P = PDFLib, OSP = P.PDFObjectStreamParser, PP = P.PDFParser.prototype, origFor = OSP.forStream, origHdr = PP.parseIndirectObjectHeader;
  const held = new Map(); let last = null, swap = null;
  PP.parseIndirectObjectHeader = function () { return last = origHdr.call(this); };
  OSP.forStream = function (raw, tick) {
    const k = last && last.toString();
    if (swap) { if (swap.has(k)) raw.contents = swap.get(k); return origFor.call(this, raw, tick); }
    held.set(k, {raw, ref: last}); return {parseIntoContext: async () => {}};
  };
  const opts = {ignoreEncryption: true, updateMetadata: false, throwOnInvalidObject: false};
  try {
    let doc;
    try { doc = await P.PDFDocument.load(bytes, opts); } catch (e) { fail('The PDF could not be opened. The file is damaged or is not a PDF.'); }
    const enc = readEncrypt(doc);
    if (!enc) fail('This PDF has no password. It is already unlocked.');
    if (enc.R > 6) fail('This PDF uses a kind of lock NEXORA cannot open.');
    const key = await fileKey(enc, pw);
    if (!key) fail(pw ? 'The password is wrong. Check it and try again. Passwords are case-sensitive.' : 'Type the password of this PDF first.');
    const dec = (data, ref, kind) => decryptWith(key, data, ref, kind === 'str' ? enc.str : enc.stm);
    dec.keepMeta = !enc.em;
    let packed = null;
    if (held.size) { // objects inside compressed object streams: decrypt those streams, then read the file again
      const before = new Set(doc.context.enumerateIndirectObjects().map(([r]) => r.toString()));
      swap = new Map(); for (const [k, {raw, ref}] of held) swap.set(k, await dec(raw.contents, ref, 'stm'));
      doc = await P.PDFDocument.load(bytes, opts);
      packed = new Set(doc.context.enumerateIndirectObjects().map(([r]) => r.toString()).filter(k => !before.has(k)));
    }
    await cryptObjects(doc, dec, enc.ref, packed);
    doc.context.delete(enc.ref);
    delete doc.context.trailerInfo.Encrypt;
    return doc;
  } finally { OSP.forStream = origFor; PP.parseIndirectObjectHeader = origHdr; }
}
async function lockPdf(doc, userPw, ownerPw, perm) {
  const P = PDFLib, up = pwUtf8(userPw), op = pwUtf8(ownerPw), FK = rand(32);
  const uvs = rand(8), uks = rand(8), U = cat(await hash2B(up, uvs, EMPTY, 6), uvs, uks);
  const UE = await aes(await hash2B(up, uks, EMPTY, 6), ZERO16, FK, true, false);
  const ovs = rand(8), oks = rand(8), O = cat(await hash2B(op, ovs, U, 6), ovs, oks);
  const OE = await aes(await hash2B(op, oks, U, 6), ZERO16, FK, true, false);
  const Pv = (0xFFFFF0C0 | perm | 512) | 0;
  const perms = cat(Uint8Array.of(Pv & 255, Pv >> 8 & 255, Pv >> 16 & 255, Pv >>> 24, 255, 255, 255, 255, 0x54, 0x61, 0x64, 0x62), rand(4));
  const Perms = await aes(FK, ZERO16, perms, true, false);
  await cryptObjects(doc, async data => { const iv = rand(16); return cat(iv, await aes(FK, iv, data, true)); });
  const ctx = doc.context, H = b => P.PDFHexString.of(toHex(b));
  const dict = ctx.obj({Filter: 'Standard', V: 5, R: 6, Length: 256, P: Pv, EncryptMetadata: true, StmF: 'StdCF', StrF: 'StdCF',
    CF: {StdCF: {Type: 'CryptFilter', AuthEvent: 'DocOpen', CFM: 'AESV3', Length: 32}}});
  dict.set(P.PDFName.of('O'), H(O)); dict.set(P.PDFName.of('U'), H(U)); dict.set(P.PDFName.of('OE'), H(OE)); dict.set(P.PDFName.of('UE'), H(UE)); dict.set(P.PDFName.of('Perms'), H(Perms));
  ctx.trailerInfo.Encrypt = ctx.register(dict);
  const id = H(rand(16)); ctx.trailerInfo.ID = ctx.obj([id, id]);
  return new Uint8Array(await doc.save({useObjectStreams: false, updateFieldAppearances: false}));
}

// ------------------------------------------------------ PDF to PowerPoint
function makePptx(slides, sw, sh) {
  const E = v => Math.round(v * 12700), cx = E(sw), cy = E(sh), z = {};
  const NS = 'xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"';
  const X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>', REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/';
  const rels = list => `${X}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${list.map(([id, type, target]) => `<Relationship Id="${id}" Type="${type.startsWith('http') ? type : REL + type}" Target="${target}"/>`).join('')}</Relationships>`;
  const grp = '<p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>';
  const put = (k, v) => z[k] = typeof v === 'string' ? u8(v) : v;
  put('[Content_Types].xml', `${X}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="jpeg" ContentType="image/jpeg"/><Override PartName="/ppt/presentation.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml"/><Override PartName="/ppt/slideMasters/slideMaster1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideMaster+xml"/><Override PartName="/ppt/slideLayouts/slideLayout1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideLayout+xml"/><Override PartName="/ppt/theme/theme1.xml" ContentType="application/vnd.openxmlformats-officedocument.theme+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>${slides.map((_, i) => `<Override PartName="/ppt/slides/slide${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>`).join('')}</Types>`);
  put('_rels/.rels', rels([['rId1', 'officeDocument', 'ppt/presentation.xml'], ['rId2', 'http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties', 'docProps/core.xml']]));
  put('docProps/core.xml', `${X}<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:creator>NEXORA</dc:creator></cp:coreProperties>`);
  put('ppt/presentation.xml', `${X}<p:presentation ${NS} saveSubsetFonts="1"><p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="rId1"/></p:sldMasterIdLst><p:sldIdLst>${slides.map((_, i) => `<p:sldId id="${256 + i}" r:id="rId${i + 3}"/>`).join('')}</p:sldIdLst><p:sldSz cx="${cx}" cy="${cy}"/><p:notesSz cx="6858000" cy="9144000"/></p:presentation>`);
  put('ppt/_rels/presentation.xml.rels', rels([['rId1', 'slideMaster', 'slideMasters/slideMaster1.xml'], ['rId2', 'theme', 'theme/theme1.xml'], ...slides.map((_, i) => [`rId${i + 3}`, 'slide', `slides/slide${i + 1}.xml`])]));
  put('ppt/slideMasters/slideMaster1.xml', `${X}<p:sldMaster ${NS}><p:cSld><p:bg><p:bgRef idx="1001"><a:schemeClr val="bg1"/></p:bgRef></p:bg><p:spTree>${grp}</p:spTree></p:cSld><p:clrMap bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"/><p:sldLayoutIdLst><p:sldLayoutId id="2147483649" r:id="rId1"/></p:sldLayoutIdLst></p:sldMaster>`);
  put('ppt/slideMasters/_rels/slideMaster1.xml.rels', rels([['rId1', 'slideLayout', '../slideLayouts/slideLayout1.xml'], ['rId2', 'theme', '../theme/theme1.xml']]));
  put('ppt/slideLayouts/slideLayout1.xml', `${X}<p:sldLayout ${NS} type="blank" preserve="1"><p:cSld name="Blank"><p:spTree>${grp}</p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sldLayout>`);
  put('ppt/slideLayouts/_rels/slideLayout1.xml.rels', rels([['rId1', 'slideMaster', '../slideMasters/slideMaster1.xml']]));
  const clr = (n, v) => `<a:${n}><a:srgbClr val="${v}"/></a:${n}>`, solid = '<a:solidFill><a:schemeClr val="phClr"/></a:solidFill>', ln = w => `<a:ln w="${w}">${solid}</a:ln>`;
  put('ppt/theme/theme1.xml', `${X}<a:theme xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" name="NEXORA"><a:themeElements><a:clrScheme name="NEXORA"><a:dk1><a:sysClr val="windowText" lastClr="000000"/></a:dk1><a:lt1><a:sysClr val="window" lastClr="FFFFFF"/></a:lt1>${clr('dk2', '1F2328')}${clr('lt2', 'E7E9EC')}${clr('accent1', '5B6470')}${clr('accent2', '7D8794')}${clr('accent3', '9AA3AE')}${clr('accent4', '3E444C')}${clr('accent5', 'B8BEC6')}${clr('accent6', '2B3036')}${clr('hlink', '3E444C')}${clr('folHlink', '5B6470')}</a:clrScheme><a:fontScheme name="NEXORA"><a:majorFont><a:latin typeface="Calibri"/><a:ea typeface=""/><a:cs typeface=""/></a:majorFont><a:minorFont><a:latin typeface="Calibri"/><a:ea typeface=""/><a:cs typeface=""/></a:minorFont></a:fontScheme><a:fmtScheme name="NEXORA"><a:fillStyleLst>${solid}${solid}${solid}</a:fillStyleLst><a:lnStyleLst>${ln(6350)}${ln(12700)}${ln(19050)}</a:lnStyleLst><a:effectStyleLst><a:effectStyle><a:effectLst/></a:effectStyle><a:effectStyle><a:effectLst/></a:effectStyle><a:effectStyle><a:effectLst/></a:effectStyle></a:effectStyleLst><a:bgFillStyleLst>${solid}${solid}${solid}</a:bgFillStyleLst></a:fmtScheme></a:themeElements><a:objectDefaults/><a:extraClrSchemeLst/></a:theme>`);
  slides.forEach((s, i) => {
    const k = Math.min(cx / s.w, cy / s.h), w = Math.round(s.w * k), h = Math.round(s.h * k);
    put(`ppt/media/image${i + 1}.jpeg`, s.jpg);
    put(`ppt/slides/slide${i + 1}.xml`, `${X}<p:sld ${NS}><p:cSld><p:spTree>${grp}<p:pic><p:nvPicPr><p:cNvPr id="2" name="Page ${i + 1}"/><p:cNvPicPr><a:picLocks noChangeAspect="1"/></p:cNvPicPr><p:nvPr/></p:nvPicPr><p:blipFill><a:blip r:embed="rId2"/><a:stretch><a:fillRect/></a:stretch></p:blipFill><p:spPr><a:xfrm><a:off x="${(cx - w) >> 1}" y="${(cy - h) >> 1}"/><a:ext cx="${w}" cy="${h}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr></p:pic></p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sld>`);
    put(`ppt/slides/_rels/slide${i + 1}.xml.rels`, rels([['rId1', 'slideLayout', '../slideLayouts/slideLayout1.xml'], ['rId2', 'image', `../media/image${i + 1}.jpeg`]]));
  });
  return new Blob([fflate.zipSync(z, {level: 6})], {type: MIME.pptx});
}

// ------------------------------------------------------------ GIF encoder
// Median-cut palette (up to 255 colours plus one transparent), LZW-compressed frames.
function gifPalette(px, n) {
  const pts = [], step = Math.max(1, Math.floor(px.length / 4 / 60000));
  for (let i = 0; i < px.length; i += 4 * step) if (px[i + 3] >= 128) pts.push((px[i] << 16) | (px[i + 1] << 8) | px[i + 2]);
  if (!pts.length) pts.push(0);
  const boxes = [pts];
  while (boxes.length < n) {
    let bi = -1, br = 0, bc = 0;
    boxes.forEach((b, i) => { if (b.length < 2) return; for (let c = 0; c < 3; c++) { let lo = 255, hi = 0; for (const p of b) { const v = p >> (16 - 8 * c) & 255; if (v < lo) lo = v; if (v > hi) hi = v; } if (hi - lo > br) { br = hi - lo; bi = i; bc = c; } } });
    if (bi < 0) break;
    const sh = 16 - 8 * bc, b = boxes[bi].sort((x, y) => (x >> sh & 255) - (y >> sh & 255)), mid = b.length >> 1;
    boxes.splice(bi, 1, b.slice(0, mid), b.slice(mid));
  }
  return boxes.map(b => { let r = 0, g = 0, bl = 0; for (const p of b) { r += p >> 16 & 255; g += p >> 8 & 255; bl += p & 255; } return [r / b.length | 0, g / b.length | 0, bl / b.length | 0]; });
}
function gifIndex(px, pal, trans) {
  const cache = new Map(), idx = new Uint8Array(px.length / 4);
  for (let i = 0, j = 0; j < idx.length; i += 4, j++) {
    if (px[i + 3] < 128) { idx[j] = trans; continue; }
    const key = (px[i] >> 2 << 12) | (px[i + 1] >> 2 << 6) | (px[i + 2] >> 2);
    let k = cache.get(key);
    if (k === undefined) { let bd = Infinity; for (let p = 0; p < pal.length; p++) { const dr = pal[p][0] - px[i], dg = pal[p][1] - px[i + 1], db = pal[p][2] - px[i + 2], d = 2 * dr * dr + 4 * dg * dg + 3 * db * db; if (d < bd) { bd = d; k = p; } } cache.set(key, k); }
    idx[j] = k;
  }
  return idx;
}
function lzw(idx, minSize) {
  const out = [], clear = 1 << minSize, eoi = clear + 1; let size = minSize + 1, next = eoi + 1, dict = new Map(), acc = 0, nb = 0;
  const emit = c => { acc |= c << nb; nb += size; while (nb >= 8) { out.push(acc & 255); acc >>>= 8; nb -= 8; } };
  emit(clear); let cur = idx[0];
  for (let i = 1; i < idx.length; i++) {
    const k = idx[i], key = cur * 256 + k, f = dict.get(key);
    if (f !== undefined) { cur = f; continue; }
    emit(cur);
    if (next < 4096) { dict.set(key, next++); if (next > (1 << size) && size < 12) size++; }
    else { emit(clear); dict = new Map(); size = minSize + 1; next = eoi + 1; }
    cur = k;
  }
  emit(cur); emit(eoi); if (nb > 0) out.push(acc & 255);
  return out;
}
function encodeGif(frames, w, h, delayCs, loop) {
  const b = [], w16 = v => b.push(v & 255, v >> 8 & 255), str = s => b.push(...Array.from(s, c => c.charCodeAt(0)));
  str('GIF89a'); w16(w); w16(h); b.push(0x70, 0, 0);
  if (frames.length > 1 && loop) { b.push(0x21, 0xFF, 11); str('NETSCAPE2.0'); b.push(3, 1); w16(0); b.push(0); }
  for (const f of frames) {
    const pal = gifPalette(f, 255), trans = pal.length, idx = gifIndex(f, pal, trans), hasT = idx.includes(trans);
    b.push(0x21, 0xF9, 4, hasT ? 0x09 : 0x08); w16(frames.length > 1 ? delayCs : 0); b.push(hasT ? trans : 0, 0);
    b.push(0x2C); w16(0); w16(0); w16(w); w16(h); b.push(0x87);
    for (let i = 0; i < 256; i++) { const c = pal[i] || [0, 0, 0]; b.push(c[0], c[1], c[2]); }
    b.push(8); const data = lzw(idx, 8);
    for (let i = 0; i < data.length; i += 255) { const n = Math.min(255, data.length - i); b.push(n); for (let j = 0; j < n; j++) b.push(data[i + j]); }
    b.push(0);
  }
  b.push(0x3B);
  return new Blob([new Uint8Array(b)], {type: 'image/gif'});
}

TOOLS.push(
  {id: 'protect-pdf', cat: 'pdf', icon: 'lock', name: 'Protect PDF', desc: 'Lock a PDF with a password (256-bit AES)', kw: 'password encrypt secure lock', ...PDF_IN,
    fields: [F.pw('pw', 'Password to open the PDF', 'Type a password'), F.pw('pw2', 'Type the password again', 'Same password again'),
      F.chk('print', 'Allow printing', true), F.chk('copy', 'Allow copying text', true), F.chk('edit', 'Allow editing and comments', false)],
    run: async ctx => {
      const o = ctx.o, f = ctx.files[0];
      if (!o.pw) fail('Type a password first.');
      if (o.pw !== o.pw2) fail('The two passwords are not the same. Type them again.');
      if (!window.crypto || !crypto.subtle) fail('This browser cannot lock PDFs. Open NEXORA in a newer browser.');
      ctx.progress(.1, 'Reading the PDF');
      const doc = await plLoad(new Uint8Array(await f.file.arrayBuffer()));
      ctx.progress(.4, 'Locking');
      const all = o.print && o.copy && o.edit, owner = all ? o.pw : toHex(rand(16));
      const perm = (o.print ? 4 | 2048 : 0) | (o.copy ? 16 : 0) | (o.edit ? 8 | 32 | 256 | 1024 : 0);
      const out = await lockPdf(doc, o.pw, owner, perm);
      return {outs: [{blob: pdfBlob(out), name: `${base(f.name)}_protected.pdf`}],
        note: 'Keep your password safe. NEXORA does not save it, and the PDF cannot be opened without it.' + (all ? '' : ' The limits you chose (printing, copying, editing) are respected by most PDF apps.') + (new TextEncoder().encode(o.pw.normalize('NFKC')).length > 127 ? ' Note: PDF passwords use at most the first 127 bytes, so only that part of your long password is needed to open it.' : '')};
    }},
  {id: 'unlock-pdf', cat: 'pdf', icon: 'lock', name: 'Unlock PDF', desc: 'Remove the password from a PDF when you know the password', kw: 'password decrypt remove unlock', ...PDF_IN,
    fields: [F.pw('pw', 'PDF password', 'Type the password of this PDF')],
    run: async ctx => {
      const f = ctx.files[0];
      if (!window.crypto || !crypto.subtle) fail('This browser cannot unlock PDFs. Open NEXORA in a newer browser.');
      ctx.progress(.2, 'Checking the password');
      const doc = await unlockPdf(new Uint8Array(await f.file.arrayBuffer()), ctx.o.pw || '');
      ctx.progress(.7, 'Saving');
      const out = await doc.save({useObjectStreams: false, updateFieldAppearances: false});
      let ok = false; try { const d = await pdfjsLib.getDocument({data: out.slice(0), isEvalSupported: false}).promise; ok = d.numPages > 0; d.destroy(); } catch (e) {}
      if (!ok) fail('The password was right, but NEXORA could not rebuild this PDF without its lock.');
      return {outs: [{blob: pdfBlob(out), name: `${base(f.name)}_unlocked.pdf`}], note: 'The password was removed. Anyone with this file can now open it.'};
    }},
  {id: 'pdf-to-pptx', cat: 'pdf', icon: 'swap', name: 'PDF to PowerPoint', desc: 'Turn each PDF page into a PowerPoint (PPTX) slide', kw: 'pptx ppt slides presentation powerpoint', ...PDF_IN,
    fields: [F.sel('q', 'Picture quality', ['Normal (smaller file)', 'High', 'Very high (big file)'], 1), PAGESTR],
    run: async ctx => {
      const f = ctx.files[0], doc = await pjLoad(new Uint8Array(await f.file.arrayBuffer())), n = doc.numPages, idx = pageList(ctx.o, n), slides = [];
      const dpi = [110, 150, 220][ctx.o.q], first = (await doc.getPage(idx[0] + 1)).getViewport({scale: 1});
      for (let k = 0; k < idx.length; k++) {
        ctx.progress(k / idx.length, `Page ${idx[k] + 1} / ${n}`);
        const c = await renderPage(doc, idx[k], dpi / 72, '#ffffff');
        slides.push({jpg: new Uint8Array(await (await encode(c, 'jpg', .88)).arrayBuffer()), w: c.width, h: c.height}); c.width = c.height = 0;
      }
      doc.destroy();
      return {outs: [{blob: makePptx(slides, first.width, first.height), name: `${base(f.name)}.pptx`}],
        note: 'Each page became one slide showing the page as a picture, so it looks the same as the PDF. The text on the slides cannot be edited.'};
    }},
  {id: 'image-to-gif', cat: 'image', icon: 'image', name: 'Images to GIF', desc: 'Turn one image into a GIF, or several images into an animated GIF', kw: 'png to gif jpg to gif animation animated', exts: IMG_EXTS, label: IMG_LABEL, multi: true, order: true,
    fields: [F.sel('delay', 'Time per picture (animation)', ['0.2 seconds', '0.5 seconds', '1 second', '2 seconds'], 1), F.sel('size', 'Largest side', ['320 px', '480 px', '800 px', 'Keep size (up to 1200 px)'], 1), F.chk('loop', 'Play the animation again and again', true)],
    run: async ctx => {
      const n = ctx.files.length, max = [320, 480, 800, 1200][ctx.o.size], frames = [];
      let W, H;
      const bad = [];
      for (let i = 0; i < n; i++) {
        ctx.progress(i / (n + 1), `Picture ${i + 1} / ${n}`);
        let src; try { src = await decodeImage(ctx.files[i].file); } catch (e) { if (n === 1) throw e; bad.push(ctx.files[i].name); continue; }
        const [w, h] = dims(src);
        if (!i) { const s = Math.min(1, max / Math.max(w, h)); W = Math.max(1, Math.round(w * s)); H = Math.max(1, Math.round(h * s)); }
        const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d', {willReadFrequently: true});
        const k = Math.min(W / w, H / h); g.drawImage(src, (W - w * k) / 2, (H - h * k) / 2, w * k, h * k);
        frames.push(g.getImageData(0, 0, W, H).data); if (src.close) src.close();
        await sleep0();
      }
      if (!frames.length) fail(`None of the files could be opened: ${bad.join(', ')}`);
      ctx.progress(n / (n + 1), 'Making the GIF');
      const blob = encodeGif(frames, W, H, [20, 50, 100, 200][ctx.o.delay], ctx.o.loop);
      return {outs: [{blob, name: frames.length > 1 ? `NEXORA_${stamp()}.gif` : `${base(ctx.files[0].name)}.gif`}],
        note: (frames.length > 1 ? `Animated GIF with ${frames.length} pictures, ${W} × ${H} px.` : `GIF, ${W} × ${H} px.`) + ' A GIF can show at most 256 colours, so photos may look slightly grainy.' + (bad.length ? ` Skipped ${bad.length} file(s) that could not be opened: ${bad.join(', ')}.` : '')};
    }},
);

// ---------------------------------------------------------------- OCR (Tesseract, on the device)
// The engine and the language files are read by this page and handed to the worker, so the worker itself loads nothing.
const OCR_LANG = F.sel('lang', 'Language of the text', ['English', 'Urdu', 'English and Urdu'], 0);
const OCR_CODES = [['eng'], ['urd'], ['eng', 'urd']];
let ocrBase = null;
const getBytes = async url => { const r = await fetch(url); if (!r.ok) throw new Error(r.status); return new Uint8Array(await r.arrayBuffer()); };
function ocrEngine() {
  // language files end in .gz.bin because the APK packer unpacks and renames files that end in .gz
  if (!ocrBase) ocrBase = (async () => {
    const simd = WebAssembly.validate(Uint8Array.of(0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 10, 10, 1, 8, 0, 65, 0, 253, 15, 253, 98, 11));
    const txt = async u => { const r = await fetch(u); if (!r.ok) throw new Error(r.status); return r.text(); };
    if (!window.Tesseract) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'vendor/ocr/tesseract.min.js'; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
    const [core, worker] = await Promise.all([txt(`vendor/ocr/tesseract-core-${simd ? 'simd-' : ''}lstm.wasm.js`), txt('vendor/ocr/worker.min.js')]);
    // tesseract.js 7.0.0 passes a language object's data instead of its code to the engine; use the code
    const BUG = 'return"string"==typeof t?t:t.data}))', fixed = worker.replace(BUG, 'return"string"==typeof t?t:t.code}))');
    if (fixed === worker) throw new Error('worker');
    return {url: URL.createObjectURL(new Blob([core, '\n;\n', fixed], {type: 'text/javascript'})), langs: {}};
  })().catch(e => { ocrBase = null; throw e; });
  return ocrBase;
}
// Where .bin files cannot be served (the claude.ai artifact), the same gzip data comes as base64 in lang/<code>.js.
function ocrLangScript(c) {
  return new Promise((ok, no) => { const s = document.createElement('script'); s.src = `vendor/ocr/lang/${c}.js`; s.onload = ok; s.onerror = no; document.head.appendChild(s); })
    .then(() => { const b = atob((window.NX_LANG || {})[c] || ''); if (!b) throw new Error(c); return Uint8Array.from(b, ch => ch.charCodeAt(0)); });
}
async function ocrWorker(lang, onProgress) {
  if (typeof WebAssembly !== 'object') fail('This browser cannot run the text reader. Open NEXORA in a newer browser.');
  let eng;
  try {
    eng = await ocrEngine();
    for (const c of OCR_CODES[lang]) if (!eng.langs[c]) eng.langs[c] = await getBytes(`vendor/ocr/lang/${c}.traineddata.gz.bin`).catch(() => ocrLangScript(c));
  } catch (e) { fail('The text reader could not be loaded. Check your connection and try again.'); }
  try {
    return await new Promise((ok, no) => {
      const t = setTimeout(() => no(new Error('timeout')), 120000);
      Tesseract.createWorker(OCR_CODES[lang].map(c => ({code: c, data: eng.langs[c].slice()})), 1, {
        workerPath: eng.url, workerBlobURL: false, cacheMethod: 'none', gzip: true, errorHandler: e => { clearTimeout(t); no(e); },
        logger: m => { if (m.status === 'recognizing text' && onProgress) onProgress(m.progress || 0); }}).then(w => { clearTimeout(t); ok(w); }, e => { clearTimeout(t); no(e); });
    });
  } catch (e) { fail('The text reader could not start on this device.'); }
}
// Draws an image or canvas upright and large enough for reading; small pictures are enlarged.
function ocrCanvas(src, rot) {
  const [w, h] = dims(src), m = Math.max(w, h), s = m < 1200 ? Math.min(3, 1800 / m) : Math.min(1, 4000 / m);
  return draw(src, {w: w * s, h: h * s, rot: rot || 0, bg: '#ffffff'});
}

TOOLS.push(
  {id: 'ocr-image', cat: 'image', icon: 'scan', name: 'Image to text (OCR)', desc: 'Read the text in a photo or scan and save it as a TXT file', kw: 'ocr scan photo picture text recognize read extract', exts: IMG_EXTS, label: IMG_LABEL, multi: true, rot: true,
    fields: [OCR_LANG],
    run: async ctx => {
      const n = ctx.files.length, outs = [], bad = []; let all = '', found = 0, k = 0;
      ctx.progress(0, 'Starting the text reader');
      const w = await ocrWorker(ctx.o.lang, p => ctx.progress((k + p) / n, `Reading picture ${k + 1} / ${n}`));
      try {
        for (; k < n; k++) {
          const it = ctx.files[k];
          let src; try { src = await decodeImage(it.file); } catch (e) { if (n === 1) throw e; bad.push(it.name); continue; }
          const c = ocrCanvas(src, it.rot); if (src.close) src.close();
          ctx.progress(k / n, `Reading picture ${k + 1} / ${n}`);
          const t = ((await w.recognize(c)).data.text || '').replace(/[ \t]+\n/g, '\n').trim(); c.width = c.height = 0;
          if (t) found++;
          all += (n > 1 ? `--- ${it.name} ---\n` : '') + t + '\n\n';
          outs.push({blob: textBlob(t + '\n'), name: `${base(it.name)}.txt`});
        }
      } finally { await w.terminate(); }
      if (!found) fail(bad.length && bad.length === n ? `None of the files could be opened: ${bad.join(', ')}` : 'No text was found. Use a sharp, well-lit picture, and choose the right language.');
      return {outs, text: all.trim() + '\n', note: (found < n - bad.length ? `No text was found in ${n - bad.length - found} of the ${n - bad.length} pictures. ` : '') + (bad.length ? `Skipped ${bad.length} file(s) that could not be opened: ${bad.join(', ')}. ` : '') + 'Check the text before you use it: reading can make mistakes, especially with handwriting or blurry photos.'};
    }},
  {id: 'ocr-pdf', cat: 'pdf', icon: 'scan', name: 'OCR PDF', desc: 'Make a scanned PDF searchable, so its text can be found, selected and copied', kw: 'ocr scan scanned searchable text recognize', ...PDF_IN,
    fields: [OCR_LANG, F.chk('skip', 'Skip pages that already have text', true), F.chk('txt', 'Also save the text as a TXT file', false), PAGESTR],
    run: async ctx => {
      const f = ctx.files[0], bytes = new Uint8Array(await f.file.arrayBuffer()), out = await plLoad(bytes), doc = await pjLoad(bytes);
      const n = doc.numPages, idx = pageList(ctx.o, n); let text = '', done = 0, skipped = 0, k = 0;
      ctx.progress(0, 'Starting the text reader');
      const w = await ocrWorker(ctx.o.lang, p => ctx.progress((k + p) / idx.length, `Reading page ${idx[k] + 1} / ${n}`));
      try {
        for (; k < idx.length; k++) {
          const i = idx[k], page = await doc.getPage(i + 1);
          ctx.progress(k / idx.length, `Reading page ${i + 1} / ${n}`);
          const old = (await page.getTextContent()).items.map(x => x.str).join(' ').trim();
          if (ctx.o.skip && old.replace(/\s/g, '').length >= 50) { skipped++; text += `--- Page ${i + 1} ---\n${old}\n\n`; continue; }  // short stamps such as "Scanned with CamScanner" do not count
          const c = await renderPage(doc, i, 300 / 72, '#ffffff');
          const {data} = await w.recognize(c, {pdfTitle: base(f.name), pdfTextOnly: true}, {text: true, pdf: true}); c.width = c.height = 0;
          text += `--- Page ${i + 1} ---\n${(data.text || '').trim()}\n\n`;
          if (!(data.text || '').trim()) continue;
          const layer = await PDFLib.PDFDocument.load(new Uint8Array(data.pdf)), [emb] = await out.embedPdf(layer, [0]);
          const pg = out.getPage(i), box = pg.getCropBox(), rot = ((pg.getRotation().angle % 360) + 360) % 360;
          const W = rot % 180 ? box.height : box.width, H = rot % 180 ? box.width : box.height;
          const at = {0: [box.x, box.y], 90: [box.x + box.width, box.y], 180: [box.x + box.width, box.y + box.height], 270: [box.x, box.y + box.height]}[rot] || [box.x, box.y];
          pg.drawPage(emb, {x: at[0], y: at[1], width: W, height: H, rotate: PDFLib.degrees(rot)});
          done++;
        }
      } finally { await w.terminate(); doc.destroy(); }
      if (!done) fail(skipped && skipped === idx.length ? 'These pages already have text, so they can be searched already. Turn off "Skip pages that already have text" to read them again.' : 'No text was found. The scan may be too blurry, or the language may be wrong.');
      const outs = [{blob: pdfBlob(await out.save()), name: `${base(f.name)}_searchable.pdf`}];
      if (ctx.o.txt) outs.push({blob: textBlob(text), name: `${base(f.name)}.txt`});
      return {outs, text, note: `Text was added to ${done} page${done === 1 ? '' : 's'}. The pages look exactly the same; the text is hidden behind them so you can search, select and copy it. Reading can make mistakes, so check important text.`};
    }},
);

if (window.NX_NO_OCR) for (let i = TOOLS.length - 1; i >= 0; i--) if (/^ocr-/.test(TOOLS[i].id)) TOOLS.splice(i, 1);
const TOOL = Object.fromEntries(TOOLS.map(t => [t.id, t]));
const CATS = [['pdf', 'PDF tools'], ['image', 'Image tools'], ['excel', 'Excel & spreadsheet tools'], ['doc', 'Word & document tools'], ['util', 'Utilities']];
const POPULAR = ['image-to-pdf', 'merge-pdf', 'split-pdf', 'pdf-to-jpg', 'image-compressor', 'xlsx-to-pdf'];

async function imagesToPdf(ctx) {
  const o = ctx.o, MARG = [0, 18, 36], MAXPX = [2400, 1600, 1100], JQ = [.9, .78, .62], pages = [], bad = [], n = ctx.files.length;
  for (let k = 0; k < n; k++) {
    ctx.progress(k / n, `Page ${k + 1} / ${n}`);
    const it = ctx.files[k];
    let src; try { src = await decodeImage(it.file); } catch (e) { if (n === 1) throw e; bad.push(it.name); continue; }
    const [W, H] = dims(src), s = Math.min(1, MAXPX[o.quality] / Math.max(W, H));
    const c = draw(src, {w: W * s, h: H * s, rot: it.rot, bg: '#ffffff'}); if (src.close) src.close();
    const blob = await encode(c, 'jpg', JQ[o.quality]), w = c.width, h = c.height, m = MARG[o.margin], land = w > h;
    let pw, ph;
    if (o.page === 0) { pw = land ? 842 : 595; ph = land ? 595 : 842; } else if (o.page === 1) { pw = 595; ph = 842; }
    else if (o.page === 2) { pw = land ? 792 : 612; ph = land ? 612 : 792; } else { const q = 842 / Math.max(w, h); pw = w * q + 2 * m; ph = h * q + 2 * m; }
    const sc = Math.min((pw - 2 * m) / w, (ph - 2 * m) / h), dw = w * sc, dh = h * sc;
    pages.push({jpg: new Uint8Array(await blob.arrayBuffer()), w, h, pw, ph, dw, dh, x: (pw - dw) / 2, y: (ph - dh) / 2});
  }
  if (!pages.length) fail(`None of the files could be opened: ${bad.join(', ')}`);
  return {outs: [{blob: buildImagePdf(pages), name: `NEXORA_${stamp()}.pdf`}],
    note: bad.length ? `Skipped ${bad.length} file(s) that could not be opened: ${bad.join(', ')}.` : ''};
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
    else if (fld.type === 'area' || fld.type === 'pw') o[fld.k] = '';
    else o[fld.k] = null;
  }
  return o;
}
function renderOpts(el, t, o, onChange) {
  const vis = t.fields.filter(f => !f.when || f.when(o));
  if (el.id === 'optCard' && $('optWrap')) $('optWrap').hidden = !vis.length;
  if (!vis.length) { el.innerHTML = '<div class="opt"><span>This tool has no options. Just press Convert.</span></div>'; return; }
  el.innerHTML = vis.map(f => {
    const id = `f_${el.id}_${t.id}_${f.k}`;
    if (f.type === 'sel') return `<label class="opt" for="${id}"><span>${esc(f.label)}</span><select id="${id}" data-k="${f.k}">${f.opts.map((x, i) => `<option value="${i}"${i === o[f.k] ? ' selected' : ''}>${esc(x)}</option>`).join('')}</select></label>`;
    if (f.type === 'rng') return `<label class="opt" for="${id}"><span>${esc(f.label)}<b>${o[f.k]}${f.unit || ''}</b></span><input type="range" id="${id}" data-k="${f.k}" min="${f.min}" max="${f.max}" value="${o[f.k]}"></label>`;
    if (f.type === 'num') return `<label class="opt" for="${id}"><span>${esc(f.label)}</span><input type="number" inputmode="numeric" id="${id}" data-k="${f.k}" min="${f.min}" max="${f.max}" value="${o[f.k]}"></label>`;
    if (f.type === 'txt') return `<label class="opt" for="${id}"><span>${esc(f.label)}</span><input type="text" id="${id}" data-k="${f.k}" value="${esc(o[f.k])}" placeholder="${esc(f.ph || '')}"></label>`;
    if (f.type === 'pw') return `<label class="opt" for="${id}"><span>${esc(f.label)}</span><input type="password" id="${id}" data-k="${f.k}" autocomplete="new-password" autocapitalize="off" spellcheck="false" placeholder="${esc(f.ph || '')}"></label>`;
    if (f.type === 'area') return `<label class="opt" for="${id}"><span>${esc(f.label)}</span><textarea id="${id}" data-k="${f.k}" rows="7" placeholder="${esc(f.ph || '')}">${esc(o[f.k])}</textarea></label>`;
    if (f.type === 'chk') return `<label class="opt ck" for="${id}"><input type="checkbox" id="${id}" data-k="${f.k}"${o[f.k] ? ' checked' : ''}><span>${esc(f.label)}</span></label>`;
    return `<div class="opt"><span>${esc(f.label)}</span><div style="display:flex;gap:8px;align-items:center"><button class="btn sec sm" data-file="${f.k}">${ic('image')}Choose image</button><small class="mut" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${o[f.k] ? esc(o[f.k].name) : 'No image'}</small></div></div>`;
  }).join('');
  el.oninput = el.onchange = e => {
    const k = e.target.dataset && e.target.dataset.k; if (!k) return;
    const f = t.fields.find(x => x.k === k), tg = e.target;
    const v = f.type === 'chk' ? tg.checked : (f.type === 'txt' || f.type === 'area' || f.type === 'pw') ? tg.value : f.type === 'sel' ? parseInt(tg.value) : parseFloat(tg.value);
    if (f.type !== 'txt' && f.type !== 'area' && f.type !== 'pw' && f.type !== 'chk' && !isFinite(v)) return;
    o[k] = v; if (f.type !== 'area' && f.type !== 'pw') store(optKey(t, f), f.type === 'chk' ? (v ? '1' : '0') : String(v));
    if (f.type === 'rng') { const b = tg.closest('.opt').querySelector('b'); if (b) b.textContent = v + (f.unit || ''); }
    if (e.type === 'change' && (f.type === 'sel' || f.type === 'chk')) renderOpts(el, t, o, onChange);
    onChange && onChange(k);
    if (el.id === 'optCard') updateMake();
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
  const status = can ? '' : has ? (AND ? ' · not saved yet' : '') : ' · needs to be made again';
  return `<div class="card file" data-id="${esc(e.id)}"><span class="tile" style="width:44px;height:44px">${ic(iconFor(e.name))}</span><div class="t"><b>${esc(e.name)}</b><small>${esc(when)} · ${human(e.size)}${esc(e.tool ? ' · ' + e.tool : '')}${status}</small></div>${acts}</div>`;
}
function renderFiles() {
  const h = hist();
  $('recentWrap').hidden = !h.length; $('recent').innerHTML = h.slice(0, 3).map(e => fileRow(e, false)).join('');
  $('filesP').textContent = AND ? 'Files made and saved with this app. Removing one from the list does not delete the file.'
    : 'Files made in this browser. After you close the page, a file has to be made again to download it again.';
  $('allFiles').innerHTML = h.length ? `<div style="display:flex;justify-content:flex-end;margin-bottom:10px"><button class="btn sec sm" id="clearHist">${ic('trash')}Clear list</button></div>` + h.map(e => fileRow(e, true)).join('')
    : `<div class="card empty"><span class="tile" style="width:56px;height:56px">${ic('files')}</span><h2>No files yet</h2><p class="mut">Files you make will appear here.</p><a class="btn pri" href="#tools" style="margin-top:8px">${ic('tools')}Browse tools</a></div>`;
}
document.addEventListener('click', e => {
  if (e.target.closest('#clearHist')) {
    dialog('Clear the file list?', 'This removes every entry from "My files" on this device. Files you already saved are not deleted.', {okText: 'Yes, clear', yes: () => { setHist([]); renderFiles(); toast('File list cleared'); }});
    return;
  }
  const b = e.target.closest('.file[data-id] [data-a]'); if (!b) return;
  const id = b.closest('.file').dataset.id, en = hist().find(x => x.id === id);
  if (b.dataset.a === 'rm') { setHist(hist().filter(x => x.id !== id)); renderFiles(); toast('Removed from the list (the file was not deleted)'); }
  else if (b.dataset.a === 'dl' && blobs[id]) save(blobs[id], null);
  else if (en && b.dataset.a === 'open') { if (!AND.open(en.uri, MIME[extOf(en.name)] || '*/*')) toast('File not found. It may have been deleted or moved'); }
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
  if (msg) { msg.textContent = 'Download started. If the file did not arrive, '; const l = document.createElement('a'); l.href = u; l.download = name; l.textContent = 'click here'; msg.append(l, '.'); }
}
/** Save one output. Returns {status:'saved'|'cancelled'|'error', uri?}. */
async function save(out, msg) {
  const {blob, name} = out;
  if (msg) msg.textContent = 'Saving…';
  if (AND) {
    const r = await androidSave(blob, name);
    if (msg) msg.textContent = r.status === 'saved' ? 'Saved ✓' : r.status === 'cancelled' ? 'Save was cancelled.' : 'Could not save. Please try again.';
    if (r.status === 'saved' && out.hid) patchHist(out.hid, {uri: r.uri});
    return r;
  }
  const dl = await within(dlP, 4000);
  if (!dl) { direct(blob, name, msg); return {status: 'saved'}; }
  try { await dl.save({filename: name, data: blob}); if (msg) msg.textContent = 'Saved ✓ (check your Downloads folder)'; return {status: 'saved'}; }
  catch (e) {
    const c = e && e.code;
    if (c === 'declined') { if (msg) msg.textContent = 'Save was cancelled. Press again to retry.'; return {status: 'cancelled'}; }
    if (c === 'rate_limited') { if (msg) msg.textContent = 'Wait a moment, then press again.'; return {status: 'error'}; }
    if (c === 'host_unavailable') { if (msg) msg.textContent = 'Files cannot be saved inside this app. Open this link in a browser to save.'; return {status: 'error'}; }
    direct(blob, name, msg); return {status: 'saved'};
  }
}

// ------------------------------------------------------------------- nav
const NAV = [['home', 'home', 'Home'], ['tools', 'tools', 'All tools'], ['files', 'files', 'My files'], ['options', 'prefs', 'Settings']];
document.querySelectorAll('nav').forEach(n => n.innerHTML = NAV.map(([h, i, l]) => `<a href="#${h}" data-r="${h}">${ic(i)}<span>${l}</span></a>`).join(''));
const toolCard = t => `<a class="card tool" href="#${t.id}"><span class="tile">${ic(t.icon)}</span><span><b>${esc(t.name)}</b><span>${esc(t.desc)}</span></span>${ic('chevron')}</a>`;
$('toolsCount').textContent = `${TOOLS.length} free tools. Every tool runs on your device.`;

// ------------------------------------------------- categories and tabs
const CAT_SHORT = {pdf: 'PDF', image: 'Image', excel: 'Excel', doc: 'Word & text', util: 'Utilities'};
const CAT_ICON = {pdf: 'doc', image: 'image', excel: 'sheet', doc: 'text', util: 'tools'};
const tabsHtml = (sel, all) => (all ? [['all', 'All', TOOLS.length]] : []).concat(CATS.map(([c]) => [c, CAT_SHORT[c], TOOLS.filter(t => t.cat === c).length]))
  .map(([c, l, n]) => `<button type="button" role="tab" data-cat="${c}" aria-selected="${c === sel}">${esc(l)} <small>${n}</small></button>`).join('');
let homeCat = 'pdf', toolsCat = 'all';
function renderHomeTabs() {
  $('hTabs').innerHTML = tabsHtml(homeCat, false);
  $('popular').innerHTML = TOOLS.filter(t => t.cat === homeCat).map(toolCard).join('');
}
$('hTabs').onclick = e => { const b = e.target.closest('[data-cat]'); if (b) { homeCat = b.dataset.cat; renderHomeTabs(); } };
renderHomeTabs();
$('tTabs').onclick = e => { const b = e.target.closest('[data-cat]'); if (b) { toolsCat = b.dataset.cat; renderCats(); } };
$('fCats').innerHTML = CATS.map(([c, l]) => `<li><a href="#tools" data-goto-cat="${c}">${esc(l)}</a></li>`).join('');
document.addEventListener('click', e => { const a = e.target.closest('[data-goto-cat]'); if (a) { toolsCat = a.dataset.gotoCat; $('q').value = ''; renderCats(); } });

// --------------------------------------------- popular conversion pairs
const PAIR_ALIAS = {image: 'IMG', excel: 'XLSX', text: 'TXT'};
function pairOf(t) {
  const m = /^([a-z]+)-to-([a-z]+)$/.exec(t.id);
  return m ? [m[1], m[2]].map(x => PAIR_ALIAS[x] || x.toUpperCase()) : null;
}
const pIcon = x => x === 'IMG' ? 'image' : iconFor('x.' + x.toLowerCase());
const HOME_PAIRS = ['jpg-to-pdf', 'pdf-to-jpg', 'xlsx-to-pdf', 'png-to-jpg', 'csv-to-xlsx', 'jpg-to-webp', 'docx-to-txt', 'txt-to-pdf'];
$('hPairs').innerHTML = HOME_PAIRS.filter(id => TOOL[id]).map(id => { const t = TOOL[id], [a, b] = pairOf(t); return `<a class="card" href="#${id}"><span class="pr"><b>${a}</b>${ic('arrow')}<b>${b}</b></span><span>${esc(t.name)}</span></a>`; }).join('');

// ------------------------------------------ home: drop any file -> tools
let homeFiles = [];
function homeChoose(list) {
  homeFiles = [...list]; if (!homeFiles.length) return;
  const n = homeFiles.length, fits = TOOLS.filter(t => !t.exts.includes('*') && (n === 1 || t.multi) && homeFiles.every(f => accepts(t, f)));
  const any = TOOLS.filter(t => t.exts.includes('*') && (n === 1 || t.multi));
  $('hPickH').textContent = n === 1 ? `What do you want to do with "${homeFiles[0].name}"?` : `What do you want to do with these ${n} files?`;
  $('hTools').innerHTML = (fits.length ? fits.map(toolCard).join('') : `<p class="mut" style="grid-column:1/-1">No conversion tool opens this type of file yet. These tools work with any file:</p>`) + any.map(toolCard).join('');
  $('hPick').hidden = false; $('hPick').scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start'});
}
$('hDrop').onclick = () => $('hIn').click();
$('hDrop').onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); $('hIn').click(); } };
$('hAgain').onclick = () => $('hIn').click();
$('hIn').onchange = e => { homeChoose(e.target.files); e.target.value = ''; };
$('hTools').addEventListener('click', e => {
  const a = e.target.closest('a.tool'); if (!a || busy || !homeFiles.length) return;
  e.preventDefault(); const id = a.getAttribute('href').slice(1), fs = homeFiles;
  location.hash = id; route(); addFiles(fs);
});

function renderCats() {
  const q = $('q').value.trim().toLowerCase();
  $('tTabs').innerHTML = tabsHtml(q ? 'all' : toolsCat, true);
  const html = CATS.filter(([c]) => q || toolsCat === 'all' || toolsCat === c).map(([c, label]) => {
    const ts = TOOLS.filter(t => t.cat === c && (!q || (t.name + ' ' + t.desc + ' ' + t.id + ' ' + (t.kw || '')).toLowerCase().includes(q)));
    return ts.length ? `<div class="lbl">${label} (${ts.length})</div><div class="grid">${ts.map(toolCard).join('')}</div>` : '';
  }).join('');
  $('toolCats').innerHTML = html || `<p class="mut" style="margin-top:22px">No tool matches "${esc(q)}".</p>`;
}
$('q').oninput = renderCats; renderCats();
$('ver').textContent = 'Version ' + (AND ? AND.version() : '4.9') + (AND ? ' (Android)' : ' (web)');
$('aboutVer').textContent = 'NEXORA ' + $('ver').textContent + '.';
document.querySelectorAll('[data-count]').forEach(e => e.textContent = TOOLS.length);
$('aboutCats').innerHTML = CATS.map(([c, label]) => { const ts = TOOLS.filter(t => t.cat === c); return `<li><b>${esc(label)} (${ts.length}):</b> ${ts.map(t => `<a href="#${t.id}">${esc(t.name)}</a>`).join(', ')}</li>`; }).join('');

// ---------------------------------------------------------- page titles
const PAGES = ['home', 'tools', 'files', 'options', 'about', 'privacy', 'contact', 'help', 'account'];
const PAGE_TITLE = {account: 'Account', tools: 'All tools', files: 'My files', options: 'Settings', about: 'About', privacy: 'Privacy Policy', contact: 'Contact', help: 'Help & FAQ'};
const metaDesc = document.querySelector('meta[name="description"]'), DEF_DESC = metaDesc ? metaDesc.content : '';
function setTitle(v) {
  const t = TOOL[v], g = t && (window.NX_GUIDES || {})[t.id];
  document.title = t ? `${t.name} – free online tool | NEXORA` : PAGE_TITLE[v] ? `${PAGE_TITLE[v]} | NEXORA` : 'NEXORA – free PDF, image, Excel and document tools';
  if (metaDesc) metaDesc.content = g ? g.about : DEF_DESC;
}

// ------------------------------------------------------------ tool guide
function guideSteps(t) {
  const st = [];
  if (t.textOk) st.push(`Type or paste your text in the box, or choose a file (${t.label}).`);
  else if (t.exts.includes('*')) st.push(t.multi ? 'Choose one or more files of any type. On a computer you can also drag them onto the page.' : 'Choose a file of any type. On a computer you can also drag it onto the page.');
  else st.push(t.multi ? `Choose your files (${t.label}). You can pick several at once, or drag them onto the page on a computer.` : `Choose your file (${t.label}), or drag it onto the page on a computer.`);
  if (t.order) st.push('Put the files in the order you want with the up and down arrows, or tap a number to move a file to another position.');
  if (t.pages === 'select') st.push(t.allDefault ? 'All pages are selected. Tap pages to change the selection, or type a range such as 1-3, 5.' : 'Tap the pages you want, or type a range such as 1-3, 5.');
  if (t.pages === 'order') st.push('Move pages left or right with the arrows, or send a page straight to any position.');
  if (t.crop) st.push('Drag the crop box over the part you want to keep, and drag its corners to resize it.');
  if (t.fields.length) st.push('Adjust the options if you need to. The defaults work well for most files.');
  st.push(`Press "${t.btn || 'Convert now'}" and wait a moment.`);
  const ONE = ['image-to-pdf', 'jpg-to-pdf', 'png-to-pdf', 'merge-pdf', 'zip-creator', 'file-size-checker', 'format-detector'];
  st.push(t.id === 'zip-extractor' ? 'Download the files you need, one by one.'
    : !ONE.includes(t.id) && (t.multi || /split-pdf|extract-pages|extract-images-pdf|pdf-to-(jpg|png)|xlsx-to-csv/.test(t.id)) ? 'Download your result. When there are several files, you can download them all together as one ZIP.' : 'Download your result.');
  return st;
}
function renderGuide(t) {
  const g = (window.NX_GUIDES || {})[t.id], el = $('tGuide');
  if (!g) { el.hidden = true; el.innerHTML = ''; return; }
  const rel = TOOLS.filter(x => x.cat === t.cat && x.id !== t.id).slice(0, 4);
  el.hidden = false;
  el.innerHTML = `<h2 id="gH">How to use ${esc(t.name)}</h2><p>${esc(g.about)}</p><ol>${guideSteps(t).map(x => `<li>${esc(x)}</li>`).join('')}</ol>`
    + `<p class="mut" style="margin-top:12px">Your files are processed on your device and are never uploaded.</p>`
    + (g.faq && g.faq.length ? `<h2>Questions about ${esc(t.name)}</h2>` + g.faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('') : '')
    + (rel.length ? `<h2>Related tools</h2><div class="grid">${rel.map(toolCard).join('')}</div>` : '');
}
const defT = TOOL['image-to-pdf'];
renderOpts($('defOpts'), defT, loadOpts(defT));

// ------------------------------------------------ theme: system / light / dark
const sysLight = () => AND && AND.isNight ? !AND.isNight() : matchMedia('(prefers-color-scheme: light)').matches;
function applyTheme() {
  const p = recall('theme') || 'system', d = p === 'system' ? (sysLight() ? 'light' : 'dark') : p;
  document.documentElement.setAttribute('data-theme', d);
  if (AND && AND.setBars) AND.setBars(d === 'light');
  $('themeSeg').querySelectorAll('[data-theme-v]').forEach(b => b.setAttribute('aria-checked', String(b.dataset.themeV === p)));
  const tt = $('themeTop'), next = d === 'dark' ? 'light' : 'dark';
  tt.innerHTML = ic(d === 'dark' ? 'sun' : 'moon'); tt.setAttribute('aria-label', `Switch to ${next} mode`); tt.title = `Switch to ${next} mode`;
}
// header button: switch between light and dark at once (Settings still offers System default)
$('themeTop').onclick = () => { store('theme', document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'); applyTheme(); cloudPush(); };
$('themeSeg').onclick = e => { const b = e.target.closest('[data-theme-v]'); if (b) { store('theme', b.dataset.themeV); applyTheme(); cloudPush(); } };
matchMedia('(prefers-color-scheme: light)').addEventListener('change', applyTheme);
window.__nxSys = applyTheme;   // Android calls this when the phone switches between light and dark
applyTheme();

// ----------------------------------------------------------------- state
let cur = null, opts = {}, files = [], uid = 0, busy = false, stage = 'edit', result = null;
let pg = {doc: null, n: 0, sel: new Set(), order: [], thumbs: [], token: 0};
let crop = null;

// --------------------------------------------- optional account (Firebase Auth)
// Nothing here is needed to use the tools. Firebase is only contacted when the
// person signs up, logs in or manages their account.
let fbAuth = null, fbUser = null, accMode = 'login', accBusy = false;
function fbInit() {
  if (window.NX_SINGLE_FILE) return null;
  if (fbAuth) return fbAuth;
  const c = window.NX_FIREBASE;
  if (!window.firebase || !c || !c.apiKey) return null;
  try {
    firebase.initializeApp(c); fbAuth = firebase.auth(); fbAuth.languageCode = 'en';
    fbAuth.onAuthStateChanged(u => { fbUser = u; renderAcctBtn(); if (location.hash === '#account') renderAccount(); if (u) cloudPull(); });
  } catch (e) { fbAuth = null; }
  return fbAuth;
}
const AUTH_MSG = {
  'auth/invalid-email': 'Enter a valid email address.',
  'auth/missing-email': 'Enter your email address.',
  'auth/missing-password': 'Enter your password.',
  'auth/weak-password': 'Use a password with at least 6 characters.',
  'auth/email-already-in-use': 'An account with this email already exists. Log in instead.',
  'auth/invalid-credential': 'The email or password is not correct.',
  'auth/invalid-login-credentials': 'The email or password is not correct.',
  'auth/wrong-password': 'The email or password is not correct.',
  'auth/user-not-found': 'The email or password is not correct.',
  'auth/user-disabled': 'This account has been disabled.',
  'auth/too-many-requests': 'Too many attempts. Wait a few minutes and try again.',
  'auth/network-request-failed': 'No internet connection. Connect and try again. The tools still work offline.',
  'auth/requires-recent-login': 'For your safety, log out, log in again, and then try once more.',
  'auth/operation-not-allowed': 'Email sign-up is turned off for this app.'
};
const authMsg = e => AUTH_MSG[e && e.code] || 'Something went wrong. Please try again.';
const initial = u => ((u && u.email) || '?').trim().charAt(0).toUpperCase();
function renderAcctBtn() {
  const b = $('acctBtn'); if (!b) return;
  b.hidden = !fbAuth || !fbUser; $('signIn').hidden = $('signUp').hidden = !fbAuth || !!fbUser;
  if (fbUser) { b.innerHTML = `<span class="av">${esc(initial(fbUser))}</span><span>Account</span>`; b.setAttribute('aria-label', 'Account: ' + fbUser.email); }
  else { b.innerHTML = `${ic('user')}<span>Log in</span>`; b.setAttribute('aria-label', 'Log in'); }
}
function accNote(id, m) { const el = $(id); el.textContent = m || ''; el.hidden = !m; }
function setAccMode(m) {
  accMode = m; const up = m === 'signup';
  $('accTabs').querySelectorAll('[data-m]').forEach(b => b.setAttribute('aria-selected', String(b.dataset.m === m)));
  $('accH').textContent = up ? 'Create your account' : 'Log in';
  $('accSub').textContent = up ? 'Sign up for free with your email. Every tool works without an account too.' : 'Log in to your free NEXORA account. Every tool works without an account too.';
  $('accPass2W').hidden = !up; $('accForgot').hidden = up;
  $('accPass').autocomplete = up ? 'new-password' : 'current-password';
  $('accGo').textContent = up ? 'Create account' : 'Log in';
  accNote('accMsg', '');
}
const VERIFY_WAIT = 60;   // seconds Firebase needs between two verification emails
const verifyLeft = () => { const t = +(recall('vsent_' + (fbUser && fbUser.uid)) || 0); return Math.max(0, Math.ceil(VERIFY_WAIT - (Date.now() - t) / 1000)); };
let verifyTimer = 0;
function renderVerify() {
  const b = $('accVerify'); clearTimeout(verifyTimer);
  if (!fbUser || fbUser.emailVerified) { b.hidden = true; return; }
  b.hidden = false; const left = verifyLeft();
  b.disabled = left > 0;
  b.innerHTML = `${ic('check')}${left > 0 ? `Resend verification email (${left}s)` : 'Resend verification email'}`;
  if (left > 0) verifyTimer = setTimeout(renderVerify, 1000);
}
function renderAccount() {
  const ok = !!fbInit();
  $('accNA').hidden = ok; $('accOut').hidden = !ok || !!fbUser; $('accIn').hidden = !ok || !fbUser;
  if (!ok || !fbUser) return;
  $('accAv').textContent = initial(fbUser); $('accMail').textContent = fbUser.email || '';
  const made = fbUser.metadata && fbUser.metadata.creationTime ? new Date(fbUser.metadata.creationTime).toLocaleDateString(undefined, {day: 'numeric', month: 'long', year: 'numeric'}) : '';
  $('accInfo').textContent = (fbUser.emailVerified ? 'Email verified' : 'Email not verified yet') + (made ? ' · Member since ' + made : '');
  renderVerify(); renderSyncInfo();
  checkVerified();
}
// The verification link opens in another tab or app. When the person comes back, or while the
// account page stays open, ask Firebase again so the account shows as verified without logging in again.
let verifyChecking = false, verifyPoll = 0;
async function checkVerified() {
  clearTimeout(verifyPoll);
  if (!fbUser || fbUser.emailVerified || verifyChecking) return;
  verifyChecking = true;
  try {
    await fbUser.reload(); fbUser = fbAuth.currentUser;
    if (fbUser && fbUser.emailVerified) {
      try { await fbUser.getIdToken(true); } catch (x) {}
      accNote('accMsg2', ''); renderAcctBtn(); if (location.hash === '#account') renderAccount();
      toast('Email verified'); return;
    }
  } catch (x) {} finally { verifyChecking = false; }
  if (fbUser && !fbUser.emailVerified && location.hash === '#account' && document.visibilityState === 'visible') verifyPoll = setTimeout(checkVerified, 5000);
}
window.__nxResume = checkVerified;
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') checkVerified(); });
window.addEventListener('focus', () => checkVerified());
async function accRun(btn, fn) {
  if (accBusy) return; accBusy = true; const t = btn.innerHTML; btn.disabled = true; btn.textContent = 'Please wait…';
  try { await fn(); } finally { accBusy = false; btn.disabled = false; btn.innerHTML = t; }
}
// Sign in / Sign up in the header open the account page in that mode
['signIn', 'signUp'].forEach(k => $(k).addEventListener('click', e => setAccMode(e.currentTarget.dataset.m)));
$('accTabs').onclick = e => { const b = e.target.closest('[data-m]'); if (b) setAccMode(b.dataset.m); };
document.querySelectorAll('[data-show]').forEach(b => b.onclick = () => { const i = $(b.dataset.show), show = i.type === 'password'; i.type = show ? 'text' : 'password'; b.setAttribute('aria-label', show ? 'Hide password' : 'Show password'); });
$('accForm').onsubmit = e => {
  e.preventDefault(); if (!fbInit()) return;
  const email = $('accEmail').value.trim(), pass = $('accPass').value, up = accMode === 'signup';
  if (!email) return accNote('accMsg', AUTH_MSG['auth/missing-email']);
  if (!pass) return accNote('accMsg', AUTH_MSG['auth/missing-password']);
  if (up && pass.length < 6) return accNote('accMsg', AUTH_MSG['auth/weak-password']);
  if (up && pass !== $('accPass2').value) return accNote('accMsg', 'The two passwords do not match.');
  accNote('accMsg', '');
  accRun($('accGo'), async () => {
    try {
      if (up) {
        const r = await fbAuth.createUserWithEmailAndPassword(email, pass);
        let sent = false;
        try { await r.user.sendEmailVerification(); sent = true; store('vsent_' + r.user.uid, Date.now()); } catch (x) {}
        toast('Account created');
        if (sent) setTimeout(() => accNote('accMsg2', `We sent a verification email to ${email}. Open the link in it to verify your account. If you do not see it, check your spam folder.`), 0);
      } else { await fbAuth.signInWithEmailAndPassword(email, pass); toast('Logged in'); }
      $('accPass').value = $('accPass2').value = ''; fbUser = fbAuth.currentUser; renderAcctBtn(); renderAccount();
    } catch (x) { accNote('accMsg', authMsg(x)); }
  });
};
$('accForgot').onclick = () => {
  if (!fbInit()) return; const email = $('accEmail').value.trim();
  if (!email) { accNote('accMsg', 'Enter your email above, then press "Forgot password?" again.'); return; }
  accRun($('accForgot'), async () => {
    try { await fbAuth.sendPasswordResetEmail(email); accNote('accMsg', `If an account exists for ${email}, we sent it an email with a link to reset the password.`); }
    catch (x) { accNote('accMsg', x && x.code === 'auth/user-not-found' ? `If an account exists for ${email}, we sent it an email with a link to reset the password.` : authMsg(x)); }
  });
};
$('accReset').onclick = () => accRun($('accReset'), async () => {
  try { await fbAuth.sendPasswordResetEmail(fbUser.email); accNote('accMsg2', `We sent an email to ${fbUser.email} with a link to set a new password.`); } catch (x) { accNote('accMsg2', authMsg(x)); }
});
$('accVerify').onclick = () => { if (verifyLeft() > 0) return; accRun($('accVerify'), async () => {
  try { await fbUser.sendEmailVerification(); store('vsent_' + fbUser.uid, Date.now()); accNote('accMsg2', `We sent a new verification email to ${fbUser.email}. Open the link in it to verify your account. If you do not see it, check your spam folder.`); }
  catch (x) { if (x && x.code === 'auth/too-many-requests') { store('vsent_' + fbUser.uid, Date.now()); accNote('accMsg2', 'A verification email was sent a moment ago. Check your inbox and spam folder, or try again in a minute.'); } else accNote('accMsg2', authMsg(x)); }
}).then(renderVerify); };
$('accOutBtn').onclick = () => accRun($('accOutBtn'), async () => { await fbAuth.signOut(); fbUser = null; accNote('accMsg2', ''); setAccMode('login'); renderAcctBtn(); renderAccount(); toast('Logged out'); });
$('accDel').onclick = () => dialog('Delete your account?', `This permanently deletes the NEXORA account for ${fbUser.email}. It cannot be undone. Your files and the tools are not affected.`, {okText: 'Delete account', yes: () => accRun($('accDel'), async () => {
  try { try { await fsCall('DELETE'); } catch (x) {}
    await fbUser.delete(); fbUser = null; setAccMode('login'); renderAcctBtn(); renderAccount(); toast('Your account was deleted'); }
  catch (x) { accNote('accMsg2', authMsg(x)); }
})});
fbInit(); renderAcctBtn();

// Each tool's main button names its own job (Convert is only for conversions).
const BTN = {'image-to-pdf': 'Convert to PDF', 'jpg-to-pdf': 'Convert to PDF', 'png-to-pdf': 'Convert to PDF', 'merge-pdf': 'Merge PDFs',
  'split-pdf': 'Split PDF', 'rotate-pdf': 'Rotate PDF', 'delete-pages': 'Delete pages', 'extract-pages': 'Extract pages', 'reorder-pages': 'Save new order',
  'watermark-pdf': 'Add watermark', 'page-numbers': 'Add page numbers', 'pdf-to-jpg': 'Convert to JPG', 'pdf-to-png': 'Convert to PNG', 'pdf-to-text': 'Extract text',
  'image-converter': 'Convert image', 'image-compressor': 'Compress', 'image-resizer': 'Resize', 'image-cropper': 'Crop image', 'image-rotator': 'Rotate image',
  'extract-images-pdf': 'Extract images', 'xlsx-to-csv': 'Convert to CSV', 'csv-to-xlsx': 'Convert to XLSX', 'xls-to-xlsx': 'Convert to XLSX',
  'xlsx-to-pdf': 'Convert to PDF', 'csv-to-pdf': 'Convert to PDF', 'excel-to-json': 'Convert to JSON', 'json-to-excel': 'Convert to Excel',
  'xlsx-to-html': 'Convert to HTML', 'docx-to-txt': 'Convert to TXT', 'txt-to-docx': 'Convert to DOCX', 'txt-to-pdf': 'Convert to PDF',
  'text-extractor': 'Extract text', 'zip-extractor': 'Extract files', 'compress-pdf': 'Compress PDF', 'pdf-to-word': 'Convert to Word',
  'pdf-to-excel': 'Convert to Excel', 'pdf-repair': 'Repair PDF', 'docx-to-rtf': 'Convert to RTF', 'rtf-to-docx': 'Convert to DOCX', 'odt-to-docx': 'Convert to DOCX', 'html-to-pdf': 'Convert to PDF', 'protect-pdf': 'Protect PDF', 'unlock-pdf': 'Unlock PDF', 'pdf-to-pptx': 'Convert to PowerPoint', 'image-to-gif': 'Make GIF', 'ocr-image': 'Read text', 'ocr-pdf': 'Make searchable'};
// ...and the "do it again" button after a result says the same job.
const AGAIN = {'image-to-pdf': 'Convert more images', 'jpg-to-pdf': 'Convert more images', 'png-to-pdf': 'Convert more images',
  'merge-pdf': 'Merge more PDFs', 'split-pdf': 'Split another PDF', 'rotate-pdf': 'Rotate another PDF', 'delete-pages': 'Delete pages from another PDF',
  'extract-pages': 'Extract pages from another PDF', 'reorder-pages': 'Reorder another PDF', 'watermark-pdf': 'Watermark another PDF',
  'page-numbers': 'Number another PDF', 'pdf-to-jpg': 'Convert another PDF', 'pdf-to-png': 'Convert another PDF', 'pdf-to-text': 'Extract text from another PDF',
  'pdf-metadata': 'Check another PDF', 'image-converter': 'Convert more images', 'image-compressor': 'Compress more images', 'image-resizer': 'Resize more images',
  'image-cropper': 'Crop another image', 'image-rotator': 'Rotate more images', 'extract-images-pdf': 'Extract images from another PDF',
  'word-counter': 'Count words in another file', 'text-extractor': 'Extract text from another file', 'doc-metadata': 'Check another file',
  'file-size-checker': 'Check more files', 'format-detector': 'Detect another file', 'zip-creator': 'Create another ZIP', 'zip-extractor': 'Extract another ZIP', 'compress-pdf': 'Compress another PDF',
  'pdf-to-word': 'Convert another PDF', 'pdf-to-excel': 'Convert another PDF', 'pdf-repair': 'Repair another PDF', 'protect-pdf': 'Protect another PDF', 'unlock-pdf': 'Unlock another PDF', 'pdf-to-pptx': 'Convert another PDF', 'image-to-gif': 'Make another GIF', 'ocr-image': 'Read another image', 'ocr-pdf': 'OCR another PDF'};
TOOLS.forEach(t => { t.again = AGAIN[t.id] || (/-to-(png|jpg|webp)$/.test(t.id) && t.cat === 'image' ? 'Convert more images' : 'Convert another file'); });
TOOLS.forEach(t => { if (BTN[t.id]) t.btn = BTN[t.id]; else if (!t.btn && /-to-(png|jpg|webp)$/.test(t.id)) t.btn = 'Convert to ' + t.id.split('-to-')[1].toUpperCase(); });

// ---------------------------------------- favourites (kept on the device, synced with the optional account)
const favs = new Set((() => { try { return JSON.parse(recall('favs') || '[]'); } catch (e) { return []; } })().filter(id => TOOL[id]));
const saveFavs = () => store('favs', JSON.stringify([...favs]));
function renderFavs() {
  const list = [...favs].map(id => TOOL[id]).filter(Boolean);
  $('favWrap').hidden = !list.length; $('favList').innerHTML = list.map(toolCard).join('');
  if (cur) { const on = favs.has(cur); $('favBtn').classList.toggle('on', on); $('favBtn').setAttribute('aria-pressed', String(on)); $('favT').textContent = on ? 'In your favourites' : 'Add to favourites'; }
}
$('favBtn').onclick = () => {
  if (!cur) return; const add = !favs.has(cur); add ? favs.add(cur) : favs.delete(cur);
  saveFavs(); renderFavs(); toast(add ? 'Added to your favourites' : 'Removed from your favourites'); cloudPush();
};
// Saved with the account as one Firestore document, users/{uid}, through the Firestore REST API.
const fsUrl = () => `https://firestore.googleapis.com/v1/projects/${window.NX_FIREBASE.projectId}/databases/(default)/documents/users/${fbUser.uid}`;
async function fsCall(method, body, mask) {
  const tok = await fbUser.getIdToken(), q = mask ? '?' + mask.map(f => 'updateMask.fieldPaths=' + f).join('&') : '';
  const r = await fetch(fsUrl() + q, {method, headers: {Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json'}, body: body ? JSON.stringify(body) : undefined});
  if (r.status === 404) return null;
  if (!r.ok) throw new Error('sync ' + r.status);
  return method === 'GET' ? r.json() : null;
}
let syncState = '', pushT = 0;
function renderSyncInfo() {
  const el = $('accSync'); el.hidden = !fbUser || !syncState;
  el.textContent = syncState === 'fail' ? 'Your favourite tools could not be synced right now. They are still saved on this device.'
    : `Your favourite tools${favs.size ? ` (${favs.size})` : ''} and your theme are saved to your account, so they appear on every device where you log in.`;
}
async function cloudPull() {
  if (!fbUser) return;
  try {
    const d = await fsCall('GET'), f = (d && d.fields) || {};
    const remote = ((f.favs && f.favs.arrayValue && f.favs.arrayValue.values) || []).map(v => v.stringValue).filter(id => TOOL[id]);
    const th = f.theme && f.theme.stringValue;
    if (['system', 'light', 'dark'].includes(th) && th !== (recall('theme') || 'system')) { store('theme', th); applyTheme(); }
    remote.forEach(id => favs.add(id)); saveFavs(); renderFavs();
    syncState = 'ok';
    if (!d || favs.size !== remote.length) cloudPush(true);
  } catch (e) { syncState = 'fail'; }
  renderSyncInfo();
}
function cloudPush(now) {
  if (!fbUser) return; clearTimeout(pushT);
  pushT = setTimeout(async () => {
    const list = [...favs].map(s => ({stringValue: s}));
    try {
      await fsCall('PATCH', {fields: {favs: {arrayValue: list.length ? {values: list} : {}}, theme: {stringValue: recall('theme') || 'system'}, updated: {timestampValue: new Date().toISOString()}}}, ['favs', 'theme', 'updated']);
      syncState = 'ok';
    } catch (e) { syncState = 'fail'; }
    renderSyncInfo();
  }, now ? 0 : 700);
}
renderFavs();

// ---------------------------------------- installable website (PWA)
let instEv = null;
const installed = () => AND || matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
$('instTop').hidden = installed() || !!window.NX_SINGLE_FILE;   // "Install app" in the header corner, on every browser that is not already the app
addEventListener('beforeinstallprompt', e => { e.preventDefault(); instEv = e; $('instWrap').hidden = false; });
async function install() {
  if (instEv) { instEv.prompt(); try { await instEv.userChoice; } catch (e) {} instEv = null; $('instWrap').hidden = true; return; }
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent), mob = /Android|Mobi/.test(navigator.userAgent);
  dialog('Install NEXORA', ios ? 'In Safari, tap the Share button, then "Add to Home Screen".'
    : mob ? 'Open the browser menu (⋮ at the top right) and tap "Install app" or "Add to Home screen".'
    : 'Click the install icon at the right end of the address bar, or open the browser menu (⋮) and choose "Cast, save and share" → "Install page as app". In Edge: menu (…) → Apps → "Install this site as an app".');
}
$('instBtn').onclick = $('instTop').onclick = install;
addEventListener('appinstalled', () => { $('instWrap').hidden = true; $('instTop').hidden = true; toast('NEXORA was installed'); });
if ('serviceWorker' in navigator && !AND && !window.NX_SINGLE_FILE && (location.protocol === 'https:' || /[?&]sw\b/.test(location.search)))
  addEventListener('load', () => navigator.serviceWorker.register(new URL('sw.js', document.baseURI)).catch(() => {}));

function route() {
  let v = (location.hash.slice(1) || window.NX_START || (location.pathname.match(/\/([a-z0-9-]+)\/?$/) || [])[1] || '').split('?')[0].replace(/\/$/, '').toLowerCase();   // tool pages such as /nexora/merge-pdf/, also when opened offline
  if (busy) { if (v !== cur) { history.replaceState(null, '', '#' + cur); toast('A conversion is running, please wait…'); } return; }
  const isTool = !!TOOL[v];
  if (!isTool && !PAGES.includes(v)) v = 'home';
  PAGES.forEach(x => $('v-' + x).hidden = x !== v);
  setTitle(v);
  $('v-tool').hidden = !isTool;
  document.querySelectorAll('nav a').forEach(a => a.toggleAttribute('aria-current', a.dataset.r === v || (isTool && a.dataset.r === 'tools')));
  if (v === 'home' || v === 'files') renderFiles();
  if (v === 'options') renderOpts($('defOpts'), defT, loadOpts(defT));
  if (v === 'account') renderAccount();
  if (isTool && v !== cur) openTool(v);
  else if (isTool && stage === 'done' && !result) showStage('edit');
  if (!isTool) cur = null;
  scrollTo({top: 0});
}
addEventListener('hashchange', route);
// The NEXORA logo and name always open Home; on Home itself they bring you back to the top.
document.addEventListener('click', e => {
  const a = e.target.closest('a.brand');
  if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
  if (location.hash === '#home' || (!location.hash && $('v-tool').hidden && !$('v-home').hidden)) { e.preventDefault(); if (location.hash !== '#home') history.replaceState(null, '', '#home'); scrollTo({top: 0, behavior: 'smooth'}); }
});

// ------------------------------------------------ home hero: format pairs that change every few seconds
const HERO_PAIRS = [['PDF', 'JPG', 'pdf-to-jpg'], ['JPG', 'PDF', 'jpg-to-pdf'], ['PDF', 'DOCX', 'pdf-to-word'], ['XLSX', 'CSV', 'xlsx-to-csv'], ['PNG', 'WEBP', 'png-to-webp'],
  ['DOCX', 'TXT', 'docx-to-txt'], ['PDF', 'PPTX', 'pdf-to-pptx'], ['JPG', 'TXT', 'ocr-image'], ['CSV', 'XLSX', 'csv-to-xlsx'], ['HTML', 'PDF', 'html-to-pdf'],
  ['PNG', 'GIF', 'image-to-gif'], ['XLSX', 'PDF', 'xlsx-to-pdf']].filter(p => TOOL[p[2]]);
const fmtIcon = f => /^(JPG|PNG|WEBP|GIF)$/.test(f) ? 'image' : /^(XLSX|CSV)$/.test(f) ? 'sheet' : f === 'TXT' ? 'text' : f === 'HTML' ? 'code' : 'doc';
let heroK = 0;
function heroShow(k, anim) {
  const [a, b, id] = HERO_PAIRS[k], v = $('hViz'), label = 'Open ' + TOOL[id].name;
  [['hvA', a], ['hvB', b]].forEach(([el, f], i) => {
    const c = $(el); c.querySelector('.fi').innerHTML = ic(fmtIcon(f)); c.querySelector('b').textContent = f;
    if (anim) { c.classList.remove('chg'); void c.offsetWidth; c.querySelector('.fin').style.animationDelay = i ? '.12s' : '0s'; c.classList.add('chg'); }
  });
  v.href = '#' + id; v.setAttribute('aria-label', label); v.title = label;
}
heroShow(0, false);
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) setInterval(() => {
  if (document.hidden || $('v-home').hidden) return;
  heroK = (heroK + 1) % HERO_PAIRS.length; heroShow(heroK, true);
}, 3600);

function openTool(id) {
  const t = TOOL[id]; cur = id; opts = loadOpts(t); files = []; result = null; crop = null; resetPages();
  $('tTitle').textContent = t.name; $('tDesc').textContent = t.desc; renderGuide(t);
  const cl = CATS.find(([c]) => c === t.cat); $('tCat').textContent = cl ? cl[1] : ''; $('tCat').dataset.gotoCat = t.cat;
  const pr = pairOf(t);
  $('tPair').innerHTML = pr ? `<div class="f">${ic(pIcon(pr[0]))}${pr[0]}</div><span class="ar">${ic('arrow')}</span><div class="f">${ic(pIcon(pr[1]))}${pr[1]}</div>`
    : `<div class="f">${ic(t.icon)}</div>`;
  $('dropH').textContent = t.multi ? 'Select files' : 'Select a file';
  $('dropP').textContent = t.multi ? (t.order ? 'Drag them here or browse. They are processed in the order of the list.' : 'Drag them here or browse. You can choose several files at once.') : 'Drag it here or browse.';
  $('dropB').textContent = t.browse || (t.exts.length === 1 && t.exts[0] === 'pdf' ? 'Browse PDF' : t.cat === 'image' || t.exts.every(e => IMG_EXTS.includes(e)) ? (t.multi ? 'Browse images' : 'Browse image') : 'Browse files');
  $('dropS').textContent = t.exts.includes('*') ? 'Any file type works' : `Supported: ${t.label}`;
  const p = $('pick'); p.accept = t.exts.includes('*') ? '' : t.exts.map(e => '.' + e).join(',') + ',' + [...new Set(t.exts.map(e => MIME[e]).filter(Boolean))].join(','); p.multiple = !!t.multi;
  $('make').querySelector('span').textContent = t.btn || 'Convert now';
  $('again').innerHTML = `${ic('plus')}${esc(t.again || 'Use this tool again')}`;
  renderOpts($('optCard'), t, opts, k => { if (k === 'aspect') resetCrop(); });
  showStage('edit'); renderTool(); renderFavs();
}
function showStage(s) { stage = s; $('tEdit').hidden = s !== 'edit'; $('tProg').hidden = s !== 'prog'; $('tDone').hidden = s !== 'done'; }

function renderTool() {
  const t = TOOL[cur]; if (!t) return;
  const n = files.length;
  $('drop').hidden = n > 0;
  $('fileWrap').hidden = !n;
  $('more').hidden = !t.multi; $('listActs').hidden = !(t.order && n > 1); $('listHint').hidden = !(t.order && n > 1);
  $('moreT').textContent = 'Add more';
  if (!t.multi && n) { $('more').hidden = false; $('moreT').textContent = 'Different file'; }
  $('fileHead').textContent = t.id.endsWith('-to-pdf') && t.order ? (n === 1 ? '1 image → 1 page' : `${n} images → ${n} pages`) : (n === 1 ? '1 file' : `${n} files`);
  $('list').innerHTML = files.map((f, i) => {
    const img = f.url ? `<img src="${f.url}" alt="" style="transform:rotate(${f.rot}deg)">` : ic(iconFor(f.name));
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
  const n = files.length; let ok = (n >= (t.min || 1) || (t.textOk && String(opts.text || '').trim() !== '')) && !busy, label = t.btn || 'Convert now';
  if (t.pages === 'select') { ok = ok && pg.n > 0 && pg.sel.size > 0; if (pg.n) label += ` (${pg.sel.size} ${pg.sel.size === 1 ? 'page' : 'pages'})`; }
  else if (t.pages === 'order') ok = ok && pg.n > 0;
  else if (t.crop) ok = ok && !!crop;
  else if (n && t.multi) label += ` (${n} ${n === 1 ? 'file' : 'files'})`;
  if (t.min && n && n < t.min) label = `Choose at least ${t.min} files`;
  $('make').disabled = !ok; $('make').querySelector('span').textContent = label;
}

const accepts = (t, f) => t.exts.includes('*') || t.exts.includes(extOf(f.name)) || (f.type && t.exts.some(e => MIME[e] === f.type));
function addFiles(list) { const a = [...list]; libs().then(() => addFilesNow(a), e => toast(e.message)); }
function addFilesNow(all) {
  const t = TOOL[cur]; if (!t || busy) return;
  all = [...all]; const ok = all.filter(f => accepts(t, f)), bad = all.length - ok.length;
  if (bad) toast(`${bad} file${bad > 1 ? 's were' : ' was'} skipped (only ${t.label} supported)`);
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
const onHome = () => !cur && !$('v-home').hidden;
addEventListener('dragover', e => { if (cur) { e.preventDefault(); $('drop').classList.add('over'); } else if (onHome()) { e.preventDefault(); $('hDrop').classList.add('over'); } });
addEventListener('dragleave', e => { if (!e.relatedTarget) { $('drop').classList.remove('over'); $('hDrop').classList.remove('over'); } });
addEventListener('drop', e => {
  if (cur) { e.preventDefault(); $('drop').classList.remove('over'); addFiles(e.dataTransfer.files); }
  else if (onHome()) { e.preventDefault(); $('hDrop').classList.remove('over'); homeChoose(e.dataTransfer.files); }
});

function moveFile(a, b) { if (busy || b < 0 || b >= files.length) return; const [x] = files.splice(a, 1); files.splice(b, 0, x); renderTool(); }
$('list').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || busy) return;
  const i = +b.closest('li').dataset.i, a = b.dataset.a;
  if (a === 'up') moveFile(i, i - 1); else if (a === 'dn') moveFile(i, i + 1);
  else if (a === 'rm') { const [x] = files.splice(i, 1); if (x.url) URL.revokeObjectURL(x.url); if (!files.length) { resetPages(); crop = null; } renderTool(); }
  else if (a === 'rot') { files[i].rot = (files[i].rot + 90) % 360; const im = b.closest('li').querySelector('img'); if (im) im.style.transform = `rotate(${files[i].rot}deg)`; }
  else if (a === 'mv') dialog(`Move #${i + 1} to which position?`, '', {hint: `1 to ${files.length}`, val: i + 1, okText: 'Move', yes: v => moveFile(i, Math.max(1, Math.min(files.length, parseInt(v) || i + 1)) - 1)});
});
$('sort').onclick = () => { if (!busy) { files.sort((x, y) => x.name.localeCompare(y.name, undefined, {numeric: true, sensitivity: 'base'})); renderTool(); } };
$('rev').onclick = () => { if (!busy) { files.reverse(); renderTool(); } };
$('clr').onclick = () => { if (!busy && files.length) dialog('Remove all files?', `${files.length} files will be removed from the list (your original files are not deleted).`, {okText: 'Yes, clear', yes: () => { files.forEach(x => x.url && URL.revokeObjectURL(x.url)); files = []; renderTool(); }}); };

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
    files = []; renderTool(); dialog('PDF could not be opened', e instanceof UserError ? e.message : 'The PDF could not be opened. The file is damaged or is not a PDF.');
  }
}
function renderPages() {
  const t = TOOL[cur]; if (!t || !t.pages) return;
  const ord = t.pages === 'order';
  $('pSelBar').hidden = ord;
  $('pagesLbl').textContent = ord ? `${pg.n} pages · use the arrows to reorder, or tap a number to move a page`
    : `${pg.n} pages · ${pg.sel.size} selected · tap pages to select them`;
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
    else if (b.dataset.a === 'to') dialog(`Move page ${+card.dataset.p + 1} to which position?`, '', {hint: `1 to ${pg.n}`, val: pos + 1, okText: 'Move', yes: v => mv(Math.max(1, Math.min(pg.n, parseInt(v) || pos + 1)) - 1)});
  } else {
    const p = +card.dataset.p; pg.sel.has(p) ? pg.sel.delete(p) : pg.sel.add(p);
    card.classList.toggle('sel', pg.sel.has(p)); card.setAttribute('aria-checked', pg.sel.has(p));
    $('pagesLbl').textContent = `${pg.n} pages · ${pg.sel.size} selected · tap pages to select them`; updateMake();
  }
});
$('pgrid').addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && e.target.classList.contains('pc')) { e.preventDefault(); e.target.click(); } });
$('pAll').onclick = () => { pg.order.forEach(i => pg.sel.add(i)); renderPages(); };
$('pNone').onclick = () => { pg.sel.clear(); renderPages(); };
$('pApply').onclick = () => { try { pg.sel = new Set(parseRanges($('pRange').value, pg.n)); renderPages(); } catch (e) { dialog('Check the page range', e.message); } };
$('pRange').onkeydown = e => { if (e.key === 'Enter') $('pApply').click(); };

// ------------------------------------------------------------------- crop
const ASPECTS = [0, 1, 4 / 3, 3 / 4, 16 / 9, 9 / 16];
let cropNat = null;
function loadCrop(f) {
  crop = null; renderTool();
  const img = $('cropImg');
  img.onload = () => { cropNat = [img.naturalWidth, img.naturalHeight]; resetCrop(); };
  img.onerror = () => { files = []; renderTool(); dialog('Image could not be opened', `This device or browser cannot open "${f.name}".`); };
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
  $('cropInfo').textContent = `Crop: ${Math.round(crop.w)} × ${Math.round(crop.h)} px (original image ${cropNat[0]} × ${cropNat[1]} px)`;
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
  try { await libs(); } catch (e) { toast(e.message); return; }
  busy = true; if (AND) AND.busy(true);
  showStage('prog'); $('progH').textContent = t.name + '…'; setProg(0, ''); scrollTo({top: 0});
  let res, err = null;
  try {
    const ctx = {files: files.slice(), o: {...opts}, sel: [...pg.sel], order: pg.order.slice(), crop: crop && {...crop},
      progress: (fr, label) => setProg(fr, label)};
    res = await t.run(ctx);
    if (Array.isArray(res)) res = {outs: res};
    setProg(1, 'Done');
  } catch (e) {
    err = e instanceof UserError ? e.message : 'Something went wrong: ' + (e && e.message || e) + '. Check the file and try again.';
    if (!(e instanceof UserError)) console.error(e);
  }
  busy = false; if (AND) AND.busy(false);
  if (err) { showStage('edit'); updateMake(); dialog('Conversion failed', err, {okText: 'Try again', noText: 'Close', yes: () => $('make').click()}); return; }
  showDone(t, res);
};

function showDone(t, res) {
  result = res; const outs = res.outs;
  const seenNames = {};
  for (const o of outs) {
    if (!seenNames[o.name.toLowerCase()]) { seenNames[o.name.toLowerCase()] = 1; continue; }
    let k = 2, nm;
    do { nm = `${base(o.name)} (${k++})${extOf(o.name) ? '.' + extOf(o.name) : ''}`; } while (seenNames[nm.toLowerCase()]);
    seenNames[nm.toLowerCase()] = 1; o.name = nm;
  }
  outs.forEach((o, i) => { o.hid = 'f' + Date.now().toString(36) + i; blobs[o.hid] = o; addHist({id: o.hid, name: o.name, size: o.blob.size, time: Date.now(), tool: t.name}); if (o.thumb && i < 80) o.url = URL.createObjectURL(o.blob); });
  $('doneH').textContent = res.title || (outs.length > 1 ? `${outs.length} files ready!` : 'Your file is ready!');
  const total = outs.reduce((s, o) => s + o.blob.size, 0);
  $('doneP').textContent = res.note || (outs.length > 1 ? `Total ${human(total)}` : '');
  $('outs').innerHTML = outs.map((o, i) => `<div class="card file" data-o="${i}"><span class="th">${o.url ? `<img src="${o.url}" alt="">` : ic(iconFor(o.name))}</span><div class="t"><b>${esc(o.show || o.name)}</b><small>${human(o.blob.size)}${o.note ? ' · ' + esc(o.note) : ''}</small><div class="st"></div></div><button class="ib" data-a="save" aria-label="Download ${esc(o.name)}">${ic('download')}</button>${AND ? `<button class="ib" data-a="open" aria-label="Open" hidden>${ic('open')}</button><button class="ib" data-a="share" aria-label="Share" hidden>${ic('share')}</button>` : ''}</div>`).join('');
  let extra = '';
  if (res.text !== undefined) extra = `<div class="head" style="margin-top:14px"><h3>Text preview</h3><button class="btn sec sm" id="copyTxt">${ic('doc')}Copy text</button></div><pre class="pre">${esc(res.text.slice(0, 20000))}${res.text.length > 20000 ? '\n…' : ''}</pre>`;
  if (res.table) extra = `<div class="card tblwrap" style="margin-top:14px"><table class="kv"><tbody>${res.table.map(([k, v]) => `<tr><td>${esc(k)}</td><td>${esc(v)}</td></tr>`).join('')}</tbody></table></div>`;
  if (res.grid) extra = `<div class="card tblwrap" style="margin-top:14px"><table class="kv grid"><thead><tr>${res.grid.head.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${res.grid.rows.map(r => `<tr${r.flag ? ' class="flag"' : ''}>${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  if (res.stats) extra = `<div class="stats">${res.stats.map(([k, v]) => `<div class="card"><b>${esc(v)}</b><span>${esc(k)}</span></div>`).join('')}</div>` + extra;
  $('extra').innerHTML = extra;
  const cp = $('copyTxt'); if (cp) cp.onclick = async () => { try { if (AND) AND.copy(res.text); else await navigator.clipboard.writeText(res.text); toast('Text copied'); } catch (e) { toast('Could not copy; download the TXT file instead'); } };
  $('zipAll').hidden = outs.length < 2 || !!res.noZip;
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
  if (busy) { toast('A conversion is running, please wait…'); return 'busy'; }
  if (!$('dlg').hidden) { closeDlg(); return 'back'; }
  const v = location.hash.slice(1);
  if (!v || v === 'home') return 'exit';
  if (['about', 'privacy', 'contact', 'help'].includes(v)) { location.hash = 'options'; return 'back'; }
  if (v === 'account') { location.hash = 'home'; return 'back'; }
  if (TOOL[v] || PAGES.includes(v)) { location.hash = TOOL[v] ? 'tools' : 'home'; return 'back'; }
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
  if (!target) { toast('No tool supports this file type yet'); return; }
  if (cur !== target) { location.hash = target; route(); }
  addFiles(fs);
};

if (/[?&]test\b/.test(location.search)) window.__nx = {libs, get result() { return result; }, get stage() { return stage; }, get pg() { return pg; }, get crop() { return crop; }, TOOLS, opts: () => opts};

route();
if (AND) setTimeout(window.__nxShared, 50);
addEventListener('load', () => setTimeout(() => libs().catch(() => {}), 0));
})();
