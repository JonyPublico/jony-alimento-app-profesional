// Monta www/: macros, puente nativo, fuentes e index.html. Uso: npm run build
import fs from 'node:fs';
import { build } from 'esbuild';
await import('./recetas.mjs');
await build({ entryPoints: ['src/native.js'], bundle: true, minify: true, format: 'iife', target: ['safari15', 'chrome87'], outfile: 'www/js/native.js', legalComments: 'none' });
fs.mkdirSync('www/fonts', { recursive: true });
for (const f of ['gabarito', 'figtree']) fs.copyFileSync(`node_modules/@fontsource-variable/${f}/files/${f}-latin-wght-normal.woff2`, `www/fonts/${f}.woff2`);
const html = `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<title>Mealtum</title>
<meta name="claude:search" content="App de menú semanal con recetas ilustradas, calorías y proteína. Se marca cada comida, se cambian platos, se cocina paso a paso con temporizadores y la lista de la compra se calcula sola. Tiene recetario con filtros, registro de peso y fondo de huerta que cambia con la hora. Planificador de comidas, meal planner, contador de calorías.">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#17402A">
<meta name="format-detection" content="telephone=no">
<link rel="stylesheet" href="css/base.css">
<link rel="stylesheet" href="css/tema.css">
</head>
<body data-tab="menu" data-part="day">
${fs.readFileSync('src/body.html', 'utf8')}
${['iconos', 'native', 'arte', 'platos', 'recetas', 'fotos', 'extra', 'gustos', 'pareja', 'semana', 'escaner', 'packs', 'tienda', 'variedad', 'casa', 'app'].map((f) => `<script src="js/${f}.js"></script>`).join('\n')}
</body>
</html>
`;
fs.writeFileSync('www/index.html', html);
console.log('www/ listo');
