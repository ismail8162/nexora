// Test helpers for NEXORA (load only on ?test pages; never shipped)
window.T = {};
T.sleep = ms => new Promise(r => setTimeout(r, ms));
T.until = async (fn, ms = 30000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { const v = fn(); if (v) return v; await T.sleep(60); } throw new Error('timeout'); };
T.img = async (name, w, h, color, type, alpha) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.fillStyle = color; g.fillRect(0, 0, alpha ? w / 2 : w, h); g.fillStyle = '#000'; g.font = '40px sans-serif'; g.fillText(name, 10, 60); const b = await new Promise(r => c.toBlob(r, type, .9)); return new File([b], name, {type}); };
T.pdf = async (n, label) => { const d = await PDFLib.PDFDocument.create(); const f = await d.embedFont(PDFLib.StandardFonts.Helvetica); for (let i = 0; i < n; i++) { const p = d.addPage(i % 3 === 2 ? [842, 595] : [595, 842]); p.drawText(`${label} page ${i + 1}`, {x: 50, y: 400, size: 28, font: f}); } d.setTitle(label + ' title'); d.setAuthor('Tester'); return new File([await d.save()], label + '.pdf', {type: 'application/pdf'}); };
T.drop = files => { const dt = new DataTransfer(); files.forEach(f => dt.items.add(f)); window.dispatchEvent(new DragEvent('drop', {dataTransfer: dt, bubbles: true, cancelable: true})); };
T.set = (id, k, v) => { const el = document.getElementById(`f_optCard_${id}_${k}`); if (!el) throw new Error('no field ' + k); if (el.type === 'checkbox') { el.checked = v; el.dispatchEvent(new Event('change', {bubbles: true})); } else { el.value = v; el.dispatchEvent(new Event('input', {bubbles: true})); el.dispatchEvent(new Event('change', {bubbles: true})); } };
T.load = async (id, files, opts = {}) => {
  location.hash = id; await T.sleep(150);
  if (__nx.stage !== 'edit') { document.getElementById('again').click(); await T.sleep(100); }
  T.drop(files); await T.sleep(200);
  const tool = __nx.TOOLS.find(t => t.id === id);
  if (tool.pages) await T.until(() => __nx.pg.n > 0);
  if (tool.crop) await T.until(() => __nx.crop);
  for (const [k, v] of Object.entries(opts)) T.set(id, k, v);
};
T.go = async () => {
  const mk = document.getElementById('make');
  if (mk.disabled) return {err: 'make disabled: ' + mk.textContent};
  mk.click();
  await T.until(() => __nx.stage === 'done' || !document.getElementById('dlg').hidden, 180000);
  if (!document.getElementById('dlg').hidden) { const m = document.getElementById('dP').textContent; document.getElementById('dNo').click(); return {err: m}; }
  return __nx.result;
};
T.run = async (id, files, opts = {}, prep) => { await T.load(id, files, opts); if (prep) await prep(); return T.go(); };
T.pdfInfo = async blob => { const u = new Uint8Array(await blob.arrayBuffer()); const doc = await pdfjsLib.getDocument({data: u}).promise; const pages = []; for (let i = 1; i <= doc.numPages; i++) { const p = await doc.getPage(i); const tc = await p.getTextContent(); const vp = p.getViewport({scale: 1}); pages.push({t: tc.items.map(x => x.str).join(' ').trim(), w: Math.round(vp.width), h: Math.round(vp.height), rot: p.rotate}); } doc.destroy(); return pages; };
T.imgInfo = async blob => { const b = await createImageBitmap(blob); const head = Array.from(new Uint8Array(await blob.slice(0, 4).arrayBuffer())).map(x => x.toString(16).padStart(2, '0')).join(''); return {w: b.width, h: b.height, type: blob.type, head, size: blob.size}; };
T.sum = async res => { if (res.err) return 'ERROR: ' + res.err; const out = []; for (const o of res.outs) { let info; if (o.blob.type === 'application/pdf') info = (await T.pdfInfo(o.blob)).map(p => `[${p.w}x${p.h}${p.rot ? ' r' + p.rot : ''}] ${p.t}`).join(' | '); else if (o.blob.type.startsWith('image/')) { const i = await T.imgInfo(o.blob); info = `${i.w}x${i.h} ${i.type} ${i.head} ${i.size}B`; } else info = (await o.blob.text()).slice(0, 300).replace(/\n/g, '⏎'); out.push(`${o.name} (${o.blob.size}B): ${info}`); } return out; };
T.inject = () => 'harness ready';
// Summary that also understands XLSX, DOCX and text outputs
T.sum2 = async r => { if (r.err) return 'ERROR: ' + r.err; const out = []; for (const o of r.outs) { let info; const t = o.blob.type; if (t.includes('spreadsheetml')) { const w = XLSX.read(await o.blob.arrayBuffer(), {type: 'array'}); info = w.SheetNames.map(s => s + '=' + JSON.stringify(XLSX.utils.sheet_to_json(w.Sheets[s], {header: 1}))).join(' ; '); } else if (t === 'application/pdf') info = (await T.pdfInfo(o.blob)).map(p => `[${p.w}x${p.h}] ${p.t.slice(0, 120)}`).join(' | '); else if (t.startsWith('image/')) { const i = await T.imgInfo(o.blob); info = `${i.w}x${i.h} ${i.type}`; } else if (t.includes('wordprocessingml') || t.includes('zip')) info = Object.keys(fflate.unzipSync(new Uint8Array(await o.blob.arrayBuffer()))).join(', '); else info = (await o.blob.text()).slice(0, 260).replace(/\n/g, '⏎'); out.push(`${o.show || o.name} (${o.blob.size}B, ${t.split(';')[0]}): ${info}`); } return out.join('\n   '); };
T.load2 = () => new Promise((res, rej) => { const s = document.createElement('script'); s.src = '/__test/harness.js?' + Date.now(); s.onload = res; s.onerror = rej; document.head.appendChild(s); });
