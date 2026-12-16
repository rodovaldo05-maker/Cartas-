#!/usr/bin/env python3
"""Remove os números impressos nas caixas ATK/DEF/HP/PWR das cartas completas enviadas pelo autor.

Os números passam a ser desenhados pelo jogo (valores atuais do motor), por cima da arte.
- Entrada: assets/cards/originais/<arquivo> + assets/cards/mapeamento.json (arquivo → ID).
- Saída: assets/cards/NNN.jpg (1024×1536, sem números), assets/cards/mini/NNN.jpg (512×768) e assets/cards/layout.json com a posição
  normalizada (0–1) da linha de dígitos de cada atributo, usada pelo cliente para desenhar os valores.
- Os originais nunca são alterados.
Uso: python3 scripts/clean-card-numbers.py [--debug pasta]
"""
import json, os, sys
import cv2
import numpy as np

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
DIR = os.path.join(ROOT, 'assets', 'cards')
ORIG = os.path.join(DIR, 'originais')
W, H = 1024, 1536
DEBUG = sys.argv[sys.argv.index('--debug') + 1] if '--debug' in sys.argv else None

# faixas de matiz (OpenCV 0–179) das tintas oficiais dos dígitos
HUE = {
    'atk': lambda h: (h <= 9) | (h >= 163),
    'def': lambda h: (h >= 98) & (h <= 132),
    'hp': lambda h: (h >= 36) & (h <= 92),
    'pwr': lambda h: (h >= 128) & (h <= 166),
}


def digit_row(hsv, kind, x_lo, x_hi, y_lo=1240, y_hi=1515, s_min=140):
    """Encontra os componentes que formam a linha de dígitos do atributo dentro de [x_lo, x_hi]."""
    h, s, v = hsv[..., 0], hsv[..., 1], hsv[..., 2]
    ink = (HUE[kind](h) & (s >= 40) & (v <= 238)).astype(np.uint8)
    ink[:y_lo] = 0; ink[y_hi:] = 0; ink[:, :x_lo] = 0; ink[:, x_hi:] = 0
    n, lab, st, _ = cv2.connectedComponentsWithStats(ink)
    cand = []
    for i in range(1, n):
        x, y, w, hh, a = st[i]
        if 48 <= hh <= 150 and 12 <= w <= 95 and a >= 400 and s[lab == i].mean() >= s_min:
            cand.append((int(x), int(y), int(w), int(hh)))
    if not cand:
        return None
    # agrupa por linha (topo parecido) e por proximidade horizontal
    cand.sort()
    groups = []
    for c in cand:
        for g in groups:
            gx1 = max(x + w for x, y, w, hh in g)
            gy = np.median([y for x, y, w, hh in g])
            if abs(c[1] - gy) <= 22 and c[0] - gx1 <= 40:
                g.append(c); break
        else:
            groups.append([c])
    mid = (x_lo + x_hi) / 2
    groups.sort(key=lambda g: (-len(g), abs((min(x for x, *_ in g) + max(x + w for x, y, w, hh in g)) / 2 - mid)))
    g = groups[0]
    # 2ª passada: inclui dígitos vizinhos mais claros ou mais espaçados na mesma linha (ex.: "4" de 4050, "0" de 4150)
    gy = np.median([y for x, y, w, hh in g]); gh0 = np.median([hh for x, y, w, hh in g])
    s_strong = np.mean([s[lab == i].mean() for i in range(1, n) if tuple(int(t) for t in st[i][:4]) in set(g)])
    weak = []
    light = (HUE[kind](h) & (s >= 40) & (v <= 238)).astype(np.uint8)
    light[:y_lo] = 0; light[y_hi:] = 0; light[:, :x_lo] = 0; light[:, x_hi:] = 0
    n2, lab2, st2, _ = cv2.connectedComponentsWithStats(light)
    for i in range(1, n2):
        x, y, w, hh, a = st2[i]
        # glifo de dígito: mesma linha, altura parecida, largura de 1 dígito e saturação próxima à dos dígitos fortes
        # (ícones ao lado dos números são aquarelas mais pálidas e ficam de fora)
        if abs(y - gy) <= 0.25 * gh0 and 0.7 * gh0 <= hh <= 1.45 * gh0 and 8 <= w <= 95 and a >= 250 \
                and s[lab2 == i].mean() >= 0.72 * s_strong:
            weak.append((int(x), int(y), int(w), int(hh)))
    grew = True
    while grew:
        grew = False
        gx0 = min(x for x, *_ in g); gx1 = max(x + w for x, y, w, hh in g)
        for c in weak:
            if c not in g and (0 <= c[0] - gx1 <= 70 or 0 <= gx0 - (c[0] + c[2]) <= 70):
                g.append(c); grew = True
    x0 = min(x for x, y, w, hh in g); x1 = max(x + w for x, y, w, hh in g)
    y0 = int(np.median([y for x, y, w, hh in g])); gh = int(np.median([hh for x, y, w, hh in g]))
    return x0, y0, x1, y0 + gh, len(g)


