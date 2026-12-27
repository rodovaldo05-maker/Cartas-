"""Pintura do Espantalho das Cinzas e do gato dele: tira das folhas de referência o desenho de cada parte do corpo e guarda tudo num atlas.
Cada pixel vira calor (vermelho: da brasa ao amarelo-claro), tom (verde, em escala logarítmica), madeira (azul) e palha (alfa: de 0,5, nenhuma, a 1); o resto é estopa preta. As cores do jogo continuam livres.
Uso: FOLHA=/tmp/f.json node scripts/montar-espantalho.mjs && python3 scripts/folha-espantalho.py espantalho /tmp/f.json && node scripts/montar-espantalho.mjs   (o gato: o mesmo, com `gato` e montar-gato.mjs)
Precisa de Pillow e numpy. Saída: assets/personagem/folhas/espantalho.webp e .json (ou gato.webp e .json)."""
import json, os, sys
from multiprocessing import Pool
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from folha_comum import D, Folha, cresce, prateleiras, tapa, triangulo
quem_ = sys.argv[1]; dado = json.load(open(sys.argv[2])); faces = [f for f, t in zip(dado['faces'], dado['tags']) if t != 'bigode']; partes = sorted({f[0] for f in faces} - {'-'}); num = {p: i + 1 for i, p in enumerate(partes)}
V = np.array([f[1:] for f in faces], np.float32).reshape(-1, 3, 3); dono = np.array([num.get(f[0], 255) for f in faces], np.uint8)
suave = lambda x, a, b: (lambda k: k * k * (3 - 2 * k))(np.clip((x - a) / (b - a), 0, 1))
FUNDO_Z = {'F': lambda d, p: p, 'T': lambda d, p: -p, 'E': lambda d, p: -d}
# para cada folha e vista: coluna e linha (em 2000 px de largura) de um ponto [d, y, p]. As mesmas contas estão em corpo-espantalho.mjs e corpo-gato.mjs
if quem_ == 'espantalho':
    E, EP, MEIO, COSTAS = 1.33, 1.39, 427, 1576; CABECA = {'rosto', 'queixo', 'nuca', 'copa', 'faixa', 'chifres'}
    FOLHAS = [('espantalho-vistas.webp', set(partes) - CABECA - {'aba', 'topo', 'arma', 'coldre'}, {
        'F': lambda d, y, p: (d + MEIO, y - suave(y, 930, 1050) * (p - 900) * .09), 'T': lambda d, y, p: (COSTAS - d, y - suave(y, 930, 1050) * (1095 - p) * .1), 'E': lambda d, y, p: (p, y)}),
      ('espantalho-cabeca.webp', CABECA, {
        'F': lambda d, y, p: (d * E + 238, 330 + (y - 184) * E), 'T': lambda d, y, p: (622 - d * E, 330 + (y - 184) * E), 'E': lambda d, y, p: (1755 + (p - 996) * EP, 328 + (y - 184) * np.where(y > 184, 1.46, 1.35))}), ('revolver-vistas.webp', set(), {})]
    FORA = {'T': {'capa'}} # nas costas da folha a capa não foi desenhada
    # pedaços tirados direto da folha: parte, vista, folha, retângulo, escala e o que tapa a vista (polígonos)
    DIRETO = [('aba', 'C', 1, (832, 172, 1168, 470), 1.288, [[(998, 192), (948, 206), (918, 258), (909, 320), (918, 364), (948, 393), (985, 405), (1020, 405), (1052, 391), (1082, 362), (1090, 310), (1084, 260), (1054, 208)]]),
      ('topo', 'C', 1, (918, 193, 1082, 334), 1.288, [[(930, 250), (962, 250), (966, 335), (918, 335)], [(1040, 250), (1072, 250), (1084, 335), (1050, 335)]]), ('capafora', 'F', 0, (1537, 499, 1597, 595), 1.6, []), ('corda', 'F', 1, (534, 395, 666, 408.6), 1.288, []), ('arma', 'R', 2, (76, 344, 850, 846), .8, []), ('arma', 'L', 2, (900, 344, 1674, 846), .8, []), ('arma', 'C', 2, (1738, 162, 1897, 972), .8, [])] # o revólver, dos três lados
    ESCALA = {'rosto': 3.4, 'queixo': 3.4, 'copa': 1.9}; ACESO = {'capa'}; ESCURECE = {'rosto': .86, 'queixo': .86, 'aba': np.array((.40, .365, .335)), 'topo': np.array((.40, .365, .335)), 'capafora': .8}; CONTRASTE = {'corda': 1.5}; EM_BRASA = ('rosto', 'queixo', 'tronco', 'copa'); SO_ABAIXO = {}; SEM_FOGO = {(p, v): lambda x, y: True for p in ('rosto', 'queixo') for v in 'FTE'} # olhos e dentes são geometria
    CLAREIA = {'rosto': .29, 'queixo': .29} # tom a mais e brasa a menos: a máscara vive na sombra da aba, e os olhos e os dentes já são geometria
    LISO = {'capafora': (84, 70, 58)} # a vista de cima foi desenhada sob a luz; o ladrilho da capa perde as manchas grandes
    SEM_PALHA = ('saiote', 'capa', 'braco', 'antebraco', 'bracal', 'mao', 'greva', 'joelho', 'ombreira', 'lamela', 'barra', 'nuca', 'rosto', 'copa', 'pe') # a palha é geometria: o que ela tapa na folha não vira mancha amarela
