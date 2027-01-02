"""Byakuro: katana, bainha, tsuba, cinto, mandíbula de prata, pingentes, guizo e trono. Pintura das folhas itens e trono."""
from base import *
from corpo import F, T_, E, D_, volta, tubo, ouro, troca, soma
f2 = lambda a, b, c: (a, b)
def plano(nome, caixa, n=F, come=2, **k): return Vista(nome, caixa, f2, n, come=come, **k)
KA = .309
def katana():
    """No molde: origem no meio da empunhadura, +x para a ponta, fio para −y. Em pixels do corpo."""
    k = dict(slot='katana', opcao='tigre', pose='osso:Katana'); W = {'Katana': 1.}; it = plano('itens', (0, 20, 2000, 260), come=1)
    def le(P, N, U, V): return it.le(np.stack([1590 - P[..., 0] / KA, 132 - P[..., 1] / KA, P[..., 2]], -1))
    X = np.array([1352, 1250, 1100, 950, 800, 650, 500, 350, 230, 150, 95, 55, 30, 18]); top = tab([[18, 96], [30, 99], [95, 107], [230, 120], [500, 134], [760, 140], [1000, 135], [1200, 125], [1352, 115]], X); fio = tab([[18, 99], [30, 110], [55, 127], [95, 148], [150, 163], [230, 172], [500, 188], [800, 193], [1100, 187], [1352, 177]], X); R = []
    for x, a, b in zip(X, top, fio): q = (b - a) / 55; R.append([[(1590 - x) * KA, (132 - (a + (b - a) * v)) * KA, z * q] for v, z in [(0, 0), (.08, 1.5), (.34, 2.5), (.97, .5), (1, 0), (.97, -.5), (.34, -2.5), (.08, -1.5)]])
    malha('lamina', np.array(R), W, pintor=le, volta=True, tamanho=(48, 620), zona='Lamina', **k)
    C = lambda x, y: [(1590 - x) * KA, (132 - y) * KA, 0]; malha('habaki', tubo([C(1350, 145), C(1424, 142)], [3.6, 3.8], [10.6, 11], 8, (0, 1, 0), e=3), W, pintor=le, volta=True, tamanho=(36, 20), **k)
    xs = [1448, 1488, 1560, 1640, 1720, 1800, 1880, 1905, 1910, 1950, 1972, 1980]; r = tab([[1448, 40], [1560, 40], [1720, 37], [1905, 38], [1910, 46], [1950, 44], [1972, 36], [1980, 12]], np.array(xs)); yc = tab([[1448, 134], [1700, 128], [1980, 117]], np.array(xs)); malha('cabo', tubo([C(x, y) for x, y in zip(xs, yc)], r * KA * .74, r * KA, 12, (0, 1, 0), e=2.3), W, pintor=le, volta=True, tamanho=(90, 220), **k)
    ts = plano('itens', (15, 515, 395, 920), come=1); a = np.linspace(0, 2 * np.pi, 25); R = []; rr = 32.
    for x, q in [(1448, .02), (1448, .88), (1446, .97), (1436, 1.), (1426, .97), (1424, .88), (1424, .02)]: R.append(np.stack([np.full(25, (1590 - x) * KA), (132 - 138) * KA + np.cos(a) * q * rr, np.sin(a) * q * rr * .93], 1))
    malha('tsuba', np.array(R), W, pintor=lambda P, N, U, V: ts.le(np.stack([202 + P[..., 2] / (rr * .93) * 178, 718 - (P[..., 1] + 2) / rr * 190, P[..., 0]], -1)), volta=True, tamanho=(150, 90), **k)
def bainha():
    k = dict(slot='corpo', opcao='corpo', pose='osso:Bainha', grupo='couro'); W = {'Bainha': 1.}; it = plano('itens', (60, 255, 1895, 380), come=1); x = np.array([1888, 1884, 1808, 1805, 1700, 1500, 1200, 900, 600, 400, 200, 160, 155, 90, 74, 70.]); yc = tab([[70, 302], [400, 318], [960, 336], [1500, 325], [1888, 306]], x); r = tab([[70, 20], [74, 36], [90, 42], [155, 42], [160, 38], [900, 38], [1805, 40], [1808, 45], [1884, 45], [1888, 42]], x); K = 430 / 1815
    R = tubo([[(1888 - a) * K, (306 - b) * K, 0] for a, b in zip(x, yc)], r * K * .82, r * K * 1.12, 12, (0, 1, 0), e=2.3); malha('saya', R, W, pintor=lambda P, N, U, V: it.le(np.stack([1888 - P[..., 0] / K, 306 - P[..., 1] / K, V], -1)), volta=True, tamanho=(80, 420), **k)
