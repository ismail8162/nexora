// Makes password-protected test PDFs with Node's own crypto, independent of NEXORA's code.
// node test/make-locked.js  ->  test/locked-rc4.pdf (R3, RC4 128, xref table)
//                               test/locked-aes128.pdf (R4, AESV2, object stream + xref stream)
// User password "user123", owner password "owner456".
const crypto = require('crypto'), fs = require('fs'), path = require('path');
const PAD = Buffer.from('28BF4E5E4E758A4164004E56FFFA01082E2E00B6D0683E802F0CA9FE6453697A', 'hex');
const md5 = b => crypto.createHash('md5').update(b).digest();
function rc4(key, data) {
  const s = [...Array(256).keys()], out = Buffer.alloc(data.length);
  for (let i = 0, j = 0; i < 256; i++) { j = (j + s[i] + key[i % key.length]) & 255; [s[i], s[j]] = [s[j], s[i]]; }
  for (let k = 0, i = 0, j = 0; k < data.length; k++) { i = (i + 1) & 255; j = (j + s[i]) & 255; [s[i], s[j]] = [s[j], s[i]]; out[k] = data[k] ^ s[(s[i] + s[j]) & 255]; }
  return out;
}
const padPw = p => Buffer.concat([Buffer.from(p, 'latin1'), PAD]).subarray(0, 32);
function keys(user, owner, P, id, n) {
  let ok = md5(padPw(owner)); for (let i = 0; i < 50; i++) ok = md5(ok); ok = ok.subarray(0, n);
  let O = rc4(ok, padPw(user)); for (let i = 1; i < 20; i++) O = rc4(Buffer.from(ok.map(b => b ^ i)), O);
  const pb = Buffer.alloc(4); pb.writeInt32LE(P);
  let k = md5(Buffer.concat([padPw(user), O, pb, id])); for (let i = 0; i < 50; i++) k = md5(k.subarray(0, n)); k = k.subarray(0, n);
  let U = rc4(k, md5(Buffer.concat([PAD, id]))); for (let i = 1; i < 20; i++) U = rc4(Buffer.from(k.map(b => b ^ i)), U);
  return {key: k, O, U: Buffer.concat([U, Buffer.alloc(16)])};
}
const objKey = (key, num, aes) => md5(Buffer.concat([key, Buffer.from([num & 255, num >> 8 & 255, num >> 16 & 255, 0, 0]), aes ? Buffer.from('sAlT') : Buffer.alloc(0)])).subarray(0, Math.min(key.length + 5, 16));
const encRc4 = (key, num, b) => rc4(objKey(key, num, false), b);
const encAes = (key, num, b) => { const iv = crypto.randomBytes(16), c = crypto.createCipheriv('aes-128-cbc', objKey(key, num, true), iv); return Buffer.concat([iv, c.update(b), c.final()]); };
const hex = b => '<' + b.toString('hex') + '>';
const content = 'BT /F1 24 Tf 72 700 Td (Secret page text) Tj ET';
const id = crypto.randomBytes(16), P = -3904;