def clean(cid, src, layout_kinds, areas=None):
    im = cv2.imread(src, cv2.IMREAD_COLOR)
    if im is None:
        raise SystemExit(f'{src}: não foi possível ler')
    im = cv2.resize(im, (W, H), interpolation=cv2.INTER_AREA if im.shape[1] > W else cv2.INTER_CUBIC)
    hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV).astype(np.int32)
    n = len(layout_kinds)
    margin = 36
    slots, mask = {}, np.zeros((H, W), np.uint8)
    for i, kind in enumerate(layout_kinds):
        x_lo = int(margin + (W - 2 * margin) * i / n); x_hi = int(margin + (W - 2 * margin) * (i + 1) / n)
        r = None
        if areas and kind in areas:  # área medida à mão (dígitos muito grandes, claros ou fora do padrão)
            ax0, ay0, ax1, ay1 = areas[kind]
            r = (ax0, ay0, ax1, ay1, 0)
        for s_min in (() if r else (140, 110, 85, 65)):  # dígitos em aquarela mais clara (ex.: 001) têm menos saturação
            r = digit_row(hsv, kind, x_lo, x_hi, s_min=s_min)
            if r and r[4] >= 2: break
        if not r:
            raise SystemExit(f'{cid}: linha de dígitos de {kind} não encontrada')
        x0, y0, x1, y1, count = r
        # região de limpeza: dígitos + contorno + gotas que escorrem abaixo
        rx0, ry0, rx1, ry1 = x0 - 10, y0 - 8, x1 + 10, y1 + int((y1 - y0) * 0.30)
        hh, ss, vv = hsv[ry0:ry1, rx0:rx1, 0], hsv[ry0:ry1, rx0:rx1, 1], hsv[ry0:ry1, rx0:rx1, 2]
        core = HUE[kind](hh) & (ss >= 30) & (vv <= 242)
        # só dentro do pergaminho da caixa: nunca apaga moldura, borda ou gemas
        bx0, by0, bx1, by1 = max(0, rx0 - 40), max(0, ry0 - 40), min(W, rx1 + 40), min(H, ry1 + 40)
        bh, bs, bv = hsv[by0:by1, bx0:bx1, 0], hsv[by0:by1, bx0:bx1, 1], hsv[by0:by1, bx0:bx1, 2]
        parch = ((bv >= 175) & (bs <= 95)).astype(np.uint8) * 255
        interior = cv2.morphologyEx(parch, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (45, 45)))
        interior = cv2.erode(interior, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7)))
        inside = interior[ry0 - by0:ry1 - by0, rx0 - bx0:rx1 - bx0] > 0
        part = (core & inside).astype(np.uint8) * 255
        # descarta traços horizontais finos (linhas da moldura), que não são dígitos nem gotas
        nn, ll, ss2, _ = cv2.connectedComponentsWithStats(part)
        for j in range(1, nn):
            cw, ch = ss2[j][2], ss2[j][3]
            if cw >= 3 * ch and ch <= 18 and ss2[j][1] + ch >= part.shape[0] - 22:
                part[ll == j] = 0
        mask[ry0:ry1, rx0:rx1] |= part
        # caixa disponível para o número dinâmico (até a metade do caminho para a borda da coluna)
        slots[kind] = {'x': round(x0 / W, 4), 'y': round(y0 / H, 4), 'w': round((x1 - x0) / W, 4), 'h': round((y1 - y0) / H, 4),
                       'maxW': round(min(x_hi - x_lo - 16, (x1 - x0) * 1.5) / W, 4), 'digits': count,
                       # faixa livre para o número dinâmico: começa onde os dígitos originais começavam (nunca sobre o
                       # ícone à esquerda) e vai até perto da borda direita da coluna
                       'L': round((x0 - 4) / W, 4), 'R': round(min(x_hi - 14, x1 + 0.35 * (x_hi - x1) + 6) / W, 4)}
    mask = cv2.dilate(mask, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9)))
    out = cv2.inpaint(im, mask, 9, cv2.INPAINT_TELEA)
    # leve textura de papel na área preenchida para não ficar lisa demais
    noise = np.random.default_rng(int(cid[:3])).normal(0, 2.2, out.shape).astype(np.float32)
    soft = cv2.GaussianBlur(mask, (0, 0), 2).astype(np.float32)[..., None] / 255.0
    out = np.clip(out.astype(np.float32) + noise * soft, 0, 255).astype(np.uint8)
    jpg = [cv2.IMWRITE_JPEG_QUALITY, 86, cv2.IMWRITE_JPEG_PROGRESSIVE, 1, cv2.IMWRITE_JPEG_OPTIMIZE, 1]
    cv2.imwrite(os.path.join(DIR, cid + '.jpg'), out, jpg)
    # versão reduzida para miniaturas (mão/campo), escolhida pelo navegador via srcset
    os.makedirs(os.path.join(DIR, 'mini'), exist_ok=True)
    cv2.imwrite(os.path.join(DIR, 'mini', cid + '.jpg'), cv2.resize(out, (W // 2, H // 2), interpolation=cv2.INTER_AREA), jpg)
    if DEBUG:
        os.makedirs(DEBUG, exist_ok=True)
        vis = im.copy(); vis[mask > 0] = (0, 0, 255)
        for k, sl in slots.items():
            x, y, w, hh = int(sl['x'] * W), int(sl['y'] * H), int(sl['w'] * W), int(sl['h'] * H)
            cv2.rectangle(vis, (x, y), (x + w, y + hh), (0, 255, 0), 2)
        cv2.imwrite(os.path.join(DEBUG, cid + '_mask.jpg'), np.vstack([vis[1220:1536], out[1220:1536]]))
    return slots


def kinds_for(card):
    if card['tipo'] == 'combatente':
        return ['atk', 'def', 'hp', 'pwr']
    if card['tipo'] == 'suporte_fisico':
        return ['def', 'hp', 'pwr']
    return ['pwr']


catalog = {c['id']: c for c in json.load(open(os.path.join(ROOT, 'shared', 'catalog.json'), encoding='utf-8'))['cards']}
mapa = json.load(open(os.path.join(DIR, 'mapeamento.json'), encoding='utf-8'))
layout = {'_leia': 'Gerado por scripts/clean-card-numbers.py. Posição normalizada (0–1) da linha de dígitos de cada atributo na carta completa.', 'cards': {}}
for it in mapa['itens']:
    cid = it['id']; base = catalog[cid[:3]]
    src = os.path.join(ORIG, it['origem'])
    if os.path.basename(it['origem']) != it['origem'] or not os.path.isfile(src):
        raise SystemExit(f'{it["origem"]}: original ausente ou nome inválido')
    layout['cards'][cid] = clean(cid, src, kinds_for(base), it.get('areas'))
    print(cid, {k: v['digits'] for k, v in layout['cards'][cid].items()})
json.dump(layout, open(os.path.join(DIR, 'layout.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(layout['cards']), 'cartas limpas')
