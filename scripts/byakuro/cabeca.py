"""Byakuro: cabeça, orelhas, brincos e cabelo. Medidas nas folhas careca e cabeca, em [d, y, X] (X = coluna na vista de lado, maior = mais à frente)."""
from base import *
from corpo import F, T_, E, D_, KC, careca, carecaL, carecaT, tubo, ouro, troca, soma
c3 = lambda Q: np.stack([np.asarray(Q)[..., 0] * KC, 140 + (np.asarray(Q)[..., 1] - 263) * KC, 882 + (1669 - np.asarray(Q)[..., 2]) * KC], -1) # cabeça → corpo
cab = lambda d, y, p: (537 + d / KC, 263 + (y - 140) / KC); cabT = lambda d, y, p: (535 - d / KC, 1007 + (y - 140) / KC); cabL = lambda d, y, p: (1669 - (p - 882) / KC, 263 + (y - 140) / KC)
LARG = [[98, 0], [99, 14], [101, 24], [104, 36], [110, 50], [120, 64], [132, 74], [145, 81], [160, 87.5], [180, 92.5], [200, 94], [225, 93.5], [245, 92], [265, 89.5], [280, 87], [300, 82], [318, 75.5], [330, 69], [340, 60], [350, 50.5], [360, 41.5], [370, 32.5], [380, 24.5], [390, 17.5], [397, 10], [401, 2]]
FRE = [[98, 1532], [99, 1552], [101, 1566], [104, 1576], [110, 1589], [120, 1605], [132, 1618], [145, 1629], [160, 1638], [180, 1646], [200, 1651], [225, 1654], [245, 1656], [256, 1654], [268, 1649], [285, 1647], [300, 1645], [318, 1642], [330, 1640], [342, 1641], [350, 1637], [358, 1636], [366, 1630], [375, 1628], [385, 1627], [393, 1624], [401, 1616]]
MEIO = [[98, 1530], [200, 1526], [245, 1517], [300, 1513], [330, 1515], [345, 1523], [360, 1543], [372, 1560], [385, 1580], [395, 1600], [401, 1611]]
TRAS = [[98, 1528], [99, 1508], [101, 1494], [104, 1482], [110, 1470], [120, 1456], [132, 1444], [145, 1435], [160, 1427], [180, 1420], [200, 1416], [220, 1414], [245, 1417], [270, 1425], [300, 1436], [325, 1440], [338, 1452], [350, 1519], [360, 1540], [372, 1557], [385, 1577], [395, 1597], [401, 1608]]
def pele(y, th):
    """Ponto da cabeça sem feições, na altura y e no ângulo th (0 = frente, + = esquerda dele)."""
    w, f, m, t = [tab(q, y) for q in (LARG, FRE, MEIO, TRAS)]; e = 1.85; s, c = np.sin(th), np.cos(th); k = 2 / np.where(c > 0, e, 2.1); return np.stack([w * np.sign(s) * np.abs(s) ** k, np.broadcast_to(y, s.shape) * 1., np.where(c > 0, m + (f - m) * np.abs(c) ** k, m - (m - t) * np.abs(c) ** k)], -1)
def dentro(Q):
    """< 1 dentro da cabeça."""
    d, y, x = Q[..., 0], Q[..., 1], Q[..., 2]; w, f, m, t = [tab(q, y) for q in (LARG, FRE, MEIO, TRAS)]; r = np.where(x > m, (x - m) / np.maximum(f - m, .5), (m - x) / np.maximum(m - t, .5)); return np.where(y < 98.2, 9, np.abs(d / np.maximum(w, .5)) ** 1.95 + np.abs(r) ** 1.95)
CEN = np.array([0, 205, 1525.])
def raio(u):
    """Onde a direção u, a partir do meio da cabeça, sai da pele."""
    a, b = np.full(u.shape[:-1], 10.), np.full(u.shape[:-1], 190.)
    for _ in range(26): m = (a + b) / 2; i = dentro(CEN + u * m[..., None]) < 1; a, b = np.where(i, m, a), np.where(i, b, m)
    return a
