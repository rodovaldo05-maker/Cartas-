"""Byakuro: mão direita e esquerda no mesmo molde, [para os dedos, para o dorso, para o polegar] em pixels do corpo; pintura da folha maos."""
from base import *
from corpo import ouro, couro
import json
KM = .495
dorso = lambda a, b, c: (628 - c / KM, 345 - a / KM); palma = lambda a, b, c: (258 + c / KM, 345 - a / KM)
DEDOS = { 'Index': [[62, 1, 24, 9], [76, 2, 26, 8.8], [90, 3, 27.2, 7.8], [103, 3.2, 28.5, 7.6], [121, 2.4, 30, 6.8], [131, 1.2, 30.7, 6], [136.5, .3, 31, 3.8], [138.5, 0, 31, .5]], 'Middle': [[62, 2, 2, 9], [80, 3, 2, 9], [95, 4, 2, 8], [110, 4.4, 2, 7.9], [130, 3.4, 2, 7], [140, 2.2, 2, 6.2], [146, 1.2, 2, 3.9], [148, 1, 2, .5]], 'Ring': [[62, 1, -19, 8.6], [76, 2, -21, 8.6], [90, 3, -22.4, 7.6], [104, 3.2, -23.5, 7.4], [122, 2.2, -25, 6.6], [131, 1, -25.6, 5.8], [136.5, .2, -26, 3.6], [138.5, 0, -26, .5]], 'Pinky': [[56, 0, -34, 7.8], [68, 0, -38, 7.8], [79, .8, -40.5, 6.8], [89, 1, -43, 6.5], [102, .2, -46.5, 5.8], [109, -1, -48.5, 5], [113.5, -1.8, -49.6, 3.2], [115.5, -2, -50, .5]], 'Thumb': [[14, -5, 14, 11], [30, -6.5, 31, 11.5], [44, -7, 40, 10], [54, -7.6, 47, 8.6], [63, -8, 53, 8.4], [74, -9.2, 60, 7.4], [80, -9.9, 63.8, 4.6], [82.5, -10, 65, .5]] }
JUNTAS = {'Index': [76, 103, 121], 'Middle': [80, 110, 130], 'Ring': [76, 104, 122], 'Pinky': [68, 89, 102], 'Thumb': [18, 44, 63]}
def tom(c, *_):
    """A pele da folha das mãos é mais corada que a do rosto."""
    k = sm(c[..., 0], .5, .62) * sm(c[..., 0] - c[..., 2], .08, .18); return c * (1 - k)[..., None] + np.clip(c * [.965, 1.075, 1.21], 0, .97) * k[..., None]
