"""Byakuro: tronco, braços, quimono, calça, grevas e botas, traçados sobre as folhas corpo, colete e roupa (2000 px de largura)."""
from base import *
F, T_, E, D_ = (0, 0, -1), (0, 0, 1), (1, 0, 0), (-1, 0, 0)
frente = lambda d, y, p: (418 + d, y); costas = lambda d, y, p: (1588 - d, y); lado = lambda d, y, p: (p, y)
CF, CT, CE = (0, 180, 830, 1333), (1180, 120, 2000, 1333), (780, 180, 1180, 1333)
def tres(nome, em_lado=lado, come=4, tf=(), tt=(), te=(), sf=None, st=None, se=None, cores=None):
    l = Vista(nome, CE, em_lado, E, te, se, come, cores); m = Vista(nome, CE, em_lado, D_, te, se, come, cores)
    return [Vista(nome, CF, frente, F, tf, sf, come, cores), Vista(nome, CT, costas, T_, tt, st, come, cores), l, m]
# cabeça careca → corpo
KC = .39; careca = lambda d, y, p: (540 + d / KC, 263 + (y - 140) / KC)
carecaL = lambda d, y, p: (1669 - (p - 882) / KC, 267 + (y - 140) / KC); carecaT = lambda d, y, p: (535 - d / KC, 1013 + (y - 140) / KC)

# ---------- pesos ----------
COL = [(620, 'Hips'), (545, 'Hips'), (490, 'Spine'), (415, 'Spine1'), (330, 'Spine2'), (236, 'Spine2'), (212, 'Neck'), (190, 'Head')]
def coluna(P, l=COL):
    y = P[..., 1]; w = {}
    for i, (a, n) in enumerate(l):
        k = np.ones_like(y) if i == 0 else 1 - sm(y, a, l[i - 1][0])
        k = k * (sm(y, l[i + 1][0], a) if i + 1 < len(l) else 1); k = np.where((y > a) & (i == 0), 1, k); k = np.where((y < a) & (i == len(l) - 1), 1, k); w[n] = w.get(n, 0) + k
    s = sum(w.values()); return {n: k / np.maximum(s, 1e-6) for n, k in w.items()}
def soma(*L):
    """[(fator, pesos), …] → pesos somados."""
    o = {}
    for f, w in L:
        for n, k in w.items(): o[n] = o.get(n, 0) + f * k
    return o
def com_braco(P, ini=90, fim=140, y0=330, y1=420, max_=.85):
    """Tronco que perto do ombro acompanha o braço."""
    d, y = P[..., 0], P[..., 1]; f = sm(np.abs(d), ini, fim) * (1 - sm(y, y0, y1)) * max_; o = sm(np.abs(d), 55, 100) * (1 - sm(y, 300, 380)) * .5 * (1 - f); e = d > 0
    return soma((1 - f - o, coluna(P)), (f * e, {'LeftArm': 1}), (f * ~e, {'RightArm': 1}), (o * e, {'LeftShoulder': 1}), (o * ~e, {'RightShoulder': 1}))
def troca(w, l): return {(n.replace('Left', 'Right') if l < 0 else n): k for n, k in w.items()}

# ---------- anéis ----------
def volta(nv, nu, y, a, pf, pt, e=2.2, pc=None, cx=0.):
    """Anéis fechados na altura y: meia largura a, frente pf, costas pt. Coluna 0 na frente, indo para a esquerda dele."""
    th = np.linspace(0, 2 * np.pi, nu + 1)[None]; y, a, pf, pt = [np.asarray(v, float)[:, None] for v in (y, a, pf, pt)]; pc = (pf + pt) / 2 if pc is None else np.asarray(pc, float)[:, None]; k = 2 / e
    s, c = np.sin(th), np.cos(th); X = np.sign(s) * np.abs(s) ** k; Z = np.sign(c) * np.abs(c) ** k
    return np.stack([np.asarray(cx)[..., None] * 1. + X * a if np.ndim(cx) else cx + X * a, np.broadcast_to(y, X.shape[:0] + (len(y), nu + 1)), np.where(Z > 0, pc - Z * (pc - pf), pc - Z * (pt - pc))], 2)
def tubo(eixo, ra, rb, nu, cima, e=2.0, g=0.):
    """Tubo ao longo de pontos [d, y, p]: raio ra na direção de lado e rb na direção `cima`. Coluna 0 em +lado."""
    C = np.asarray(eixo, float); t = np.gradient(C, axis=0); t /= np.linalg.norm(t, axis=1, keepdims=True); up = np.broadcast_to(np.asarray(cima, float), C.shape); U = np.cross(up, t); U /= np.linalg.norm(U, axis=1, keepdims=True); W = np.cross(t, U)
    th = np.linspace(0, 2 * np.pi, nu + 1) + g; c, s = np.cos(th), np.sin(th); k = 2 / e; c, s = np.sign(c) * np.abs(c) ** k, np.sign(s) * np.abs(s) ** k
    return C[:, None] + U[:, None] * (c[None] * np.asarray(ra, float)[:, None])[..., None] + W[:, None] * (s[None] * np.asarray(rb, float)[:, None])[..., None]

