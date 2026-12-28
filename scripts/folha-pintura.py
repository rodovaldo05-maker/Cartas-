"""Pintura dos corpos de três matérias (Behemoth, Doutor da Peste e Arauto da Tempestade): tira das folhas de referência o desenho de cada parte do corpo e guarda tudo num atlas.
Cada pixel vira luz própria (vermelho), tom (verde, em escala logarítmica), segunda matéria (azul) e terceira (alfa: de 0,5, nenhuma, a 1); o resto é a matéria principal. As cores do jogo continuam livres. As mesmas contas estão em materiais.js (ESTOPA).
Uso: FOLHA=/tmp/f.json node scripts/montar-behemoth.mjs && python3 scripts/folha-pintura.py behemoth /tmp/f.json [ver.png] && node scripts/montar-behemoth.mjs
O arquivo de faces vem de folha-faces.mjs, já com cada ponto posto em cada vista. Precisa de Pillow e numpy. Saída: assets/personagem/folhas/{id}.webp e .json."""
import json, os, sys
from multiprocessing import Pool
import numpy as np
from PIL import Image, ImageFilter
from folha_comum import D, Folha, cresce, prateleiras, tapa, triangulo
id_ = sys.argv[1]; dado = json.load(open(sys.argv[2])); BASE = dado.get('base', 1.2); ESCALA = dado.get('escala', {}); suave = lambda x, a, b: (lambda k: k * k * (3 - 2 * k))(np.clip((x - a) / (b - a), 0, 1))
lin = lambda c: np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
A3 = [lin(np.array(c, np.float32) / 255) for c in dado['paleta']]; ENERGIA = lin(np.array(dado['energia'], np.float32) / 255); PESO = np.array([.2126, .7152, .0722], np.float32); INV = np.linalg.inv(np.stack(A3, 1)).astype(np.float32)
PUXA = ((ENERGIA - ENERGIA.min()) / (ENERGIA.max() - ENERGIA.min())) ** .3
QUENTE = dado.get('quente'); VIOLETA = dado.get('violeta') # matéria a mais, metade segunda e metade terceira: o bordado violeta do Arauto ({ razao: [de, até] } entre o vermelho e o azul). A cor sai da terceira (materiais.js, TRES.tempestade)
COURO = dado.get('couro') # segunda e terceira matérias inteiras ao mesmo tempo, o que nenhuma mistura dá, são uma cor à parte: o couro do Arauto das Sombras ([de, até] entre o vermelho e o azul). A cor fixa é a de materiais.js (TRES.almas)
COR_VIOLETA = np.array([.115, .068, .052] if COURO else [A3[2][0] * 3.2 + .1, A3[2][1] * .5, A3[2][2] * 2.2], np.float32)
def base(m):
    r = A3[0] * (1 - m[..., 2:3] - m[..., 3:4]) + A3[1] * m[..., 2:3] + A3[2] * m[..., 3:4]
    if VIOLETA: v = np.clip(4 * m[..., 2:3] * m[..., 3:4], 0, 1) ** 2; r = r * (1 - v) + COR_VIOLETA * v
    if COURO: v = np.clip((m[..., 2:3] + m[..., 3:4] - 1.2) / .6, 0, 1); r = r * (1 - v) + COR_VIOLETA * v
    return r