def cinto():
    it = plano('itens', (680, 720, 1200, 870), come=1); k = dict(slot='corpo', opcao='corpo', grupo='couro')
    for i, (y0, h, dy, sub) in enumerate([(528, 13, 5, 0), (545, 13, -4, .4)]):
        y = np.array([-h, -h + 1, h - 1, h]) + y0; b = np.array([2, 7, 7, 2]) + 1.5 * i; t = np.array([[500, 87, 849, 967], [575, 99, 842, 980]]); P = volta(0, 40, y, tab(t, y, 1) + b, tab(t, y, 2) - b - 2, tab(t, y, 3) + b, e=2.4); P[..., 1] += dy * np.sin(np.linspace(0, 2 * np.pi, 41))[None]
        def pinta(P, N, U, V, sub=sub): z = np.abs(((U * 2 + sub) % 2) - 1); return it.le(np.stack([900 + 185 * z, (793 + 64 * V) if sub else (738 + 36 * V), V], -1)) * np.interp(V, [0, .06, .94, 1], [.4, 1, 1, .4])[..., None]
        malha(f'cinto{i}', P, {'Hips': 1.}, pintor=pinta, volta=True, tamanho=(420, 26), **k)
    # mandíbula de prata dentro do aro trançado
    K = .385; cx, cy, cp = 50, 549, 832; em = lambda d, y, p: (553 + (d - cx) / K, 540 + (y - cy) / K); v = Vista('itens', (428, 415, 680, 665), em, F, come=1); W = {'Hips': 1.}
    a = np.linspace(0, 2 * np.pi, 29)[:, None]; b = np.linspace(0, 2 * np.pi, 9)[None]; RA, ra = 105 * K, 17.5 * K; P = np.stack([cx + np.sin(a) * (RA + ra * np.cos(b)), cy - np.cos(a) * (RA + ra * np.cos(b)), cp - ra * np.sin(b) * (1 + .18 * np.sin(a * 22 + b))], 2); malha('aroPrata', P, W, [v, (Vista('itens', (428, 415, 680, 665), em, T_, come=1), 1)], dens=1.5, volta=False, slot='corpo', grupo='prata')
    q = np.linspace(0, 1, 5)[:, None]; P = np.stack([cx + np.sin(a.T) * q * 92 * K, cy - np.cos(a.T) * q * 92 * K, np.full((5, 29), cp + 1.) - 4 * (1 - q ** 2)], 2); malha('fauce', P, W, [v], dens=1.8, fora=None, slot='corpo', grupo='prata'); m = MALHAS[-1]
    if m['N'][..., 2].mean() > 0: m['N'] *= -1; m['vira'] ^= True
    for i, (x, y0, y1, w) in enumerate([(512, 500, 575, 15), (594, 500, 575, 15), (536, 500, 545, 12), (556, 500, 550, 11), (577, 500, 545, 12), (532, 612, 590, 9), (572, 612, 590, 9)]): d = cx + (x - 553) * K; P = tubo([[d, cy + (y0 - 540) * K, cp - 5], [d, cy + (y0 * .5 + y1 * .5 - 540) * K, cp - 10], [d, cy + (y1 - 540) * K, cp - 7]], [w * .5 * K, w * .42 * K, .1], [4, 3.5, .1], 6, (0, 0, 1)); malha(f'presa{i}', P, W, pintor=lambda P, N, U, V: np.stack([np.interp(-N[..., 2] + N[..., 0] * .5, [-.2, .3, .9], [.45, .72, .93])] * 3, -1) * [1, 1, 1.02], tamanho=(10, 14), volta=True, slot='corpo', grupo='prata')
    # pingentes: dragão com borla e correia com guizo
    K = .40
    def pend(nome, osso, x0, y0, d0, yb, secs, p0=826, caixa=None):
        em = lambda d, y, p: (x0 + (d - d0) / K, y0 + (y - yb) / K); v1 = Vista('itens', caixa, em, F, come=2); v2 = Vista('itens', caixa, em, T_, come=2); ys = np.array([s[0] for s in secs]); P = tubo([[d0 + (s[1] - x0) * K, yb + (s[0] - y0) * K, p0] for s in secs], np.array([s[2] for s in secs]) * K, np.array([s[3] for s in secs]) * K, 10, (0, 0, 1), e=2.6)
        def w(P): q = (P[..., 1] - yb) / K + y0; a, b = ys[0] + (ys[-1] - ys[0]) * .34, ys[0] + (ys[-1] - ys[0]) * .68; k1, k2 = sm(q, a - 30, a + 30), sm(q, b - 30, b + 30); return {osso + '1': 1 - k1, osso + '2': k1 - k2, osso + '3': k2}
        malha(nome, P, w, [v1, v2], dens=2.2, volta=True, slot='corpo', grupo='prata')
    pend('pendA', 'PendA', 487, 660, 42, 592, [(660, 490, 18, 6), (700, 488, 22, 8), (735, 490, 14, 6), (757, 484, 34, 12), (800, 484, 34, 14), (880, 478, 36, 14), (950, 478, 42, 14), (958, 480, 44, 20), (985, 480, 52, 30), (998, 480, 46, 26), (1020, 480, 56, 34), (1068, 482, 60, 34), (1074, 482, 20, 12)], caixa=(415, 640, 550, 1082))
    pend('pendB', 'PendB', 600, 648, 86, 590, [(650, 600, 32, 6), (720, 600, 34, 9), (800, 601, 34, 7), (898, 601, 35, 7), (908, 602, 36, 9), (925, 603, 26, 7), (945, 606, 12, 7), (958, 608, 14, 10)], p0=834, caixa=(555, 640, 660, 1080))
    a = np.linspace(0, np.pi, 11); K = .42; P = tubo([[86 + 4, 590 + (958 - 648) * .4 + 22 * (1 - np.cos(t)), 834] for t in a], 22.5 * np.sin(a) + .1, 22.5 * np.sin(a) + .1, 16, (0, 0, 1)); em = lambda d, y, p: (610 + (d - 90) / K, 962 + (y - (590 + 310 * .4)) / K); malha('guizo', P, {'PendB3': 1.}, [Vista('itens', (552, 955, 666, 1072), em, F, come=2), Vista('itens', (552, 955, 666, 1072), em, T_, come=2)], dens=2, volta=True, slot='corpo', grupo='ouro')