# ---------- tronco ----------
TR = np.array([[158, 25.5, 928, 966], [176, 26.5, 922, 973], [196, 27.5, 919, 980], [206, 29, 921, 985], [216, 33, 924, 991], [224, 42, 922, 996], [232, 60, 914, 1001], [242, 84, 902, 1005], [254, 103, 890, 1009], [270, 112, 878, 1012], [288, 109, 869, 1013], [306, 100, 862, 1011], [322, 96, 860, 1008], [338, 93, 862, 1003], [352, 91, 867, 998], [380, 88, 864, 988], [405, 84, 859, 978], [425, 80, 857, 971], [445, 79, 856, 966], [468, 81, 856, 963], [495, 84, 854, 964], [520, 86, 852, 968]])
def tronco():
    y = np.r_[158, 170, 183, np.linspace(196, 240, 9), np.linspace(246, 520, 26)]; P = volta(0, 36, y, tab(TR, y, 1), tab(TR, y, 2), tab(TR, y, 3), e=2.35)
    d, yy = P[..., 0], P[..., 1]; fr = (P[..., 2] < 935) * 1.; G = lambda cx, cy, sx, sy: np.exp(-((np.abs(d) - cx) / sx) ** 2 - ((yy - cy) / sy) ** 2)
    P[..., 2] -= fr * (7 * G(44, 305, 30, 26) - 5 * G(0, 300, 7, 40) - 4 * G(45, 342, 40, 7) + 2.5 * G(20, 385, 12, 12) + 2.5 * G(20, 420, 12, 12) - 2.5 * G(0, 395, 4, 50) + 3 * G(45, 232, 26, 4) - 4 * G(0, 240, 9, 8))
    P[..., 2] += (1 - fr) * (5 * G(48, 290, 26, 34) - 6 * G(0, 340, 8, 90) + 3 * G(28, 400, 16, 40))
    V = [(450, 395), (630, 395), (640, 520), (612, 640), (572, 712), (510, 712), (470, 640), (440, 520)]
    pe = lambda c: (c[..., 0] > .55) | ((c.max(2) < .42))
    v = tres('corpo', tf=[ret(0, 0, 300, 1333), ret(536, 0, 830, 1333), ret(0, 462, 830, 1333)], tt=[ret(0, 0, 1478, 1333), ret(1700, 0, 2000, 1333), ret(0, 0, 2000, 300), ret(1490, 0, 1690, 322), ret(0, 462, 2000, 1333)], te=[ret(0, 462, 1180, 1333), ret(940, 200, 1180, 462)])
    v = v[:2] + [(k, .5) for k in v[2:]] + [(Vista('careca', (430, 380, 650, 720), careca, F, so=[V]), 1), (Vista('careca', (1400, 395, 1580, 480), carecaL, E, so=[[(1420, 400), (1555, 420), (1548, 470), (1420, 470)]]), 1), (Vista('careca', (1400, 395, 1580, 480), carecaL, D_, so=[[(1420, 400), (1555, 420), (1548, 470), (1420, 470)]]), 1), (Vista('careca', (460, 1060, 620, 1200), carecaT, T_, so=[[(470, 1070), (600, 1070), (606, 1190), (464, 1190)]]), 1)]
    def forca(k, P, N):
        d, y = P[..., 0], P[..., 1]; X, Y = careca(d, y, 0); dentro = (1 - sm(y, 300, 316)) * (1 - sm(np.abs(d), np.interp(y, [196, 240, 285, 315], [38, 36, 27, 12]), np.interp(y, [196, 240, 285, 315], [44, 42, 33, 18]))); pesc = 1 - sm(y, 222, 236)
        return {3: 0, 4: dentro, 5: pesc, 6: pesc}.get(k - 0, 1 - (np.maximum(dentro * (N[..., 2] < 0), pesc))) if k != 3 else 1 - np.maximum(dentro * (N[..., 2] < 0), pesc)
    malha('tronco', P, lambda P: com_braco(P, 96, 128, 300, 345, .5), v, dens=1.0, volta=True, forca=forca, mexe=tom, grupo='pele')
ARM = [[112, 262, 966], [126, 296, 970], [145, 340, 976], [166, 386, 982], [187, 430, 987], [203, 463, 991], [221, 500, 996], [238, 536, 1000], [253, 568, 1003]]
RA = [[0, 27, 30], [.1, 34, 37], [.25, 33, 38], [.38, 28, 33], [.5, 24, 28], [.55, 23.5, 25], [.66, 24, 26], [.8, 20, 21], [.92, 16.5, 16], [1, 16, 15]]
desvio = lambda y: np.interp(y, [250, 430, 568, 720], [30, 34, 46, 50])
def eixo_braco(t, l=1):
    P = curva(ARM, 61); s = np.linspace(0, 1, 61); f = lambda k: np.interp(t, s, P[:, k]) + np.maximum(np.asarray(t) - 1, 0) * 60 * (P[-1, k] - P[-2, k]); return np.stack([f(0) * l, f(1), f(2)], 1)
