"""Pintura do Séptico: tira da folha de quatro vistas o desenho de cada parte do corpo, e do estudo de cabeça o do rosto e do pescoço, e guarda tudo num atlas.
Cada pixel vira quanto há de ácido (vermelho), tom (verde, em escala logarítmica) e carne (azul); o resto é couro. As cores do jogo continuam livres.
Uso: FOLHA=/tmp/faces.json node scripts/montar-septico.mjs && python3 scripts/folha-septico.py /tmp/faces.json && node scripts/montar-septico.mjs
Precisa de Pillow e numpy. Saída: assets/personagem/folhas/septico.webp e septico.json."""
import json, os, sys
import numpy as np
from PIL import Image, ImageFilter
from folha_comum import D, Folha, cresce, prateleiras, tapa, triangulo
faces = json.load(open(sys.argv[1])); partes = sorted({f[0] for f in faces} - {'-'}); num = {p: i + 1 for i, p in enumerate(partes)}
VISTA = {'F': (lambda x, p: x + 305, lambda x, p: p), 'T': (lambda x, p: 779 - x, lambda x, p: -p), 'E': (lambda x, p: p, lambda x, p: -x), 'D': (lambda x, p: 3000 - p, lambda x, p: x), 'C': (lambda x, p: x + 305, None)}
C35, S35 = np.cos(np.radians(35)), np.sin(np.radians(35)) # a vista de cima do estudo olha de 35° acima do horizonte
def altura(v, y, p): return y * C35 - p * S35 if v == 'C' else y
def fundura(v, x, y, p): return y * S35 + p * C35 if v == 'C' else VISTA[v][1](x, p)
QUAIS = {'braco': {'E': 'FTE', 'D': 'FTD'}, 'mao': {'E': 'FTE', 'D': 'FTD'}, 'perna': {'E': 'FTE', 'D': 'FTD'}}
ESCALA = {'cabeca': 3.2, 'pescoco': 2.0, 'mao': 1.288, 'braco': 1.288, 'perna': 1.288, 'tronco': 1.15}

CORPO = {v: (1, 0, 1, 0) for v in 'FTED'} # coluna da folha = a · coluna do corpo + b; linha = c · linha do corpo + d
E = 3.135; ESTUDO = {'F': (E, 238 - 305 * E, E, 313 - 201 * E), 'T': (E, 633 - 779 * E, E, 313 - 201 * E), 'E': (E, 1574 - 1166 * E, E, 313 - 201 * E), 'C': (E, 1000 - 305 * E, E, C35 * (313 - 201 * E) - S35 * (1574 - 1166 * E) + 1104.6)} # os mesmos números de cabeca-septico.mjs

def quem(o, vista):
    """De cada pixel da vista, a parte do corpo que está na frente (0 = nada, 99 = o que não é pintado)."""
    K, A, L, (ma, mb, mc, md) = o.K, o.A, o.L, o.mapa[vista]; fx = VISTA[vista][0]; z = np.full((A, L), 1e9, np.float32); q = np.zeros((A, L), np.uint8)
    for f in faces:
        v = np.array(f[2:], np.float32).reshape(3, 3); X = (fx(v[:, 0], v[:, 2]) * ma + mb) * K; Y = altura(vista, v[:, 1], v[:, 2])
        if f[1]: k = np.clip((Y - 700) / 112, 0, 1); Y = Y + (21 if vista in 'FT' else -20) * k * k * (3 - 2 * k) # a garra do indicador: ver `desvio` em corpo-septico.mjs
        Y = (Y * mc + md) * K; Z = fundura(vista, v[:, 0], v[:, 1], v[:, 2])
        r = triangulo(X, Y, L, A)
        if not r: continue
        onde, m, a, b = r; prof = Z[0] + a * (Z[1] - Z[0]) + b * (Z[2] - Z[0]); s = z[onde]; m &= prof < s; s[m] = prof[m]; q[onde][m] = num.get(f[0], 99)
    return q

