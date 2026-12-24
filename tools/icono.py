"""Saca de tools/icono/original.jpeg el icono cuadrado y la M recortada sin fondo. Después: node tools/iconos.cjs"""
from PIL import Image, ImageFilter, ImageDraw
import numpy as np, os
D = os.path.join(os.path.dirname(__file__), 'icono'); im = Image.open(D + '/original.jpeg').convert('RGB')
a = np.asarray(im.filter(ImageFilter.GaussianBlur(1))).astype(int); r, g, b = a[..., 0], a[..., 1], a[..., 2]
m = ((r > 135) & (r - b > 60)) | ((g - b > 48) & (g > 78))  # amarillo de la M o verde vivo de la hoja
mk = Image.fromarray((m * 255).astype('uint8')).filter(ImageFilter.MedianFilter(9))
# Lo que no se alcanza desde fuera es un hueco del recorte: se rellena
f = mk.copy(); ImageDraw.floodfill(f, (0, 0), 128); mk = Image.fromarray(np.where(np.asarray(f) == 128, 0, 255).astype('uint8'))
mk = mk.filter(ImageFilter.MinFilter(5)).filter(ImageFilter.GaussianBlur(1.6))
x0, y0, x1, y1 = mk.point(lambda v: 255 if v > 128 else 0).getbbox(); print('caja', x0, y0, x1, y1)
o = im.convert('RGBA'); o.putalpha(mk); o = o.crop((x0 - 6, y0 - 6, x1 + 6, y1 + 6)); o.thumbnail((1000, 1000), Image.LANCZOS); o.save(D + '/m.png')
l = o.copy(); l.thumbnail((260, 260), Image.LANCZOS); l.save(os.path.join(D, '../../www/img/logo.webp'), quality=90, method=6)
lado = int((x1 - x0) / .72); cx, cy = (x0 + x1) // 2, (y0 + y1) // 2; x, y = cx - lado // 2, cy - lado // 2; assert min(x, y) >= 0 and max(x, y) + lado <= 2048
im.crop((x, y, x + lado, y + lado)).resize((1024, 1024), Image.LANCZOS).save(D + '/icono.png', optimize=True)
