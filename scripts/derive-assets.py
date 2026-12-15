#!/usr/bin/env python3
"""Gera componentes DERIVADOS a partir dos PNGs originais do assets.zip.

Os originais em assets/ECLIPSE_* nunca são alterados; tudo é gravado em
assets/generated/ junto com assets/generated/derivations.json (origem de cada derivado).
Uso: python3 scripts/derive-assets.py
"""
import json, os, colorsys, hashlib
from PIL import Image, ImageFilter, ImageChops, ImageOps

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
A = os.path.join(ROOT, 'assets')
OUT = os.path.join(A, 'generated')
os.makedirs(os.path.join(OUT, 'frames'), exist_ok=True)
os.makedirs(os.path.join(OUT, 'digits'), exist_ok=True)
os.makedirs(os.path.join(OUT, 'rank'), exist_ok=True)
log = {}

def rec(out, sources, op):
    log[os.path.relpath(out, A).replace(os.sep, '/')] = {'from': sources, 'operation': op}

def src(p):
    return os.path.join(A, p)

# ---------- 1. Molduras 2:3 limpas ----------
FRAMES = {
    'ataque': 'ECLIPSE_molduras/centro_transparente/01_ataque_espada.png',
    'defesa': 'ECLIPSE_molduras/centro_transparente/02_defesa_coracao.png',
    'armadilha': 'ECLIPSE_molduras/centro_transparente/03_armadilha_paus.png',
    'especial': 'ECLIPSE_molduras/centro_transparente/04_especial_ouro.png',
}

def median_color(im, box):
    reg = im.crop(box).convert('RGB')
    px = sorted(list(reg.get_flattened_data() if hasattr(reg,"get_flattened_data") else reg.getdata()), key=lambda c: sum(c))
    return px[len(px) // 2]

def clean_frame(im):
    im = im.copy()
    px = im.load()
    # 1a. apaga letra de rank embutida (escudo superior direito): pixels claros -> cor escura mediana
    dark = median_color(im, (300, 60, 330, 80))
    for x in range(282, 345):
        for y in range(8, 88):
            r, g, b, a = px[x, y]
            if a > 0:
                h, s, v = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)
                inner = 290 <= x <= 338 and 16 <= y <= 74 and (y < 60 or abs(x - 314) < (74 - y) * 1.6 + 6)
                if v > 0.42 or inner:
                    k = 0.03 if inner else 0.0
                    px[x, y] = (int(dark[0] * (1 - k) + r * k), int(dark[1] * (1 - k) + g * k), int(dark[2] * (1 - k) + b * k), a)
    # 1b. apaga estrelas embutidas na faixa (substitui por tom de pergaminho)
    cream = median_color(im, (112, 84, 120, 100))
    for x in range(110, 250):
        for y in range(80, 104):
            r, g, b, a = px[x, y]
            dr, dg, db = r - cream[0], g - cream[1], b - cream[2]
            if a > 0 and (dr * dr + dg * dg + db * db) > 900:
                px[x, y] = (cream[0], cream[1], cream[2], a)
    # 2. recompõe 2:3 removendo altura apenas do trecho liso lateral da janela de arte (y 190..340)
    W, H = im.size  # 357 x 645
    target_h = round(W * 1.5)  # 536
    cut = H - target_h  # 109
    top = im.crop((0, 0, W, 190))
    mid = im.crop((0, 190, W, 340)).resize((W, 150 - cut), Image.LANCZOS)
    bot = im.crop((0, 340, W, H))
    out = Image.new('RGBA', (W, target_h))
    out.paste(top, (0, 0)); out.paste(mid, (0, 190)); out.paste(bot, (0, 190 + 150 - cut))
    return out.resize((W * 2, target_h * 2), Image.LANCZOS)

for k, p in FRAMES.items():
    im = Image.open(src(p)).convert('RGBA')
    o = clean_frame(im)
    out = os.path.join(OUT, 'frames', f'frame_{k}.png')
    o.save(out, optimize=True)
    rec(out, [p], 'rank B e estrelas embutidas mascarados; trecho liso da janela comprimido para 2:3 (sem deformar brasões/cantos); ampliado 2x LANCZOS')

