window.__verify = 'running'; // regression checks for the 4.9 fixes: load harness.js first, then this file
(async () => { await __nx.libs();
const out = []; let fails = 0;
const ok = (c, m) => { if (!c) { fails++; out.push('FAIL ' + m); } else out.push('ok ' + m); };
const clearFiles = async () => { document.querySelectorAll('#list [data-a="rm"]').forEach(b => b.click()); await T.sleep(100); };
const txt = async b => new TextDecoder().decode(new Uint8Array(await b.arrayBuffer()));
const px = async (blob, x, y) => { const b = await createImageBitmap(blob), c = document.createElement('canvas'); c.width = b.width; c.height = b.height; const g = c.getContext('2d'); g.drawImage(b, 0, 0); return Array.from(g.getImageData(x, y, 1, 1).data); };
try {
  const A = await T.pdf(3, 'Alpha');
  const trans = await T.img('trans.png', 400, 300, '#c33', 'image/png', true);
  let r = await T.run('image-compressor', [trans], {fmt: 1, q: 90, max: 0});
  ok(!r.err && (await px(r.outs[0].blob, 350, 150))[3] === 0, 'compressor webp alpha ' + (r.err || ''));
  const good = await T.img('good.jpg', 200, 150, '#33c', 'image/jpeg');
  const junk = new File([new Uint8Array([1, 2, 3, 4, 5])], 'junk.jpg', {type: 'image/jpeg'});
  r = await T.run('jpg-to-png', [good, junk, good]);
  ok(!r.err && r.outs.length === 2 && /skipped/.test(r.note || ''), 'batch partial ' + (r.err || r.outs.length + ' ' + r.note));
  const g2 = await T.img('g2.png', 120, 90, '#3c3', 'image/png');
  r = await T.run('image-to-gif', [trans, g2], {loop: false});
  ok(!r.err && !(await txt(r.outs[0].blob)).includes('NETSCAPE'), 'gif loop off ' + (r.err || ''));
  r = await T.run('image-to-gif', [trans, g2], {loop: true});
  ok(!r.err && (await txt(r.outs[0].blob)).includes('NETSCAPE2.0'), 'gif loop on');
  const B = await T.pdf(2, 'Beta');
  r = await T.run('merge-pdf', [A, B]);
  const md = await T.run('pdf-metadata', [new File([r.outs[0].blob], 'm.pdf')]);
  ok(!md.err && md.table.some(([k, v]) => k === 'Title' && v === 'Alpha title'), 'merge metadata ' + JSON.stringify(md.table && md.table.filter(x => x[0] === 'Title')));
  r = await T.run('pdf-to-jpg', [A], {pages: '1,1,2-2'});
  ok(!r.err && r.outs.length === 2, 'duplicate ranges deduped ' + (r.err || r.outs.length));
  r = await T.run('split-pdf', [A], {mode: 2, every: 0});
  ok(!!r.err, 'split every=0 rejected: ' + r.err);
  r = await T.run('page-numbers', [A], {start: -5});
  ok(!!r.err, 'negative page start rejected: ' + r.err);
  const rd = await PDFLib.PDFDocument.create(); const rp = rd.addPage([595, 842]); rp.setRotation(PDFLib.degrees(90));
  const rotPdf = new File([await rd.save()], 'rot.pdf', {type: 'application/pdf'});
  const inkBox = async blob => {
    const doc = await pdfjsLib.getDocument({data: new Uint8Array(await blob.arrayBuffer())}).promise;
    const page = await doc.getPage(1), vp = page.getViewport({scale: 1});
    const c = document.createElement('canvas'); c.width = vp.width; c.height = vp.height;
    const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
    await page.render({canvasContext: g, viewport: vp}).promise; doc.destroy();
    const d = g.getImageData(0, 0, c.width, c.height).data;
    let x0 = 1e9, x1 = -1, y0 = 1e9, y1 = -1;
    for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) { const i = (y * c.width + x) * 4; if (d[i] < 200) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } }
    return {w: x1 - x0, h: y1 - y0, y1, H: c.height};
  };
  r = await T.run('watermark-pdf', [rotPdf], {kind: 0, text: 'DRAFT', pos: 1, op: 90});
  let box = r.err ? null : await inkBox(r.outs[0].blob);
  ok(box && box.w > box.h * 2, 'watermark horizontal on rotated page ' + JSON.stringify(box));
  r = await T.run('page-numbers', [rotPdf], {pos: 0, size: 28, start: 1});
  box = r.err ? null : await inkBox(r.outs[0].blob);
  ok(box && box.h < 40 && box.y1 > box.H - 80, 'page number bottom-centre on rotated page ' + JSON.stringify(box));
  const full = new Uint8Array(await A.arrayBuffer());
  const trunc = new File([full.subarray(0, Math.floor(full.length * .6))], 'trunc.pdf', {type: 'application/pdf'});
  r = await T.run('pdf-repair', [trunc]);
  ok(!r.err && r.outs[0].name === 'trunc_repaired.pdf', 'repair truncated ' + (r.err || r.note));
  if (!r.err) { const info = await T.pdfInfo(r.outs[0].blob); ok(info.length >= 1 && /Alpha/.test(info[0].t), 'salvaged pages readable ' + JSON.stringify(info)); }
  const junkX = new File([Uint8Array.from({length: 2048}, (_, i) => (i * 37 + 11) % 256)], 'x.xlsx');
  r = await T.run('xlsx-to-csv', [junkX]);
  ok(!!r.err && /damaged|not a valid/.test(r.err), 'corrupt xlsx rejected: ' + r.err);
  await clearFiles(); r = await T.run('xlsx-to-csv', [new File([], 'e.xlsx')]);
  ok(!!r.err, 'empty xlsx rejected: ' + r.err);
  const wbBig = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wbBig, XLSX.utils.aoa_to_sheet([['x']]), 'S');
  const bigZip = fflate.unzipSync(new Uint8Array(XLSX.write(wbBig, {bookType: 'xlsx', type: 'array'})));
  const sheetKey = Object.keys(bigZip).find(k => /worksheets\/sheet1\.xml$/.test(k));
  bigZip[sheetKey] = fflate.strToU8(fflate.strFromU8(bigZip[sheetKey]).replace(/<dimension[^>]*\/>/, '<dimension ref="A1:XFD1048576"/>'));
  await clearFiles(); r = await T.run('xlsx-to-csv', [new File([fflate.zipSync(bigZip)], 'big.xlsx')]);
  ok(!!r.err && /too large/.test(r.err), 'huge sheet rejected, no hang: ' + r.err);
  const wb2 = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb2, XLSX.utils.aoa_to_sheet([['Name', 'Note'], ['Ali', 'line1\nline2']]), 'S1');
  const x2 = new File([XLSX.write(wb2, {bookType: 'xlsx', type: 'array'})], 'm.xlsx');
  r = await T.run('xlsx-to-pdf', [x2]);
  ok(!r.err && !/Urdu/.test(r.note || ''), 'multiline cell no false Urdu note ' + (r.err || r.note));
  if (!r.err) { const info = await T.pdfInfo(r.outs[0].blob); ok(/line1/.test(info[0].t), 'multiline cell text selectable ' + info[0].t); }
  const wb3 = XLSX.utils.book_new(); const ws3 = XLSX.utils.aoa_to_sheet([['=2+5', new Date(2026, 0, 15)]]); XLSX.utils.book_append_sheet(wb3, ws3, 'S');
  await clearFiles(); r = await T.run('xlsx-to-csv', [new File([XLSX.write(wb3, {bookType: 'xlsx', type: 'array'})], 'f.xlsx')], {bom: false});
  const csv = r.err ? '' : await txt(r.outs[0].blob);
  ok(csv.includes("'=2+5") && csv.includes('2026-01-15'), 'csv injection + ISO date: ' + csv.trim());
  r = await T.run('csv-to-xlsx', [new File(['code,phone\n00123,+923001234567\n'], 'c.csv')]);
  if (!r.err) { const w = XLSX.read(await r.outs[0].blob.arrayBuffer()); const rows = XLSX.utils.sheet_to_json(w.Sheets[w.SheetNames[0]], {header: 1, raw: false}); ok(rows[1][0] === '00123' && rows[1][1] === '+923001234567', 'csv codes preserved ' + JSON.stringify(rows)); }
  else ok(false, 'csv codes ' + r.err);
  const wb4 = XLSX.utils.book_new(); const ws4 = XLSX.utils.aoa_to_sheet([['click']]); ws4['A1'].l = {Target: 'javascript:alert(1)'}; XLSX.utils.book_append_sheet(wb4, ws4, 'S');
  r = await T.run('xlsx-to-html', [new File([XLSX.write(wb4, {bookType: 'xlsx', type: 'array'})], 'h.xlsx')]);
  ok(!r.err && !(await txt(r.outs[0].blob)).includes('javascript:'), 'html javascript href stripped');
  r = await T.run('json-to-excel', [new File(['[{"__proto__":123,"a":1}]'], 'j.json')]);
  if (!r.err) { const w = XLSX.read(await r.outs[0].blob.arrayBuffer()); const rows = XLSX.utils.sheet_to_json(w.Sheets[w.SheetNames[0]], {header: 1}); ok(JSON.stringify(rows).includes('__proto__'), 'json proto column ' + JSON.stringify(rows)); }
  else ok(false, 'json proto ' + r.err);
  const docxZip = fflate.zipSync({
    'word/document.xml': fflate.strToU8('<?xml version="1.0"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><w:body><w:p><w:hyperlink r:id="rId5"><w:r><w:t>site</w:t></w:r></w:hyperlink></w:p></w:body></w:document>'),
    'word/_rels/document.xml.rels': fflate.strToU8('<?xml version="1.0"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId5" Type="x" Target="https://example.com/page"/></Relationships>'),
    'word/header1.xml': fflate.strToU8('<?xml version="1.0"?><w:hdr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:p><w:r><w:t>HEADTEXT</w:t></w:r></w:p></w:hdr>'),
    'word/footer1.xml': fflate.strToU8('<?xml version="1.0"?><w:ftr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:p><w:r><w:t>FOOTTEXT</w:t></w:r></w:p></w:ftr>')});
  r = await T.run('docx-to-txt', [new File([docxZip], 'd.docx')]);
  ok(!r.err && /HEADTEXT/.test(r.text) && /FOOTTEXT/.test(r.text) && r.text.includes('https://example.com/page'), 'docx header/footer/link ' + JSON.stringify(r.err || r.text));
  r = await T.run('html-to-pdf', [new File(['<html><body><p><a href="https://example.com/x">site</a></p><img alt="ALT TEXT"></body></html>'], 'p.html')]);
  if (!r.err) { const info = await T.pdfInfo(r.outs[0].blob); ok(info[0].t.includes('example.com') && info[0].t.includes('ALT TEXT'), 'html link/alt kept ' + info[0].t); }
  else ok(false, 'html link/alt ' + r.err);
  r = await T.run('txt-to-pdf', [new File(['Page one\fPage two'], 't.txt')]);
  if (!r.err) { const info = await T.pdfInfo(r.outs[0].blob); ok(info.length === 2, 'txt form feed pages ' + info.length); }
  else ok(false, 'txt form feed ' + r.err);
  const mkZip = entries => { // stored entries, allows duplicate names
    const parts = [], central = []; let off = 0;
    for (const [name, data] of entries) {
      const nb = fflate.strToU8(name), db = fflate.strToU8(data);
      const lh = new DataView(new ArrayBuffer(30)); lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true);
      lh.setUint32(18, db.length, true); lh.setUint32(22, db.length, true); lh.setUint16(26, nb.length, true);
      parts.push(new Uint8Array(lh.buffer), nb, db);
      const ch = new DataView(new ArrayBuffer(46)); ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true);
      ch.setUint32(20, db.length, true); ch.setUint32(24, db.length, true); ch.setUint16(28, nb.length, true); ch.setUint32(42, off, true);
      central.push(new Uint8Array(ch.buffer), nb);
      off += 30 + nb.length + db.length;
    }
    const cdSize = central.reduce((a, c) => a + c.length, 0);
    const eo = new DataView(new ArrayBuffer(22)); eo.setUint32(0, 0x06054b50, true);
    eo.setUint16(8, entries.length, true); eo.setUint16(10, entries.length, true);
    eo.setUint32(12, cdSize, true); eo.setUint32(16, off, true);
    const all = [...parts, ...central, new Uint8Array(eo.buffer)];
    const buf = new Uint8Array(all.reduce((a, c) => a + c.length, 0)); let o = 0;
    for (const c of all) { buf.set(c, o); o += c.length; }
    return buf;
  };
  const zipF = new File([mkZip([['C:\\windows\\evil.txt', 'x'], ['dup.txt', 'one'], ['dup.txt', 'two'], ['a/b.txt', 'bee'], ['a_b.txt', 'see']])], 'z.zip');
  r = await T.run('zip-extractor', [zipF]);
  const names = r.err ? [] : r.outs.map(o => o.name);
  ok(!r.err && r.outs.length === 5 && new Set(names).size === 5 && !names.some(n => n.includes('\\') || n.includes(':')), 'zip names safe+unique ' + JSON.stringify(names));
  r = await T.run('image-resizer', [good], {mode: 1, w: -50, h: 50, keep: false});
  ok(!!r.err, 'resizer negative width rejected: ' + r.err);
  r = await T.run('text-extractor', [new File(['hello'], 'same.txt'), new File(['world'], 'same.txt')]);
  ok(!r.err && r.outs[0].name !== r.outs[1].name, 'duplicate outputs renamed ' + (r.err || r.outs.map(o => o.name)));
  r = await T.run('format-detector', [new File([new Uint8Array([0x50, 0x4B, 0x03, 0x04, 9, 9, 9, 9, 9])], 'bad.zip')]);
  ok(!r.err && /Damaged/.test(JSON.stringify(r.grid)), 'damaged zip detected ' + JSON.stringify(r.grid && r.grid.rows));
  const bd = await PDFLib.PDFDocument.create(); bd.addPage([595, 842]);
  r = await T.run('ocr-pdf', [new File([await bd.save()], 'blank.pdf', {type: 'application/pdf'})], {lang: 0, skip: true});
  ok(!!r.err && /No text was found/.test(r.err), 'ocr blank error: ' + r.err);
} catch (e) { fails++; out.push('THROW ' + e.message + ' ' + e.stack); }
window.__verify = `fails=${fails}\n` + out.join('\n');
})().catch(e => window.__verify = 'crash ' + e.message);
