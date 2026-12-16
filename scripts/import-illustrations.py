#!/usr/bin/env python3
"""Gera as ilustrações web por ID a partir dos originais enviados pelo autor.

Lê assets/illustrations/mapeamento.json, valida cada original (JPG/PNG/WebP, dimensões, sem
caminhos externos), e grava assets/illustrations/NNN.jpg (1200 px de largura, sRGB, progressivo).
Os originais em assets/illustrations/originais/ nunca são alterados.
Depois rode `npm run verify:assets` para registrar hashes e status no manifesto.
Uso: python3 scripts/import-illustrations.py
"""
import json, os, re, hashlib, sys
from PIL import Image, ImageOps

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
DIR = os.path.join(ROOT, 'assets', 'illustrations')
ORIG = os.path.join(DIR, 'originais')
MAX_W, MIN_W = 1200, 600
ID_RE = re.compile(r'^(\d{3}|096_carmesim)$')

mapa = json.load(open(os.path.join(DIR, 'mapeamento.json'), encoding='utf-8'))
usados, gerados, problemas = set(), [], []
for it in mapa['itens']:
    src, cid = it['origem'], it['id']
    if not ID_RE.match(cid) or (cid != '096_carmesim' and not (1 <= int(cid) <= 150)):
        problemas.append(f'{src}: id inválido {cid!r}'); continue
    if cid in usados:
        problemas.append(f'{src}: id {cid} repetido'); continue
    if os.path.basename(src) != src or not re.search(r'\.(jpe?g|png|webp)$', src, re.I):
        problemas.append(f'{src}: nome de arquivo não permitido'); continue
    p = os.path.join(ORIG, src)
    if not os.path.isfile(p):
        problemas.append(f'{src}: original ausente'); continue
    im = Image.open(p)
    im.verify()
    im = ImageOps.exif_transpose(Image.open(p)).convert('RGB')
    if im.width < MIN_W:
        problemas.append(f'{src}: largura {im.width}px abaixo do mínimo {MIN_W}px'); continue
    if im.width > MAX_W:
        im = im.resize((MAX_W, round(im.height * MAX_W / im.width)), Image.LANCZOS)
    out = os.path.join(DIR, f'{cid}.jpg')
    im.save(out, 'JPEG', quality=86, optimize=True, progressive=True)
    usados.add(cid)
    gerados.append((cid, src, im.size, os.path.getsize(out), hashlib.sha256(open(p, 'rb').read()).hexdigest()[:12]))

# remove derivados órfãos (id retirado do mapeamento)
for f in os.listdir(DIR):
    m = re.match(r'^(\d{3}|096_carmesim)\.jpg$', f)
    if m and m.group(1) not in usados:
        os.remove(os.path.join(DIR, f)); print('removido derivado órfão', f)

for cid, src, size, n, h in gerados:
    print(f'{cid:>12} ← {src} (orig sha256 {h}…) → {size[0]}×{size[1]}, {n // 1024} KiB')
print(f'{len(gerados)} ilustrações geradas, {len(problemas)} problemas')
for p in problemas: print('  PROBLEMA:', p)
sys.exit(1 if problemas else 0)