CAB = {'Head': 1.}
def rosto():
    y = np.r_[98, 99, 101, 104, 110, 118, 128, 140, 154, 170, 186, 200, 212, 222, np.arange(230, 401, 4.5), 401]; f = np.linspace(-1, 1, 43); f = f * (.72 + .28 * f * f) * np.pi / 2 * 1.0; t = np.linspace(np.pi / 2, 3 * np.pi / 2, 15)[1:-1]; th = np.r_[f, t]; th = np.r_[th[21:], th[:21]]; Y, TH = np.meshgrid(y, th, indexing='ij'); Q = pele(Y, TH); d, fr = Q[..., 0], np.cos(TH) > 0; a = np.abs(d)
    G = lambda cx, cy, sx, sy: np.exp(-((a - cx) / sx) ** 2 - ((Y - cy) / sy) ** 2); J = lambda v, y0, w0, y1, w1: np.clip((v - y0) / w0, 0, 1)
    z = np.zeros_like(a); naz = tab([[236, 0], [252, 2], [268, 5], [285, 13], [300, 20], [312, 26.5], [319, 28], [324, 23], [329, 9], [334, 1], [401, 0]], Y); sig = tab([[236, 9], [268, 8], [300, 9], [318, 11.5], [330, 12], [401, 12]], Y); z += naz * np.exp(-(a / sig) ** 2.4)
    z += 7 * G(15, 319, 7, 6) - 3 * G(7, 330, 5, 4) # asas do nariz
    z += -13 * G(46, 264, 25, 10) + 5.5 * G(45, 264, 15, 6.5) + 4.5 * G(42, 247, 34, 7) - 3 * G(0, 262, 12, 9) - 4 * G(24, 272, 8, 14) + 4 * G(58, 288, 22, 13) - 3.5 * G(52, 322, 18, 16) # órbita, olho, sobrolho, maçã, bochecha
    z += 5 * G(0, 342, 20, 3.5) - 4.5 * G(0, 347, 27, 2.4) + 4.5 * G(0, 353, 17, 4) - 4 * G(0, 364, 22, 4.5) + 5 * G(0, 388, 17, 9) - 2.2 * G(0, 334, 4, 5) + 2 * G(20, 336, 9, 10)
    Q[..., 2] += z * fr * sm(np.cos(TH), 0, .3); P = c3(Q)
    so_f = [[(540 - a, yy) for a, yy in [(91, 98), (91, 240), (88, 265), (84, 290), (79, 306), (70, 322), (58, 336), (38, 359), (20, 380), (12, 395)]] + [(540 + a, yy) for a, yy in [(12, 395), (20, 380), (38, 359), (58, 336), (70, 322), (79, 306), (84, 290), (88, 265), (91, 240), (91, 98)]]]
    tL = [[(1455, 195), (1500, 225), (1520, 232), (1522, 290), (1512, 306), (1524, 312), (1524, 400), (1480, 400), (1480, 290), (1455, 220)], [(1519, 340), (1524, 352), (1575, 390), (1612, 407), (1612, 500), (1400, 500), (1480, 330)]]
    v = [(Vista('careca', (440, 90, 640, 410), careca, F, so=so_f, come=2), 2.2), (Vista('careca', (1400, 90, 1690, 420), carecaL, D_, tira=tL, come=3), 1), (Vista('careca', (1400, 90, 1690, 420), carecaL, E, tira=tL, come=3), 1), (Vista('careca', (435, 840, 640, 1180), carecaT, T_, tira=[ret(435, 960, 447, 1180), ret(625, 960, 640, 1180)], come=4), 1)]
    def queixo(c, P, N, U, V): # debaixo do queixo, a sombra da folha
        k = sm(N[..., 1], .45, .8) * sm(P[..., 1], 168, 176); return c * (1 - k)[..., None] + np.array([.30, .23, .22]) * k[..., None]
    malha('rosto', P, CAB, v, dens=3.0, volta=True, afia=5, mexe=queixo, grupo='pele')
    # orelhas
    ys = np.array([206, 210, 217, 226, 236, 247, 258, 269, 280, 290, 298, 303.]); fx = tab([[206, 1463], [217, 1479], [226, 1494], [236, 1508], [247, 1513], [269, 1514], [285, 1513], [298, 1508], [303, 1504]], ys); tx = tab([[206, 1460], [217, 1463], [236, 1468], [255, 1474], [272, 1480], [285, 1489], [298, 1497], [303, 1501]], ys); do = tab([[206, 119], [217, 117.5], [236, 115], [255, 110], [272, 102], [285, 94], [298, 87], [303, 84]], ys)
    for l, s in ((1, 'E'), (-1, 'D')):
        L = []
        for yy, a, b, o in zip(ys, fx, tx, do):
            w = tab(LARG, np.array([yy]))[0]; da = np.interp(yy, [206, 236, 303], [117, w - 1.5, w - 2]) if yy < 236 else w - 1.5; q = np.linspace(0, 1, 6); g = np.sin(q * np.pi); fo = [[da + (o - da) * k - 5 * g_ * np.interp(yy, [206, 230, 280, 303], [.1, 1, 1, .2]), yy, a + (b - a) * k] for k, g_ in zip(q, g)]; tr = [[da + (o - da) * k - 3.5 - 5 * g_ * np.interp(yy, [206, 230, 280, 303], [0, 1, 1, .2]), yy, a + (b - a) * k - 2] for k, g_ in zip(q[::-1][1:-1], g[::-1][1:-1])]; L.append(fo + tr)
        Q = np.array(L); Q[..., 0] *= l; ve = [(1452, 196), (1520, 228), (1522, 292), (1500, 300), (1478, 284), (1455, 236)]
        malha('orelha' + s, c3(Q), CAB, [Vista('careca', (1440, 190, 1530, 310), carecaL, (l, 0, -.25), so=[ve], come=2), (Vista('careca', (400, 200, 680, 310), careca, F, so=[[(412, 200), (447, 232), (455, 292), (441, 298), (415, 240)], [(668, 200), (633, 232), (625, 292), (639, 298), (665, 240)]], come=2), .5), (Vista('careca', (400, 940, 680, 1060), carecaT, T_, so=[[(412, 955), (440, 980), (446, 1040), (420, 1010)], [(660, 955), (632, 980), (626, 1040), (650, 1010)]], come=2), 1)], dens=3.0, volta=True, grupo='pele')
        # brinco: conta e plaqueta
        u = np.linspace(0, np.pi, 7); C = [[90.5 * l, 303 - 8.5 * np.cos(k), 1503] for k in u]; malha('conta' + s, c3(tubo(C, 7 * np.sin(u) + .05, 7 * np.sin(u) + .05, 8, (0, 0, 1))), CAB, pintor=ouro, tamanho=(20, 14), volta=True, grupo='ouro')
        q = np.array([309, 312, 317, 317.5, 319, 379, 381, 381.5]); a, b = np.array([2, 3, 4, 8, 9, 9, 8, .2]), np.array([2, 3, 3, 4, 5, 5, 4, .2]); R = np.array([[[90.5 * l + sx * w, yy, 1503 + sz * h] for sx, sz in [(-1, 1), (1, 1), (1, -1), (-1, -1)]] for yy, w, h in zip(q, a, b)]); placa = Vista('careca', (436, 308, 462, 384), lambda d, y, p, l=l: (449 + (d * l - 90.5 * KC) / KC, 263 + (y - 140) / KC), F, come=1)
        g = Vista('careca', (436, 308, 462, 384), placa.em, T_, come=1); gl = [Vista('careca', (436, 308, 462, 384), lambda d, y, p: (444 + 0 * d, 263 + (y - 140) / KC), n, come=1) for n in (E, D_)]
        malha('brinco' + s, c3(R), {('Left' if l > 0 else 'Right') + 'Brinco1': 1.}, [placa, g, *gl], tamanho=(96, 80), volta=True, grupo='ouro')