def brasa(h): h = np.asarray(h, np.float32)[..., None]; return np.minimum(1, 2.2 * h ** 1.7) * ENERGIA ** np.maximum(.05, 1.2 - np.clip(h * 2 - 1, 0, 1) * (.95 + .75 * PUXA)) # a mesma conta está no material (BRASEIRO)
def borra(a, r): return np.stack([np.asarray(Image.fromarray((a[..., i] * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))) for i in range(a.shape[-1])], -1).astype(np.float32) / 255
ACENDE = dado.get('acende') # partes em que a cor da energia, saturada e clara, é luz própria: { parte: [limiar, …] }
DIRETA = dado.get('direta') # a cor da folha vai inteira para o atlas (Vael): vermelho, verde e azul em sRGB, e no alfa a luz própria, tirada do vermelho vivo das partes que acendem
def materia(c, p):
    c = np.clip(c, 0, 1)
    if DIRETA and ACENDE.get('laranja'): # Kaelen: o que acende vai do laranja escuro ao branco; o calor sai de quanto o verde chega perto do vermelho, e a brasa do jogo refaz a cor
        if p.rstrip('ED') not in ACENDE['partes']: return np.concatenate([c, np.zeros(c.shape[:2] + (1,), np.float32)], -1).astype(np.float32)
        r = np.maximum(c[..., 0], .02); b_ = c[..., 2] / r; aceso = np.maximum(suave(r, .36, .66) * suave(.48 - b_, 0, .1), suave(r, .92, .97) * suave(c[..., 1], .62, .74)); h = np.interp(c[..., 1] / r, [.3, .45, .6, .8, .95], [.42, .55, .68, .86, 1]) * (.5 + .5 * suave(r, .4, .92)) * aceso; return np.concatenate([c, h[..., None]], -1).astype(np.float32)
    if DIRETA:
        h = .8 * suave(c[..., 0] - np.maximum(c[..., 1], c[..., 2]) * .9, .3, .6) * suave(c[..., 0], .45, .8) if p in ACENDE['partes'] else np.zeros(c.shape[:2], np.float32)
        if h.any(): k = Image.fromarray((h * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(15)).filter(ImageFilter.MinFilter(15)); k = np.asarray(k, np.float32) / 255; h = np.maximum(h, k + .16 * k * suave(c[..., 1], .35, .7)) # o miolo da brasa é quase branco: também acende
        return np.concatenate([c, h[..., None]], -1).astype(np.float32)
    l = lin(c); h = np.zeros(c.shape[:2], np.float32)
    if ACENDE and p.rstrip('ED') in ACENDE['partes']:
        A = {**ACENDE, **ACENDE.get('de', {}).get(p.rstrip('ED'), {})}; e = np.array(dado['energia'], np.float32) / 255; e /= np.linalg.norm(e); k = c @ e / np.maximum(np.linalg.norm(c, axis=-1), .02); h = suave(k, *A['cor']) * suave(c.max(-1), *A['luz']); a, b = A.get('calor', [.45, .5])
        if 'satura' in A: h = h * suave((c.max(-1) - c.min(-1)) / np.maximum(c.max(-1), .02), *A['satura']) # o ouro tem o mesmo matiz da brasa, mas é menos saturado
        h = h * (a + b * suave(c.max(-1) if 'satura' not in A else c[..., 1], *A.get('sobe', [.5, 1])))
        if p.rstrip('ED') in A.get('claro', []): h = np.maximum(h, suave(c.min(-1), .55, .8)) # runas: o miolo é branco
    resto = np.maximum(l - brasa(h) * (h > .05)[..., None], 0); x = np.maximum(resto @ INV.T, 0) + 1e-6; 
    if QUENTE: q = suave(c[..., 0] / np.maximum(c[..., 2], .04), *QUENTE)[..., None]; x[..., 1:2] *= q; x[..., 0:1] += 1e-6 # só o que é mesmo alaranjado conta como cobre
    x /= x.sum(-1, keepdims=True); k = suave(resto @ PESO, .004, .03)[..., None]; neutro = np.array(dado.get('neutro', [1, 0, 0]), np.float32)
    x = borra(x, 1.1); q = x ** 1.6; x = q / q.sum(-1, keepdims=True); x = x * k + (borra(x, 5) * .7 + neutro * .3) * (1 - k); x /= x.sum(-1, keepdims=True) # no escuro a cor não se lê: fica a da vizinhança
    if VIOLETA and SO.get(p, SO.get(p.rstrip('ED'), [1, 1, 1]))[2] >= .5: v = (suave(c[..., 0] / np.maximum(c[..., 2], .05), *VIOLETA['razao']) * (c[..., 2] > c[..., 0] * 1.02) * suave(c[..., 2] - c[..., 1], .12, .25))[..., None]; x = x * (1 - v) + np.array([0, .5, .5], np.float32) * v
    if COURO and SO.get(p, SO.get(p.rstrip('ED'), [1, 1, 1]))[2] >= .5: v = (suave(borra(c, 1.6)[..., 0] / np.maximum(borra(c, 1.6)[..., 2], .05), *COURO) * (1 - suave(c.max(-1), .5, .7)))[..., None]; x = x * (1 - v) + np.array([0, 1, 1], np.float32) * v
    m = np.stack([h, h, x[..., 1], x[..., 2]], -1); m[..., 1] = np.clip(np.log2(np.maximum(resto @ PESO, 1.5e-3) / (base(m) @ PESO)) / 6 + .5, 0, 1); return m

SO = dado.get('so', {}) # matérias que cada parte pode ter ([principal, segunda, terceira], de 0 a 1): o que passa na frente dela na folha não mancha a pintura
def limita(m, p):
    q = SO.get(p, SO.get(p.rstrip('ED')))
    if not q: return
    antes = base(m) @ PESO; x = np.stack([1 - m[..., 2] - m[..., 3], m[..., 2], m[..., 3]], -1).clip(0, 1) * np.array(q, np.float32) + 1e-4 * np.array(q); x /= x.sum(-1, keepdims=True); c = COURO and m[..., 2:3] + m[..., 3:4] > 1.2; m[..., 2:] = np.where(c, m[..., 2:], x[..., 1:]) if COURO else x[..., 1:]; m[..., 1] = np.clip(m[..., 1] + np.log2(antes / (base(m) @ PESO)) / 6 * .5, 0, 1)
def dela(o, p):
    q = SO.get(p, SO.get(p.rstrip('ED')))
    if not q: return None
    if not hasattr(o, 'mat'): x = np.maximum(lin(o.F) @ INV.T, 0) + 1e-6; o.mat = borra(x / x.sum(-1, keepdims=True), 1.2); o.forte = lin(o.F) @ PESO > .02
    if q[1] and q[2] == 0 or min(q) > 0: return None
    m = (o.mat @ (np.array(q) == 0).astype(np.float32) > .55) & o.forte; return ~cresce(~cresce(~m, 2), 4) # só manchas largas: os riscos claros das quinas ficam

def quem(k):
    """De cada pixel da vista, a parte do corpo que está na frente (0 = nada, 255 = o que não é pintado)."""
    i, v = k; o = abertas[i]; K, A, L = o.K, o.A, o.L; z = np.full((A, L), 1e9, np.float32); q = np.zeros((A, L), np.uint8)
    for P, tag, usa, *n in dado['folhas'][i]['V'][v]:
        t = np.array(n, np.float32).reshape(3, 3); r = triangulo(t[:, 0] * K, t[:, 1] * K, L, A)
        if not r: continue
        onde, m, a, b = r; prof = t[0, 2] + a * (t[1, 2] - t[0, 2]) + b * (t[2, 2] - t[0, 2]); s = z[onde]; m &= prof < s; s[m] = prof[m]; q[onde][m] = num.get(P, 255) if usa else 254
    return q

lista = []
def guarda(o, p, v, c, vis, X0, Y0, e):
    K = o.K; meio = np.array(RESTO[p], np.float32) / 255 if p in RESTO else np.median(c[vis], axis=0); c = tapa(c.copy(), vis)
    if CALMO: k = (cresce(vis, 3) if not DESFAZ else np.minimum(1, 2 * borra(cresce(vis, 3)[..., None].astype(np.float32), DESFAZ)))
    if CALMO: k = k.reshape(vis.shape + (1,)); c = c * k + (c * (1 - CALMO) + meio * CALMO) * (1 - k) # longe do desenho, a cor média da parte: um risco claro da borda não vira mancha
    w, h = round(c.shape[1] / K * e), round(c.shape[0] / K * e)
    n = np.asarray(Image.fromarray((np.clip(c, 0, 1) * 255).astype(np.uint8)).resize((w, h), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.2, 50, 0))).astype(np.float32) / 255; lista.append((h, w, p, v, X0 / K, Y0 / K, e, n))
