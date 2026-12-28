"""A pintura da cabeça de Kaelen: o preto, os riscos marrons e as mechas acobreadas do estudo escuro (folhas/kaelen-cabeca.webp), desenhados em cima da forma nova (kaelen-cabeca.mjs).
Uso: python3 kaelen-tinta.py cartas.json saida.png. Vermelho, verde e azul em sRGB; alfa = 0,5 + metade da luz própria. As caixas de cada parte são as de CAIXA, em kaelen-cabeca.mjs."""
import json, sys
import numpy as np
from PIL import Image
W, H = 1600, 872
CAIXA = {'pele': (0, 0, 1000, 640), 'cabelo': (1008, 0, 592, 640), 'nuca': (0, 648, 360, 224), 'pescoco': (368, 648, 560, 224), 'orelha': (936, 648, 256, 224), 'casco': (1200, 648, 400, 224)}
G = 2 # desenha no dobro e reduz
d = json.load(open(sys.argv[1])); R = np.random.default_rng(7); at = np.zeros((H, W, 4), np.float32); at[..., 3] = .5
PRETO, MARROM, CLARO, COBRE = [np.array(c, np.float32) / 255 for c in ((9, 6, 5), (92, 60, 47), (138, 88, 64), (196, 128, 78))]
sm = lambda x, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
def mapa(n):
    x, y, w, h = CAIXA[n]; w *= G; h *= G; M = np.full((h, w, 3), np.nan, np.float32); P = np.array(d[n]['P'], np.float32); U = np.array(d[n]['UV'], np.float32) * [w - 1, h - 1]
    for f in d[n]['F']:
        a, b, c = U[f]; x0, x1 = int(max(0, min(a[0], b[0], c[0]) - 1)), int(min(w, max(a[0], b[0], c[0]) + 2)); y0, y1 = int(max(0, min(a[1], b[1], c[1]) - 1)), int(min(h, max(a[1], b[1], c[1]) + 2))
        q = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])
        if abs(q) < 1e-6 or x1 <= x0 or y1 <= y0: continue
        X, Y = np.meshgrid(np.arange(x0, x1), np.arange(y0, y1)); s = ((X - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (Y - a[1])) / q; t = ((b[0] - a[0]) * (Y - a[1]) - (X - a[0]) * (b[1] - a[1])) / q; m = (s > -.02) & (t > -.02) & (s + t < 1.02)
        v = P[f[0]] + s[..., None] * (P[f[1]] - P[f[0]]) + t[..., None] * (P[f[2]] - P[f[0]]); M[y0:y1, x0:x1][m] = v[m]
    return M
def dist(X, Y, l, fecha=False):
    """Distância a uma linha quebrada e a posição ao longo dela (0 a 1)."""
    l = np.array(l, np.float32); n = len(l) if fecha else len(l) - 1; L = [np.hypot(*(l[(i + 1) % len(l)] - l[i])) for i in range(n)]; T = sum(L); D = np.full(X.shape, 1e9, np.float32); S = np.zeros(X.shape, np.float32); so = 0
    for i in range(n):
        a, b = l[i], l[(i + 1) % len(l)]; u = b - a; t = np.clip(((X - a[0]) * u[0] + (Y - a[1]) * u[1]) / max(u @ u, 1e-6), 0, 1); e = np.hypot(X - a[0] - t * u[0], Y - a[1] - t * u[1]); m = e < D; D[m] = e[m]; S[m] = (so + t[m] * L[i]) / T; so += L[i]
    return D, S
def dentro(X, Y, l):
    r = np.zeros(X.shape, bool)
    for i in range(len(l)):
        (x0, y0), (x1, y1) = l[i], l[(i + 1) % len(l)]
        if y0 != y1: r ^= ((y0 > Y) != (y1 > Y)) & (X < (x1 - x0) * (Y - y0) / (y1 - y0) + x0)
    return r
def poe(n, im, a=None):
    x, y, w, h = CAIXA[n]; rgb = np.asarray(Image.fromarray((np.clip(im, 0, 1) * 255).astype(np.uint8)).resize((w, h), Image.LANCZOS), np.float32) / 255; at[y:y + h, x:x + w, :3] = rgb
    if a is not None: at[y:y + h, x:x + w, 3] = .5 + .5 * np.asarray(Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).resize((w, h), Image.LANCZOS), np.float32) / 255
