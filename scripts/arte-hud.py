# Gera as versões leves (WebP) das artes do HUD a partir dos originais em assets/originais/hud.
# Uso: python3 scripts/arte-hud.py
import math
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / 'assets' / 'originais' / 'hud'
OUT = ROOT / 'src' / 'client' / 'img'
OUT.mkdir(parents=True, exist_ok=True)


def square(im):
    """recorta o conteúdo visível num quadrado centrado"""
    a = im.getchannel('A').point(lambda v: 255 if v > 20 else 0)
    x0, y0, x1, y1 = a.getbbox()
    cx, cy, h = (x0 + x1) / 2, (y0 + y1) / 2, max(x1 - x0, y1 - y0) / 2 + 2
    return im.crop((round(cx - h), round(cy - h), round(cx + h), round(cy + h)))


def save(im, name, size):
    im.resize((size, size), Image.LANCZOS).save(OUT / (name + '.webp'), 'WEBP', quality=88, method=6)


def load(rel):
    return square(Image.open(SRC / rel).convert('RGBA'))


BUTTONS = {
    'acoes/botao_agachar.png': 'agachar', 'acoes/botao_ataque.png': 'ataque', 'acoes/botao_escudo.png': 'escudo',
    'acoes/botao_esquiva.png': 'esquiva', 'acoes/botao_gancho.png': 'gancho', 'acoes/botao_pulo.png': 'pulo',
    'utilidades/botao_cubo_3d.png': 'cubo', 'utilidades/botao_pausa.png': 'pausa', 'utilidades/botao_trava_mira.png': 'trava',
    'armas/slot_pistola_solar.png': 'arma_pistola', 'armas/slot_fuzil.png': 'arma_fuzil',
    'armas/slot_besta_energia.png': 'arma_besta', 'armas/slot_canhao_plasma.png': 'arma_plasma',
}
for rel, name in BUTTONS.items():
    save(load(rel), name, 256 if name == 'ataque' else 192)

# analógico: base sem o botão central (pintado com o roxo do mostrador) e o botão separado
joy = load('utilidades/analogico_virtual.png').resize((640, 640), Image.LANCZOS)
c, knob_r = 320, 120
knob = joy.crop((c - knob_r, c - knob_r, c + knob_r, c + knob_r))
mask = Image.new('L', knob.size, 0)
ImageDraw.Draw(mask).ellipse((0, 0, 2 * knob_r - 1, 2 * knob_r - 1), fill=255)
knob.putalpha(Image.composite(knob.getchannel('A'), Image.new('L', knob.size, 0), mask.filter(ImageFilter.GaussianBlur(1))))
save(knob, 'analogico_botao', 160)
# cor do mostrador ao redor do botão
ring = [joy.getpixel((round(c + math.cos(a) * (knob_r + 42)), round(c + math.sin(a) * (knob_r + 42)))) for a in [i * math.pi / 8 for i in range(16)]]
purple = tuple(sum(p[k] for p in ring) // len(ring) for k in range(4))
base = joy.copy()
fill = Image.new('L', base.size, 0)
ImageDraw.Draw(fill).ellipse((c - knob_r - 8, c - knob_r - 8, c + knob_r + 8, c + knob_r + 8), fill=255)
base = Image.composite(Image.new('RGBA', base.size, purple), base, fill.filter(ImageFilter.GaussianBlur(5)))
save(base, 'analogico_base', 320)

# retrato: a arte inteira e a moldura (centro transparente) para o retrato 3D com cores personalizadas
por = load('utilidades/retrato_heroi.png')
save(por, 'retrato', 256)
s = por.size[0]
hole = Image.new('L', por.size, 255)
r = s * 0.395
ImageDraw.Draw(hole).ellipse((s / 2 - r, s / 2 - r, s / 2 + r, s / 2 + r), fill=0)
frame = por.copy()
frame.putalpha(Image.composite(por.getchannel('A'), Image.new('L', por.size, 0), hole.filter(ImageFilter.GaussianBlur(1.5))))
save(frame, 'retrato_moldura', 256)
for f in sorted(OUT.glob('*.webp')):
    print(f.name, f.stat().st_size)