abertas = [Folha(f['nome'], None, None, dado.get('fundo', .6)) for f in dado['folhas']]
partes = sorted({f[0] for fo in dado['folhas'] for l in fo['V'].values() for f in l if f[2]} - {'-'}); num = {p: i + 1 for i, p in enumerate(partes)}; num.update({a: num[b] for a, b in dado.get('irmas', {}).items()}); vez = [(i, v) for i in range(len(abertas)) for v in 'FTE' if any(f[2] for f in dado['folhas'][i]['V'][v])]
with Pool(4) as pool: QUEM = dict(zip(vez, pool.map(quem, vez, 1)))
TIRA = dado.get('tira', {}); CALMO = dado.get('calmo', 0); DESFAZ = dado.get('desfaz', 0) # em quantos pixels o desenho se desfaz na cor média
RESTO = dado.get('resto', {}) # `resto`: a cor do que nenhuma vista mostra, quando não é a do meio da parte
FORA = dado.get('fora', {}) # `fora`: { parte: { vista: [[x0, y0, x1, y1], …] } }, pedaços da folha que não são daquela parte
COME = dado.get('come', {}) # quantos pixels da beira ficam de fora: na ponta fina do cabelo ela é meio contorno, meio papel
FRIA, MORNA = set(dado.get('fria', [])), set(dado.get('morna', []))
GAMA = dado.get('gama', {}) # [expoente, piso]: acima de 1 separa mais os planos claros, que a luz do jogo juntaria; abaixo do piso o risco a tinta clareia
TODA = set(dado.get('toda', [])) # partes tiradas inteiras da folha, sem recorte pela malha (discos, placas)
for i, v in vez:
    o = abertas[i]; q = QUEM[i, v]; K = o.K; faces = {}
    for f in dado['folhas'][i]['V'][v]:
        if f[2]: faces.setdefault(f[0], []).append(f[3:])
    for p, l in sorted(faces.items()):
        P = np.array(l, np.float32).reshape(-1, 3); X, Y = P[:, 0], P[:, 1]; x0, x1, y0, y1 = [int(max(0, round(k * K))) for k in (X.min() - 4, X.max() + 4, Y.min() - 4, Y.max() + 4)]; corte = lambda k: k[y0:y1, x0:x1]; outro = (q != num[p]) & (q > 0)
        vis = q == num[p]
        if p.rstrip('ED') in TODA: # tudo o que as faces dele cobrem, mesmo que outra parte passe na frente
            vis = np.zeros_like(vis)
            for n in l:
                t = np.array(n, np.float32).reshape(3, 3); r = triangulo(t[:, 0] * K, t[:, 1] * K, o.L, o.A)
                if r: vis[r[0]] |= r[1]
            outro[:] = False
        vis = vis & ~cresce(o.fundo, 3) & ~cresce(outro, 2); vis &= ~(o.escuro & cresce(o.fundo | outro, 5)) # o contorno a tinta fica de fora: no jogo ele é geometria
        for a, b, c, d in FORA.get(p, FORA.get(p.rstrip('ED'), {})).get(v, []): vis[int(b * K):int(d * K), int(a * K):int(c * K)] = False
        if p.rstrip('ED') in TIRA: # o que passa na frente dela na folha: cabelo claro sobre a pele, roupa escura sobre o cabelo
            a, b = TIRA[p.rstrip('ED')]; luz = o.F.max(-1); vis &= ~cresce(cresce((luz > a) & (o.F.max(-1) - o.F.min(-1) < .1) | (luz < b), 1) & (borra(((luz > a) & (o.F.max(-1) - o.F.min(-1) < .1) | (luz < b))[..., None].astype(np.float32), 2)[..., 0] > .4), 2)
        if p.rstrip('ED') in FRIA: vis &= ~cresce(o.F[..., 0] - o.F[..., 2] > .1, 7) # parte fria (calça azul): o laranja da jaqueta que passa na frente fica de fora
        if p.rstrip('ED') in MORNA: vis &= ~cresce(o.F[..., 2] - o.F[..., 0] > .03, 3) # e a parte quente (a jaqueta) não leva o azul da calça
        if p in COME: m_ = ~cresce(~vis, COME[p]); vis = m_ if m_.sum() > 120 else vis
        so = dela(o, p)
        if so is not None and (vis & so).sum() > 120: vis &= so
        if corte(vis).sum() < 120: continue
        guarda(o, p, v, corte(o.F), corte(vis), x0, y0, ESCALA.get(p, ESCALA.get(p.rstrip('ED'), BASE)))