mist = lambda im, c, k: im * (1 - k[..., None]) + c * k[..., None]
def risco(im, X, Y, l, g, c, onde=True, forca=1):
    """Risco de pincel: afina nas duas pontas."""
    D, S = dist(X, Y, l); w = g * np.clip(np.minimum(S / .3, (1 - S) / .35), 0, 1) ** .7; return mist(im, c, forca * sm(w - D, -.35, .35) * onde)

# ---- rosto
M = mapa('pele'); a, y, X = np.abs(M[..., 0]), M[..., 1], M[..., 2]; vazio = np.isnan(a); a, y, X = [np.where(vazio, 0, q) for q in (a, y, X)]; D0 = np.where(vazio, 0, M[..., 0]); im = np.zeros(a.shape + (3,), np.float32) + PRETO; frente = X > 2262
# a beira da mandíbula: faixa marrom que segue o osso da orelha ao queixo, com hachura para dentro
JAW = d['osso']; J = np.array(JAW, np.float32); s_ = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(J, axis=0), axis=1))]); T = s_[-1]
Dj = np.full(a.shape, 1e9, np.float32); Sj = np.zeros(a.shape, np.float32)
for i in range(len(J) - 1):
    u = J[i + 1] - J[i]; t = np.clip(((a - J[i][0]) * u[0] + (y - J[i][1]) * u[1] + (X - J[i][2]) * u[2]) / (u @ u), 0, 1); e = np.sqrt((a - J[i][0] - t * u[0]) ** 2 + (y - J[i][1] - t * u[1]) ** 2 + (X - J[i][2] - t * u[2]) ** 2); m = e < Dj; Dj[m] = e[m]; Sj[m] = (s_[i] + t[m] * (s_[i + 1] - s_[i])) / T
cima = y < np.interp(a, J[::-1, 0], J[::-1, 1]) + 2
w = np.interp(Sj, [0, .12, .35, .7, .92, 1], [4, 8, 10, 8, 5, 4]); h = np.interp((Sj * 90) % 1, [0, .5, 1], [0, 1, 0]); dentes = R.uniform(.2, 1, 92)[(Sj * 90).astype(int)]
im = mist(im, MARROM * .5, sm(Dj, 46, 6) ** 1.3 * cima * frente * sm(y, 722, 762)); im = mist(im, MARROM, sm(w * .95 + w * .3 * dentes * h - Dj, -.6, .6) * cima * frente); im = mist(im, CLARO, sm(w * .3 - np.abs(Dj - 2.2), -.6, .6) * cima * frente * .8)
# os planos do rosto: a quina da maçã, da asa do nariz à orelha, com a sombra riscada embaixo, e o queixo
osso = np.interp(a, [50, 116], [722, 690]); q = osso - y; faixa = sm(a, 44, 74) * sm(a, 126, 108) * frente; g = np.interp(a, [44, 90, 120], [2, 9, 14]); dq = R.uniform(.25, 1, 60)[np.clip((a / 2.4).astype(int), 0, 59)]
im = mist(im, MARROM * .62, faixa * sm(q, -2, 1) * sm(q, g * (.8 + 1.1 * dq), g * .5)); im = mist(im, MARROM * .5, sm(a, 40, 70) * sm(a, 122, 100) * frente * sm(q, -20, -2) * sm(q, 1, 0)); im = mist(im, CLARO * .8, faixa * sm(np.abs(q - 1.5), 1.7, .8) * sm(a, 58, 84))
for s in (-1, 1): im = risco(im, D0 * s, y, [(30, 826), (25, 839), (13, 847)], 2.2, MARROM, X > 2330)
# o lado do rosto, da têmpora à orelha: um plano fino que pega luz
im = risco(im, X, y, [(2272, 700), (2266, 722), (2264, 745)], 4, MARROM, a > 60)
# nariz (vista de cima do estudo): o plano que pega luz de um lado e a asa do outro
F = X > 2330; im = mist(im, MARROM * .8, sm(.5 - dist(D0, y, [(-3, 692), (-19, 735), (-13, 744), (-3, 750), (-1, 735)], True)[0] * np.where(dentro(D0, y, [(-3, 692), (-19, 735), (-13, 744), (-3, 750), (-1, 735)]), -1, 1), -.4, .4) * F)
im = risco(im, D0, y, [(-3, 690), (-10, 714), (-20, 737)], 1.1, CLARO, F, .8); im = risco(im, D0, y, [(-19, 738), (-10, 750), (0, 757), (10, 750), (20, 738)], 1.8, MARROM, F); im = risco(im, D0, y, [(22, 726), (25, 738), (18, 748)], 1.5, MARROM, F)
# boca (vista erguida)
im = risco(im, D0, y, [(-45, 787), (-24, 779), (-7, 779), (0, 781), (7, 779), (24, 779), (45, 787)], 1.8, MARROM * 1.15, F); L = [(-19, 795), (0, 793), (19, 795), (11, 801), (-11, 801)]; im = mist(im, MARROM, .7 * sm(-dist(D0, y, L, True)[0] * np.where(dentro(D0, y, L), -1, 1), -.5, .5) * F)
im = risco(im, D0, y, [(-16, 818), (0, 814), (16, 818)], 1.2, MARROM * .8, F)
for s in (-1, 1): im = risco(im, D0 * s, y, [(15, 636), (17, 650), (12, 662)], 1.7, MARROM, F); im = risco(im, D0 * s, y, [(22, 684), (34, 692), (46, 694)], 1.2, MARROM * .8, F)
# o clarão dos olhos: luz própria, na cor da energia
O = d['olho']; D, _ = dist(a, y, O, True); D = np.where(dentro(a, y, O), 0, D); calor = np.clip(.62 * np.exp(-D / 5) + .3 * np.exp(-D / 15), 0, .7) * sm(X, 2285, 2325) * sm(D, 60, 30); im = mist(im, np.array([.45, .17, .04]), .55 * np.exp(-D / 13) * sm(X, 2285, 2325)); poe('pele', im, calor)

