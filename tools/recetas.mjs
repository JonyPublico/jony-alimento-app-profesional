// Genera www/js/recetas.js calculando los macros. Uso: node tools/recetas.mjs
import { NUT, PRESENCIA, RECETAS } from './recetas-fuente.mjs';
import fs from 'node:fs';
const out = RECETAS.map((r) => {
  const t = [0, 0, 0, 0], needs = [];
  r.nut.split(',').forEach((p) => {
    const [id, q0] = p.split(':'), q = +q0, n = NUT[id];
    if (!n) throw new Error('Sin datos nutricionales: ' + id + ' en ' + r.id);
    for (let i = 0; i < 4; i++) t[i] += n[i] * (n[4] ? q : q / 100);
    needs.push([id, PRESENCIA.has(id) ? 1 : q]);
  });
  return { id: r.id, preset: true, cat: r.cat, kcal: Math.round(t[0] / 10) * 10, prot: Math.round(t[1]), c: Math.round(t[2]), fi: Math.round(t[3]), emoji: r.emoji, name: r.name, time: r.time, tags: r.tags.split(' '), items: r.items, steps: r.steps, tip: r.tip, needs, ...(r.n && { n: 1 }), ...(r.de && { de: r.de }), ...(r.foto && { foto: r.foto }) };
});
fs.writeFileSync(new URL('../www/js/recetas.js', import.meta.url), '/* GENERADO por tools/recetas.mjs: edita tools/recetas-fuente.mjs */\n[\n' + out.map((o) => JSON.stringify(o)).join(',\n') + '\n].forEach(dish);\n');
out.forEach((o) => console.log(o.cat, String(o.kcal).padStart(5), 'P' + o.prot, 'C' + o.c, 'F' + Math.round((o.kcal - 4 * o.prot - 4 * o.c) / 9), 'fi' + o.fi, o.name));
