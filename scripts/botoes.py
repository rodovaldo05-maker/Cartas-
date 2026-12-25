"""Botões de ação: recorta das folhas de kit (assets/personagem/folhas/botoes) cada botão com o brilho dele, sem o fundo nem o texto.
Só recorta: nada é redesenhado. Cada folha traz chute, habilidade, defesa, soco, agarrar e esquiva; as outras ações ficam com o botão de sempre do jogo.
Uso: python3 scripts/botoes.py [kit ...]   (precisa de Pillow e numpy)   Saída: assets/personagem/botoes/<kit>-<ação>.webp"""
import json, os, sys
import numpy as np
from PIL import Image
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../assets/personagem/'); D, S = A + 'folhas/botoes/', A + 'botoes/'
CENTROS = json.load(open(D + 'centros.json')) # centro e apótema (raio, no soco) da moldura, em px da folha
CORTE = {'chamas': {'': (.985, 1.025, 1.17, 1.27), 'soco': (1.04, 1.12, 1.17, 1.27)}, 'trovao': {'habilidade': (.985, 1.025, 1.0, 1.03)}} # onde o brilho some embaixo (vem o texto) e em cima (vem o título), em alturas da moldura; o padrão é (.985, 1.025, 1.03, 1.1)
LADO, FOLGA = 256, 1.28 # px do arquivo; meia largura do arquivo em alturas da moldura: o que passa é brilho

def hexa(dx, dy): return np.maximum(np.abs(dx), np.abs(dx) * .5 + np.abs(dy) * .8660254) # distância até o centro medida em apótemas (ponta para cima)
def rampa(x, a, b): k = np.clip((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k)

def recorta(kit, acao):
    """Devolve o botão em RGBA (float 0–1): dentro da moldura, inteiro; fora, só o que difere do fundo, com o fundo desfeito da cor."""
    im = np.asarray(Image.open(D + kit + '.webp').convert('RGB')).astype(np.float32) / 255; cx, cy, r = CENTROS[kit][acao]; redondo = acao == 'soco'
    ref = r if redondo else CENTROS[kit]['chute'][2] / .8660254; m = int(ref * FOLGA) + 1; ys, xs = np.mgrid[-m:m + 1, -m:m + 1].astype(np.float32); fx, fy = cx - int(cx), cy - int(cy)
    P = np.pad(im, ((m, m), (m, m), (0, 0)), 'edge'); c = P[int(cy):int(cy) + 2 * m + 1, int(cx):int(cx) + 2 * m + 1]; dx, dy = xs - fx, ys - fy
    d = np.hypot(dx, dy) / r if redondo else hexa(dx, dy) / r
    longe = (d > 1.16) & (dy < r * .9); fundo = np.median(c[longe], 0) # o fundo quase não varia em volta de cada botão
    dif = np.abs(c - fundo).max(-1); a = np.clip((dif - .02) / .34, 0, 1) ** .8 # quanto há de brilho (ou de fumaça preta) por cima do fundo
    dentro = 1 - rampa(d, 1.0, 1.0 + 2.4 / r); a = np.maximum(a, dentro)
    raio = np.hypot(dx, dy) / ref; a = np.where(d > 1.12, rampa(a, .12, .3) * a, a) * (1 - rampa(raio, 1.1, FOLGA - .01)); base = r if redondo else ref; K = CORTE.get(kit, {}); b0, b1, t0, t1 = K.get(acao) or K.get('') or (.985, 1.025, 1.03, 1.1); a = np.where(dy > 0, a * np.maximum(dentro, 1 - rampa(dy, base * b0, base * b1)), a * np.maximum(dentro, 1 - rampa(-dy, base * t0, base * t1))) # embaixo vem o texto; em cima, o título da folha
    cor = np.where(a[..., None] > .02, np.clip(fundo + (c - fundo) / np.maximum(a[..., None], .02), 0, 1), c); return np.dstack([cor, a])

def grava(q, nome, lado=LADO):
    pre = np.dstack([q[..., :3] * q[..., 3:], q[..., 3]]); pre = np.dstack([np.asarray(Image.fromarray(pre[..., i]).resize((lado, lado), Image.LANCZOS)) for i in range(4)]); a = np.clip(pre[..., 3:], 0, 1); q = np.dstack([np.clip(pre[..., :3] / np.maximum(a, 1e-3), 0, 1), a])
    im = Image.fromarray((q * 255).round().astype(np.uint8), 'RGBA'); im.save(S + nome + '.webp', quality=84, alpha_quality=90, method=6); return im

if __name__ == '__main__':
    os.makedirs(S, exist_ok=True); kits = sys.argv[1:] or list(CENTROS); peso = 0
    for kit in kits:
        for acao in CENTROS[kit]: grava(recorta(kit, acao), f'{kit}-{acao}'); peso += os.path.getsize(f'{S}{kit}-{acao}.webp')
    print(len(kits), 'kits', peso // 1024, 'KB')
