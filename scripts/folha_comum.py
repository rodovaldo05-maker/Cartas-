"""Ferramentas em comum das pinturas tiradas das folhas de referência (folha-septico.py, folha-chamas.py): recorte do fundo, preenchimento do que ficou escondido e montagem do atlas. Precisa de Pillow e numpy."""
import os
import numpy as np
from PIL import Image
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../assets/personagem/folhas/')

class Folha:
    """Folha de referência: a imagem, o que nela é fundo (o cinza-claro ligado à borda) e onde cai cada ponto do corpo."""
    def __init__(s, nome, mapa, partes, limiar=.6):
        im = Image.open(D + nome).convert('RGB'); s.K = im.width / 2000; s.F = F = np.asarray(im).astype(np.float32) / 255; s.A, s.L = A, L = F.shape[:2]; s.mapa, s.partes = mapa, partes
        luz = F @ np.array([.3, .59, .11], np.float32); cand = (luz > limiar) & (F.max(2) - F.min(2) < .13); fundo = np.zeros((A, L), bool); fundo[0] = cand[0]; fundo[-1] = cand[-1]; fundo[:, 0] |= cand[:, 0]; fundo[:, -1] |= cand[:, -1]
        while True:
            n = fundo.sum()
            for y in range(1, A): fundo[y] |= fundo[y - 1] & cand[y]
            for y in range(A - 2, -1, -1): fundo[y] |= fundo[y + 1] & cand[y]
            for x in range(1, L): fundo[:, x] |= fundo[:, x - 1] & cand[:, x]
            for x in range(L - 2, -1, -1): fundo[:, x] |= fundo[:, x + 1] & cand[:, x]
            if fundo.sum() == n: break
        s.fundo, s.escuro = fundo, luz < .2

def cresce(m, r):
    for _ in range(r):
        n = m.copy(); n[1:] |= m[:-1]; n[:-1] |= m[1:]; n[:, 1:] |= m[:, :-1]; n[:, :-1] |= m[:, 1:]; m = n
    return m

def tapa(c, m):
    """Preenche o que ficou fora da máscara: perto, a cor do vizinho; longe, uma mistura cada vez mais larga."""
    c = c * m[..., None]; m = m.astype(np.float32)
    for _ in range(5):
        s, w = np.zeros_like(c), np.zeros_like(m)
        for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)): s += np.roll(c * m[..., None], (dy, dx), (0, 1)); w += np.roll(m, (dy, dx), (0, 1))
        n = (m < .5) & (w > 0); c[n] = s[n] / w[n][:, None]; m[n] = 1
    niveis = [(c * m[..., None], m)]
    while min(niveis[-1][1].shape) > 2:
        a, w = niveis[-1]; h, l = w.shape; a = np.pad(a, ((0, h % 2), (0, l % 2), (0, 0))); w = np.pad(w, ((0, h % 2), (0, l % 2)))
        niveis.append((a[::2, ::2] + a[1::2, ::2] + a[::2, 1::2] + a[1::2, 1::2], w[::2, ::2] + w[1::2, ::2] + w[::2, 1::2] + w[1::2, 1::2]))
    a, w = niveis[-1]; g = a.sum((0, 1), keepdims=True) / max(w.sum(), 1e-6) * np.ones_like(a)
    for a, w in reversed(niveis):
        h, l = w.shape; u = np.asarray([np.asarray(Image.fromarray(g[..., i]).resize((l, h), Image.BILINEAR)) for i in range(3)]).transpose(1, 2, 0); k = np.clip(w, 0, 1)[..., None]; g = u * (1 - k) + np.where(w[..., None] > 0, a / np.maximum(w[..., None], 1e-6), 0) * k
    return g

def triangulo(X, Y, L, A):
    """Pixels de um triângulo: devolve as faixas de linha e coluna, a máscara e os pesos de cada canto (ou None quando ele não aparece)."""
    x0, x1, y0, y1 = int(max(0, X.min())), int(min(L - 1, X.max() + 1)), int(max(0, Y.min())), int(min(A - 1, Y.max() + 1))
    d = (X[1] - X[0]) * (Y[2] - Y[0]) - (X[2] - X[0]) * (Y[1] - Y[0])
    if x1 < x0 or y1 < y0 or abs(d) < 1e-4: return None
    gy, gx = np.mgrid[y0:y1 + 1, x0:x1 + 1]; a = ((gx - X[0]) * (Y[2] - Y[0]) - (X[2] - X[0]) * (gy - Y[0])) / d; b = ((X[1] - X[0]) * (gy - Y[0]) - (gx - X[0]) * (Y[1] - Y[0])) / d
    return np.s_[y0:y1 + 1, x0:x1 + 1], (a >= -.01) & (b >= -.01) & (a + b <= 1.01), a, b

def prateleiras(lista, W):
    """Arruma os recortes (altura, largura, parte, vista, x0, y0, escala, imagem) em fileiras. Devolve a altura do atlas e, por parte e vista, [x0, y0, escala, u, v, largura, altura]."""
    pecas, prat, topo = {}, [], 0; lista.sort(key=lambda k: -k[0])
    for h, w, p, v, x0, y0, e, im in lista:
        s = next((s for s in prat if s[1] + w + 2 <= W and h <= s[2]), None)
        if not s: s = [topo, 0, h]; prat.append(s); topo += h + 2
        pecas.setdefault(p, {})[v] = [round(x0, 2), round(y0, 2), e, s[1], s[0], w, h]; s[1] += w + 2
    return (topo + 3) // 4 * 4, pecas
