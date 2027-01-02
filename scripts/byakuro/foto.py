"""Foto de perfil do Byakuro: só recorta a vista 3/4 da folha da cabeça e põe na moldura hexagonal. Uso: python3 scripts/byakuro/foto.py"""
import numpy as np
from pathlib import Path
from PIL import Image, ImageDraw
from scipy import ndimage as nd
R = Path(__file__).resolve().parents[2]; K = 4; L, H = 320 * K, 368 * K
f = Image.open(R / 'assets/personagem/folhas/byakuro-cabeca.webp').convert('RGB').crop((860, 535, 1330, 1076)); a = np.asarray(f).astype(float)
claro = (a.min(2) > 236) & (a.max(2) - a.min(2) < 9); r, n = nd.label(claro); borda = set(r[0]) | set(r[:, 0]) | set(r[:, -1]); tam = np.bincount(r.ravel()); cy = nd.center_of_mass(claro, r, range(1, n + 1))
fora = np.isin(r, list(borda - {0}))
for i, (y, x) in enumerate(cy, 1):
    if i not in borda and tam[i] > 14 and a[r == i].mean() > 244 and not (150 < y < 300 and 180 < x < 345): fora |= r == i
faixa = nd.binary_dilation(fora, iterations=2) & ~fora; alfa = np.where(fora, 0, np.where(faixa, np.clip((246 - a.min(2)) / 170, 0, 1), 1)); m = Image.fromarray((alfa * 255).astype('uint8')); e = .625 * K; tam2 = (round(f.width * e), round(f.height * e))
# a cor do fundo branco sai do contorno: as bordas puxam para a tinta
ix = nd.distance_transform_edt(nd.binary_dilation(fora, iterations=2), return_indices=True)[1]; b = a[ix[0], ix[1]]; d = nd.binary_dilation(fora, iterations=2) & ~fora; c = np.where(d[..., None], np.minimum(a, b), a); c[fora] = b[fora]
f = Image.fromarray(c.clip(0, 255).astype('uint8')).resize(tam2, Image.LANCZOS); m = m.resize(tam2, Image.LANCZOS)
def hexa(r): h = r / .866; return [(L / 2 + x * r, H / 2 + y * h) for x, y in [(0, -1), (1, -.5), (1, .5), (0, 1), (-1, .5), (-1, -.5)]]
y = np.linspace(0, 1, H)[:, None, None]; x = np.linspace(0, 1, L)[None, :, None]; t = np.clip(y * .8 + (1 - x) * .2, 0, 1); cor = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], float)
g = cor('#fff6df') * (1 - t) + cor('#d79a35') * t; fundo = Image.fromarray(g.astype('uint8')).convert('RGBA'); q = Image.new('RGBA', (L, H)); dq = ImageDraw.Draw(q)
for j in range(0, H, 9 * K):
    for i in range(0, L, 9 * K): v = 1.5 * K * (.35 + .65 * j / H); dq.ellipse((i - v, j - v, i + v, j + v), fill=(122, 74, 18, 60))
fundo.alpha_composite(q); fundo.paste(f, ((L - tam2[0]) // 2 + 14 * K, H - tam2[1] + 2 * K), m)
s = Image.new('RGBA', (L, H)); ds = ImageDraw.Draw(s)
def chapa(r, cor_): z = Image.new('L', (L, H)); ImageDraw.Draw(z).polygon(hexa(r), fill=255); s.paste(cor_, (0, 0), z)
chapa(157 * K, (17, 15, 24, 255)); chapa(154 * K, (255, 198, 90, 255)); chapa(146 * K, (17, 15, 24, 255)); z = Image.new('L', (L, H)); ImageDraw.Draw(z).polygon(hexa(142 * K), fill=255); s.paste(fundo, (0, 0), z)
s.resize((320, 368), Image.LANCZOS).save(R / 'src/colosseum/arte/129.webp', quality=92, method=6); print('foto pronta')
