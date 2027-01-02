"""Byakuro: manto bipartido (lado direito branco, esquerdo preto), forro vinho e gola de pelo em tufos. Silhueta e pano da folha vistas; pelo e forro da folha manto."""
from base import *
from corpo import F, T_, E, D_, soma, forro
KV, KM = 1.331, 1.058
vF = lambda d, y, p: (322 + d / KV, 978 - (1297 - y) / KV); vT = lambda d, y, p: (845 - d / KV, 978 - (1297 - y) / KV); vE = lambda d, y, p: (1288 + (p - 905) / KV, 978 - (1297 - y) / KV); vD = lambda d, y, p: (1804 - (p - 905) / KV, 978 - (1297 - y) / KV)
mF = lambda d, y, p: (310 + d / KM, 1075 - (1233 - y) / KM); mT = lambda d, y, p: (888 - d / KM, 1075 - (1233 - y) / KM); mE = lambda d, y, p: (1262 + (p - 905) / .86, 1075 - (1233 - y) / KM); mD = lambda d, y, p: (1885 - (p - 905) / 1.02, 1075 - (1233 - y) / KM)
#              y    meia larg  costas  beira d  beira p
MA = np.array([[246, 128, 1030, 66, 928], [280, 160, 1046, 70, 930], [340, 184, 1066, 78, 933], [420, 199, 1088, 92, 938], [528, 212, 1108, 112, 944], [640, 238, 1126, 126, 948], [795, 273, 1152, 138, 950], [960, 310, 1178, 145, 950], [1127, 342, 1204, 149, 950], [1240, 356, 1218, 150, 950]])
YM = [300, 500, 730, 970]; NOMES = ['LeftMantoF', 'LeftMantoS', 'LeftMantoT', 'MantoM', 'RightMantoT', 'RightMantoS', 'RightMantoF']
def ponto(u, y, folga=0.):
    """Ponto do pano: u de 0 (beira esquerda) a 1 (beira direita), pelas costas."""
    A, pt, de, pe = [tab(MA, y, k) for k in (1, 2, 3, 4)]; pc = pe + (pt - pe) * .40; e = 2.15; s0 = np.arcsin(np.clip(de / A, 0, 1) ** (e / 2)); B = (pc - pe) / np.maximum(np.cos(s0), .05) ** (2 / e); th = s0 + (2 * np.pi - 2 * s0) * u; S, C = np.sin(th), np.cos(th); k = 2 / e; X = np.sign(S) * np.abs(S) ** k; Z = np.abs(C) ** k; f = sm(y, 330, 1000) * .030 * (np.sin(u * 2 * np.pi * 8.5) + .5 * np.sin(u * 2 * np.pi * 14 + 1)) * sm(np.minimum(u, 1 - u), .02, .1); g = 1 + f
    return np.stack([X * (A + folga) * g, y, np.where(C > 0, pc - Z * (B + folga), pc + Z * (pt + folga - pc) * g)], -1)
def pesos_manto(P, U):
    y, d = P[..., 1], P[..., 0]; lim = [sm(y, a - 70, b - 40) for a, b in zip([330, 510, 740, 980], [500, 730, 970, 1210])]; lim[0] = sm(y, 290, 470); solto = lim[0]; niv = [lim[0] - lim[1], lim[1] - lim[2], lim[2] - lim[3], lim[3]]; o = sm(np.abs(d), 84, 140) * .8 * (1 - solto); w = {'Spine2': (1 - solto) - o, 'LeftOmbreira': o * (d > 0), 'RightOmbreira': o * (d <= 0)}
    c = np.array([0, .15, .33, .5, .67, .85, 1]); i = np.clip(np.searchsorted(c, U, 'right') - 1, 0, 5); t = (U - c[i]) / (c[i + 1] - c[i]); t = t * t * (3 - 2 * t)
    for k, n in enumerate(NOMES):
        q = np.where(i == k, 1 - t, 0) + np.where(i == k - 1, t, 0)
        for j in range(4): w[f'{n}{j + 1}'] = q * niv[j]
    return w