# ---- cabelo: quatro tiras, da raiz (em cima) à ponta; as beiras são a linha a tinta entre as mechas
x0, y0, w, h = CAIXA['cabelo']; tw = w // 4; fim = np.zeros((h * G, w * G, 3), np.float32); BASE, FUNDO, LUZ = [np.array(c, np.float32) / 255 for c in ((60, 41, 36), (20, 12, 11), (80, 54, 43))]
for q in range(4):
    U, V_ = np.meshgrid(np.linspace(0, 1, tw * G), np.linspace(0, 1, h * G)); r = np.random.default_rng(20 + q); t = np.zeros(U.shape + (3,), np.float32) + BASE
    meio = np.abs(U - .5) * 2; u = (U - .5) * (1 + .2 * V_) + .5 + .05 * np.sin(V_ * 3 + q) * (1 - meio) # as hastes acompanham a mecha
    def hastes(n, v0, v1, larg, comp, cor, forca, zig=0, u0=.12, u1=.88):
        global t
        for i in range(n):
            uc = u0 + (u1 - u0) * (i + r.uniform(.2, .8)) / n; va = r.uniform(v0, v1) + zig * (abs(((uc * 1.6 + q * .37) % 1) - .5) - .25); co = comp * r.uniform(.7, 1.3); g = larg * r.uniform(.7, 1.3); s = np.clip((V_ - va) / co, 0, 1); lw = g * np.where(s < .35, s / .35, ((1 - s) / .65) ** .8); t = mist(t, cor, sm(lw - np.abs(u - uc), -.004, .004) * (V_ > va) * (V_ < va + co) * forca)
    t = mist(t, LUZ, sm(V_, .22, .4) * sm(V_, .8, .55) * sm(meio, 1, .5) * .8)
    t = mist(t, PRETO, sm(.035 + .05 * np.abs(np.sin(U * 9 + q)) - V_, -.004, .004)); hastes(5, -.03, .03, .05, .2, FUNDO * .8, 1) # a sombra da risca
    hastes(6, .27, .36, .075, .22, COBRE * .82, 1, zig=.22); hastes(4, .33, .42, .04, .15, COBRE * 1.1, 1, zig=.22) # o reflexo em ziguezague
    hastes(3, .55, .7, .03, .3, FUNDO, .9, u0=.2, u1=.8); hastes(2, .6, .72, .03, .22, COBRE * .7, .8, u0=.25, u1=.8)
    beira = np.interp(V_, [0, .34, .5, .72, 1], [0, 0, .035, .08, .15]); t = mist(t, PRETO, sm(meio - (1 - 2 * beira), -.02, .02) * (V_ > .34)); t = mist(t, PRETO, sm(V_, .97, .99)); fim[:, q * tw * G:(q + 1) * tw * G] = t
