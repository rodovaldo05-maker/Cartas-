"""Uso: python3 scripts/byakuro/esculpe.py saida.bin [atlas.webp]. Grava as malhas do Byakuro (json + números) e a pintura; quem prende no esqueleto é scripts/montar-byakuro.mjs."""
import sys, json, time
from base import *; import base
import corpo; corpo.corpo()
for n in ('cabeca', 'mao', 'manto', 'armas'):
    try: __import__(n).faz()
    except ModuleNotFoundError as e: print('falta', e)
t = time.time(); A = arruma(); print('atlas', A.shape, round(time.time() - t, 1), 's'); Image.fromarray((A * 255 + .5).astype(np.uint8)).save(sys.argv[2], quality=80, method=6)
dados, lista, o = [], [], 0
def poe(a, tipo):
    global o; b = np.ascontiguousarray(a, tipo).tobytes(); b += b'\0' * (-len(b) % 4); r = [o, a.size]; dados.append(b); o += len(b); return r
for m in MALHAS:
    nv, nu = m['P'].shape[:2]; i = np.arange(nv * nu).reshape(nv, nu); a, b, c, d = i[:-1, :-1].ravel(), i[:-1, 1:].ravel(), i[1:, :-1].ravel(), i[1:, 1:].ravel(); Q = m['P'].reshape(-1, 3)
    t = np.stack([a, c, b, b, c, d], 1).reshape(-1, 3); ar = np.linalg.norm(np.cross(Q[t[:, 1]] - Q[t[:, 0]], Q[t[:, 2]] - Q[t[:, 0]]), axis=1); t = t[ar > 1e-4]
    n = np.cross(Q[t[:, 1]] - Q[t[:, 0]], Q[t[:, 2]] - Q[t[:, 0]]); N = m['N'].reshape(-1, 3); s = (n * N[t].sum(1)).sum(); t = t[:, ::-1] if s < 0 else t
    nomes = list(m['W']); W = np.stack([m['W'][k].ravel() for k in nomes], 1)
    lista.append(dict(nome=m['nome'], slot=m['slot'], opcao=m['opcao'], zona=m['zona'], grupo=m['grupo'], pose=m['pose'], ossos=nomes, P=poe(Q, '<f4'), N=poe(N, '<f4'), UV=poe(m['UV'].reshape(-1, 2), '<f4'), W=poe(W, '<f4'), I=poe(t, '<u4')))
cab = json.dumps(dict(malhas=lista)).encode(); cab += b' ' * (-len(cab) % 4); open(sys.argv[1], 'wb').write(len(cab).to_bytes(4, 'little') + cab + b''.join(dados)); print(len(MALHAS), 'malhas', sum(m['P'].shape[0] * m['P'].shape[1] for m in MALHAS), 'pontos')