def pesos_braco(t, l, ombro=.5):
    a = 1 - sm(t, .47, .6); o = (1 - sm(t, 0, .16)) * ombro; w = {'LeftArm': a * (1 - o), 'LeftShoulder': a * o, 'LeftForeArm': (1 - a)}; return troca({k: v[:, None] for k, v in w.items()}, l)
ladoB = lambda d, y, p: (p + desvio(y), y)
def tom(c, *_): k = sm(c[..., 0], .5, .62) * sm(c[..., 0] - c[..., 2], .08, .18); return c * (1 - k)[..., None] + np.clip(c * [.975, 1.05, 1.13], 0, .97) * k[..., None]
def so_couro(c, P, N, U, V):
    """Topo da braçadeira: onde a folha mostra pele, fica couro (senão o cotovelo parece furar a manga)."""
    k = ((c.max(-1) > .5) & (c.max(-1) - c.min(-1) < .3) & (V < .5)) | (V < .17); return np.where(k[..., None], couro(P, N, U, V), c)
def bracos():
    so = [[(100, 0), (418 - 84, 200), (322, 300), (300, 350), (100, 800), (0, 800)], [(736, 0), (502, 200), (514, 300), (536, 350), (736, 800), (830, 800)]]
    st = [[(1180, 0), (1490, 200), (1484, 300), (1470, 350), (1270, 800), (1180, 800)], [(2000, 0), (1686, 200), (1692, 300), (1706, 350), (1906, 800), (2000, 800)]]
    v = tres('corpo', ladoB, sf=so, st=st, te=[ret(780, 0, 940, 1333), ret(780, 590, 1180, 1333)], se=[[(945, 215), (1060, 215), (1120, 420), (1130, 600), (960, 600), (985, 430), (945, 320)]])
    for l, s in ((1, 'E'), (-1, 'D')):
        t = np.linspace(0, .6, 16); C = eixo_braco(t, l); P = tubo(C, tab(RA, t, 1), tab(RA, t, 2), 16, (0, 0, 1)); C0 = P[:1].mean(1, keepdims=True); P = np.concatenate([C0 + (P[:1] - C0) * .05 + np.array([-16 * l, -14, 0]), C0 + (P[:1] - C0) * .62 + np.array([-9 * l, -9, 0]), P]); t = np.r_[0, 0, t]
        malha('braco' + s, P, pesos_braco(t, l), v, dens=1.0, volta=True, mexe=tom, grupo='pele', slot='mangas', opcao='nuas')
        # braçadeira: couro com filetes de ouro, aberta em cima
        q = np.linspace(.545, .985, 13); C = eixo_braco(q, l); r = tab([[.545, 30, 31], [.57, 29.5, 31], [.7, 25, 26.5], [.85, 21, 21.5], [.93, 20, 19.5], [.985, 20, 19]], q, 1); r2 = tab([[.545, 31], [.7, 26.5], [.85, 21.5], [.985, 19]], q); P = tubo(C, r, r2, 18, (0, 0, 1)); dentro = P[:1] * .35 + C[:1][:, None] * .65 + (C[1] - C[0]) * .6
        malha('bracadeira' + s, np.concatenate([dentro, P]), troca({'LeftForeArm': 1.}, l), v, dens=1.25, volta=True, mexe=so_couro, grupo='couro')
        for i, (a, rr) in enumerate([(.935, 23.5), (.99, 24)]):
            C = eixo_braco(np.array([a - .02, a - .012, a + .012, a + .02]), l); P = tubo(C, [18, rr, rr, 18], [17, rr - 1, rr - 1, 17], 16, (0, 0, 1)); malha(f'argola{i}{s}', P, troca({'LeftForeArm': .75, 'LeftHand': .25} if i else {'LeftForeArm': 1.}, l), pintor=ouro, tamanho=(48, 8), volta=True, grupo='ouro')
OURO = np.array([[.20, .12, .04], [.50, .33, .12], [.83, .63, .28], [1., .88, .52]])
def ouro(P, N, U, V, k=0):
    """Ouro em degraus de luz, como na folha."""
    n = -N[..., 1] * .55 - N[..., 2] * .35 + .25 * N[..., 0] + .35; i = np.clip(np.digitize(n, [.12, .42, .86]), 0, 3); c = OURO[i]; b = (np.minimum(V, 1 - V) < .1)[..., None]; return np.where(b, OURO[0] * .6, c)
def couro(P, N, U, V): n = -N[..., 1] * .4 - N[..., 2] * .4 + .4; i = np.clip(np.digitize(n, [.2, .6, 1.02]), 0, 3); return np.array([[.07, .07, .085], [.13, .13, .15], [.2, .2, .23], [.36, .36, .4]])[i]

# ---------- quimono ----------
BL = np.array([[212, 40, 918, 1001], [222, 52, 914, 1006], [232, 72, 905, 1010], [244, 97, 893, 1014], [258, 116, 880, 1017], [275, 124, 868, 1019], [295, 120, 860, 1019], [320, 112, 854, 1015], [345, 106, 853, 1009], [375, 101, 852, 999], [405, 98, 849, 990], [430, 98, 846, 983], [448, 96, 846, 977], [462, 88, 850, 969], [472, 82, 855, 965]])
sem_vinho = lambda c: ~((c[..., 0] > 1.7 * c[..., 1]) & (c[..., 0] < .55) & (c[..., 0] > .16))
def na_volta(P, d, lado_):
    """Coluna fracionária, em cada linha, em que a frente do anel passa por d (do lado dado)."""
    R = []
    for L, x in zip(P, d):
        n = len(L) - 1; q = n // 4; i = np.arange(-q, q + 1); X = L[i % n, 0]; R.append(np.interp(x, X, i))
    return np.array(R)