else:
    from folha_gato import FOLHAS, FORA, DIRETO, ESCALA, ACESO, ESCURECE, LISO, SEM_PALHA, CONTRASTE, EM_BRASA, SO_ABAIXO, SEM_FOGO
    FOLHAS = FOLHAS(partes); CLAREIA = {}

def quem(o, v, fora):
    """De cada pixel da vista, a parte do corpo que está na frente (0 = nada, 255 = o que não é pintado)."""
    K, A, L, f = o.K, o.A, o.L, o.mapa[v]; z = np.full((A, L), 1e9, np.float32); q = np.zeros((A, L), np.uint8)
    for t, n in zip(V, dono):
        if n in fora: continue
        X, Y = f(t[:, 0], t[:, 1], t[:, 2]); Z = FUNDO_Z[v](t[:, 0], t[:, 2]); r = triangulo(X * K, Y * K, L, A)
        if not r: continue
        onde, m, a, b = r; prof = Z[0] + a * (Z[1] - Z[0]) + b * (Z[2] - Z[0]); s = z[onde]; m &= prof < s; s[m] = prof[m]; q[onde][m] = n
    return q

# ---------- de cor para matéria ----------
lin = lambda c: np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
PANO, MADEIRA, PALHA, ENERGIA = [lin(np.array(c, np.float32) / 255) for c in ((64, 65, 61), (125, 59, 18), (172, 142, 95), (255, 122, 30))]; PESO = np.array([.2126, .7152, .0722], np.float32)
def base(m): return PANO * (1 - m[..., 2:3] - m[..., 3:4]) + MADEIRA * m[..., 2:3] + PALHA * m[..., 3:4] # m: calor, tom, madeira, palha
PUXA = ((ENERGIA - ENERGIA.min()) / (ENERGIA.max() - ENERGIA.min())) ** .3
def brasa(h): # a mesma conta está no material (materiais.js, BRASEIRO)
    h = np.asarray(h, np.float32)[..., None]; return np.minimum(1, 2.2 * h ** 1.7) * ENERGIA ** np.maximum(.05, 1.2 - np.clip(h * 2 - 1, 0, 1) * (.95 + .75 * PUXA))
def tabela():
    """Para cada cor (33³), quanto dela é brasa: o que uma madeira ou uma palha comum, clara ou escura, não explica."""
    H, B, T = np.linspace(0, 1, 41), np.linspace(0, 1, 9)[:, None], np.linspace(-3, 3, 31); p, m, l = [lin(np.array(c, np.float32) / 255) for c in ((69, 64, 61), (110, 68, 51), (176, 141, 86))]; mat = np.where(B < .5, p + (m - p) * B * 2, m + (l - m) * (B * 2 - 1))
    c = (mat[None, :, None] * 2 ** T[None, None, :, None] + brasa(H)[:, None, None]).reshape(-1, 3).clip(0, 1) ** (1 / 2.2); hb = np.stack(np.meshgrid(H, B[:, 0], T, indexing='ij'), -1).reshape(-1, 3)
    pena = .0012 * hb[:, 0] + .0004 * np.abs(hb[:, 2]) * (hb[:, 0] > .4); g = np.linspace(0, 1, 33); cor = np.stack(np.meshgrid(g, g, g, indexing='ij'), -1).reshape(-1, 3); alvo = lin(cor) ** (1 / 2.2); sai = np.zeros(len(cor), np.float32)
    for i in range(0, len(cor), 512): d = ((alvo[i:i + 512, None] - c[None]) ** 2).sum(-1) + pena; sai[i:i + 512] = hb[d.argmin(1), 0]
    puro = np.stack([H[((alvo[i:i + 4096, None] - brasa(H)[None].clip(0, 1) ** (1 / 2.2)) ** 2).sum(-1).argmin(1)] for i in range(0, len(cor), 4096)][:-1]).ravel(); puro = np.concatenate([puro, H[((alvo[len(puro):, None] - brasa(H)[None].clip(0, 1) ** (1 / 2.2)) ** 2).sum(-1).argmin(1)]])
    k = suave(sai, .12, .34); return (sai * (1 - k) + puro * k).astype(np.float32).reshape(33, 33, 33), puro.astype(np.float32).reshape(33, 33, 33) # onde a brasa manda, ela explica a cor sozinha
