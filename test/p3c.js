window.__p3c = 'running';
(async () => { await __nx.libs();
const out = []; let fails = 0;
const ok = (c, m) => { if (!c) { fails++; out.push('FAIL ' + m); } else out.push('ok ' + m); };
const textImg = async (lines, font, name, rtl) => {
  const c = document.createElement('canvas'); c.width = 1400; c.height = 140 + lines.length * 110; const g = c.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#111'; g.font = font; g.direction = rtl ? 'rtl' : 'ltr'; g.textAlign = rtl ? 'right' : 'left';
  lines.forEach((l, i) => g.fillText(l, rtl ? 1340 : 60, 120 + i * 110));
  return new File([await new Promise(r => c.toBlob(r, 'image/png'))], name, {type: 'image/png'});
};
try {
  const en = await textImg(['The quick brown fox jumps', 'over the lazy dog 2026'], '64px Arial', 'english.png');
  let t0 = performance.now(), r = await T.run('ocr-image', [en], {lang: 0});
  ok(!r.err && /quick brown fox/i.test(r.text) && /lazy dog/i.test(r.text), `ocr english ${Math.round(performance.now() - t0)}ms ${JSON.stringify(r.err || r.text)}`);
  const ur = await textImg(['پاکستان زندہ باد', 'یہ ایک امتحان ہے'], '72px "Segoe UI", Arial', 'urdu.png', true);
  r = await T.run('ocr-image', [ur], {lang: 1});
  ok(!r.err && /پاکستان/.test(r.text), 'ocr urdu ' + JSON.stringify(r.err || r.text));
  const bc = document.createElement('canvas'); bc.width = 400; bc.height = 300; const bg = bc.getContext('2d'); bg.fillStyle = '#fff'; bg.fillRect(0, 0, 400, 300); const blank = new File([await new Promise(r => bc.toBlob(r, 'image/png'))], 'blank.png', {type: 'image/png'});
  r = await T.run('ocr-image', [blank], {lang: 0}); ok(r.err && /No text/.test(r.err), 'blank -> ' + r.err);
  // scanned PDF: a page that is only a picture of text
  const d = await PDFLib.PDFDocument.create(), png = await d.embedPng(await en.arrayBuffer());
  d.addPage([595, 842]).drawImage(png, {x: 40, y: 600, width: 515, height: 515 * png.height / png.width});
  const p2 = d.addPage([595, 842]); p2.setRotation(PDFLib.degrees(90)); const ih = 515 * png.height / png.width; p2.drawImage(png, {x: 300, y: 40, width: 515, height: ih, rotate: PDFLib.degrees(90)});
  const scan = new File([await d.save()], 'scan.pdf', {type: 'application/pdf'});
  r = await T.run('ocr-pdf', [scan], {lang: 0, skip: true, txt: true, pages: ''});
  ok(!r.err && r.outs.length === 2, 'ocr pdf ' + (r.err || r.note)); const sp = x => String(x).replace(/\s+/g, ' ');
  if (!r.err) {
    const info = await T.pdfInfo(r.outs[0].blob);
    ok(info.length === 2 && /quick brown fox/i.test(sp(info[0].t)), 'searchable text p1 ' + JSON.stringify(info[0]));
    ok(info[1].rot === 90 && /quick brown fox/i.test(sp(info[1].t)), 'rotated page read ' + JSON.stringify(info[1]));
    // the hidden text must sit over the picture: find where pdf.js puts the word "quick"
    const dd = await pdfjsLib.getDocument({data: new Uint8Array(await r.outs[0].blob.arrayBuffer())}).promise, pg = await dd.getPage(1), tc = await pg.getTextContent();
    const it = tc.items.find(x => /quick/i.test(x.str)); ok(it && it.transform[5] > 600 && it.transform[5] < 842 && it.transform[4] > 30 && it.transform[4] < 300, 'text position ' + (it && it.transform.map(Math.round)));
    const pg2 = await dd.getPage(2), it2 = (await pg2.getTextContent()).items.find(x => /quick/i.test(x.str)); ok(it2 && it2.transform[4] > 120 && it2.transform[4] < 300 && it2.transform[5] > 40 && it2.transform[5] < 560, 'rotated text position ' + (it2 && it2.transform.map(Math.round)));
    dd.destroy();
  }
  const td = await PDFLib.PDFDocument.create(), tf = await td.embedFont(PDFLib.StandardFonts.Helvetica); td.addPage().drawText('This page was typed on a computer and already has plenty of real text in it.', {x: 40, y: 700, size: 11, font: tf});
  r = await T.run('ocr-pdf', [new File([await td.save()], 'typed.pdf', {type: 'application/pdf'})], {lang: 0, skip: true}); ok(r.err && /already have text/.test(r.err), 'typed pdf -> ' + r.err);
} catch (e) { fails++; out.push('THROW ' + e.message + ' ' + e.stack); }
window.__p3c = `fails=${fails}\n` + out.join('\n');
})().catch(e => window.__p3c = 'crash ' + e.message);
'started'