def recorta(P, u0, u1, n):
    """Cada linha reamostrada da coluna u0 à u1 (pelo arco)."""
    O = []
    for L, a, b in zip(P, u0, u1):
        m = len(L) - 1; f = np.linspace(a, b, 181); i = np.floor(f).astype(int); q = (f - i)[:, None]; C = L[i % m] * (1 - q) + L[(i + 1) % m] * q; s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))]; x = np.linspace(0, s[-1], n); O.append(np.stack([np.interp(x, s, C[:, k]) for k in range(3)], 1))
    return np.array(O)
# beiras do decote: o lado esquerdo dele passa por cima
DE = [[212, 33], [225, 42], [260, 36], [310, 24], [375, 4], [420, -10], [472, -24]]; DD = [[212, -33], [225, -42], [260, -36], [310, -24], [375, -4], [420, 12], [472, 30]]
def blusa():
    y = np.r_[np.linspace(212, 262, 10), np.linspace(272, 472, 20)]; P = volta(0, 72, y, tab(BL, y, 1), tab(BL, y, 2), tab(BL, y, 3), e=2.4); a, b = na_volta(P, tab(DE, y), 1), na_volta(P, tab(DD, y), -1) + 72
    Q = recorta(P, a, b, 49); n = Q.shape[1]; u = np.linspace(0, 1, n)[None]; yy = Q[..., 1]; ba = sm(yy, 380, 460); Q[..., 2] += 5 * sm(u, .8, 1) * sm(yy, 360, 385) * (Q[..., 2] < 930) # a beira direita entra por baixo
    f = np.sin(np.arctan2(Q[..., 0], 930 - Q[..., 2]) * 17) * 2.2 * ba * (1 - sm(yy, 462, 472)); k = Q - np.array([0, 0, 930]); k[..., 1] = 0; Q += k / np.maximum(np.linalg.norm(k, axis=2, keepdims=True), 1) * f[..., None]
    tfl = [ret(0, 0, 300, 1333), ret(540, 0, 830, 1333), ret(0, 463, 830, 1333), [(408, 372), (424, 378), (468, 300), (484, 226), (440, 180), (396, 180), (352, 226), (368, 300)]]
    cab = [[(1490, 0), (1690, 0), (1690, 250), (1660, 290), (1630, 330), (1588, 345), (1545, 330), (1515, 290), (1490, 250)]]
    v = tres('colete', tf=tfl, tt=[ret(0, 0, 1440, 1333), ret(1736, 0, 2000, 1333), ret(0, 463, 2000, 1333)] + cab, cores=sem_vinho, te=[ret(0, 463, 1180, 1333), [(930, 180), (1100, 180), (1100, 470), (1030, 470), (965, 350), (945, 300)]])
    v = v[:2] + [(k, .8) for k in v[2:]]
    # costas altas: a folha da cabeça careca mostra o que o cabelo tapa na outra
    gola = Vista('careca', (160, 1190, 910, 1482), carecaT, T_, come=3); v.append((gola, 1.)); forca = lambda k, P, N: {1: sm(P[..., 1], 306, 320), 4: 1 - sm(P[..., 1], 306, 320)}.get(k, 1)
    def limpa(c, P, N, U, V): k = (N[..., 2] > 0) * (1 - sm(np.abs(P[..., 0]), 30, 48)) * sm(P[..., 1], 312, 320) * (1 - sm(P[..., 1], 340, 350)); return c * (1 - k)[..., None] + np.array([.155, .15, .165]) * k[..., None]
    malha('blusa', Q, lambda P: com_braco(P, 92, 128, 310, 372, .75), v, dens=1.0, fora=None, forca=forca, mexe=limpa, slot='blusa', opcao='quimono', grupo='pano')
    # avesso do decote
    I = Q - Q.mean(1, keepdims=True); I[..., 1] = 0; I = Q - I / np.linalg.norm(I, axis=2, keepdims=True) * 3.5; malha('blusaAvesso', np.concatenate([I[:16, :9], ], 1)[:, ::-1], lambda P: com_braco(P, 92, 128, 310, 372, .75), pintor=forro, tamanho=(16, 32), fora=-1, slot='blusa', opcao='quimono', grupo='pano') if False else None
    # gola: tira bordada em relevo, da cintura à nuca e de volta
    gv_ = [Vista('careca', (160, 380, 910, 738), careca, F, come=2), Vista('colete', (300, 280, 540, 480), frente, F, tira=[ret(300, 463, 540, 480)], come=2)]
    for s, lado_ in (('E', 1), ('D', -1)):
        yy = np.linspace(222, 470, 26); ta = DE if lado_ > 0 else DD; R = volta(0, 72, yy, tab(BL, yy, 1), tab(BL, yy, 2), tab(BL, yy, 3), e=2.4); d0 = tab(ta, yy); larg = np.interp(yy, [222, 250, 300, 470], [19, 24, 25, 25])
        fa = np.array([0, .12, .88, 1]); al = np.array([0, 4.5, 4.5, .5]); L = []
        for i, lin in enumerate(R):
            u = na_volta(R[i:i + 1].repeat(4, 0), d0[i] + lado_ * larg[i] * fa, 1); k = np.floor(u).astype(int); q = (u - k)[:, None]; C = lin[k % 72] * (1 - q) + lin[(k + 1) % 72] * q; o = C - [0, 0, 950]; o[:, 1] = 0; o /= np.linalg.norm(o, axis=1, keepdims=True); L.append(C + o * (al + (0 if lado_ > 0 else -3.5 * sm(yy[i], 350, 380)))[:, None])
        L = np.array(L); malha('gola' + s, L, lambda P: com_braco(P, 92, 128, 310, 372, .75), gv_, dens=1.5, fora=-1 if lado_ > 0 else 1, forca=lambda k, P, N: 1 - sm(P[..., 1], 296, 312) if k == 0 else sm(P[..., 1], 296, 312), slot='blusa', opcao='quimono', grupo='ourela')
    th = np.linspace(-1, 1, 21) * np.pi * .66; c = []
    for k, (h, r, g) in enumerate([(203, 0, 0), (199, 4, 0), (226, 8, 2), (229, 3, 3)]): c.append(np.stack([np.sin(th) * (38 + r) * (1 + .12 * (np.cos(th) < 0)), h + 12 * (1 - np.cos(th)) ** 1.3 * (1 if k < 2 else 1.0), 958 + np.cos(th) * (43 + r)], 1))
    est = Vista('estampa', (1636, 0, 1708, 1000), lambda a, b, c: (a, b), F, come=0)
    malha('golaT', np.array(c), lambda P: soma((.7, {'Spine2': 1}), (.3, {'Neck': 1})), pintor=lambda P, N, U, V: est.le(np.stack([1640 + 62 * np.clip((V - .3) / .7, 0, 1), 20 + 560 * U, U], -1)) * np.where(V < .3, .25, .82)[..., None], dens=1.3, slot='blusa', opcao='quimono', fora=None, grupo='ourela')
