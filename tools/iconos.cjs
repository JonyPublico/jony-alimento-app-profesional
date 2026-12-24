// Pone el icono y la pantalla de arranque en todos los tamaños. Las imágenes salen de tools/icono.py. Uso: node tools/iconos.cjs
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
const b64 = (f) => 'data:image/png;base64,' + fs.readFileSync(path.join(__dirname, 'icono', f)).toString('base64'), ICONO = b64('icono.png'), M = b64('m.png');
(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  const foto = async (f, w, h, html, claro) => { await p.setViewportSize({ width: w, height: h }); await p.setContent('<body style="margin:0;background:transparent">' + html); await p.waitForFunction(() => [...document.images].every((i) => i.complete && i.naturalWidth)); await p.screenshot({ path: path.join(root, f), omitBackground: !!claro }); };
  const icono = (f, n, r) => foto(f, n, n, `<img src="${ICONO}" style="display:block;width:${n}px;height:${n}px;border-radius:${r || 0}px">`, r);
  const eme = (f, w, h, s, fondo) => foto(f, w, h, `<div style="width:${w}px;height:${h}px;display:grid;place-items:center;background:${fondo || 'none'}"><img src="${M}" style="width:${s}px;filter:drop-shadow(0 ${s * 0.03}px ${s * 0.04}px rgba(4,16,9,.5))"></div>`, !fondo);
  const V = 'radial-gradient(90% 60% at 20% 0,#2F6E4A,rgba(47,110,74,0)),#17402A', ios = 'ios/App/App/Assets.xcassets/', an = 'android/app/src/main/res/';
  await icono(ios + 'AppIcon.appiconset/AppIcon-512@2x.png', 1024);
  for (const n of ['', '-1', '-2']) await eme(ios + 'Splash.imageset/splash-2732x2732' + n + '.png', 2732, 2732, 560, '#17402A');
  for (const [d, k] of [['mdpi', 1], ['hdpi', 1.5], ['xhdpi', 2], ['xxhdpi', 3], ['xxxhdpi', 4]]) {
    await eme(an + 'mipmap-' + d + '/ic_launcher_foreground.png', 108 * k, 108 * k, 52 * k);
    await icono(an + 'mipmap-' + d + '/ic_launcher.png', 48 * k, 11 * k); await foto(an + 'mipmap-' + d + '/ic_launcher_round.png', 48 * k, 48 * k, `<div style="width:${48 * k}px;height:${48 * k}px;display:grid;place-items:center;border-radius:50%;background:${V}"><img src="${M}" style="width:${29 * k}px"></div>`, true);
  }
  const sizes = { mdpi: [320, 480], hdpi: [480, 800], xhdpi: [720, 1280], xxhdpi: [960, 1600], xxxhdpi: [1280, 1920] };
  for (const d in sizes) { const [w, h] = sizes[d]; await eme(an + 'drawable-port-' + d + '/splash.png', w, h, w * 0.4, V); await eme(an + 'drawable-land-' + d + '/splash.png', h, w, w * 0.4, V); }
  await eme(an + 'drawable/splash.png', 480, 320, 130, V);
  await icono('tienda/google-play/icono-512.png', 512);
  await b.close(); console.log('Iconos listos');
})();
