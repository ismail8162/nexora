// Builds the GitHub Pages site in _site/: the app/ folder plus one page per tool
// (for example /nexora/jpg-to-pdf/) with its own title, description and canonical link,
// and sitemap.xml listing every page, so search engines can find each tool.
// Usage: node build-pages.js   (the Pages workflow runs it on every push)
const fs = require('fs'), path = require('path');
const BASE = 'https://ismail8162.github.io/nexora/';
const src = path.join(__dirname, 'app'), out = path.join(__dirname, '_site');
fs.rmSync(out, {recursive: true, force: true});
fs.cpSync(src, out, {recursive: true});
const js = fs.readFileSync(path.join(src, 'nexora.js'), 'utf8');
const un = s => s.replace(/\\'/g, "'");
const tools = [...js.matchAll(/\{id: '([a-z0-9-]+)', cat: '[a-z]+', icon: '[a-z]+', name: '((?:[^'\\]|\\.)+)', desc: '((?:[^'\\]|\\.)+)'/g)]
  .map(m => ({id: m[1], name: un(m[2]), desc: un(m[3])}));
// image format tools are made by imgConv('id', 'Name', exts, 'LABEL', 'ext', 'desc')
for (const m of js.matchAll(/imgConv\('([a-z0-9-]+)', '((?:[^'\\]|\\.)+)', [^)]*?, '((?:[^'\\]|\\.)+)'\)/g)) tools.push({id: m[1], name: un(m[2]), desc: un(m[3])});
const listed = (js.match(/\n  \{id: '/g) || []).length + (js.match(/\n  imgConv\('/g) || []).length;
if (tools.length < 40 || tools.length !== listed) throw new Error(`found ${tools.length} tools, expected ${listed}`);
const esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const html = fs.readFileSync(path.join(src, 'index.html'), 'utf8');
const swap = (s, a, b) => { if (a instanceof RegExp ? !a.test(s) : !s.includes(a)) throw new Error('missing ' + a); return s.replace(a, () => b); };
for (const t of tools) {
  let p = swap(html, /<title>[^<]*<\/title>/, `<title>${esc(t.name)} – free, no upload | NEXORA</title>`);
  p = swap(p, /<meta name="description" content="[^"]*">/, `<meta name="description" content="${esc(t.desc)}. Free, works in your browser or phone, and your files are never uploaded.">`);
  p = swap(p, `<link rel="canonical" href="${BASE}">`, `<link rel="canonical" href="${BASE}${t.id}/">`);
  p = swap(p, '<meta charset="utf-8">', `<meta charset="utf-8">\n<base href="../">\n<script>window.NX_START = ${JSON.stringify(t.id)};</script>`);
  fs.mkdirSync(path.join(out, t.id), {recursive: true});
  fs.writeFileSync(path.join(out, t.id, 'index.html'), p);
}
const day = new Date().toISOString().slice(0, 10);
fs.writeFileSync(path.join(out, 'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  [BASE, ...tools.map(t => BASE + t.id + '/')].map(u => `  <url><loc>${u}</loc><lastmod>${day}</lastmod></url>`).join('\n') + '\n</urlset>\n');
console.log(`_site ready: ${tools.length} tool pages + sitemap.xml`);