# ---------- cabelo ----------
ARO, EIXO_ARO = np.array([0, 108, 1426.]), np.array([0, -.8, -.6])
def no_cranio(pts, n=61):
    """Linha do cabelo: pontos (d, y, X) aproximados, levados para a pele."""
    u = np.asarray(pts, float) - CEN; u = curva(u, n); u /= np.linalg.norm(u, axis=1, keepdims=True); return u
LINHA = [[0, 203, 1652], [24, 191, 1648], [48, 183, 1634], [72, 180, 1605], [84, 184, 1578], [89, 204, 1564], [91, 222, 1549], [91, 250, 1534], [89, 274, 1527], [91, 250, 1516], [93, 232, 1504], [94, 214, 1478], [93, 226, 1462], [88, 262, 1455], [76, 296, 1448], [52, 318, 1442], [26, 326, 1440], [0, 328, 1439]]
def calota():
    u0 = no_cranio(LINHA, 49); u0 = np.concatenate([u0, (u0 * [-1, 1, 1])[::-1][1:]]); n = len(u0); ang = np.array([np.arctan2(u[0], u[2] + .0) for u in u0]); ang = np.linspace(0, 2 * np.pi, n)
    A = np.cross([1, 0, 0], EIXO_ARO); fim = np.array([ARO + 35 * (np.sin(a) * np.array([1, 0, 0]) + np.cos(a) * (-A if A[2] < 0 else A)) for a in ang]); u1 = fim - CEN; r1 = np.linalg.norm(u1, axis=1, keepdims=True); u1 = u1 / r1; L = []
    for t in np.r_[0, .03, .08, .15, .24, .35, .47, .6, .72, .83, .92, 1]:
        u = u0 * (1 - t) + u1 * t; u /= np.linalg.norm(u, axis=1, keepdims=True); r = raio(u) + 1.2 + 11.5 * sm(t, 0, .35) + 3 * np.sin(np.linspace(0, 2 * np.pi, n) * 13) * sm(t, .1, .4) * (1 - sm(t, .85, 1)) * .6; L.append(CEN + u * r[:, None] * (1 - sm(t, .7, 1))[..., None] + (CEN + u * r1) * 0 + sm(t, .7, 1) * (u * r1) + sm(t, .7, 1) * CEN - CEN * sm(t, .7, 1) * 0 - (CEN * 1) * 0 if False else CEN + u * (r * (1 - sm(t, .7, 1)) + r1[:, 0] * sm(t, .7, 1))[:, None])
    tL = [[(1586, 140), (1606, 138), (1612, 150), (1604, 200), (1586, 200)], ret(1662, 90, 1700, 400), [(1455, 200), (1470, 205), (1514, 240), (1514, 300), (1470, 300)], ret(1180, 0, 1394, 500), [(1180, 0), (1600, 0), (1600, 84), (1462, 84), (1440, 72), (1394, 120), (1180, 140)]]
    v = [(Vista('cabeca', (430, 86, 650, 320), cab, F, tira=[ret(430, 215, 650, 320)], come=2), 1.2), Vista('cabeca', (1380, 70, 1680, 300), cabL, D_, tira=tL, come=2), Vista('cabeca', (1380, 70, 1680, 300), cabL, E, tira=tL, come=2), Vista('cabeca', (430, 850, 640, 1100), cabT, T_, come=3)]
    malha('calota', c3(np.array(L)), CAB, v, dens=2.0, volta=True, slot='cabelo', opcao='rabo', grupo='cabelo')
    # argola dourada do rabo
    k = np.linspace(0, 2 * np.pi, 21); X = np.array([1., 0, 0]); B = A if A[2] > 0 else -A; R = []
    for h, r in [(-9, 30), (-9, 36.5), (-4, 39), (4, 39), (9, 36.5), (9, 30)]: R.append(ARO + EIXO_ARO * h + r * (np.sin(k)[:, None] * X + np.cos(k)[:, None] * B))
    malha('argolaRabo', c3(np.array(R)), CAB, pintor=ouro, tamanho=(90, 16), volta=True, slot='cabelo', opcao='rabo', grupo='ouro')