def faz():
    b = 1; cima, baixo = (0, 1, 0), (0, -1, 0)
    luva = lambda y0: [ret(0, y0, 480, 480)]
    vd = Vista('maos', (480, 30, 740, 380), dorso, cima, tira=[ret(480, 318, 740, 380)] * 0, come=3); vp = Vista('maos', (100, 30, 400, 400), palma, baixo, come=3)
    for l, s in ((1, 'E'), (-1, 'D')):
        H = ('Left' if l > 0 else 'Right') + 'Hand'
        # palma: anéis do pulso aos nós dos dedos [a, c mín, c máx, dorso, palma]
        K = np.array([[-7, -17, 17, 14, -14], [0, -18, 18, 14, -14.5], [8, -21, 21, 14, -16], [20, -27, 25, 14, -18], [34, -32, 29, 13.5, -18], [48, -36, 31, 13, -16.5], [60, -39.5, 33, 12.5, -14], [70, -41, 34, 11.5, -11.5], [76, -38, 31, 9, -9]], float); th = np.linspace(0, 2 * np.pi, 21); R = []
        for a, c0, c1, t, p in K: cs, sn = np.cos(th), np.sin(th); cs, sn = np.sign(cs) * np.abs(cs) ** .75, np.sign(sn) * np.abs(sn) ** .75; c = (c0 + c1) / 2 + cs * (c1 - c0) / 2; q = (c - 2) / 38; R.append(np.stack([a - 5 * q * q * (a > 50) + 0 * c, np.where(sn > 0, sn * t, -sn * p) - 3.5 * q * q * (a > 20), c], 1))
        R = np.array(R); m = R[-1].mean(0); R = np.concatenate([R, (m + (R[-1:] - m) * .1)]); A = R[..., 0]
        W = {H: np.ones(R.shape[:2])}; nos = {'Index': 26, 'Middle': 2, 'Ring': -21, 'Pinky': -38}
        k = sm(A, 62, 82) * .55; W[H] = W[H] - k; tot = sum(np.exp(-((R[..., 2] - c) / 9) ** 2) for c in nos.values()) + 1e-9
        for n, c in nos.items(): W[f'{H}{n}1'] = k * np.exp(-((R[..., 2] - c) / 9) ** 2) / tot
        pol = sm(R[..., 2], 12, 30) * sm(A, 2, 16) * (1 - sm(A, 36, 60)) * .5; W = {n: w * (1 - pol) for n, w in W.items()}; W[f'{H}Thumb1'] = pol
        tP = [ret(480, 30, 740, 170)]; malha('palma' + s, R, W, [Vista('maos', (540, 30, 730, 345), dorso, cima, tira=[ret(480, 30, 740, 172), [(540, 172), (566, 196), (540, 300)], [(708, 172), (735, 172), (735, 340), (696, 340)]], come=2), Vista('maos', (100, 30, 330, 345), palma, baixo, tira=[ret(100, 30, 400, 176), [(330, 176), (312, 250), (312, 345), (400, 345)]], come=2)], dens=1.9, volta=True, pose='mao' + s, grupo='couro')
        # placa do dorso
        P = np.array([[[a, h - 2.4 * ((c - 1) / 27) ** 2 * (1 if h > 13 else .4), c] for c in np.linspace(c0, c1, 7)] for a, c0, c1, h in [(8, -21, 23, 12.5), (8.6, -21.5, 23.5, 17.6), (22, -26, 26, 18.2), (40, -32, 29, 18), (59, -37, 31, 16.4), (62.5, -37.5, 31.5, 15.6), (63.5, -37.5, 31.5, 10)]]); P[:, [0, -1], 1] -= 5
        vc = Vista('maos', (560, 210, 715, 340), dorso, cima, so=[[(588, 214), (702, 214), (712, 224), (700, 340), (580, 340), (564, 226)]], come=0); malha('placa' + s, P, {H: 1.}, [vc], dens=2.2, fora=None, pose='mao' + s, grupo='couro'); m = MALHAS[-1]
        if m['N'][..., 1].mean() < 0: m['N'] *= -1; m['vira'] ^= True
        for n, D in DEDOS.items():
            D = np.array(D, float); i = np.linspace(0, len(D) - 1, 15); D = np.stack([np.interp(i, np.arange(len(D)), D[:, k]) for k in range(4)], 1); t = np.gradient(D[:, :3], axis=0); t /= np.linalg.norm(t, axis=1, keepdims=True); up = np.array([.25, .85, .5]) if n == 'Thumb' else np.array([0, 1., 0]); U = np.cross(up, t); U /= np.linalg.norm(U, axis=1, keepdims=True); Wd = np.cross(t, U); a = np.linspace(0, 2 * np.pi, 11); r = D[:, 3]; luva_ = (1 + .09 * (1 - sm(D[:, 0], 92 if n != 'Thumb' else 52, 94 if n != 'Thumb' else 54)))
            P = D[:, None, :3] + U[:, None] * (np.cos(a) * 1.0 * (r * luva_)[:, None])[..., None] + Wd[:, None] * (np.sin(a) * .93 * (r * luva_)[:, None])[..., None]; A = np.broadcast_to(D[:, :1], P.shape[:2]); j = JUNTAS[n]; g = 6; k1, k2, k3 = [sm(A, x - g, x + g) for x in j]; k1 = k1 if n != 'Thumb' else np.maximum(k1, .35); W = {H: 1 - k1, f'{H}{n}1': k1 - k2, f'{H}{n}2': k2 - k3, f'{H}{n}3': k3}
            vx = [Vista('maos', (480, 30, 740, 320), dorso, cima if n != 'Thumb' else (.25, .8, .45), come=3), Vista('maos', (80, 30, 400, 320), (lambda a, b, c: (262 + (c - 2) / KM * 1.0, 345 - a / KM)), baixo if n != 'Thumb' else (-.25, -.8, -.45), come=3)]
            malha('dedo' + n + s, P, W, vx, mexe=tom, dens=2.0, volta=True, pose='mao' + s, grupo='pele')