poe('cabelo', fim)
# ---- nuca raspada: preta, com o pelo marrom dos lados e hachura em pé
M = mapa('nuca'); a, y = np.abs(np.nan_to_num(M[..., 0])), np.nan_to_num(M[..., 1]); hh, ww = a.shape; im = np.zeros(a.shape + (3,), np.float32) + np.array([.055, .035, .03]); col = (np.arange(ww) // 5)[None].repeat(hh, 0); al = R.uniform(0, 1, ww)[col]; lado = sm(a, 42, 84)
im = mist(im, BASE * .92, lado * sm(y - 640 - 70 * al, 0, 26)); im = mist(im, FUNDO, (al > .72) * .75 * sm(y, 640, 700)); im = mist(im, BASE * .8, (1 - lado) * (al > .8) * sm(y, 690 + 60 * al, 800) * .8); poe('nuca', im)
# ---- pescoço: preto, com os dois músculos e a beira de trás
M = mapa('pescoco'); D0, y, X = [np.nan_to_num(M[..., i]) for i in range(3)]; a = np.abs(D0); im = np.zeros(a.shape + (3,), np.float32) + PRETO; f = X > 2240; hach = .55 + .45 * (np.sin(y * 1.5 + a * .9) > -.2)
im = risco(im, X, y, [(2262, 742), (2268, 800), (2286, 862), (2300, 900)], 6, MARROM, (a > 60) & f); im = risco(im, X, y, [(2256, 742), (2261, 800), (2278, 862)], 1.8, CLARO, (a > 60) & f); im = risco(im, a, y, [(84, 800), (66, 845), (44, 890), (30, 915)], 6, MARROM, f); im = risco(im, a, y, [(80, 805), (62, 850), (42, 892)], 1.6, CLARO, f)
im = mist(im, MARROM * hach[..., None], sm(y, 800, 870) * sm(np.abs(X - 2180), 34, 12) * ~f * .9); im = risco(im, X, y, [(2196, 742), (2192, 800), (2178, 860)], 4, MARROM, ~f); im = risco(im, D0, y, [(0, 800), (0, 850), (0, 900)], 1.6, MARROM * .7, ~f); poe('pescoco', im)
# ---- orelha: [volta, camada]: costas claras, beira marrom, fundo preto
_, _, w, h = CAIXA['orelha']; U, C = np.meshgrid(np.linspace(0, 1, w * G), np.linspace(0, 8, h * G)); im = np.zeros(U.shape + (3,), np.float32) + PRETO; im = mist(im, np.array([150, 92, 68]) / 255 * .8, sm(C, 1.7, 1.3)); im = mist(im, MARROM, sm(np.abs(C - 2.9), .75, .55)); im = mist(im, CLARO, sm(np.abs(C - 2.8), .32, .2) * sm(U, .85, .6)); im = mist(im, MARROM * .8, sm(np.abs(C - 6.9), .5, .3) * sm(np.abs(U - .45), .4, .25)); poe('orelha', im)
# ---- o casco por baixo das mechas: a sombra entre elas
_, _, w, h = CAIXA['casco']; im = np.zeros((h * G, w * G, 3), np.float32) + FUNDO * .85; al = R.uniform(0, 1, w * G)[(np.arange(w * G) // 4)][None].repeat(h * G, 0); im = mist(im, BASE * .6, (al > .72) * .8 * 1.); poe('casco', im)
Image.fromarray((np.clip(at, 0, 1) * 255).round().astype(np.uint8), 'RGBA').save(sys.argv[2])