S = np.random.RandomState(7)
CHARTS = 0
def painel_fios():
    """Cabelo liso da folha (costas) para as mechas: três tiras lado a lado."""
    v = Vista('cabeca', (440, 900, 640, 1400), None, F, come=1); v.em = lambda a, b, c: (a, b)
    def pinta(P, N, U, V): x = 462 + 150 * U; y = 940 + 330 * V; return v.le(np.stack([x, y, x], -1)) * (1 - .35 * sm(V, .7, 1))[..., None]
    Q = np.array([[[x, y, 0] for x in (0, 1)] for y in (0, 1)]) * 1e-4 + np.array([0, 180, 940.]); malha('fios', Q, CAB, pintor=pinta, tamanho=(230, 380), slot='cabelo', opcao='rabo', fora=1, grupo='cabelo')
BRANCO = [.245, .52, .66] # onde a folha tem fio branco
def mecha(nome, pts, larg, esp, pesos, n=8, cima=None, branca=False, ponta=.0, slot='cabelo', opcao='rabo', bojo=.35, corpo=False, nu=6):
    """Mecha em gomo: larga perto de `bojo` e fina na ponta. pts em coordenadas da cabeça (ou do corpo)."""
    C = curva(pts if corpo else c3(np.asarray(pts, float)), n); t = np.linspace(0, 1, n); r = np.where(t < bojo, .62 + .38 * np.sin(t / bojo * np.pi / 2), np.clip((1 - t) / (1 - bojo), 0, 1) ** .72) + ponta * .1; r[-1] = .02; k = 1 if corpo else KC
    cen = np.array([0, C[:, 1].mean(), 945.]); up = cima if cima is not None else np.where(np.abs(C[:, :1] * 0) < 1, (C - [0, 0, 945]) * [1, 0, 1], 0) + [0, 0, 1e-3]; P = tubo(C, r * larg * k, r * esp * k, nu, up, e=1.7)
    u0 = (S.choice(BRANCO) - .06 + S.uniform(-.02, .02)) if branca else S.uniform(.02, .86); a = np.linspace(0, 2 * np.pi, nu + 1); uv = np.stack(np.broadcast_arrays((u0 + .065 * (1 + np.cos(a)))[None], (.02 + .96 * t)[:, None]), 2)
    return malha(nome, P, pesos, uv_de='fios', uv=uv, volta=True, slot=slot, opcao=opcao, grupo='cabelo')