{ // RC4, classic xref table
  const {key, O, U} = keys('user123', 'owner456', P, id, 16);
  const body = [];
  body[1] = '<< /Type /Catalog /Pages 2 0 R >>';
  body[2] = '<< /Type /Pages /Kids [3 0 R] /Count 1 >>';
  body[3] = '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>';
  const c = encRc4(key, 4, Buffer.from(content, 'latin1'));
  body[4] = Buffer.concat([Buffer.from(`<< /Length ${c.length} >>\nstream\n`), c, Buffer.from('\nendstream')]);
  body[5] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>';
  body[6] = `<< /Title ${hex(encRc4(key, 6, Buffer.from('RC4 test title', 'latin1')))} >>`;
  body[7] = `<< /Filter /Standard /V 2 /R 3 /Length 128 /P ${P} /O ${hex(O)} /U ${hex(U)} >>`;
  const parts = [Buffer.from('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n', 'latin1')], off = [];
  let pos = parts[0].length;
  for (let i = 1; i < body.length; i++) { const b = Buffer.concat([Buffer.from(`${i} 0 obj\n`), Buffer.isBuffer(body[i]) ? body[i] : Buffer.from(body[i]), Buffer.from('\nendobj\n')]); off[i] = pos; parts.push(b); pos += b.length; }
  let x = `xref\n0 ${body.length}\n0000000000 65535 f \n`; for (let i = 1; i < body.length; i++) x += String(off[i]).padStart(10, '0') + ' 00000 n \n';
  x += `trailer\n<< /Size ${body.length} /Root 1 0 R /Info 6 0 R /Encrypt 7 0 R /ID [${hex(id)} ${hex(id)}] >>\nstartxref\n${pos}\n%%EOF\n`;
  parts.push(Buffer.from(x)); fs.writeFileSync(path.join(__dirname, 'locked-rc4.pdf'), Buffer.concat(parts));
}
{ // AES-128, objects 1, 2, 3, 5, 6 inside an object stream (7), xref stream (9)
  const {key, O, U} = keys('user123', 'owner456', P, id, 16);
  const packed = {1: '<< /Type /Catalog /Pages 2 0 R >>', 2: '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    3: '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>',
    5: '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>', 6: '<< /Title (AES packed title) /Author (Tester) >>'};
  let hdr = '', data = ''; for (const [n, v] of Object.entries(packed)) { hdr += `${n} ${data.length} `; data += v + '\n'; }
  const plain = Buffer.from(hdr + data), first = hdr.length, stm = encAes(key, 7, plain);
  const cont = encAes(key, 4, Buffer.from(content, 'latin1'));
  const objs = {4: Buffer.concat([Buffer.from(`<< /Length ${cont.length} >>\nstream\n`), cont, Buffer.from('\nendstream')]),
    7: Buffer.concat([Buffer.from(`<< /Type /ObjStm /N 5 /First ${first} /Length ${stm.length} >>\nstream\n`), stm, Buffer.from('\nendstream')]),
    8: Buffer.from(`<< /Filter /Standard /V 4 /R 4 /Length 128 /P ${P} /O ${hex(O)} /U ${hex(U)} /CF << /StdCF << /CFM /AESV2 /AuthEvent /DocOpen /Length 16 >> >> /StmF /StdCF /StrF /StdCF >>`)};
  const parts = [Buffer.from('%PDF-1.5\n%\xE2\xE3\xCF\xD3\n', 'latin1')], off = {}; let pos = parts[0].length;
  for (const n of [4, 7, 8]) { const b = Buffer.concat([Buffer.from(`${n} 0 obj\n`), objs[n], Buffer.from('\nendobj\n')]); off[n] = pos; parts.push(b); pos += b.length; }
  const rows = []; const row = (t, a, b) => { const r = Buffer.alloc(7); r[0] = t; r.writeUInt32BE(a, 1); r.writeUInt16BE(b, 5); rows.push(r); };
  const idx = {1: 0, 2: 1, 3: 2, 5: 3, 6: 4};
  for (let n = 0; n < 10; n++) { if (n === 0) row(0, 0, 65535); else if (idx[n] !== undefined) row(2, 7, idx[n]); else if (n === 9) row(1, pos, 0); else row(1, off[n], 0); }
  const xs = Buffer.concat(rows);
  parts.push(Buffer.from(`9 0 obj\n<< /Type /XRef /Size 10 /W [1 4 2] /Root 1 0 R /Info 6 0 R /Encrypt 8 0 R /ID [${hex(id)} ${hex(id)}] /Length ${xs.length} >>\nstream\n`), xs, Buffer.from(`\nendstream\nendobj\nstartxref\n${pos}\n%%EOF\n`));
  fs.writeFileSync(path.join(__dirname, 'locked-aes128.pdf'), Buffer.concat(parts));
}
console.log('made test/locked-rc4.pdf and test/locked-aes128.pdf');
