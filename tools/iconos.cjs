// Dibuja el icono y la pantalla de arranque en todos los tamaños. Uso: node tools/iconos.cjs
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
// Huevo frito sonriente sobre un plato, 200x200
const art = `<ellipse cx="100" cy="108" rx="84" ry="80" fill="#7A4A00" opacity=".16"/><circle cx="100" cy="100" r="82" fill="#fff"/><circle cx="100" cy="100" r="66" fill="#F3F0E6"/>
<path d="M100 40C118 36 126 50 138 54C156 60 160 76 156 92C153 104 162 114 154 128C146 143 130 140 118 148C104 158 90 156 78 148C68 141 54 144 47 130C40 116 48 106 45 92C42 74 52 62 66 58C80 54 84 43 100 40Z" fill="#fff" stroke="#E3DCC9" stroke-width="2.5"/>
<circle cx="100" cy="98" r="36" fill="#F6A81A"/><circle cx="100" cy="96" r="34" fill="#FFC531"/><ellipse cx="86" cy="78" rx="11" ry="6.500" fill="#FFE59A" transform="rotate(-32 86 78)"/>
<circle cx="88" cy="95" r="4.600" fill="#3A2410"/><circle cx="112" cy="95" r="4.600" fill="#3A2410"/><path d="M86 107Q100 121 114 107" fill="none" stroke="#3A2410" stroke-width="5" stroke-linecap="round"/><circle cx="78" cy="104" r="5" fill="#EE7A3A" opacity=".55"/><circle cx="122" cy="104" r="5" fill="#EE7A3A" opacity=".55"/>
<path d="M122 38Q136 12 170 22Q164 54 132 52Z" fill="#4F8A3B"/><path d="M128 46Q144 34 160 28" stroke="#B9DB92" stroke-width="3.500" fill="none" stroke-linecap="round"/><path d="M130 48Q148 46 154 64Q134 72 126 56Z" fill="#78B04A"/>`;
const svg = (w, h, s, bg, clip) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" style="display:block">${bg ? `<rect width="${w}" height="${h}" fill="${bg}" ${clip ? `rx="${clip}"` : ''}/>` : ''}<svg x="${(w - s) / 2}" y="${(h - s) / 2}" width="${s}" height="${s}" viewBox="0 0 200 200">${art}</svg></svg>`;
(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  const out = async (f, w, h, s, bg, clip) => { await p.setViewportSize({ width: w, height: h }); await p.setContent('<body style="margin:0;background:transparent">' + svg(w, h, s, bg, clip)); await p.screenshot({ path: path.join(root, f), omitBackground: !bg || !!clip }); };
  const ios = 'ios/App/App/Assets.xcassets/', an = 'android/app/src/main/res/';
  await out(ios + 'AppIcon.appiconset/AppIcon-512@2x.png', 1024, 1024, 930, '#F2B01E');
  for (const n of ['', '-1', '-2']) await out(ios + 'Splash.imageset/splash-2732x2732' + n + '.png', 2732, 2732, 620, '#BFE3EE');
  for (const [d, k] of [['mdpi', 1], ['hdpi', 1.5], ['xhdpi', 2], ['xxhdpi', 3], ['xxxhdpi', 4]]) {
    await out(an + 'mipmap-' + d + '/ic_launcher_foreground.png', 108 * k, 108 * k, 66 * k);
    await out(an + 'mipmap-' + d + '/ic_launcher.png', 48 * k, 48 * k, 42 * k, '#F2B01E', 11 * k); await out(an + 'mipmap-' + d + '/ic_launcher_round.png', 48 * k, 48 * k, 40 * k, '#F2B01E', 24 * k);
  }
  const sizes = { mdpi: [320, 480], hdpi: [480, 800], xhdpi: [720, 1280], xxhdpi: [960, 1600], xxxhdpi: [1280, 1920] };
  for (const d in sizes) { const [w, h] = sizes[d]; await out(an + 'drawable-port-' + d + '/splash.png', w, h, w * 0.45, '#BFE3EE'); await out(an + 'drawable-land-' + d + '/splash.png', d === 'mdpi' ? 480 : h, d === 'mdpi' ? 320 : w, w * 0.45, '#BFE3EE'); }
  await out(an + 'drawable/splash.png', 480, 320, 150, '#BFE3EE');
  await out('tienda/google-play/icono-512.png', 512, 512, 465, '#F2B01E');
  fs.writeFileSync(path.join(root, 'www/img/logo.svg'), '<svg xmlns="http://www.w3.org/2000/svg" viewBox="14 8 172 182">' + art + '</svg>'); // el de la cabecera
  await b.close(); console.log('Iconos listos');
})();
