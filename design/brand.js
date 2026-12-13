// NEXORA shared design source: palette, logo geometry and outline icons.
// `node design/brand.js` writes the Android vector drawables from it.
// The web app (web/index.html) carries the same values.
const fs = require('fs');
const path = require('path');

const C = {
  silver: '#C0C6CE', graphite: '#171A20', steel: '#343A43', platinum: '#F4F6F8', obsidian: '#090B0F',
};

// Logo: folded-ribbon "N" (file-transformation symbol), viewBox 0 0 100 100.
const LOGO = [
  { d: 'M20 30 L36 20 L80 70 L64 80 Z', g: [20, 25, 80, 75, '#4A5059', '#C0C6CE'] },  // diagonal (behind)
  { d: 'M20 84 L20 30 L36 20 L36 74 Z', g: [28, 20, 28, 84, '#F4F6F8', '#8A929C'] },  // left post
  { d: 'M64 80 L64 26 L80 16 L80 70 Z', g: [72, 16, 72, 80, '#8A929C', '#F4F6F8'] },  // right post
];

// Outline icons, 24x24, stroke 1.8, round caps/joins.
const ICONS = {
  home: 'M3 11l9-7 9 7M5 10v10h5v-6h4v6h5V10',
  tools: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  files: 'M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5',
  prefs: 'M3 7h11M18 7h3M16 4v6M3 17h3M10 17h11M8 14v6',
  back: 'M15 5l-7 7 7 7',
  upload: 'M12 16V4M7 9l5-5 5 5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3',
  image: 'M4 5h16v14H4zM4 16l5-5 4 4 2-2 5 5M15.5 8a1.5 1.5 0 1 0 0.01 0',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  share: 'M12 3v12M8 7l4-4 4 4M5 13v6a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-6',
  open: 'M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5',
  rotate: 'M20 12a8 8 0 1 1-2.34-5.66M20 4v5h-5',
  up: 'M6 15l6-6 6 6',
  down: 'M6 9l6 6 6-6',
  close: 'M6 6l12 12M18 6L6 18',
  plus: 'M12 5v14M5 12h14',
  sort: 'M4 6h10M4 12h7M4 18h4M17 5v14M14 16l3 3 3-3',
  reverse: 'M7 20V4M4 7l3-3 3 3M17 4v16M14 17l3 3 3-3',
  info: 'M12 3a9 9 0 1 0 0.01 0M12 11v5M12 8h0.01',
  chevron: 'M9 5l7 7-7 7',
  download: 'M12 4v12M7 11l5 5 5-5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3',
};

if (require.main === module) {
  const res = path.join(__dirname, '..', 'res');
  const draw = path.join(res, 'drawable');
  fs.mkdirSync(draw, { recursive: true });
  const A = 'xmlns:android="http://schemas.android.com/apk/res/android"';
  const AA = 'xmlns:aapt="http://schemas.android.com/aapt"';

  for (const [name, d] of Object.entries(ICONS)) {
    fs.writeFileSync(path.join(draw, `ic_${name}.xml`),
      `<vector ${A} android:width="24dp" android:height="24dp" android:viewportWidth="24" android:viewportHeight="24">\n` +
      `  <path android:pathData="${d}" android:strokeColor="#FFFFFFFF" android:strokeWidth="1.8" android:strokeLineCap="round" android:strokeLineJoin="round" android:fillColor="#00000000"/>\n</vector>\n`);
  }

  const logoPaths = LOGO.map(p => {
    const [x1, y1, x2, y2, c1, c2] = p.g;
    return `    <path android:pathData="${p.d}">\n      <aapt:attr name="android:fillColor">\n` +
      `        <gradient android:type="linear" android:startX="${x1}" android:startY="${y1}" android:endX="${x2}" android:endY="${y2}">\n` +
      `          <item android:offset="0" android:color="#FF${c1.slice(1)}"/>\n          <item android:offset="1" android:color="#FF${c2.slice(1)}"/>\n` +
      `        </gradient>\n      </aapt:attr>\n    </path>\n`;
  }).join('');

  // In-app logo symbol (100 viewport)
  fs.writeFileSync(path.join(draw, 'logo.xml'),
    `<vector ${A} ${AA} android:width="100dp" android:height="100dp" android:viewportWidth="100" android:viewportHeight="100">\n  <group>\n${logoPaths}  </group>\n</vector>\n`);

  // Adaptive icon foreground: logo scaled into the 66dp safe zone of 108
  fs.writeFileSync(path.join(draw, 'ic_fg.xml'),
    `<vector ${A} ${AA} android:width="108dp" android:height="108dp" android:viewportWidth="108" android:viewportHeight="108">\n` +
    `  <group android:scaleX="0.58" android:scaleY="0.58" android:translateX="25" android:translateY="25">\n${logoPaths}  </group>\n</vector>\n`);

  // Adaptive icon background: obsidian with a faint graphite diagonal band
  fs.writeFileSync(path.join(draw, 'ic_bg.xml'),
    `<vector ${A} android:width="108dp" android:height="108dp" android:viewportWidth="108" android:viewportHeight="108">\n` +
    `  <path android:pathData="M0 0h108v108H0z" android:fillColor="#FF090B0F"/>\n` +
    `  <path android:pathData="M60 0h30L18 108H0V90z" android:fillColor="#FF171A20"/>\n</vector>\n`);
  console.log('drawables written:', Object.keys(ICONS).length + 3);
}

module.exports = { C, LOGO, ICONS };
