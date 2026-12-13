window.__p3a = 'running';
(async () => { await __nx.libs();
const out = []; let fails = 0;
const ok = (c, m) => { if (!c) { fails++; out.push('FAIL ' + m); } else out.push('ok ' + m); };
// table PDF
const d = await PDFLib.PDFDocument.create(), hf = await d.embedFont(PDFLib.StandardFonts.Helvetica), hb = await d.embedFont(PDFLib.StandardFonts.HelveticaBold);
for (let p = 0; p < 2; p++) {
  const pg = d.addPage([595, 842]);
  pg.drawText(`Sales report page ${p + 1}`, {x: 50, y: 790, size: 16, font: hb});
  pg.drawText('This is a normal paragraph line.', {x: 50, y: 760, size: 11, font: hf});
  const rows = [['Name', 'City', 'Amount'], ['Ali Khan', 'Lahore', '120'], ['Sara', 'Karachi', '75.5'], ['John Smith', 'Multan', '9']];
  rows.forEach((r, i) => r.forEach((c, j) => pg.drawText(c, {x: 50 + j * 150, y: 720 - i * 20, size: 11, font: i ? hf : hb})));
}
const tbl = new File([await d.save({useObjectStreams: false})], 'report.pdf', {type: 'application/pdf'});
// big image PDF for strong compression
const cv = document.createElement('canvas'); cv.width = 2400; cv.height = 3200; const g = cv.getContext('2d');
const id = g.createImageData(2400, 3200); for (let i = 0; i < id.data.length; i += 4) { id.data[i] = (i * 7) % 255; id.data[i + 1] = Math.random() * 255; id.data[i + 2] = (i >> 9) % 255; id.data[i + 3] = 255; } g.putImageData(id, 0, 0);
const big = await new Promise(r => cv.toBlob(r, 'image/jpeg', .97));
const d2 = await PDFLib.PDFDocument.create(); const im = await d2.embedJpg(await big.arrayBuffer()); d2.addPage([595, 842]).drawImage(im, {x: 0, y: 0, width: 595, height: 842});
const bigPdf = new File([await d2.save()], 'big.pdf', {type: 'application/pdf'});
// broken PDF: damage the xref table
let raw = new Uint8Array(await tbl.arrayBuffer()), s = new TextDecoder('latin1').decode(raw);
const xi = s.lastIndexOf('xref'); s = s.slice(0, xi) + 'garbage garbage\n' + s.slice(xi + 40);
const broken = new File([Uint8Array.from(s, c => c.charCodeAt(0))], 'broken.pdf', {type: 'application/pdf'});
const rtf = new File(['{\\rtf1\\ansi\\deff0{\\fonttbl{\\f0 Arial;}}\\f0 Hello {\\b bold words} and {\\i italic}.\\par Caf\\\'e9 \\u1587?\\u1604?\\u1575?\\u1605? done\\par}'], 'r.rtf');
const odtZip = fflate.zipSync({'mimetype': fflate.strToU8('application/vnd.oasis.opendocument.text'), 'content.xml': fflate.strToU8('<?xml version="1.0"?><office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0" xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"><office:body><office:text><text:h>Title here</text:h><text:p>First para<text:tab/>tabbed</text:p><text:p>Second para</text:p></office:text></office:body></office:document-content>')});
const odt = new File([odtZip], 'o.odt');
const html = new File(['<html><head><style>p{color:red}</style><script>var x=1</script></head><body><h1>Page title</h1><p>Some <b>text</b> here.</p><ul><li>One</li><li>Two</li></ul></body></html>'], 'page.html');
const txt = async b => new TextDecoder().decode(new Uint8Array(await b.arrayBuffer()));
const docxXml = async b => fflate.strFromU8(fflate.unzipSync(new Uint8Array(await b.arrayBuffer()))['word/document.xml']);
try {
  let r = await T.run('compress-pdf', [tbl], {level: 0}); ok(!r.err && r.outs[0].blob.size < tbl.size, `compress light ${tbl.size}->${r.err || r.outs[0].blob.size} ${r.note || ''}`);
  r = await T.run('compress-pdf', [bigPdf], {level: 1, img: 1}); ok(!r.err && r.outs[0].blob.size < bigPdf.size, `compress strong ${bigPdf.size}->${r.err || r.outs[0].blob.size}`);
  if (!r.err) { const i = await T.pdfInfo(r.outs[0].blob); ok(i.length === 1, "strong pages " + JSON.stringify(i[0]).slice(0, 80)); }
  r = await T.run('pdf-to-word', [tbl]); ok(!r.err, 'pdf-to-word ' + (r.err || ''));
  if (!r.err) { const x = await docxXml(r.outs[0].blob); ok(x.includes('Sales report page 1') && x.includes('w:type="page"') && x.includes('Ali Khan'), 'docx content ' + x.length); }
  r = await T.run('pdf-to-excel', [tbl], {sheets: 0}); ok(!r.err, 'pdf-to-excel ' + (r.err || ''));
  if (!r.err) { const wb = XLSX.read(await r.outs[0].blob.arrayBuffer()); const a = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], {header: 1}); ok(wb.SheetNames.length === 2 && JSON.stringify(a).includes('["Ali Khan","Lahore",120]'), 'xlsx ' + wb.SheetNames + ' ' + JSON.stringify(a)); }
  r = await T.run('pdf-to-excel', [tbl], {sheets: 1}); if (!r.err) { const wb = XLSX.read(await r.outs[0].blob.arrayBuffer()); ok(wb.SheetNames.length === 1, 'one sheet'); }
  r = await T.run('pdf-repair', [broken]); ok(!r.err, 'repair ' + (r.err || r.note));
  if (!r.err) { const i = await T.pdfInfo(r.outs[0].blob); ok(i.length === 2, "repaired pages " + i.length); }
  r = await T.run('pdf-repair', [new File([new Uint8Array(500)], 'zero.pdf')]); ok(!!r.err, 'repair junk -> ' + r.err);
  r = await T.run('rtf-to-docx', [rtf]); ok(!r.err, 'rtf-to-docx ' + (r.err || JSON.stringify(r.text)));
  let docx;
  if (!r.err) { const x = await docxXml(r.outs[0].blob); ok(x.includes('<w:b/>') && x.includes('bold words') && x.includes('Café') && x.includes('سلام') && x.includes('<w:i/>'), 'rtf->docx runs'); docx = new File([r.outs[0].blob], 'x.docx'); }
  r = await T.run('docx-to-rtf', [docx]); ok(!r.err, 'docx-to-rtf ' + (r.err || ''));
  if (!r.err) { const t = await txt(r.outs[0].blob); ok(t.startsWith('{\\rtf1') && t.includes('{\\b bold words}') && t.includes('\\u1587?'), 'rtf out ' + t.slice(0, 200)); const back = await T.run('rtf-to-docx', [new File([r.outs[0].blob], 'b.rtf')]); ok(!back.err && back.text.includes('Hello bold words and italic.'), 'round trip ' + JSON.stringify(back.text)); }
  r = await T.run('odt-to-docx', [odt]); ok(!r.err && r.text.includes('First para\ttabbed'), 'odt ' + (r.err || JSON.stringify(r.text)));
  r = await T.run('html-to-pdf', [html]); ok(!r.err, 'html ' + (r.err || ''));
  if (!r.err) { const i = await T.pdfInfo(r.outs[0].blob); const t = JSON.stringify(i); ok(t.includes('Page title') && !t.includes('color:red') && !t.includes('var x'), 'html pdf ' + t.slice(0, 200)); }
  r = await T.run('pdf-to-word', [bigPdf]); ok(!!r.err && /OCR/.test(r.err), 'no-text pdf -> ' + r.err);
} catch (e) { fails++; out.push('THROW ' + e.message + ' ' + e.stack); }
window.__p3a = `fails=${fails}\n` + out.join('\n');
})().catch(e => window.__p3a = 'crash ' + e.message);
'started'
