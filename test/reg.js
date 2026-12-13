window.__reg = 'running'; // regression of the first 45 tools: load harness.js first, then this file
(async () => { await __nx.libs();
const A = await T.pdf(5, 'Alpha'), B = await T.pdf(2, 'Beta');
const j1 = await T.img('photo_2.jpg', 800, 600, '#c33', 'image/jpeg'), j2 = await T.img('photo_10.jpg', 600, 900, '#3c3', 'image/jpeg'), p1 = await T.img('trans.png', 400, 300, '#c90', 'image/png', true), w1 = await T.img('pic.webp', 640, 480, '#999', 'image/webp');
const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([['Name', 'Amount'], ['Ali', 10], ['Sara', 20]]), 'S1');
const xlsx = new File([XLSX.write(wb, {bookType: 'xlsx', type: 'array'})], 'r.xlsx'), xls = new File([XLSX.write(wb, {bookType: 'biff8', type: 'array'})], 'o.xls');
const csv = new File(['a,b\n1,2\n'], 'c.csv'), json = new File(['[{"a":1}]'], 'j.json'), txt = new File(['Hello there.\nSecond line.'], 't.txt');
const d = await PDFLib.PDFDocument.create(); const e1 = await d.embedJpg(await j1.arrayBuffer()); d.addPage().drawImage(e1, {x: 20, y: 20, width: 200, height: 150}); const imgPdf = new File([await d.save()], 'img.pdf');
const sel = r => async () => { document.getElementById('pRange').value = r; document.getElementById('pApply').click(); };
const cases = [['image-to-pdf', [j2, j1]], ['jpg-to-pdf', [j1]], ['png-to-pdf', [p1]], ['merge-pdf', [A, B]], ['split-pdf', [A], {mode: 0}], ['rotate-pdf', [B]], ['delete-pages', [A], {}, sel('1')], ['extract-pages', [A], {}, sel('2-3')], ['reorder-pages', [A]], ['watermark-pdf', [B], {kind: 0, text: 'DRAFT'}], ['page-numbers', [A]], ['pdf-to-jpg', [B], {pages: ''}], ['pdf-to-png', [B], {pages: ''}], ['pdf-to-text', [B]], ['pdf-metadata', [A]], ['jpg-to-png', [j1]], ['png-to-jpg', [p1]], ['jpg-to-webp', [j1]], ['png-to-webp', [p1]], ['webp-to-jpg', [w1]], ['webp-to-png', [w1]], ['image-converter', [p1]], ['image-compressor', [j2]], ['image-resizer', [j2]], ['image-cropper', [j2]], ['image-rotator', [j2]], ['extract-images-pdf', [imgPdf], {min: 0, pages: ''}], ['xlsx-to-csv', [xlsx]], ['csv-to-xlsx', [csv]], ['xls-to-xlsx', [xls]], ['xlsx-to-pdf', [xlsx]], ['csv-to-pdf', [csv]], ['excel-to-json', [xlsx]], ['json-to-excel', [json]], ['xlsx-to-html', [xlsx]], ['txt-to-docx', [txt]], ['docx-to-txt', null], ['txt-to-pdf', [txt]], ['word-counter', [txt]], ['text-extractor', [txt, xlsx]], ['doc-metadata', [A]], ['file-size-checker', [txt, j1]], ['format-detector', [xls, json]], ['zip-creator', [txt, j1]], ['zip-extractor', null]];
const out = []; let docx, zip, fails = 0;
for (let [id, f, o, prep] of cases) { if (id === 'docx-to-txt') f = [docx]; if (id === 'zip-extractor') f = [zip];
  try { const r = await T.run(id, f, o || {}, prep); if (r.err) { fails++; out.push(`${id}: ERR ${r.err}`); continue; } if (id === 'txt-to-docx') docx = new File([r.outs[0].blob], 'm.docx'); if (id === 'zip-creator') zip = new File([r.outs[0].blob], 'z.zip'); }
  catch (e) { fails++; out.push(`${id}: THROW ${e.message}`); } }
window.__reg = `tested=${cases.length} fails=${fails} ${out.join(' | ')}`;
})().catch(e => window.__reg = 'crash ' + e.message);
'started'