def forro(P, N, U, V): s = .5 + .5 * np.sin(U * 60 + 3 * np.sin(V * 4)); return np.array([.20, .055, .07]) + np.array([.17, .06, .07]) * (s ** 3)[..., None]
def forro_preto(P, N, U, V): s = .5 + .5 * np.sin(U * 50); return np.array([.075, .07, .085]) + np.array([.05, .05, .06]) * (s ** 3)[..., None]
def mangas():
    yq = lambda y: np.where(y < 290, 290 - (290 - y) * .45, y)
    v = tres('roupa', lambda d, y, p: (1028 + (p - 992) * np.interp(y, [260, 500], [.8, 1.55]), np.where(y < 290, 290 - (290 - y) * .35, y)), sf=[[(300, 240), (330, 262), (322, 340), (300, 470), (283, 568), (120, 500), (160, 440), (250, 280)], [(536, 240), (506, 262), (514, 340), (536, 470), (553, 568), (716, 500), (676, 440), (586, 280)]], st=[[(1470, 240), (1500, 262), (1492, 340), (1470, 470), (1453, 568), (1290, 500), (1330, 440), (1420, 280)], [(1706, 240), (1676, 262), (1684, 340), (1706, 470), (1723, 568), (1886, 500), (1846, 440), (1756, 280)]], se=[[(960, 250), (1040, 250), (1085, 380), (1108, 500), (950, 540), (965, 400)]], come=5); v[0].em = lambda d, y, p: (418 + d * np.interp(y, [230, 290], [.9, 1]), yq(y)); v[1].em = lambda d, y, p: (1588 - d * np.interp(y, [230, 290], [.9, 1]), yq(y))
    for l, s in ((1, 'E'), (-1, 'D')):
        #      fora (d,y)   dentro (d,y)  p    meia espessura
        K = np.array([[98, 229, 80, 296, 967, 44], [124, 238, 90, 314, 968, 50], [143, 256, 99, 338, 970, 53], [160, 289, 107, 372, 973, 51], [180, 334, 114, 416, 976, 47], [206, 380, 121, 462, 981, 47], [234, 428, 127, 510, 986, 48], [258, 469, 131, 546, 990, 49], [270, 490, 133, 562, 992, 49]], float)
        q = np.linspace(0, 1, 14); K = np.stack([tab(np.c_[np.linspace(0, 1, 9), K[:, k]], q) for k in range(6)], 1); th = np.linspace(0, 2 * np.pi, 25); L = []
        for f0, y0, f1, y1, p, b in K: c = np.array([(f0 + f1) / 2, (y0 + y1) / 2]); r = np.array([f0, y0]) - c; k = np.abs(np.cos(th)) ** .85 * np.sign(np.cos(th)); z = np.sign(np.sin(th)) * np.abs(np.sin(th)) ** .8; L.append(np.stack([(c[0] + r[0] * k) * l, c[1] + r[1] * k, p - b * z], 1))
        P = np.array(L)
        def pesos(P, l=l):
            d, y = P[..., 0] * l, P[..., 1]; t = ((d - 112) * 75 + (y - 262) * 160) / (75 ** 2 + 160 ** 2); cai = sm((y - 262) * .9 - (d - 112) * .42, 40, 150); o = (1 - sm(t, -.1, .3)) * .5; a = sm(t, .85, 1.5) * .55; m = cai * sm(t, .2, .9) * .8; m2 = m * sm(t, .8, 1.35)
            return troca({'LeftArm': (1 - o) * (1 - a) * (1 - m), 'LeftShoulder': o, 'LeftForeArm': a * (1 - m) * (1 - o), 'LeftManga1': (m - m2) * (1 - o), 'LeftManga2': m2 * (1 - o)}, l)
        malha('manga' + s, P, pesos, v, dens=1.0, volta=True, slot='mangas', opcao='mangas', grupo='pano')
        c = P.mean(1, keepdims=True); I = P[::-1][:8].copy(); c = c[::-1][:8]; I = c + (I - c) * np.array([.985, .965, .955, .94, .92, .9, .86, .8])[:, None, None]; I[0] = P[-1]
        malha('mangaAvesso' + s, I, pesos, pintor=forro, tamanho=(96, 48), volta=True, fora=None, slot='mangas', opcao='mangas', grupo='pano'); MALHAS[-1]['vira'] ^= True; MALHAS[-1]['N'] *= -1
