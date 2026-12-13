// Packs the shared app (app/) into ONE self-contained file: web/index.html.
// That file opens straight from disk in Chrome (double-click or paste its path), no server needed.
// Usage: node build-web.js
const fs = require('fs'), path = require('path');
const A = p => path.join(__dirname, 'app', p);
const read = p => fs.readFileSync(A(p), 'utf8');
// keep inlined code from closing the <script> element early
const safe = js => js.replace(/<\/(script)/gi, '<\\/$1').replace(/<!--/g, '<\\!--');
let html = read('index.html');
const css = read('fonts.css').replace(/url\((fonts\/[^)]+)\)/g, (_, f) => `url(data:font/ttf;base64,${fs.readFileSync(A(f)).toString('base64')})`);
const swap = (tag, rep) => { if (!html.includes(tag)) throw new Error('missing ' + tag); html = html.replace(tag, () => rep); };
swap('<link rel="stylesheet" href="fonts.css">', `<style>\n${css}</style>`);
const worker = `<script type="text/plain" id="nx-pdf-worker">${safe(read('vendor/pdf.worker.min.js'))}</script>\n` +
  `<script>window.NX_WORKER_SRC = URL.createObjectURL(new Blob([document.getElementById('nx-pdf-worker').textContent], {type: 'text/javascript'}));</script>`;
// the libraries index.html loads later are inlined here, so the single file works offline
const libs = ['vendor/pdf-lib.min.js', 'vendor/pdf.min.js', 'vendor/fflate.min.js', 'vendor/xlsx.full.min.js'].map(f => `<script>${safe(read(f))}</script>`).join('\n');
swap('<script src="vendor/firebase-app-compat.js"></script>', `${worker}\n${libs}\n<script src="vendor/firebase-app-compat.js"></script>`);
// the OCR engine (about 8 MB) is not packed into the single file, so the OCR tools are left out of it
swap('<script src="nexora.js"></script>', '<script>window.NX_NO_OCR = true;</script>\n<script src="nexora.js"></script>');
for (const f of ['vendor/firebase-app-compat.js', 'vendor/firebase-auth-compat.js', 'firebase-config.js', 'guides.js', 'nexora.js']) swap(`<script src="${f}"></script>`, `<script>${safe(read(f))}</script>`);
fs.mkdirSync(path.join(__dirname, 'web'), {recursive: true});
fs.writeFileSync(path.join(__dirname, 'web', 'index.html'), html);
console.log('web/index.html ready:', Math.round(Buffer.byteLength(html) / 1024), 'KB');