TAB, PURO = tabela(); INV = np.linalg.inv(np.stack([PANO, MADEIRA, PALHA], 1)).astype(np.float32)
def borra(a, r): return np.stack([np.asarray(Image.fromarray((a[..., i] * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))) for i in range(a.shape[-1])], -1).astype(np.float32) / 255
def materia(c, aceso=False):
    c = np.clip(c, 0, 1); f = c * 32; i = np.minimum(f.astype(int), 31); t = f - i; h, forte = 0, suave(c[..., 0], .62, .74) * suave(c[..., 0] - c[..., 2], .1, .2) * aceso # num rosto aceso, o amarelo-claro é brasa, não palha
    for k in range(8): d = np.array([k >> 2 & 1, k >> 1 & 1, k & 1]); w = np.prod(np.where(d, t, 1 - t), -1); j = i + d; j = (j[..., 0], j[..., 1], j[..., 2]); h = h + (TAB[j] * (1 - forte) + PURO[j] * forte) * w
    h = np.where(h < .06, 0, h); resto = np.maximum(lin(c) - brasa(h), 0) * (1 - .94 * suave(h, .2, .5))[..., None]; x = np.maximum(resto @ INV.T, 0) + 1e-6; x /= x.sum(-1, keepdims=True); k = suave(h, .1, .3)[..., None]; x = x * (1 - k) + np.array([.7, .3, 0]) * k; k = suave(resto @ PESO, .003, .02)[..., None]; x = borra(x * k + np.array([.68, .3, .02]) * (1 - k), 1.2) # no escuro a cor não se lê: fica a da madeira queimada
    m = np.stack([h, h, x[..., 1], x[..., 2]], -1); m[..., 1] = np.clip(np.log2(np.maximum(resto @ PESO, 1e-3) / (base(m) @ PESO)) / 6 + .5, 0, 1); return m

lista = []
def guarda(o, p, v, c, vis, X0, Y0, e, apaga):
    """Recorte `c` (com a máscara do que é dele) → preenchido, na escala do atlas, com a força da brasa no quarto canal: o que ficou escondido na folha é preenchido apagado."""
    K = o.K; c = tapa(c.copy(), vis)
    if p in LISO: g = np.stack([np.asarray(Image.fromarray((c[..., i] * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(4 * K))) / 255 for i in range(3)], -1); c = (c / np.maximum(g, .02)).mean(-1, keepdims=True) * np.array(LISO[p]) / 255
    if p in CONTRASTE: g = c.mean((0, 1)); c = np.clip(g + (c - g) * CONTRASTE[p], .03, 1)
    c = c * ESCURECE.get(p, 1); perto = cresce(vis, 14).astype(np.float32); w, h = round(c.shape[1] / K * e), round(c.shape[0] / K * e)
    n = np.asarray(Image.fromarray((np.clip(c, 0, 1) * 255).astype(np.uint8)).resize((w, h), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.1, 45, 0) if e < 3 else ImageFilter.UnsharpMask(2.6, 90, 0))).astype(np.float32) / 255
    k = np.asarray(Image.fromarray((perto * 255).astype(np.uint8)).resize((w, h), Image.BILINEAR)).astype(np.float32)[..., None] / 255 if apaga else np.ones_like(n[..., :1]); lista.append((h, w, p, v, X0 / K, Y0 / K, e, np.concatenate([n, k], -1)))