def faixa():
    y = np.linspace(458, 522, 9); b = np.array([0, 5.5, 7.5, 7, 8, 7, 7.5, 5.5, 0]); t = np.array([[458, 84, 855, 965], [522, 88, 851, 968]]); P = volta(0, 40, y, tab(t, y, 1) + b, tab(t, y, 2) - b, tab(t, y, 3) + b, e=2.4)
    malha('faixa', P, lambda P: soma((1 - sm(P[..., 1], 470, 540), {'Spine': 1}), (sm(P[..., 1], 470, 540), {'Hips': 1})), tres('corpo', tf=[ret(0, 0, 830, 466), ret(0, 516, 830, 1333)], tt=[ret(0, 0, 2000, 466), ret(0, 516, 2000, 1333)], te=[ret(0, 0, 1180, 466), ret(0, 516, 1180, 1333), ret(962, 0, 1180, 1333)], come=3), dens=1.2, volta=True, grupo='ourela')
SA = np.array([[508, 86, 850, 968], [520, 87, 846, 971], [560, 97, 842, 978], [620, 113, 840, 990], [700, 136, 838, 1006], [780, 159, 835, 1022], [860, 181, 832, 1036], [920, 197, 830, 1043], [990, 212, 829, 1050]])
def saia():
    v = tres('corpo', tf=[ret(0, 0, 830, 519), ret(0, 950, 830, 1333), ret(0, 0, 200, 860), ret(636, 0, 830, 860), [(417, 520), (424, 520), (470, 950), (366, 950), (412, 520)], [(222, 918), (350, 948), (350, 1000), (200, 1000)], [(614, 918), (486, 948), (486, 1000), (640, 1000)]], tt=[ret(0, 0, 2000, 519), ret(0, 992, 2000, 1333), ret(1180, 0, 1370, 860), ret(1806, 0, 2000, 860), [(1588, 620), (1618, 990), (1558, 990)]], te=[ret(0, 0, 1180, 519), ret(0, 948, 1180, 1333), ret(1000, 0, 1180, 700)], come=5)
    for l, s in ((1, 'E'), (-1, 'D')):
        n = 31; f = np.linspace(0, 1, 20); L = []
        for t in f: # cada linha vai da beira da frente ao meio das costas; a barra não é reta
            yb = lambda u: np.interp(u, [0, .18, .45, .62, 1], [948, 932, 914, 934, 990]); u = np.linspace(0, 1, n); y = 508 + (yb(u) - 508) * t; ym = y; a, pf, pt = tab(SA, ym, 1), tab(SA, ym, 2), tab(SA, ym, 3)
            d0 = np.interp(y, [508, 520, 945], [0, 1, 48]); d1 = np.interp(y, [508, 640, 990], [0, 1, 12]); e = 2.5; pc = (pf + pt) / 2; t0 = np.arcsin(np.clip(d0 / a, 0, 1) ** (e / 2)); t1 = np.pi - np.arcsin(np.clip(d1 / a, 0, 1) ** (e / 2)); w = u + .05 * np.sin(2 * np.pi * u) * 0; th = t0 + (t1 - t0) * w; S, C = np.sin(th), np.cos(th); k = 2 / e
            X, Z = np.abs(S) ** k, np.sign(C) * np.abs(C) ** k; dobra = 1 + .020 * t * np.sin(u * 2 * np.pi * 4.5 + 1) * sm(u, .12, .3); L.append(np.stack([X * a * dobra * l, y, np.where(Z > 0, pc - Z * (pc - pf), pc - Z * (pt - pc) * dobra)], 1))
        P = np.array(L); u = np.linspace(0, 1, n)[None]
        def pesos(P, l=l, u=u):
            y = P[..., 1]; U = np.broadcast_to(np.linspace(0, 1, P.shape[1])[None], y.shape); a, c = 1 - sm(U, .16, .5), sm(U, .5, .84); b = 1 - a - c; k1, k2, k3 = sm(y, 535, 640), sm(y, 640, 770), sm(y, 770, 890); w = {'Hips': 1 - k1}
            for n_, q in (('F', a), ('S', b), ('T', c)): w |= {f'LeftSaia{n_}1': q * (k1 - k2), f'LeftSaia{n_}2': q * (k2 - k3), f'LeftSaia{n_}3': q * k3}
            return troca(w, l)
        malha('saia' + s, P, pesos, v, dens=.85, fora=None, slot='corpo', grupo='pano')
        q = P - np.array([0, 0, 935]); q[..., 1] = 0; I = P - q / np.maximum(np.linalg.norm(q, axis=2, keepdims=True), 1) * 4; malha('saiaAvesso' + s, I, pesos, pintor=forro_preto, tamanho=(80, 80), fora=None, grupo='pano'); MALHAS[-1]['vira'] ^= True; MALHAS[-1]['N'] *= -1
        # ourela bordada da frente, em relevo
        fa = [0, .15, .85, 1]; L = []
        for i in range(20):
            lin = P[i]; x = np.abs(lin[:, 0]); d0 = x[0]; w = np.interp(lin[0, 1], [508, 948], [19, 25]); j = np.interp(d0 + w * np.array(fa), x[:12], np.arange(12)); k = np.floor(j).astype(int); g = (j - k)[:, None]; C = lin[k] * (1 - g) + lin[k + 1] * g; C[:, 2] -= [-3, 3.5, 3.5, 0]; L.append(C)
        o = np.array(L); malha('ourela' + s, o, lambda P, l=l: troca({'Hips': 1 - sm(P[..., 1], 535, 640), 'LeftSaiaF1': sm(P[..., 1], 535, 640) - sm(P[..., 1], 640, 770), 'LeftSaiaF2': sm(P[..., 1], 640, 770) - sm(P[..., 1], 770, 890), 'LeftSaiaF3': sm(P[..., 1], 770, 890)}, l), v[:1], dens=1.3, fora=None if False else (-1 if l > 0 else 1), grupo='ourela')

