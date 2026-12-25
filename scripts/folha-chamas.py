"""Pintura do Guerreiro das Chamas: tira da folha de três vistas o desenho de cada parte do corpo, e do estudo de cabeça o do elmo, da nuca e do fogo, e guarda tudo num atlas.
Cada pixel vira calor (vermelho: da brasa ao amarelo-claro), tom (verde, em escala logarítmica) e couro (azul); o resto é rocha. As cores do jogo continuam livres.
Uso: FOLHA=/tmp/faces.json node scripts/montar-chamas.mjs && python3 scripts/folha-chamas.py /tmp/faces.json && node scripts/montar-chamas.mjs
Precisa de Pillow e numpy. Saída: assets/personagem/folhas/chamas.webp e chamas.json."""
import json, os, sys
import numpy as np
from PIL import Image, ImageFilter
from folha_comum import D, Folha, cresce, prateleiras, tapa, triangulo
dados = json.load(open(sys.argv[1])); faces, MEIO, COSTAS, E = dados['faces'], dados['MEIO'], dados['COSTAS'], dados['E']; partes = sorted({f[0] for f in faces} - {'-'}); num = {p: i + 1 for i, p in enumerate(partes)}
V = np.array([f[1:] for f in faces], np.float32).reshape(-1, 3, 3); dono = np.array([num.get(f[0], 99) for f in faces], np.uint8)
VISTA = {'F': (lambda x, p: x + MEIO, lambda x, p: p), 'T': (lambda x, p: COSTAS - x, lambda x, p: -p), 'E': (lambda x, p: p, lambda x, p: -x)}
def desvio(v, y, p): # a câmera da folha olha um pouco de cima: ver `desvio` em corpo-chamas.mjs
    k = np.clip((y - 930) / 120, 0, 1); k = k * k * (3 - 2 * k); return k * (-(p - 896) * .105 if v == 'F' else -(1092 - p) * .095 if v == 'T' else 0)
CORPO = {v: (1, 0, 1, 0) for v in 'FTE'} # coluna da folha = a · coluna do corpo + b; linha = c · linha do corpo + d
ESTUDO = {'F': (E, 240 - MEIO * E, E, 390 - 94 * E), 'T': (E, 620 - COSTAS * E, E, 390 - 94 * E), 'E': (E, 1609 - 945 * E, E, 390 - 94 * E)} # os mesmos números de `hq` em corpo-chamas.mjs
CABECA = {'cabeca', 'nuca', 'fogo', 'pescoco'}; ESCALA = {'cabeca': 3.1, 'fogo': 2.4, 'nuca': 2, 'pescoco': 1.6}
SO_BRASA = {'fogo', 'fogobracoD', 'fogomaoE', 'maoE', 'maoD', 'antebracoD', 'cranio'} # o que ficou escondido nestas partes também é lava; nas outras, é rocha apagada

def quem(o, v):
    """De cada pixel da vista, a parte do corpo que está na frente (0 = nada, 99 = o que não é pintado)."""
    K, A, L, (ma, mb, mc, md) = o.K, o.A, o.L, o.mapa[v]; z = np.full((A, L), 1e9, np.float32); q = np.zeros((A, L), np.uint8); fx, fz = VISTA[v]
    for t, n in zip(V, dono):
        X = (fx(t[:, 0], t[:, 2]) * ma + mb) * K; Y = ((t[:, 1] + desvio(v, t[:, 1], t[:, 2])) * mc + md) * K; Z = fz(t[:, 0], t[:, 2]); r = triangulo(X, Y, L, A)
        if not r: continue
        onde, m, a, b = r; prof = Z[0] + a * (Z[1] - Z[0]) + b * (Z[2] - Z[0]); s = z[onde]; m &= prof < s; s[m] = prof[m]; q[onde][m] = n
    return q

# ---------- de cor para matéria ----------
lin = lambda c: np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
ROCHA, COURO, ENERGIA = [lin(np.array(c, np.float32) / 255) for c in ((88, 81, 80), (112, 74, 54), (255, 122, 30))]; PESO = np.array([.2126, .7152, .0722], np.float32)
PUXA = ((ENERGIA - ENERGIA.min()) / (ENERGIA.max() - ENERGIA.min())) ** .3
def brasa(h): # a mesma conta está no material (materiais.js, BRASEIRO)
    h = np.asarray(h, np.float32)[..., None]; return np.minimum(1, 2.2 * h ** 1.7) * ENERGIA ** np.maximum(.05, 1.2 - np.clip(h * 2 - 1, 0, 1) * (.95 + .75 * PUXA))
def tabela(H=np.linspace(0, 1, 41), B=np.array([0, .25, .5, .75, 1])):
    """Para cada cor (33³), o calor e o couro que, com o melhor tom, chegam mais perto dela."""
    T = np.linspace(-3, 3, 31); base = ROCHA * (1 - B)[:, None] + COURO * B[:, None]
    c = (base[None, :, None] * 2 ** T[None, None, :, None] + brasa(H)[:, None, None]).reshape(-1, 3).clip(0, 1) ** (1 / 2.2); hb = np.stack(np.meshgrid(H, B, T, indexing='ij'), -1).reshape(-1, 3)
    pena = .0008 * hb[:, 0] + .0004 * hb[:, 1] + .0004 * np.abs(hb[:, 2]) * (hb[:, 0] > .4); g = np.linspace(0, 1, 33); cor = np.stack(np.meshgrid(g, g, g, indexing='ij'), -1).reshape(-1, 3); alvo = lin(cor) ** (1 / 2.2); sai = np.zeros((len(cor), 2), np.float32)
    for i in range(0, len(cor), 512): d = ((alvo[i:i + 512, None] - c[None]) ** 2).sum(-1) + pena; sai[i:i + 512] = hb[d.argmin(1), :2]
    return sai.reshape(33, 33, 33, 2)