# ---------- 2. Faixa de estrelas vazia e estrela individual ----------
bandp = 'ECLIPSE_componentes_PNG/Estrelas/08_base_sete_estrelas.png'
band = Image.open(src(bandp)).convert('RGBA')
Wb, Hb = band.size
left = band.crop((0, 0, 106, Hb)); right = band.crop((607, 0, Wb, Hb)); strip = band.crop((172, 0, 182, Hb))
emp = Image.new('RGBA', (713, Hb)); emp.paste(left, (0, 0))
x = 106
while x < 607:
    emp.paste(strip, (x, 0)); x += 10
emp.paste(right, (607, 0))
out = os.path.join(OUT, 'band_stars_empty.png'); emp.save(out, optimize=True)
rec(out, [bandp], 'faixa sem estrelas: pontas originais + faixa central lisa repetida')
out = os.path.join(OUT, 'band_cap_left.png'); left.save(out, optimize=True); rec(out, [bandp], 'ponta esquerda')
out = os.path.join(OUT, 'band_cap_right.png'); right.save(out, optimize=True); rec(out, [bandp], 'ponta direita')
out = os.path.join(OUT, 'band_strip.png'); strip.save(out, optimize=True); rec(out, [bandp], 'faixa central repetível')

star = band.crop((104, 12, 176, 92)).copy()
cream = median_color(band, (174, 30, 181, 70))
sp = star.load()
for yy in range(star.size[1]):
    for xx in range(star.size[0]):
        r, g, b, a = sp[xx, yy]
        d = ((r - cream[0]) ** 2 + (g - cream[1]) ** 2 + (b - cream[2]) ** 2) ** 0.5
        na = 0 if d < 22 else min(255, int((d - 22) * 6))
        sp[xx, yy] = (r, g, b, min(a, na))
star = star.crop(star.getbbox())
out = os.path.join(OUT, 'star_single.png'); star.save(out, optimize=True)
rec(out, [bandp], 'uma estrela recortada da faixa de sete estrelas (fundo de pergaminho removido por distância de cor)')

# ---------- 3. Dígitos coloridos por máscara ----------
COLORS = {'atk': (178, 30, 38), 'def': (34, 84, 168), 'hp': (34, 128, 62), 'pwr': (98, 52, 150)}
for d in range(10):
    p = f'ECLIPSE_numeros_PNG/01_digitos_individuais/{d}.png'
    im = Image.open(src(p)).convert('RGBA')
    im = im.crop(im.getbbox())
    h = 120
    im = im.resize((max(1, round(im.size[0] * h / im.size[1])), h), Image.LANCZOS)
    lum = ImageOps.grayscale(im)
    for k, (cr, cg, cb) in COLORS.items():
        os.makedirs(os.path.join(OUT, 'digits', k), exist_ok=True)
        # tingimento preservando luminância/pigmento: escuro -> cor, claro -> mais claro
        lp = lum.load(); out_im = Image.new('RGBA', im.size); op = out_im.load(); ip = im.load()
        for yy in range(im.size[1]):
            for xx in range(im.size[0]):
                l = lp[xx, yy] / 255
                a = ip[xx, yy][3]
                t = min(1, l * 1.25)
                op[xx, yy] = (int(cr * (1 - t) + 255 * t * 0.85), int(cg * (1 - t) + 255 * t * 0.85), int(cb * (1 - t) + 255 * t * 0.85), a)
        out = os.path.join(OUT, 'digits', k, f'{d}.png'); out_im.save(out, optimize=True)
        rec(out, [p], f'recorte ao conteúdo, altura normalizada 120px, colorido por máscara ({k})')

# ---------- 4. Base de rank roxa (S) derivada da azul ----------
bp = 'ECLIPSE_componentes_PNG/Bases_de_rank/06_base_rank_azul.png'
im = Image.open(src(bp)).convert('RGBA')
r, g, b, a = im.split()
hsv = Image.merge('RGB', (r, g, b)).convert('HSV')
hh, ss, vv = hsv.split()
hh = hh.point(lambda v: (v + 40) % 256)
ss = ss.point(lambda v: min(255, int(v * 1.25)))
rgb = Image.merge('HSV', (hh, ss, vv)).convert('RGB')
out_im = Image.merge('RGBA', (*rgb.split(), a))
out = os.path.join(OUT, 'rank', 'base_rank_roxa.png'); out_im.save(out, optimize=True)
rec(out, [bp], 'rotação de matiz para roxo (rank S, provisório/configurável)')

with open(os.path.join(OUT, 'derivations.json'), 'w', encoding='utf8') as f:
    json.dump(log, f, ensure_ascii=False, indent=1)
print('derivados:', len(log))