def cadeia(pre, ys, t_=None):
    """Pesos numa fila de ossos pela altura (corpo) ou pela posição ao longo da mecha."""
    def f(P):
        q = np.broadcast_to(np.linspace(0, 1, P.shape[0])[:, None], P.shape[:2]) if t_ is not None else P[..., 1]; l = t_ if t_ is not None else ys; k = [1.] + [sm(q, l[i] - (l[i] - (l[i - 1] if i else 2 * l[0] - l[1])) * .0, l[i] + (l[i + 1] - l[i] if i + 1 < len(l) else l[i] - l[i - 1]) * .9) for i in range(len(l))] + [0.]; w = {'Head': k[0] - k[1]}
        for i in range(len(l)): w[f'{pre}{i + 1}'] = k[i + 1] - k[i + 2]
        return w
    return f
YC = [134, 184, 236, 288]
def cabeleira():
    painel_fios()
    # massa das costas, que fecha os vãos entre as mechas
    ys = np.array([215, 250, 290, 330, 370, 415, 465, 520, 575, 625, 668, 700.]); X = tab([[215, 1408], [250, 1402], [290, 1394], [330, 1385], [370, 1374], [415, 1362], [465, 1349], [520, 1334], [575, 1321], [625, 1312], [700, 1306]], ys); W = tab([[215, 90], [250, 95], [290, 93], [330, 92], [370, 95], [415, 101], [465, 106], [520, 104], [575, 98], [625, 86], [700, 66]], ys); dep = tab([[215, 62], [290, 52], [370, 44], [465, 34], [575, 22], [700, 12]], ys); q = np.linspace(-1, 1, 17); R = []
    for y, x, w, p in zip(ys, X, W, dep): a = q * 1.45; R.append(np.stack([np.sin(a) * w, y + 26 * np.abs(q) ** 1.5 * -sm(y, 560, 700) + 9 * np.sin(q * 19) * sm(y, 600, 700), x + (1 - np.cos(a)) * p + 2.5 * np.sin(q * 23)], 1))
    def tres_(P): d = P[..., 0]; m = 1 - sm(np.abs(d), 8, 30); return [('CabeloM', m), ('LeftCabelo', (1 - m) * (d > 0)), ('RightCabelo', (1 - m) * (d <= 0))]
    def pc(P): return soma(*[(m, cadeia(n, YC)(P)) for n, m in tres_(P)])
    tapa = [ret(300, 740, 455, 1500), ret(622, 740, 800, 1500)]
    malha('massa', c3(np.array(R)), pc, [Vista('cabeca', (430, 940, 650, 1480), cabT, T_, tira=tapa, come=4)], dens=2.0, fora=None, slot='cabelo', opcao='rabo', grupo='cabelo'); m = MALHAS[-1]; f = m['N'][..., 2].mean() < 0
    if f: m['N'] *= -1; m['vira'] ^= True
    # mechas das costas: nascem na nuca, correm pela massa e viram para fora na ponta
    i = 0; ca = lambda d, y, r=0: np.interp(y, ys, X) - 4 - 3.5 * r + (1 - np.sqrt(max(0, 1 - min(.98, abs(d) / 92) ** 2))) * np.interp(y, ys, dep) * 1.15; ab = lambda y: np.interp(y, ys, W) / 92
    for d0, y0, y1, f, w, br in [(-84, 250, 560, -20, 19, 0), (-66, 262, 640, -16, 21, 0), (-50, 330, 690, 10, 20, 1), (-34, 300, 720, -14, 22, 0), (-16, 380, 742, 9, 20, 0), (0, 300, 700, -12, 23, 0), (14, 420, 748, 10, 19, 0), (30, 300, 728, 14, 22, 1), (48, 340, 696, -10, 20, 0), (64, 260, 652, 18, 22, 0), (82, 250, 575, 22, 19, 0), (-76, 400, 612, -26, 15, 0), (74, 410, 622, 28, 15, 0), (-24, 500, 765, 12, 15, 0), (40, 500, 752, -12, 15, 0), (4, 540, 772, 6, 14, 0)]:
        pts = [[d0 * ab(y0) * .96, y0, ca(d0, y0) + 7]] + [[d0 * ab(y0 + (y1 - y0) * t) + 4 * np.sin(6 * t + d0), y0 + (y1 - y0) * t, ca(d0, y0 + (y1 - y0) * t, 1)] for t in (.22, .48, .72)] + [[d0 * ab(y1) + f * .45, y1 - 26, ca(d0, y1, 1) - 6], [d0 * ab(y1) + f, y1, ca(d0, y1, 1) - 16]]
        mecha(f'cost{i}', pts, w, 5, pc, n=12, branca=bool(br), bojo=.45); i += 1
    # pontas que saem da silhueta, como na folha
    PONTAS = [[90, 176, 153, 213, 11], [92, 250, 141, 333, 13], [95, 282, 185, 360, 14], [98, 330, 236, 440, 17], [102, 400, 203, 502, 15], [100, 430, 176, 590, 14], [104, 470, 150, 655, 13]]
    for l, s in ((1, 'Left'), (-1, 'Right')):
        for j, (d0, y0, d1, y1, w) in enumerate(PONTAS):
            y1 += (-14 if l < 0 else 6) * (j % 3 - 1); xa = np.interp(y0, ys, X) + 46; xb = np.interp(y1, ys, X) + 28; h = y1 - y0; g = d1 - d0; gancho = j in (0, 2, 3, 4); pts = [[(d0 - 12) * l, y0 - 60, xa + 6], [(d0 - 2) * l, y0, xa]] + ([[(d0 + g * .22) * l, y0 + h * .62, xa * .6 + xb * .4], [(d0 + g * .58) * l, y1 + 2, xb], [(d0 + g * .84) * l, y1 + 2, xb - 4], [d1 * l, y1 - 12, xb - 8]] if gancho else [[(d0 + g * .5) * l, y0 + h * .45, xa * .5 + xb * .5], [(d0 + g * .85) * l, y0 + h * .78, xb], [d1 * l, y1, xb - 6]])
            mecha(f'ponta{s}{j}', pts, w, 4.5, (cadeia(s + 'Cabelo', YC) if j else CAB), n=12, branca=j == 3, bojo=.34)
        # mechas longas da frente, por cima da gola
        for j, (a, w, br) in enumerate([(0, 19, False), (11, 15, True), (-9, 13, False)]):
            pts = [[(35 + a * .3) * l, 150, 970 - a * .2], [(37 + a * .32) * l, 182, 957], [(41 + a * .42) * l, 212, 925 - abs(a) * .1], [(47 + a * .5) * l, 240, 889 + .2 * a], [(50 + a * .5) * l, 264, 865 + .25 * a], [(48 + a * .62) * l, 288 - .6 * abs(a), 855 + .3 * a], [(43 + a * .8) * l, 308 - 1.1 * abs(a), 852 + .3 * a]]
            mecha(f'mecha{s}{j}', pts, w * KC, 4.4 * KC, cadeia(s + 'Mecha', [178, 222, 262]), n=14, branca=br, corpo=True, bojo=.4)
    FR = {'Left': [[[26, 168, 1640], [42, 160, 1668], [60, 200, 1692], [74, 270, 1700], [75, 330, 1692], [66, 384, 1668]], [[38, 158, 1632], [56, 170, 1656], [71, 218, 1666], [78, 280, 1662], [71, 345, 1650]]], 'Right': [[[-46, 152, 1606], [-62, 146, 1604], [-79, 188, 1597], [-87, 250, 1591], [-84, 310, 1589], [-77, 358, 1586]], [[-30, 168, 1640], [-48, 166, 1656], [-69, 208, 1652], [-79, 262, 1642], [-75, 312, 1635]]]}
    for s, L in FR.items():
        for j, pts in enumerate(L): mecha(f'franja{s}{j}', pts, 8 - j * 2.6, 3, cadeia(s + 'Franja', None, [.18, .55]), n=13, branca=s == 'Left' and j == 0, bojo=.3)
    # fios soltos no alto
    for j, pts in enumerate([[[12, 104, 1566], [14, 80, 1540], [12, 68, 1508], [6, 71, 1482], [2, 90, 1462]], [[46, 120, 1560], [64, 102, 1548], [73, 112, 1532], [75, 142, 1522]], [[-46, 118, 1556], [-66, 99, 1545], [-80, 104, 1530], [-87, 122, 1522]]]): mecha(f'solto{j}', pts, 5.5, 2.6, CAB, n=9)
    # rabo de cavalo em leque
    RB = [[1378, 6, -18, 1, 22], [1306, 28, 16, 1, 24], [1256, 32, -36, 1, 26], [1268, 100, 30, 1, 25], [1197, 97, 8, 1, 27], [1242, 196, -36, 0, 24], [1195, 183, -8, 1, 27], [1208, 237, 24, 1, 26], [1273, 309, -6, 0, 24], [1284, 286, 42, 0, 22], [1290, 334, -26, 0, 23], [1356, 300, 14, 0, 20], [1440, 18, 22, 1, 15], [1330, 52, 58, 1, 20], [1322, 60, -62, 1, 20], [1310, 190, 62, 0, 20], [1320, 200, -62, 0, 20], [1372, 262, -24, 0, 18]]
    for j, (x, y, d, sobe, w) in enumerate(RB):
        f = np.array([d, y, x], float); g = np.pi * 2 * j / len(RB); r = ARO + 16 * np.array([np.sin(g), 0, 0]) + 16 * np.cos(g) * np.cross([1, 0, 0], EIXO_ARO); dist = np.linalg.norm(f - ARO); dir0 = EIXO_ARO * .9 + np.array([d * .006, 0, -.15]); m = r + dir0 * dist * .34; q = ARO * .22 + f * .78 + np.array([d * .1, 16 if sobe else -14, 8 if sobe else -16]); k = ARO * .48 + f * .52 + np.array([d * .1, -4 if sobe else -26, -6.])
        mecha(f'rabo{j}', [r - EIXO_ARO * 4, m, k, q, f], w * .78, 8, cadeia('Rabo', None, [.12, .42, .7]), n=13, cima=np.array([.55 * np.cos(j * 2.4), .2, 0]) + [1, 0, 0], branca=j % 5 == 1, bojo=.5)
def faz(): rosto(); calota(); cabeleira()