# ---------- pernas ----------
def pernas():
    preto = lambda c: c.max(2) < .30
    v = tres('corpo', sf=[[(240, 938), (400, 938), (400, 1020), (240, 1020)], [(436, 938), (596, 938), (596, 1020), (436, 1020)], [(412, 560), (424, 560), (450, 940), (386, 940)]], st=[[(1400, 985), (1776, 985), (1776, 1010), (1400, 1010)]], se=[ret(866, 945, 1020, 1008)], come=3, cores=preto)
    y = np.linspace(560, 700, 8); t = np.array([[530, 84, 856, 966], [580, 88, 854, 978], [640, 92, 860, 984], [700, 80, 872, 975]]); P = volta(0, 24, y, tab(t, y, 1), tab(t, y, 2), tab(t, y, 3)); P[-1] = P[-1].mean(0) + (P[-1] - P[-1].mean(0)) * .5
    malha('bacia', P, {'Hips': 1.}, v, dens=.35, volta=True, grupo='pano')
    K = np.array([[620, 48, 916, 46, 58], [700, 62, 918, 50, 60], [780, 76, 926, 56, 64], [860, 88, 936, 64, 70], [910, 95, 942, 73, 74], [945, 98, 944, 79, 74], [970, 99, 944, 75, 70], [988, 101, 942, 60, 60], [1000, 104, 940, 45, 49], [1012, 106, 940, 38, 42]], float)
    g = tres('corpo', sf=[ret(200, 938, 400, 1333), ret(436, 938, 640, 1333)], se=[ret(780, 1000, 1050, 1333)], st=[ret(1380, 1004, 1580, 1333), ret(1596, 1004, 1800, 1333)], come=3)
    for l, s in ((1, 'E'), (-1, 'D')):
        y = np.r_[np.linspace(620, 900, 8), np.linspace(915, 1012, 11)]; th = np.linspace(0, 2 * np.pi, 21)[None]; c, p, a, b = [tab(K, y, k)[:, None] for k in (1, 2, 3, 4)]; dob = 1 + .035 * np.sin(th * 7 + y[:, None] * .02) * sm(y, 860, 960)[:, None] * (1 - sm(y, 995, 1012))[:, None]
        P = np.stack([(c + a * np.sin(th) * dob) * l, np.broadcast_to(y[:, None], (len(y), 21)) + 6 * np.cos(th) * sm(y, 960, 1012)[:, None], p - b * np.cos(th) * dob], 2)
        malha('calca' + s, P, lambda P, l=l: troca({'LeftUpLeg': (1 - sm(P[..., 1], 935, 1000)) * (1 - .5 * (1 - sm(P[..., 1], 600, 680))), 'Hips': .5 * (1 - sm(P[..., 1], 600, 680)), 'LeftLeg': sm(P[..., 1], 935, 1000)}, l), v, dens=.8, volta=True, grupo='pano')
        # greva: cordas, tiras e fecho na própria silhueta
        G = np.array([[1002, 107, 942, 42, 44], [1010, 108, 941, 46, 48], [1020, 108, 941, 45.5, 47], [1028, 109, 942, 44, 46], [1050, 111, 944, 45, 46], [1066, 112, 945, 46, 45], [1090, 115, 945, 42, 42], [1110, 118, 944, 38, 39], [1135, 121, 942, 33.5, 35], [1156, 124, 941, 30.5, 33.5], [1164, 125, 941, 33, 36], [1180, 126, 940, 33, 36], [1188, 127, 938, 30, 33], [1200, 128, 936, 32, 35]], float)
        y = np.array([1002, 1007, 1012, 1019, 1026, 1038, 1052, 1066, 1082, 1098, 1114, 1130, 1146, 1158, 1164, 1172, 1180, 1187, 1200.]); c, p, a, b = [tab(G, y, k)[:, None] for k in (1, 2, 3, 4)]; th = np.linspace(0, 2 * np.pi, 23)[None]; cz = np.cos(th); P = np.stack([(c + a * np.sin(th)) * l, np.broadcast_to(y[:, None], (len(y), 23)), p - b * cz * (1 + .07 * (np.cos(th) > .8) * ((y > 1026) & (y < 1158))[:, None])], 2)
        malha('greva' + s, P, lambda P, l=l: troca({'LeftLeg': 1 - .8 * sm(P[..., 1], 1172, 1205), 'LeftFoot': .8 * sm(P[..., 1], 1172, 1205)}, l), g, dens=1.25, volta=True, grupo='couro')
        # joelheira em escudo
        u = np.linspace(-1, 1, 11); R = []
        for yy, w, pr in [(936, 8, 10), (940, 26, 20), (948, 37, 26), (960, 42, 30), (974, 43, 31), (988, 38, 28), (1000, 27, 22), (1008, 14, 16), (1014, 3, 10)]: R.append(np.stack([(107 + np.sin(u * 1.25) / np.sin(1.25) * w) * l, yy + 3 * (1 - np.abs(u)) * 0 + 0 * u, 942 - 46 - pr * np.cos(u * 1.35) ** .8 * 1.0 + 0], 1))
        P = np.array(R); malha('joelheira' + s, P, troca({'LeftLeg': .8, 'LeftUpLeg': .2}, l), [g[0], (g[2], .6), (g[3], .6)], dens=1.3, fora=-1 if l > 0 else 1, grupo='couro')
        # bota: anéis do cano ao bico
        B = np.array([[905, 1184, 975, 1184, 128, 33], [902, 1194, 980, 1192, 129, 36], [898, 1206, 982, 1202, 130, 36], [888, 1216, 980, 1218, 131, 35], [874, 1226, 985, 1238, 132, 36], [860, 1235, 988, 1258, 133, 38], [846, 1243, 987, 1278, 134, 40], [834, 1250, 984, 1296, 134.5, 42], [822, 1256, 925, 1297, 135, 43], [812, 1262, 870, 1297, 135.5, 42.5], [802, 1270, 838, 1297, 136, 39], [795, 1279, 815, 1297, 136, 31], [793, 1288, 803, 1297, 136, 16]], float)
        u = np.linspace(0, 2 * np.pi, 21); R = []
        for p0, y0, p1, y1, d, w in B:
            k = (1 + np.cos(u)) / 2; kx = np.sign(np.sin(u)) * np.abs(np.sin(u)) ** .8; baixo = sm(y1, 1240, 1290) * sm(1 - k, .5, .8); yy = y0 * k + y1 * (1 - k); pp = p0 * k + p1 * (1 - k); yy = yy + (np.maximum(yy, 1296.5) - yy) * baixo; R.append(np.stack([(d + w * kx) * l, yy, pp], 1))
        P = np.array(R); malha('bota' + s, P, lambda P, l=l: troca({'LeftLeg': .5 * (1 - sm(P[..., 1], 1182, 1206)), 'LeftFoot': (1 - .5 * (1 - sm(P[..., 1], 1182, 1206))) * sm(P[..., 2], 828, 856), 'LeftToeBase': (1 - .5 * (1 - sm(P[..., 1], 1182, 1206))) * (1 - sm(P[..., 2], 828, 856))}, l), g, dens=1.25, volta=True, grupo='couro')
        for i, (x, g0) in enumerate([(-27, -5), (0, 0), (27, 5)]): # garras de ouro
            C = curva([[(135 + x) * l, 1262, 826 + abs(x) * .22], [(135.5 + x * 1.04) * l, 1260, 808 + abs(x) * .22], [(136 + x * 1.08) * l, 1271, 793 + abs(x) * .22], [(136 + x * 1.1) * l, 1291, 784 + abs(x) * .25]], 6); P = tubo(C, [8, 9.5, 9, 7, 4, .3], [7, 9, 9, 7, 4, .3], 8, (0, 1, 0)); malha(f'garra{i}{s}', P, troca({'LeftToeBase': 1.}, l), pintor=ouro, tamanho=(24, 24), volta=True, grupo='ouro')
def corpo(): tronco(); bracos(); blusa(); mangas(); faixa(); saia(); pernas()