# ---------- trono ----------
KT = 1.62
sem_fumaca = lambda c: ~((c.min(2) > .68) & (c.max(2) - c.min(2) < .14))
def trono():
    """Blocos do trono, em pixels do corpo a partir do meio da base: x = esquerda de quem senta, y para cima, z para a frente. A folha é projetada em cada lado."""
    k = dict(slot='trono', opcao='trono', pose='osso:Trono', grupo='trono'); W = {'Trono': 1.}
    FR = lambda x, y, z: (237 + x / KT, 950 - y / KT); CO = lambda x, y, z: (647 - x / KT, 950 - y / KT); LE = lambda x, y, z: (1040 - z / KT, 950 - y / KT); LD = lambda x, y, z: (1332 + z / KT, 950 - y / KT); TO = lambda x, y, z: (1749 + x / KT, 520 + z / KT)
    vF_, vC, vL, vR, vU = (Vista('trono', (30, 160, 440, 960), FR, (0, 0, 1), come=3, tira=[ret(30, 380, 74, 800), ret(400, 380, 440, 800)], cores=sem_fumaca), Vista('trono', (450, 160, 840, 960), CO, (0, 0, -1), come=3), Vista('trono', (850, 170, 1215, 960), LE, (1, 0, 0), come=3), Vista('trono', (1225, 170, 1600, 960), LD, (-1, 0, 0), come=3), Vista('trono', (1580, 300, 1990, 820), TO, (0, 1, 0), come=3))
    todas = [vF_, vC, vL, vR, (vU, .8)]
    def caixa(nome, x0, x1, y0, y1, z0, z1, r=3, dens=.42, sup=(1, 1), v=todas, incl=0.):
        """Bloco de cantos arredondados; sup: quanto o topo encolhe em x e z; incl: recuo do topo."""
        cx, cz = (x0 + x1) / 2, (z0 + z1) / 2; a, c = (x1 - x0) / 2, (z1 - z0) / 2; q = [(-1, 1), (1, 1), (1, -1), (-1, -1)]; B = []
        for sx, sz in q:
            for m in ((1, 0), (0, 1)) if sx * sz < 0 else ((0, 1), (1, 0)): B.append((sx * (a - r * m[0]), sz * (c - r * m[1])))
        B = np.array(B + B[:1]); L = []
        for y, e in [(y0, .02), (y0, 1), ((y0 + y1) / 2, 1), (y1 - r, 1), (y1, 1 - r / max(a, c)), (y1, .02)]: t = (y - y0) / (y1 - y0); L.append(np.stack([cx + B[:, 0] * e * (1 + (sup[0] - 1) * t), np.full(len(B), y), cz + B[:, 1] * e * (1 + (sup[1] - 1) * t) - incl * t], 1))
        malha(nome, np.array(L), W, v, dens=dens, volta=True, afia=8, **k)
    Y = lambda y: (950 - y) * KT; X = lambda x: (x - 237) * KT; Z = lambda x: (1040 - x) * KT # leitura direta da folha: y, x da frente, x do lado esquerdo
    caixa('tPlataforma', X(58), X(412), Y(905), Y(856), Z(1182), Z(890)); caixa('tPlataforma2', X(74), X(398), Y(856), Y(800), Z(1180), Z(905), sup=(.94, .95)); caixa('tDegrau', X(130), X(345), Y(948), Y(895), Z(900), Z(818)); caixa('tDegrau2', X(140), X(335), Y(897), Y(848), Z(905), Z(858))
    for i, (x, z) in enumerate([(72, 905), (400, 905), (72, 1160), (400, 1160)]): caixa(f'tPata{i}', X(x - 38), X(x + 38), 0, Y(905), Z(z + 36), Z(z - 40), r=9, sup=(.7, .7))
    for i, x in enumerate([105, 370]): caixa(f'tPerna{i}', X(x - 24), X(x + 24), Y(855), Y(655), Z(985), Z(925), r=8, sup=(1.05, .8)); caixa(f'tPernaT{i}', X(x - 16), X(x + 16), Y(850), Y(700), Z(1150), Z(1105), r=6)
    caixa('tBase', X(108), X(366), Y(765), Y(700), Z(1142), Z(945)); caixa('tAssento', X(128), X(345), Y(705), Y(652), Z(1112), Z(938), r=12, sup=(.97, .98)); caixa('tEncosto', X(130), X(342), Y(710), Y(300), Z(1160), Z(1106), r=6, incl=46)
    for i, x in enumerate([133, 340]): caixa(f'tColuna{i}', X(x - 17), X(x + 17), Y(710), Y(300), Z(1168), Z(1102), r=5, incl=44)
    caixa('tCornija', X(72), X(400), Y(322), Y(285), Z(1190), Z(1128), r=5, sup=(1.02, 1))
    # coroa de chamas: a silhueta sai da própria folha
    fm, fk = fundo('trono'), folha('trono')[1]; xs = np.linspace(112, 362, 72); topo = np.array([next((y for y in range(165, 300) if not fm[int(y * fk), int(x * fk)]), 286) for x in xs], float); topo = np.where(np.abs(xs - 237) > 88, np.maximum(topo, 268.), topo); topo = np.minimum(topo, 284.); L = []
    for z, t in [(1136, 1), (1134, .97), (1134, 0), (1184, 0), (1184, .97), (1178, 1)]: L.append(np.stack([X(xs), Y(290 + (topo - 290) * t), np.full(72, Z(z))], 1))
    L = np.array(L); f = np.concatenate([L[2:3], (L[2:3] + L[1:2]) / 2, L[1:2], L[0:1], L[5:6], L[4:5], L[3:4]]); malha('tCoroa', f, W, todas, dens=.5, fora=None, **k)
    def tigre(nome, x, y, z, a_, b_, c_):
        """Cabeça de tigre: bola com focinho, testa e orelhas."""
        t = np.linspace(0, np.pi, 15)[:, None]; g = np.linspace(0, 2 * np.pi, 19)[None]; n = np.stack([np.sin(t) * np.sin(g), np.sin(t) * np.cos(g), np.cos(t) * np.ones_like(g)], 2); r = 1 + .34 * np.exp(-((n[..., 0]) ** 2 / .12 + (n[..., 1] + .28) ** 2 / .10)) * (n[..., 2] > 0) + .10 * np.exp(-((np.abs(n[..., 0]) - .55) ** 2 / .05 + (n[..., 1] + .1) ** 2 / .1)) - .07 * np.exp(-((np.abs(n[..., 0]) - .38) ** 2 / .02 + (n[..., 1] - .22) ** 2 / .02)) * (n[..., 2] > 0)
        P = n * r[..., None] * [a_, b_, c_] + [x, y, z]; malha(nome, P, W, todas, dens=.6, volta=True, **k)
        for i in (-1, 1): malha(f'{nome}o{i}', tubo([[x + i * a_ * .6, y + b_ * .6, z - c_ * .1], [x + i * a_ * .76, y + b_ * .95, z - c_ * .1], [x + i * a_ * .8, y + b_ * 1.14, z - c_ * .1]], [a_ * .26, a_ * .2, .3], [c_ * .14, c_ * .1, .3], 7, (0, 0, 1)), W, pintor=ouro, tamanho=(20, 14), volta=True, **k)
    for i, x in enumerate([108, 366]): caixa(f'tBraco{i}', X(x - 16), X(x + 16), Y(632), Y(590), Z(1150), Z(972), r=9); tigre(f'tTigre{i}', X(x), Y(619), Z(950), 44, 48, 50)
    tigre('tTigreAlto', X(237), Y(252), Z(1136) + 10, 44, 56, 36)
def faz(): katana(); bainha(); cinto(); trono()