abertas = [Folha(nome, mapa, dele) for nome, dele, mapa in FOLHAS]; vez = [(i, v) for i, o in enumerate(abertas) for v in o.mapa]
def cobre(k): i, v = k; return quem(abertas[i], v, {num[n] for n in FORA.get(v, ()) if n in num})
with Pool(4) as pool: QUEM = dict(zip(vez, pool.map(cobre, vez, 1))) # as vistas são independentes: uma por processador
for i, (nome, dele, mapa) in enumerate(FOLHAS):
    o = abertas[i]; claro = o.F.min(2) > .9; o.fundo |= cresce(claro & ~cresce(~claro, 2), 3); K = o.K; r, g, b = o.F.transpose(2, 0, 1); palha = cresce((g > r * .7) & (r - b > .16) & (r - b < .47) & (r > .47) & (r < .96), 2) # rasgos do pano e vãos dos dedos também são fundo
    for v, f in mapa.items():
        q = QUEM[i, v]
        for p in sorted(dele):
            if (v == 'E' and p[-1] == 'D') or p in FORA.get(v, ()): continue # do lado direito não há folha: o corpo repete o esquerdo
            P = V[dono == num[p]].reshape(-1, 3); X, Y = f(P[:, 0], P[:, 1], P[:, 2]); x0, x1, y0, y1 = [int(max(0, round(k * K))) for k in (X.min() - 4, X.max() + 4, Y.min() - 4, Y.max() + 4)]; corte = lambda k: k[y0:y1, x0:x1]; outro = (q != num[p]) & (q > 0) | cresce(q == 255, 3)
            vis = (q == num[p]) & ~cresce(o.fundo, 3) & ~cresce(outro, 2); vis &= ~(o.escuro & cresce(o.fundo | outro, 5)) # o contorno a tinta fica de fora: no jogo ele é geometria
            if p == 'capa': vis &= ~cresce(o.F.min(2) > .62, 3)
            if p.rstrip('ED') in SEM_PALHA: vis &= ~palha
            if (p, v) in SEM_FOGO: yy, xx = np.ogrid[:o.A, :o.L]; vis &= ~(cresce((r > (.44 if p in ('rosto', 'queixo') else .6)) & (r - b > (.25 if p in ('rosto', 'queixo') else .36)), 4) & SEM_FOGO[p, v](xx / K, yy / K)) # as chamas são geometria: não ficam pintadas no pelo
            if corte(vis).sum() < 200: continue
            guarda(o, p, v, corte(o.F), corte(vis), x0, y0, ESCALA.get(p, 1.288), p not in ACESO)
for p, v, i, (x0, y0, x1, y1), e, tapado in DIRETO:
    o = abertas[i]; K = o.K; a, b, c, d = [int(round(k * K)) for k in (x0, y0, x1, y1)]; m = Image.new('L', (o.L, o.A), 255); des = ImageDraw.Draw(m)
    for P in tapado: des.polygon([(x * K, y * K) for x, y in P], fill=0)
    vis = (np.asarray(m) > 0) & ~cresce(o.fundo, 3); guarda(o, p, v, o.F[b:d, a:c], vis[b:d, a:c], a, b, e, False)

W = 1536; H, pecas = prateleiras(lista, W); at = np.zeros((H, W, 4), np.float32) + [0, .5, .3, .5]; ver = np.zeros((H, W, 3), np.float32)
for h, w, p, v, x0, y0, e, im in lista:
    _, _, _, u, t, _, _ = pecas[p][v]; m = materia(im[..., :3], (p in EM_BRASA) * (np.arange(h)[:, None] / e + y0 > SO_ABAIXO.get(p, 0))); k = im[..., 3]
    if p in CLAREIA: m[..., 0] *= .2; m[..., 1] = np.clip(m[..., 1] + CLAREIA[p], 0, 1)
    m[..., 0] *= k; m[..., 1] = np.minimum(m[..., 1], .5 + k * .5); ver[t:t + h, u:u + w] = ((base(m) * 2 ** ((m[..., 1:2] - .5) * 6) + brasa(m[..., 0])).clip(0, 1)) ** (1 / 2.2); m[..., 3] = .5 + m[..., 3] / 2; at[t:t + h, u:u + w] = m
Image.fromarray((at * 255).round().astype(np.uint8), 'RGBA').save(D + quem_ + '.webp', quality=90, alpha_quality=80, method=5, exact=True); json.dump({'tamanho': [W, H], 'pecas': pecas}, open(D + quem_ + '.json', 'w'))
if len(sys.argv) > 3: Image.fromarray((ver * 255).astype(np.uint8)).save(sys.argv[3])
print('atlas', W, H, os.path.getsize(D + quem_ + '.webp') // 1024, 'KB', {p: ''.join(q) for p, q in pecas.items()})