for n_, c_ in dado.get('cores', {}).items(): # cores para peças que são só geometria: uma lisa (a borracha creme do tênis do Kaelen) ou uma escala, de cima para baixo (o gelo e o grafite do Zero)
    c_ = np.array(c_, np.float32).reshape(-1, 3) / 255; h = 12 if len(c_) == 1 else 160; y = np.linspace(0, len(c_) - 1, h); lista.append((h, 12, n_, 'F', 0, 0, 1, np.stack([np.interp(y, np.arange(len(c_)), c_[:, k]) for k in range(3)], -1)[:, None].repeat(12, 1).astype(np.float32)))
W = dado.get('largura', 1536); H, pecas = prateleiras(lista, W); at = np.zeros((H, W, 4), np.float32) + [0, .5, 0, .5]; ver = np.zeros((H, W, 3), np.float32)
for h, w, p, v, x0, y0, e, im in lista:
    _, _, _, u, t, _, _ = pecas[p][v]; g, piso = GAMA.get(p, (1, 0)); im = im ** g; k = im.max(-1, keepdims=True); im = im * np.where(k < piso, (piso - (piso - k) * .2) / np.maximum(k, .02), 1); m = materia(im, p); limita(m, p); macia = dado.get('macia', {}).get(p.rstrip('ED'), 1); m[..., 1] = m[..., 1] if DIRETA else np.where(m[..., 1] > .5, .5 + (m[..., 1] - .5) * macia, m[..., 1]); ver[t:t + h, u:u + w] = m[..., :3] if DIRETA else ((base(m) * 2 ** ((m[..., 1:2] - .5) * 6) + brasa(m[..., 0])).clip(0, 1)) ** (1 / 2.2); m[..., 3] = .5 + m[..., 3] / 2; at[t:t + h, u:u + w] = m