def pano():
    nv, nu = 24, 61; u = np.linspace(0, 1, nu); v = np.linspace(0, 1, nv); barra = np.interp(np.abs(u - .5) * 2, [0, .35, .7, .93, 1], [1204, 1200, 1190, 1222, 1233]); Y = 246 + (barra[None] - 246) * v[:, None]; U = np.broadcast_to(u, Y.shape); P = ponto(U, Y)
    pe = [(100, 232), (281, 232), (278, 330), (217, 440), (216, 620), (224, 936), (20, 936), (20, 820)]; pd = [(545, 232), (372, 232), (378, 330), (402, 440), (440, 560), (446, 936), (600, 936), (600, 820)]; es = [(390, 290), (446, 300), (440, 345), (424, 425), (385, 425)]; mao_ = [(398, 418), (464, 418), (482, 470), (470, 565), (436, 565)]
    sE = [(1296, 140), (1500, 140), (1530, 930), (1266, 930), (1323, 540), (1323, 320), (1300, 250)]; sD = [(3092 - x, y) for x, y in sE]
    v4 = [Vista('vistas', (20, 200, 600, 940), vF, F, tira=[es, mao_], so=[pe, pd], come=3), Vista('vistas', (580, 200, 1115, 940), vT, T_, tira=[ret(790, 200, 900, 300)], come=3), Vista('vistas', (1230, 130, 1540, 940), vE, E, so=[sE], come=3), Vista('vistas', (1550, 130, 1860, 940), vD, D_, so=[sD], come=3)]
    def beira(c, P, N, U, V): # por trás da mão desenhada, o pano liso da beira
        k = (1 - sm(U, .085, .15)) * sm(P[..., 1], 380, 440) * (1 - sm(P[..., 1], 800, 860)); k = np.maximum(k, (1 - sm(U, .02, .035)) * (P[..., 1] > 400)); return c * (1 - k)[..., None] + np.array([.145, .148, .18]) * k[..., None]
    W = pesos_manto(P, U); k = dict(slot='manto', opcao='manto', grupo='pano'); malha('manto', P, W, v4, dens=.62, fora=None, afia=5, mexe=beira, **k)
    q = normais(P, False); q *= np.sign(q[12, 30, 2]); q[..., 1] = 0; I = P - q / np.maximum(np.linalg.norm(q, axis=2, keepdims=True), 1e-6) * 7 # o forro acompanha o pano pela normal
    fo = Vista('manto', (302, 190, 470, 1000), None, F, come=4); fo.em = lambda a, b, c: (a, b); malha('mantoForro', I, W, pintor=lambda P, N, U, V: fo.le(np.stack([318 + 140 * (.5 + .5 * np.sin(U * 2 * np.pi * 2.5)), 210 + 760 * V, V], -1)), tamanho=(200, 200), fora=None, zona='Forro', **k); MALHAS[-1]['vira'] ^= True; MALHAS[-1]['N'] *= -1
    for n, j in (('E', 0), ('D', -1)): L = np.stack([P[:, j], (P[:, j] + I[:, j]) / 2 + [0, 0, -3.5], I[:, j]], 1); malha('mantoBeira' + n, L, {a: b[:, j][:, None] for a, b in W.items()}, pintor=lambda P, N, U, V, j=j: np.broadcast_to([.14, .14, .16] if j == 0 else [.86, .86, .9], P.shape), tamanho=(4, 60), fora=1 if j == 0 else -1, **k)
# ---------- pelo ----------
#               y   meia larg  frente  costas
PE = np.array([[150, 56, 930, 1006], [160, 82, 926, 1030], [176, 116, 922, 1064], [195, 148, 919, 1090], [220, 176, 916, 1112], [250, 200, 913, 1130], [290, 224, 912, 1144], [330, 236, 912, 1146], [380, 234, 914, 1138], [430, 224, 920, 1124], [490, 212, 930, 1110]])
def casca(u, s):
    """Gola de pelo: u dá a volta pelas costas (0 e 1 = beiras da frente), s desce do pescoço à barra."""
    a = np.abs(u - .5) * 2; topo = np.interp(a, [0, .45, .75, .92, 1], [158, 156, 164, 190, 208]); base = np.interp(a, [0, .18, .38, .52, .66, .8, .92, 1], [476, 462, 440, 372, 348, 396, 440, 428]); y = topo + (base - topo) * s; A, pf, pt = [tab(PE, y, k) for k in (1, 2, 3)]; ini = np.interp(y, [150, 210, 300, 480], [58, 50, 58, 74]); pc = pf + (pt - pf) * .42; e = 2.2; t0 = np.arcsin(np.clip(ini / A, 0, 1) ** (e / 2)); th = t0 + (2 * np.pi - 2 * t0) * u; S, C = np.sin(th), np.cos(th); k = 2 / e
    return np.stack([np.sign(S) * np.abs(S) ** k * A, y, np.where(C > 0, pc - np.abs(C) ** k * (pc - pf), pc + np.abs(C) ** k * (pt - pc))], -1)
