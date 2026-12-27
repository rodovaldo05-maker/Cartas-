"""Medidas da folha do Gato de Brasa para folha-espantalho.py. As mesmas contas estão em corpo-gato.mjs."""
import numpy as np
_s = lambda x, a, b: (lambda k: k * k * (3 - 2 * k))(np.clip((x - a) / (b - a), 0, 1)); VIRA = 2200


FOLHAS = lambda partes: [('gato-vistas.webp', set(partes) - {'corda'}, {'F': lambda d, y, p: (d + 408, y + _s(y, 900, 1005) * (VIRA - p - 1080) * .2), 'T': lambda d, y, p: (1590 - d, y + _s(y, 900, 1005) * (880 - (VIRA - p)) * .2), 'E': lambda d, y, p: (VIRA - p, y)}), ('espantalho-cabeca.webp', set(), {})]
FORA, ESCALA, ACESO, ESCURECE, LISO, CONTRASTE = {}, {'cabeca': 2.4, 'maxilar': 2.4, 'sino': 1.8}, set(), {'cabeca': .95}, {}, {'corda': 1.5}
SEM_PALHA = ('tronco', 'braco', 'coxa', 'canela', 'pe', 'peitoral', 'cauda', 'tufo', 'orelha'); EM_BRASA = ('cabeca', 'maxilar', 'orelha', 'orelhaE', 'orelhaD', 'sino')
DIRETO = [('corda', 'F', 1, (534, 395, 666, 408.6), 1.288, [])] # a coleira é da mesma corda do dono
SO_ABAIXO = {'cabeca': 370} # os pontos de costura da testa são corda, não brasa
_todo = lambda x, y: True
SEM_FOGO = {**{(p, v): _todo for p in ('tronco', 'cauda', 'coxaE', 'coxaD', 'peitoral') for v in 'FTE'}, ('cabeca', 'T'): _todo, ('tufo', 'T'): _todo, ('cabeca', 'F'): lambda x, y: y < 312, ('cabeca', 'E'): lambda x, y: x < 1150}
