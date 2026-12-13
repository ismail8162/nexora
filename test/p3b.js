window.__p3b = 'running';
(async () => { await __nx.libs();
const out = []; let fails = 0;
const ok = (c, m) => { if (!c) { fails++; out.push('FAIL ' + m); } else out.push('ok ' + m); };
const pj = async (blob, password) => { try { const d = await pdfjsLib.getDocument({data: new Uint8Array(await blob.arrayBuffer()), password}).promise; const p = await d.getPage(1); const t = (await p.getTextContent()).items.map(i => i.str).join(' '); const meta = await d.getMetadata(); const r = {n: d.numPages, t, title: meta.info.Title}; d.destroy(); return r; } catch (e) { return {err: e.name}; } };
const fileOf = async (url, name) => new File([await (await fetch(url)).arrayBuffer()], name, {type: 'application/pdf'});
try {
  // independent check: pdf.js opens the Node-made files with the password
  const rc4 = await fileOf('/__test/locked-rc4.pdf', 'rc4.pdf'), a128 = await fileOf('/__test/locked-aes128.pdf', 'aes.pdf');
  ok((await pj(rc4)).err === 'PasswordException', 'rc4 needs password');
  let v = await pj(rc4, 'user123'); ok(v.t.includes('Secret page text') && v.title === 'RC4 test title', 'pdf.js reads rc4 ' + JSON.stringify(v));
  v = await pj(a128, 'user123'); ok(v.t.includes('Secret page text') && v.title === 'AES packed title', 'pdf.js reads aes128 ' + JSON.stringify(v));
  for (const [f, pw, label] of [[rc4, 'user123', 'rc4 user'], [rc4, 'owner456', 'rc4 owner'], [a128, 'user123', 'aes128 user'], [a128, 'owner456', 'aes128 owner']]) {
    const r = await T.run('unlock-pdf', [f], {pw});
    if (r.err) { ok(false, label + ' ' + r.err); continue; }
    const w = await pj(r.outs[0].blob); ok(!w.err && w.t.includes('Secret page text') && /title/.test(w.title || ''), `unlock ${label} ${JSON.stringify(w)}`);
  }
  let r = await T.run('unlock-pdf', [rc4], {pw: 'nope'}); ok(r.err && /wrong/.test(r.err), 'wrong pw -> ' + r.err);
  const plain = await T.pdf(3, 'Plain');
  r = await T.run('unlock-pdf', [plain], {pw: 'x'}); ok(r.err && /no password/.test(r.err), 'plain -> ' + r.err);
  // protect with AES-256, then check with pdf.js (independent) and unlock again
  r = await T.run('protect-pdf', [plain], {pw: 'Pässwörd 1', pw2: 'Pässwörd 1', print: true, copy: false, edit: false});
  ok(!r.err, 'protect ' + (r.err || r.note));
  if (!r.err) {
    const locked = new File([r.outs[0].blob], 'locked.pdf', {type: 'application/pdf'});
    ok((await pj(locked)).err === 'PasswordException', 'protected needs password');
    ok((await pj(locked, 'wrong')).err === 'PasswordException', 'protected rejects wrong');
    const w = await pj(locked, 'Pässwörd 1'); ok(w.n === 3 && w.t.includes('Plain'), 'pdf.js opens aes256 ' + JSON.stringify(w));
    const raw = new TextDecoder('latin1').decode(new Uint8Array(await locked.arrayBuffer()));
    ok(/\/R 6/.test(raw) && /\/AESV3/.test(raw) && !raw.includes('Plain'), 'aes256 dict, no plain text');
    const u = await T.run('unlock-pdf', [locked], {pw: 'Pässwörd 1'}); ok(!u.err, 'unlock aes256 ' + (u.err || ''));
    if (!u.err) { const x = await pj(u.outs[0].blob); ok(x.n === 3 && x.t.includes('Plain'), 'unlocked aes256 opens ' + JSON.stringify(x)); }
    const opened = document.querySelector('input[type=password]'); ok(!!opened, 'password input shown');
    ok(!Object.keys(localStorage).some(k => /pw/.test(k)) && !Object.values(localStorage).some(x => x.includes('Pässwörd')), 'password not stored');
  }
  r = await T.run('protect-pdf', [plain], {pw: 'a', pw2: 'b'}); ok(r.err && /not the same/.test(r.err), 'mismatch -> ' + r.err);
  // PDF to PowerPoint
  r = await T.run('pdf-to-pptx', [plain], {q: 0, pages: ''}); ok(!r.err, 'pptx ' + (r.err || ''));
  if (!r.err) { const z = fflate.unzipSync(new Uint8Array(await r.outs[0].blob.arrayBuffer())); const names = Object.keys(z); ok(names.filter(n => /slides\/slide\d+\.xml$/.test(n)).length === 3 && names.filter(n => /media\/image\d\.jpeg/.test(n)).length === 3, 'pptx parts ' + names.length);
    const bad = names.filter(n => /\.(xml|rels)$/.test(n)).filter(n => new DOMParser().parseFromString(fflate.strFromU8(z[n]), 'application/xml').querySelector('parsererror')); ok(!bad.length, 'pptx xml well-formed ' + bad); }
  // GIF
  const a = await T.img('a.png', 300, 200, '#c33', 'image/png'), b = await T.img('b.jpg', 300, 200, '#3a3', 'image/jpeg'), c = await T.img('c.png', 200, 300, '#999', 'image/png', true);
  r = await T.run('image-to-gif', [a, b, c], {delay: 1, size: 0, loop: true}); ok(!r.err, 'gif ' + (r.err || r.note));
  if (!r.err) { const u = new Uint8Array(await r.outs[0].blob.arrayBuffer()); const bm = await createImageBitmap(r.outs[0].blob); ok(String.fromCharCode(...u.slice(0, 6)) === 'GIF89a' && bm.width === 300 && bm.height === 200, `gif decodes ${bm.width}x${bm.height}`);
    let frames = 0; for (let i = 0; i < u.length - 1; i++) if (u[i] === 0x21 && u[i + 1] === 0xF9) frames++; ok(frames === 3, 'gif frames ' + frames);
    const cv = document.createElement('canvas'); cv.width = 300; cv.height = 200; const g = cv.getContext('2d'); g.drawImage(bm, 0, 0); const p = g.getImageData(150, 100, 1, 1).data; ok(Math.abs(p[0] - 0xcc) < 12 && p[1] < 60, 'gif colour ' + Array.from(p)); }
  r = await T.run('image-to-gif', [c], {size: 3}); ok(!r.err && (await createImageBitmap(r.outs[0].blob)).height === 300, 'single gif ' + (r.err || r.note));
} catch (e) { fails++; out.push('THROW ' + e.message + ' ' + e.stack); }
window.__p3b = `fails=${fails}\n` + out.join('\n');
})().catch(e => window.__p3b = 'crash ' + e.message);
'started'