def pesos_pelo(P): d = np.abs(P[..., 0]); o = sm(d, 70, 190) * .78; e = P[..., 0] > 0; n = (1 - sm(P[..., 1], 150, 200)) * .25 * (1 - sm(d, 60, 110)); return {'Spine2': 1 - o - n, 'Neck': n, 'LeftOmbreira': o * e, 'RightOmbreira': o * ~e}
def pelo():
    u, s = np.meshgrid(np.linspace(0, 1, 57), np.r_[0, .05, np.linspace(.12, 1, 11)]); P = casca(u, s); dentro = P[:1] * 1.; dentro[..., 0] *= .82; dentro[..., 2] = 960 + (dentro[..., 2] - 960) * .8; dentro[..., 1] += 26; fim = P[-1:] * 1.; c = np.array([0, 0, 1000.]); fim[..., 0] *= .84; fim[..., 2] = 1000 + (fim[..., 2] - 1000) * .84; fim[..., 1] -= 8; P = np.concatenate([dentro, P, fim]); k = dict(slot='manto', opcao='manto', grupo='pelo', zona='Pelo')
    v = [Vista('manto', (30, 30, 570, 400), mF, F, so=[[(30, 30), (335, 30), (335, 110), (300, 130), (302, 370), (236, 330), (225, 250), (190, 236), (140, 250), (108, 330), (106, 400), (30, 400)], [(335, 30), (570, 30), (570, 330), (500, 330), (485, 250), (455, 300), (405, 220), (398, 130), (335, 110)]], come=5), Vista('manto', (640, 20, 1185, 440), mT, T_, so=[[(640, 20), (1185, 20), (1185, 350), (1110, 340), (1090, 262), (1040, 250), (1000, 300), (960, 360), (885, 400), (800, 350), (750, 300), (700, 260), (660, 330), (640, 330)]], come=5), Vista('manto', (1240, 20, 1570, 330), mE, E, so=[[(1240, 20), (1570, 20), (1570, 310), (1500, 310), (1490, 240), (1420, 212), (1350, 260), (1290, 270), (1280, 215), (1240, 215)]], come=5), Vista('manto', (1615, 15, 1900, 400), mD, D_, so=[[(1615, 15), (1790, 15), (1860, 110), (1890, 180), (1890, 330), (1860, 290), (1830, 220), (1790, 196), (1730, 210), (1700, 290), (1690, 380), (1640, 380), (1615, 300)]], come=5)]
    nv = P.shape[0]; malha('pelo', P, pesos_pelo, v, dens=.6, fora=None, afia=5, **k); N = MALHAS[-1]['N']; uG = lambda u, s: np.array([u, (1 + np.interp(s, [0, .05, .12, 1], [0, 1, 2, 12])) / (nv - 1)])
    R = np.random.RandomState(11); n = 0; h = 1e-3
    for j, (s0, qt, comp, lar) in enumerate([(0., 36, 40, 12), (.06, 40, 50, 14), (.17, 42, 58, 14.5), (.3, 44, 62, 15), (.43, 45, 64, 15), (.56, 46, 66, 15), (.69, 46, 66, 15), (.82, 47, 66, 14.5), (.94, 48, 62, 14)]):
        for i in range(qt):
            u0 = np.clip((i + .5 * (j % 2) + R.uniform(-.22, .22) + .2) / qt, .004, .996); s = np.clip(s0 + R.uniform(-.045, .045), 0, 1); p = casca(u0, s); t = casca(u0, min(1, s + .02)) - casca(u0, max(0, s - .02)); t /= np.linalg.norm(t); a = casca(min(1, u0 + h), s) - casca(max(0, u0 - h), s); a /= np.linalg.norm(a); no = np.cross(a, t); no *= np.sign((no * (p - [0, p[1], 1000])).sum() + 1e-9); no /= np.linalg.norm(no)
            L = comp * R.uniform(.8, 1.3); w = lar * R.uniform(.8, 1.15); lat = a * R.uniform(-.28, .28); ab = np.interp(s, [0, .1, .5, 1], [1.0, .62, .46, .40]) * R.uniform(.8, 1.25); dir_ = t * (1 if j else -.35) + no * ab + lat; dir_ /= np.linalg.norm(dir_); ponta = p + dir_ * L + np.array([0, (7 if j > 1 else -2) * R.uniform(.3, 1), 0]); meio = p + dir_ * L * .5 + no * 5; C = np.array([p - no * 5 - t * 4, p + (meio - p) * .55 + no * 2, meio + (ponta - meio) * .15 + lat * 6, meio + (ponta - meio) * .6 + lat * 3, ponta]); S = np.cross(dir_, no); S /= np.linalg.norm(S); r = np.array([.75, 1, .78, .42, .02]) * w * .5
            T = np.stack([C + S * r[:, None], C + no * r[:, None] * .6, C - S * r[:, None], C + S * r[:, None]], 1); uv = np.zeros((5, 4, 2)); ds = np.array([0, .03, .055, .08, .1]); q = np.array([uG(u0, min(.9, s + x)) for x in ds]); uv[..., 1] = q[:, 1][:, None]; uv[..., 0] = np.clip(u0 + np.array([1, 0, -1, 1])[None] * r[:, None] / 700, 0, 1); W = {a_: float(b) for a_, b in pesos_pelo(p).items() if b > .01}; malha(f'tufo{n}', T, W, uv_de='pelo', uv=uv, volta=True, **k); n += 1
def faz(): pano(); pelo()
