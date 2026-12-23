"""Recorta os medalhões do HUD da arte de referência (assets/personagem/referencia-arena.jpg)."""
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
R = Path(__file__).resolve().parent.parent
src = Image.open(R / 'assets/personagem/referencia-arena.jpg').convert('RGB')
K = src.width / 2000
OUT = R / 'src/personagem/img'

def crop(nome, cx, cy, r, tam, rotulo=None, miolo=None):
    """rotulo: y a partir do qual o texto cobre o aro (vira espelho do topo). miolo: raio apagado no centro."""
    cx, cy, r = cx * K, cy * K, r * K
    a = np.array(src.crop((round(cx - r), round(cy - r), round(cx - r) + round(2 * r), round(cy - r) + round(2 * r))))
    n = a.shape[0]
    if rotulo:
        y = int((rotulo * K - (cy - r)))
        a[y:] = a[::-1][y:]
    if miolo:
        yy, xx = np.mgrid[:n, :n]
        d = np.hypot(yy - n / 2, xx - n / 2)
        m = miolo * K
        cor = np.median(a[(d > m) & (d < m * 1.12)], axis=0)
        w = np.clip((m - d) / 3, 0, 1)[..., None]
        a = (a * (1 - w) + cor * w).astype('uint8')
    im = Image.fromarray(a).convert('RGBA')
    mask = Image.new('L', (n * 4, n * 4))
    ImageDraw.Draw(mask).ellipse((6, 6, n * 4 - 6, n * 4 - 6), fill=255)
    im.putalpha(mask.resize((n, n), Image.LANCZOS))
    im.resize((tam, tam), Image.LANCZOS).save(OUT / f'{nome}.webp', quality=88)

crop('atk', 1796, 927, 93, 220, rotulo=993)
crop('def', 1728, 755, 56, 150, rotulo=790)
crop('pwr', 1870, 738, 56, 150, rotulo=776)
crop('dash', 1622, 858, 56, 150, rotulo=896)
crop('jump', 1615, 1005, 56, 150, rotulo=1040)
crop('base', 240, 893, 124, 280, miolo=56)
crop('knob', 240, 893, 52, 130)
crop('hp', 153, 141, 46, 120)
crop('fogo', 223, 204, 34, 90)
crop('relogio', 1000, 164, 66, 170, miolo=41)