# ---------- de cor para matéria ----------
lin = lambda c: np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
COURO, ACIDO, CARNE = [lin(np.array(c, np.float32) / 255) for c in ((110, 117, 84), (200, 210, 82), (100, 77, 72))]; PESO = np.array([.2126, .7152, .0722], np.float32)
def materia(c):
    """Acha a mistura das três cores que dá o mesmo matiz; o que sobra é tom."""
    c = lin(np.clip(c, 0, 1)); s = c / np.maximum(c.sum(-1, keepdims=True), 1e-4); o, a, f = [k / k.sum() for k in (COURO, ACIDO, CARNE)]
    M = np.stack([a - o, f - o], 1); x = (s - o) @ np.linalg.pinv(M).T; x = np.clip(x, 0, 1); soma = np.maximum(x.sum(-1, keepdims=True), 1); x = x / soma
    ka, kf = x[..., 0] / ACIDO.sum(), x[..., 1] / CARNE.sum(); ko = (1 - x.sum(-1)) / COURO.sum(); t = ka + kf + ko; ka, kf = ka / t, kf / t
    base = COURO * (1 - ka - kf)[..., None] + ACIDO * ka[..., None] + CARNE * kf[..., None]; tom = np.log2(np.maximum(c @ PESO, 2e-3) / (base @ PESO))
    return np.stack([ka, np.clip(tom / 6 + .5, 0, 1), kf], -1)

lista = []
for o in (Folha('septico-vistas.webp', CORPO, set(partes) - {'cabeca', 'pescoco'}), Folha('septico-cabeca.webp', ESTUDO, {'cabeca', 'pescoco'})):
    for v, (ma, mb, mc, md) in o.mapa.items():
        q, K = quem(o, v), o.K
        for p in sorted(o.partes):
            raiz, lado = (p[:-1], p[-1]) if p[:-1] in QUAIS else (p, None)
            if lado and v not in QUAIS[raiz][lado]: continue
            P = np.array([f[2:] for f in faces if f[0] == p], np.float32).reshape(-1, 3); X = VISTA[v][0](P[:, 0], P[:, 2]) * ma + mb; Y = altura(v, P[:, 1], P[:, 2]) * mc + md; m = (5 if p != 'maoD' else 26) * ma
            x0, x1, y0, y1 = [max(0, int(round(k * K))) for k in (X.min() - m, X.max() + m, Y.min() - m, Y.max() + m)]
            vis = (q == num[p]) & ~cresce(o.fundo, 5) & ~cresce((q != num[p]) & (q > 0), 3); corte = lambda k: k[y0:y1, x0:x1]
            vis &= ~(o.escuro & cresce(o.fundo | ((q != num[p]) & (q > 0)), 10 if ma == 1 else 14)) # o contorno a tinta fica de fora: no jogo ele é geometria
            if corte(vis).sum() < 400: continue
            c = tapa(corte(o.F).copy(), corte(vis)); e = ESCALA[raiz]; w, h = round(c.shape[1] / K / ma * e), round(c.shape[0] / K / mc * e)
            im = Image.fromarray((np.clip(c, 0, 1) * 255).astype(np.uint8)).resize((w, h), Image.LANCZOS); im = im.filter(ImageFilter.UnsharpMask(1.2, 60, 0)); lista.append((h, w, p, v, (x0 / K - mb) / ma, (y0 / K - md) / mc, e, np.asarray(im).astype(np.float32) / 255))

# ---------- atlas: prateleiras ----------
W = 1280; H, pecas = prateleiras(lista, W); at = np.zeros((H, W, 3), np.float32) + [0, .5, 0]; ver = np.zeros((H, W, 3), np.float32)
for h, w, p, v, x0, y0, e, im in lista: _, _, _, u, t, _, _ = pecas[p][v]; at[t:t + h, u:u + w] = materia(im); ver[t:t + h, u:u + w] = im
Image.fromarray((at * 255).round().astype(np.uint8)).save(D + 'septico.webp', quality=88, method=6); json.dump({'tamanho': [W, H], 'pecas': {p: {v: k[:5] for v, k in q.items()} for p, q in pecas.items()}}, open(D + 'septico.json', 'w'))
if len(sys.argv) > 2: Image.fromarray((ver * 255).astype(np.uint8)).save(sys.argv[2])
print('atlas', W, H, os.path.getsize(D + 'septico.webp') // 1024, 'KB', {p: ''.join(q) for p, q in pecas.items()})
