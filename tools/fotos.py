"""Convierte las fotos de fotos-nuevas/ en las de la app. Uso: python3 tools/fotos.py
tools/fotos.json dice qué archivo es cada plato o fondo. Genera www/img/ y www/js/fotos.js."""
import json, os
from PIL import Image
R = os.path.join(os.path.dirname(__file__), '..')
M = json.load(open(R + '/tools/fotos.json'))
for d in ('platos', 'platos/g', 'fondos'): os.makedirs(R + '/www/img/' + d, exist_ok=True)
def centra(c, a, b, t):
    """Recorte cuadrado alrededor del producto (lo que destaca sobre el fondo crema), sin salirse de la imagen"""
    p = c.convert('RGB').resize((100, 100)); fondo = p.getpixel((4, 4)); d = [max(abs(x - y) for x, y in zip(q, fondo)) > 34 for q in p.getdata()]
    xs, ys = [n % 100 for n, v in enumerate(d) if v], [n // 100 for n, v in enumerate(d) if v]
    if len(xs) < 250: cx, cy, l = 50, 50, 78
    else:
        q = lambda v, k: sorted(v)[int(len(v) * k)]
        x0, x1, y0, y1 = q(xs, .005), q(xs, .994), q(ys, .005), q(ys, .994); cx, cy, l = (x0 + x1) / 2, (y0 + y1) / 2, max(70, min(100, max(x1 - x0, y1 - y0) * 1.14))
    cx, cy = [min(max(v, l / 2), 100 - l / 2) for v in (cx, cy)]
    return tuple(int(v) for v in (a + (cx - l / 2) * t / 100, b + (cy - l / 2) * t / 100, a + (cx + l / 2) * t / 100, b + (cy + l / 2) * t / 100))
def abre(f): return Image.open(R + '/fotos-nuevas/' + f).convert('RGB')
for id, f in M['platos'].items():
    g, p = R + f'/www/img/platos/g/{id}.webp', R + f'/www/img/platos/{id}.webp'
    if os.path.exists(g) and os.path.exists(p): continue
    i = abre(f); w, h = i.size; s = min(w, h); k = M['recorte'].get(id, 0.86) * s
    cx, cy = w / 2, h / 2
    i.resize((900, 900), Image.LANCZOS).save(g, quality=74, method=6)
    i.crop((int(cx - k / 2), int(cy - k / 2), int(cx + k / 2), int(cy + k / 2))).resize((360, 360), Image.LANCZOS).save(p, quality=76, method=6)
for id, f in M['fondos'].items():
    o = R + f'/www/img/fondos/{id}.webp'
    if os.path.exists(o): continue
    i = abre(f); i.thumbnail((1200, 1700), Image.LANCZOS); i.save(o, quality=76, method=6)
# Compra: láminas de 3x3 productos. "compra": {"lamina.png": ["id1", ... "id9"]}
os.makedirs(R + '/www/img/compra', exist_ok=True)
for f, ids in M.get('compra', {}).items():
    if all(os.path.exists(R + f'/www/img/compra/{x}.webp') for x in ids if x): continue
    i = abre(f); w, h = i.size
    for n, x in enumerate(ids):
        if not x: continue
        a, b = n % 3 * w / 3, n // 3 * h / 3; t = w / 3
        i.crop(centra(i.crop((int(a), int(b), int(a + t), int(b + t))), a, b, t)).resize((160, 160), Image.LANCZOS).save(R + f'/www/img/compra/{x}.webp', quality=76, method=6)
COMPRA = sorted(x for ids in M.get('compra', {}).values() for x in ids if x)
open(R + '/www/js/fotos.js', 'w').write('/* GENERADO por tools/fotos.py */\nconst FOTOS = new Set(' + json.dumps(sorted(M['platos'])) + ');\nconst COMPRA_FOTOS = new Set(' + json.dumps(COMPRA) + ');\n')
print(len(M['platos']), 'platos,', len(M['fondos']), 'fondos')