TAB, TAB_FOGO = tabela(), tabela(np.linspace(.32, 1, 35), np.zeros(1)) # numa labareda não há couro: o salmão das pontas é brasa com um véu claro
FOGO = {'fogo', 'fogobracoD', 'fogomaoE'}
def materia(c, TAB=TAB):
    c = np.clip(c, 0, 1); f = c * 32; i = np.minimum(f.astype(int), 31); t = f - i; hb = 0
    for k in range(8): d = np.array([k >> 2 & 1, k >> 1 & 1, k & 1]); w = np.prod(np.where(d, t, 1 - t), -1); j = i + d; hb = hb + TAB[j[..., 0], j[..., 1], j[..., 2]] * w[..., None]
    h, b = hb[..., 0], hb[..., 1]; resto = np.maximum(lin(c) - brasa(h), 0) @ PESO; base = (ROCHA * (1 - b)[..., None] + COURO * b[..., None]) @ PESO; tom = np.log2(np.maximum(resto, 1e-3) / base)
    return np.stack([h, np.clip(tom / 6 + .5, 0, 1), b], -1)

lista = []
for o in (Folha('chamas-vistas.webp', CORPO, set(partes) - CABECA), Folha('chamas-cabeca.webp', ESTUDO, CABECA)):
    claro = o.F.min(2) > .9; o.fundo |= cresce(claro & ~cresce(~claro, 2), 3) # furos do pano e vãos dos dedos também são fundo
    for v, (ma, mb, mc, md) in o.mapa.items():
        q, K = quem(o, v), o.K
        for p in sorted(o.partes):
            if v == 'E' and p[-1] == 'D': continue # do lado direito não há folha: o corpo repete o esquerdo
            P = V[dono == num[p]].reshape(-1, 3); X = VISTA[v][0](P[:, 0], P[:, 2]) * ma + mb; Y = (P[:, 1] + desvio(v, P[:, 1], P[:, 2])) * mc + md; m = 4 * ma
            x0, x1, y0, y1 = [max(0, int(round(k * K))) for k in (X.min() - m, X.max() + m, Y.min() - m, Y.max() + m)]; fogo = p[:4] == 'fogo'; corte = lambda k: k[y0:y1, x0:x1]
            vis = (q == num[p]) & ~cresce(o.fundo, 3 if fogo else 4) & ~cresce((q != num[p]) & (q > 0), 2)
            if fogo: vis &= ~cresce((o.F.max(2) < .55) | (o.F[..., 0] - o.F[..., 2] < .18), 3) # o que é pedra na folha não pinta o fogo
            else: vis &= ~(o.escuro & cresce(o.fundo | ((q != num[p]) & (q > 0)), 7 if ma == 1 else 12)) # o contorno a tinta fica de fora: no jogo ele é geometria
            if corte(vis).sum() < 260: continue
            c = tapa(corte(o.F).copy(), corte(vis)); perto = corte(cresce(vis, 14 if ma == 1 else 24)).astype(np.float32); e = ESCALA.get(p, 1.288); w, h = round(c.shape[1] / K / ma * e), round(c.shape[0] / K / mc * e)
            im = Image.fromarray((np.clip(c, 0, 1) * 255).astype(np.uint8)).resize((w, h), Image.LANCZOS); im = im.filter(ImageFilter.UnsharpMask(1.1, 45, 0)); n = np.asarray(im).astype(np.float32) / 255
            if p not in SO_BRASA: k = np.asarray(Image.fromarray((perto * 255).astype(np.uint8)).resize((w, h), Image.BILINEAR)).astype(np.float32)[..., None] / 255; n = np.concatenate([n, k], -1)
            else: n = np.concatenate([n, np.ones_like(n[..., :1])], -1)
            lista.append((h, w, p, v, (x0 / K - mb) / ma, (y0 / K - md) / mc, e, n))

W = 1536; H, pecas = prateleiras(lista, W); at = np.zeros((H, W, 3), np.float32) + [0, .5, 0]; ver = np.zeros((H, W, 3), np.float32)
for h, w, p, v, x0, y0, e, im in lista:
    _, _, _, u, t, _, _ = pecas[p][v]; m = materia(im[..., :3], TAB_FOGO if p in FOGO else TAB); k = im[..., 3]; m[..., 0] *= k; m[..., 1] = np.minimum(m[..., 1], .5 + k * .5); at[t:t + h, u:u + w] = m
    ver[t:t + h, u:u + w] = (((ROCHA * (1 - m[..., 2:]) + COURO * m[..., 2:]) * 2 ** ((m[..., 1:2] - .5) * 6) + brasa(m[..., 0])).clip(0, 1)) ** (1 / 2.2)
Image.fromarray((at * 255).round().astype(np.uint8)).save(D + 'chamas.webp', quality=88, method=6); json.dump({'tamanho': [W, H], 'pecas': pecas}, open(D + 'chamas.json', 'w'))
if len(sys.argv) > 2: Image.fromarray((ver * 255).astype(np.uint8)).save(sys.argv[2])
print('atlas', W, H, os.path.getsize(D + 'chamas.webp') // 1024, 'KB', {p: ''.join(q) for p, q in pecas.items()})
