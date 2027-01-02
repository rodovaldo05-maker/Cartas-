"""Escultor do Byakuro: cada parte é uma malha em grade (linhas × colunas) em pixels da folha [d, y, p] e a pintura dela é assada das folhas de referência,
misturando as vistas pela direção da pele. d = distância do eixo (positivo = lado esquerdo dele), y = altura na folha, p = profundidade (menor = mais à frente)."""
import os, hashlib
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')); PASTA = RAIZ + '/assets/personagem/folhas/byakuro-'
GUARDA = RAIZ + '/node_modules/.cache/byakuro/'; os.makedirs(GUARDA, exist_ok=True)
def sm(x, a, b): t = np.clip((np.asarray(x, float) - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def tab(l, x, k=1):
    """Curva suave (Hermite monótona) pelos pontos da tabela: coluna 0 é a entrada, k é a saída."""
    l = np.asarray(l, float); X, Y = l[:, 0], l[:, k]; h = np.diff(X); d = np.diff(Y) / h; m = np.zeros(len(X)); m[0], m[-1] = d[0], d[-1]
    for i in range(1, len(X) - 1):
        if d[i - 1] * d[i] > 0: w1, w2 = 2 * h[i] + h[i - 1], h[i] + 2 * h[i - 1]; m[i] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i])
    x = np.clip(np.asarray(x, float), X[0], X[-1]); i = np.clip(np.searchsorted(X, x, 'right') - 1, 0, len(h) - 1); t = (x - X[i]) / h[i]
    return (1 + 2 * t) * (1 - t) ** 2 * Y[i] + t * (1 - t) ** 2 * h[i] * m[i] + t * t * (3 - 2 * t) * Y[i + 1] + t * t * (t - 1) * h[i] * m[i + 1]
def curva(pts, n):
    """n pontos igualmente espaçados numa Catmull-Rom pelos pontos."""
    P = np.asarray(pts, float); P = np.vstack([2 * P[0] - P[1], P, 2 * P[-1] - P[-2]]); L = []
    for i in range(1, len(P) - 2):
        t = np.linspace(0, 1, 24, endpoint=i == len(P) - 3)[:, None]; a, b, c, d = P[i - 1:i + 3]
        L.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t ** 2 + (3 * b - a - 3 * c + d) * t ** 3))
    L = np.vstack(L); s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(L[:, :3], axis=0), axis=1))]; x = np.linspace(0, s[-1], n)
    return np.stack([np.interp(x, s, L[:, k]) for k in range(L.shape[1])], 1)