if dado.get('cola'): # uma pintura desenhada à parte entra inteira embaixo das que saem da folha: [script que a desenha, nome da parte]
    import subprocess; png = sys.argv[2] + '.cola.png'; subprocess.run([sys.executable, os.path.join(os.path.dirname(os.path.abspath(__file__)), dado['cola'][0]), sys.argv[2] + '.cabeca.json', png], check=True); c = np.asarray(Image.open(png), np.float32) / 255; h, w = c.shape[:2]; q = np.zeros((H + h, W, 4), np.float32) + [0, 0, 0, .5]; q[:H] = at; q[H:, :w] = c; at = q; v_ = np.zeros((H + h, W, 3), np.float32); v_[:H] = ver; v_[H:, :w] = c[..., :3]; ver = v_; pecas[dado['cola'][1]] = {'F': [0, 0, 1, 0, H, w, h]}; H += h
Image.fromarray((at * 255).round().astype(np.uint8), 'RGBA').save(D + id_ + '.webp', quality=dado.get('qualidade', 88), alpha_quality=80, method=5, exact=True); json.dump({'tamanho': [W, H], 'pecas': pecas}, open(D + id_ + '.json', 'w'))
if len(sys.argv) > 3: Image.fromarray((ver * 255).astype(np.uint8)).save(sys.argv[3])
print('atlas', W, H, os.path.getsize(D + id_ + '.webp') // 1024, 'KB', {p: ''.join(q) for p, q in pecas.items()})
