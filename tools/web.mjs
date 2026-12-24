// Versión web que se instala desde Safari. Uso: npm run web (deja el resultado en web/)
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto';
await import('./build.mjs');
const D = 'web'; fs.rmSync(D, { recursive: true, force: true }); fs.cpSync('www', D, { recursive: true }); fs.rmSync(D + '/privacypolicy.html', { force: true });
for (const [a, b] of [['src/web/web.js', 'js/web.js'], ['src/web/web.css', 'css/web.css'], ['tools/icono/web-180.png', 'icono-180.png'], ['tools/icono/web-512.png', 'icono-512.png']]) fs.copyFileSync(a, `${D}/${b}`);
fs.writeFileSync(D + '/app.webmanifest', JSON.stringify({ name: 'Mealtum', short_name: 'Mealtum', description: 'Menú semanal, recetas y compra', lang: 'es', start_url: './', scope: './', display: 'standalone', orientation: 'portrait', background_color: '#17402A', theme_color: '#17402A', icons: [180, 512].map((n) => ({ src: `icono-${n}.png`, sizes: `${n}x${n}`, type: 'image/png' })) }));
let h = fs.readFileSync(D + '/index.html', 'utf8');
const pon = (a, b) => { if (h.split(a).length !== 2) throw new Error('No encuentro ' + a); h = h.replace(a, () => b); };
pon('</head>', `<meta name="robots" content="noindex">
<link rel="manifest" href="app.webmanifest">
<link rel="apple-touch-icon" href="icono-180.png">
<link rel="icon" href="icono-180.png">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Mealtum">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<link rel="stylesheet" href="css/web.css">
</head>`);
pon('</body>', '<script src="js/web.js"></script>\n</body>'); fs.writeFileSync(D + '/index.html', h);
const todo = fs.readdirSync(D, { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).map((f) => path.relative(D, path.join(f.parentPath, f.name)).replaceAll('\\', '/')).sort();
const img = todo.filter((f) => f.endsWith('.webp') && f !== 'img/logo.webp' && !f.startsWith('img/fondos/')), base = todo.filter((f) => !img.includes(f)), hash = (l) => { const x = crypto.createHash('sha256'); l.forEach((f) => x.update(f).update(fs.readFileSync(`${D}/${f}`))); return x.digest('hex').slice(0, 10); };
const sw = fs.readFileSync('src/web/sw.js', 'utf8'), lista = (l) => JSON.stringify(l.map((f) => (f === 'index.html' ? './' : f)));
fs.writeFileSync(D + '/sw.js', sw.replace('__APP__', () => crypto.createHash('sha256').update(hash(base) + sw).digest('hex').slice(0, 10)).replace('__FOTOS__', () => hash(img)).replace('__BASE__', () => lista(base)).replace('__IMGS__', () => lista(img)));
console.log(`web/ lista: ${base.length} archivos y ${img.length} fotos`);