# ---------- folhas ----------
def cresce(m, r):
    """Cresce (r > 0) ou encolhe (r < 0) a máscara."""
    im = Image.fromarray((m * 255).astype(np.uint8)); f = ImageFilter.MaxFilter if r > 0 else ImageFilter.MinFilter
    for _ in range(abs(r) // 3): im = im.filter(f(7))
    if abs(r) % 3: im = im.filter(f(2 * (abs(r) % 3) + 1))
    return np.asarray(im) > 127
def enche(img, m):
    """Preenche o que está fora da máscara com a cor vizinha (pirâmide)."""
    pil = [((img * m[..., None]).astype(np.float32), m.astype(np.float32))]
    while min(pil[-1][0].shape[:2]) > 1:
        c, w = pil[-1]; h, l = (c.shape[0] + 1) // 2 * 2, (c.shape[1] + 1) // 2 * 2; c = np.pad(c, ((0, h - c.shape[0]), (0, l - c.shape[1]), (0, 0))); w = np.pad(w, ((0, h - w.shape[0]), (0, l - w.shape[1])))
        c = c[::2, ::2] + c[1::2, ::2] + c[::2, 1::2] + c[1::2, 1::2]; w = w[::2, ::2] + w[1::2, ::2] + w[::2, 1::2] + w[1::2, 1::2]; k = np.minimum(1, 1 / np.maximum(w, 1e-6)); pil.append((c * k[..., None], np.minimum(1, w)))
    f = pil[-1][0] / np.maximum(pil[-1][1], 1e-6)[..., None]
    for c, w in pil[-2::-1]: f = np.stack([np.asarray(Image.fromarray(f[..., k]).resize((f.shape[1] * 2, f.shape[0] * 2), Image.BILINEAR)) for k in range(3)], 2)[:c.shape[0], :c.shape[1]]; f = c + f * (1 - w)[..., None]
    return f
_folha = {}
def folha(nome):
    if nome not in _folha: im = Image.open(PASTA + nome + '.webp').convert('RGB'); _folha[nome] = (np.asarray(im, np.float32) / 255, im.width / 2000)
    return _folha[nome]
def fundo(nome):
    """Máscara do fundo branco da folha, a partir das bordas."""
    arq = GUARDA + 'fundo-' + nome + '.npy'
    if os.path.exists(arq): return np.load(arq)
    a = folha(nome)[0]; L = Image.fromarray((((a.min(2) > .9) & (a.max(2) - a.min(2) < .03)) * 200).astype(np.uint8)).copy(); w, h = L.size
    for x, y in [(1, 1), (w - 2, 1), (1, h - 2), (w - 2, h - 2)] + [(x, y) for x in range(5, w, w // 40) for y in (1, h - 2)]:
        if L.getpixel((x, y)) == 200: ImageDraw.floodfill(L, (x, y), 90)
    m = np.asarray(L) == 90; np.save(arq, m); return m
class Vista:
    """Um pedaço de folha com o que não serve tapado. caixa e polígonos em coordenadas de 2000 px de largura; em(d, y, p) → (coluna, linha); n: para onde a pele tem de olhar."""
    def __init__(s, nome, caixa, em, n, tira=(), so=None, come=4, cores=None):
        s.em, s.n = em, np.array(n, float) / np.linalg.norm(n); a, k = folha(nome); s.k = k; x0, y0, x1, y1 = [int(round(v * k)) for v in caixa]; x0, y0 = max(0, x0), max(0, y0); s.o = (x0, y0)
        arq = GUARDA + hashlib.md5(repr((nome, caixa, tira, so, come, cores and cores.__name__, os.path.getmtime(PASTA + nome + '.webp'))).encode()).hexdigest() + '.npy'
        if os.path.exists(arq) and not cores: s.img = np.load(arq).astype(np.float32) / 255; return
        c = a[y0:y1, x0:x1]; m = ~fundo(nome)[y0:y1, x0:x1]; im = Image.new('L', (c.shape[1], c.shape[0]), 255 if so is None else 0); d = ImageDraw.Draw(im); q = lambda l: [((x * k - x0), (y * k - y0)) for x, y in l]
        for l in so or (): d.polygon(q(l), fill=255)
        for l in tira: d.polygon(q(l), fill=0)
        m = cresce(m, -come) & (np.asarray(im) > 127)
        if cores: m &= cores(c)
        s.img = enche(c, m); np.save(arq, (s.img * 255).clip(0, 255).astype(np.uint8))
    def le(s, P):
        x, y = s.em(P[..., 0], P[..., 1], P[..., 2]); x = np.clip(x * s.k - s.o[0] - .5, 0, s.img.shape[1] - 1.001); y = np.clip(y * s.k - s.o[1] - .5, 0, s.img.shape[0] - 1.001)
        i, j = x.astype(int), y.astype(int); fx, fy = (x - i)[..., None], (y - j)[..., None]; I = s.img; i1, j1 = np.minimum(i + 1, I.shape[1] - 1), np.minimum(j + 1, I.shape[0] - 1)
        return (I[j, i] * (1 - fx) + I[j, i1] * fx) * (1 - fy) + (I[j1, i] * (1 - fx) + I[j1, i1] * fx) * fy
def ret(x0, y0, x1, y1): return [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]

# ---------- malhas ----------
MALHAS = []
def normais(P, volta):
    du = (np.roll(P, -1, 1) - np.roll(P, 1, 1)) if volta else np.gradient(P, axis=1)
    if volta: Q = P[:, :-1]; du = np.roll(Q, -1, 1) - np.roll(Q, 1, 1); du = np.concatenate([du, du[:, :1]], 1)
    dv = np.gradient(P, axis=0); n = np.cross(du, dv); l = np.linalg.norm(n, axis=2, keepdims=True); n = n / np.maximum(l, 1e-9)
    for i in (0, -1): # pontas fechadas num ponto: a normal da linha vizinha
        ruim = l[i, :, 0] < 1e-6
        if ruim.any(): n[i, ruim] = n[1 if i == 0 else -2].mean(0) / max(1e-6, np.linalg.norm(n[1 if i == 0 else -2].mean(0)))
    return n
def malha(nome, P, pesos, vistas=None, dens=1., volta=False, fora=None, slot='corpo', opcao='corpo', zona='Pintura', cor=None, pintor=None, uv_de=None, uv=None, tamanho=None, afia=6, forca=None, dois=False, teto=None, mexe=None, pose='folha', nitido=None, grupo=None):
    """P: [linhas, colunas, 3]. pesos(P) → {osso: peso}. fora: +1/-1 (sentido da normal) ou None (para fora do eixo da malha). pintor(P, N, U, V) → cor, em vez das vistas. uv_de/uv: usa a pintura de outra malha."""
    P = np.asarray(P, float)
    if volta and np.abs(P[:, 0] - P[:, -1]).max() > 1e-6: P = np.concatenate([P, P[:, :1]], 1)
    N = normais(P, volta)
    if fora is None: c = P.mean(1, keepdims=True); fora = 1 if ((P - c) * N).sum() > 0 else -1
    N = N * fora; W = pesos(P) if callable(pesos) else pesos; W = {k: np.broadcast_to(np.asarray(v, float), P.shape[:2]) for k, v in W.items()}
    m = dict(nome=nome, P=P, N=N, W=W, vistas=vistas, slot=slot, opcao=opcao, zona=zona, cor=cor, pintor=pintor, uv_de=uv_de, uv=uv, afia=afia, forca=forca, vira=fora < 0, dois=dois, mexe=mexe, pose=pose, nitido=nitido, grupo=grupo or nome)
    if uv_de is None:
        if tamanho is None: lu = np.linalg.norm(np.diff(P, axis=1), axis=2).sum(1).max(); lv = np.linalg.norm(np.diff(P, axis=0), axis=2).sum(0).max(); tamanho = (lu * dens, lv * dens)
        w, h = [int(np.ceil(max(4, v))) for v in tamanho]; m['tam'] = (min(w, 2040), min(h, 2040))
    MALHAS.append(m); return m
def espelha(pts): return [[-d, *r] for d, *r in pts]

def grade(A, h, w):
    """Valor da grade em h × w pontos (bilinear)."""
    v, u = np.linspace(0, A.shape[0] - 1, h), np.linspace(0, A.shape[1] - 1, w); i, j = np.minimum(v.astype(int), A.shape[0] - 2), np.minimum(u.astype(int), A.shape[1] - 2); f, g = (v - i)[:, None, None], (u - j)[None, :, None]
    return (A[i][:, j] * (1 - g) + A[i][:, j + 1] * g) * (1 - f) + (A[i + 1][:, j] * (1 - g) + A[i + 1][:, j + 1] * g) * f
def assa(m):
    w, h = [2 * v for v in m['tam']]; P, N = grade(m['P'], h, w), grade(m['N'], h, w); N /= np.maximum(np.linalg.norm(N, axis=2, keepdims=True), 1e-9); U, V = np.meshgrid(np.linspace(0, 1, w), np.linspace(0, 1, h))
    if m['pintor']: c = m['pintor'](P, N, U, V)
    else:
        s, t = 0, 1e-9
        for k, v in enumerate(m['vistas']):
            b = 1.
            while isinstance(v, tuple): b *= v[1]; v = v[0]
            q = np.clip((N @ v.n) + .12, 0, None) ** m['afia'] * b + 1e-7
            if m['forca']: q = q * m['forca'](k, P, N)
            s = s + v.le(P) * q[..., None]; t = t + q
        c = s / t[..., None]
    if m['mexe']: c = m['mexe'](c, P, N, U, V)
    c = np.clip(np.nan_to_num(c), 0, 1); return ((c[::2, ::2] + c[1::2, ::2] + c[::2, 1::2] + c[1::2, 1::2]) / 4).astype(np.float32)
def _assa(i): return assa(MALHAS[i]) if MALHAS[i]['uv_de'] is None else None
def arruma(larg=2048, folga=3):
    """Põe as pinturas no atlas, em prateleiras; devolve a imagem e a uv de cada malha."""
    L = sorted([m for m in MALHAS if m['uv_de'] is None], key=lambda m: -m['tam'][1]); ceu = np.zeros(larg, int) # encaixa cada pintura no vão mais alto (linha do céu)
    for m in L:
        w, h = m['tam'][0] + 2 * folga, m['tam'][1] + 2 * folga; J = np.lib.stride_tricks.sliding_window_view(ceu, w)[::2].max(1); i = int(J.argmin()); m['lugar'] = (2 * i + folga, int(J[i]) + folga); ceu[2 * i:2 * i + w] = J[i] + h
    H = int(ceu.max()); print('pintura:', ' '.join(f"{m['nome']} {m['tam'][0]}x{m['tam'][1]}" for m in sorted(L, key=lambda m: -m['tam'][0] * m['tam'][1])[:14])); A = np.zeros((H, larg, 3), np.float32); A[:] = .12
    from multiprocessing import Pool
    with Pool(4) as p: prontas = p.map(_assa, range(len(MALHAS)), chunksize=2)
    for m in L:
        c = prontas[next(i for i, o in enumerate(MALHAS) if o is m)]; w, h = m['tam']; X, Y = m['lugar']; A[Y - folga:Y + h + folga, X - folga:X + w + folga] = np.pad(c, ((folga, folga), (folga, folga), (0, 0)), 'edge')
    for m in L: # uv por vértice
        w, h = m['tam']; X, Y = m['lugar']; nv, nu = m['P'].shape[:2]; u, v = np.meshgrid(np.linspace(0, 1, nu), np.linspace(0, 1, nv)); m['UV'] = np.stack([(X + .5 + u * (w - 1)) / larg, (Y + .5 + v * (h - 1)) / H], 2)
    nomes = {m['nome']: m for m in L}
    for m in MALHAS:
        if m['uv_de'] is not None:
            o = nomes[m['uv_de']]; w, h = o['tam']; X, Y = o['lugar']; q = np.clip(m['uv'], 0, 1); m['UV'] = np.stack([(X + .5 + q[..., 0] * (w - 1)) / larg, (Y + .5 + q[..., 1] * (h - 1)) / H], 2)
    return A
