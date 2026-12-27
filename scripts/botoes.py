"""Botões e passivas: recorta das cinco folhas (assets/personagem/folhas/botoes) cada figura, com o contorno que ela já tem.
Só recorta: nada é redesenhado. `acoes` traz os sete botões que todos usam e o raio, que representa "habilidade" nos menus; `habilidades-*`, a habilidade de cada lutador; `armas`, a troca de arma da Sombra; `passivas`, os símbolos sem moldura.
Uso: python3 scripts/botoes.py   (precisa de Pillow e numpy)   Saída: assets/personagem/botoes/<ação>, hab-<lutador>, arma-<n> e passiva-<lutador>.webp"""
import os
import numpy as np
from PIL import Image
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../assets/personagem/'); D, S = A + 'folhas/botoes/', A + 'botoes/'
FOLHAS = {
    'acoes': [['pulo', 'chute', 'habilidade', 'defesa'], ['soco', 'forte', 'agarrar', 'esquiva']],
    'habilidades-1': [['hab-original', 'hab-bruto', 'hab-septico', 'hab-vanguarda', 'hab-automato'], ['hab-laminar', 'hab-lobisomem', 'hab-trovao', 'hab-chamas', 'hab-sombra']],
    'habilidades-2': [['hab-espantalho', 'hab-behemoth', 'hab-peste'], ['hab-imperial', 'hab-cronos', 'hab-lord'], ['hab-anubis', 'hab-arauto', 'hab-eclipse']],
    'armas': [['arma-0', 'arma-1', 'arma-2']],
    'passivas': [['passiva-bruto', 'passiva-septico', 'passiva-vanguarda'], ['passiva-automato', 'passiva-laminar', 'passiva-lobisomem'], ['passiva-trovao', 'passiva-chamas', 'passiva-sombra']],
}
LARGURA, ALTURA, LADO = 240, 277, 160 # px do arquivo; o hexágono de pé enche a imagem; a passiva cabe num quadrado

def faixas(cheio, n):
    """Corta uma direção da folha em `n` faixas, no ponto mais vazio perto de cada divisa (na segunda folha as pontas se encostam)."""
    t = len(cheio); cortes = [0] + [int(t * i / n - t * .03) + int(np.argmin(cheio[int(t * i / n - t * .03):int(t * i / n + t * .03)])) for i in range(1, n)] + [t]
    return list(zip(cortes, cortes[1:]))

def recorta(folha, linhas):
    im = Image.open(D + folha + '.webp').convert('RGBA'); a = np.asarray(im)[..., 3] > 128
    for (y0, y1), nomes in zip(faixas(a.sum(1), len(linhas)), linhas):
        for (x0, x1), nome in zip(faixas(a.sum(0), len(nomes)), nomes):
            c = a[y0:y1, x0:x1]; solto = folha == 'passivas'; xs, ys = np.flatnonzero(c.sum(0) > (2 if solto else c.shape[0] * .1)), np.flatnonzero(c.sum(1) > 2)
            q = im.crop((x0 + xs[0], y0 + ys[0], x0 + xs[-1] + 1, y0 + ys[-1] + 1)); print(nome, q.size)
            if solto: # sem moldura: guarda a proporção, no meio de um quadrado
                m = max(q.size); f = Image.new('RGBA', (m, m)); f.paste(q, ((m - q.width) // 2, (m - q.height) // 2)); f.resize((LADO, LADO), Image.LANCZOS).save(S + nome + '.webp', quality=88, alpha_quality=95, method=6); continue
            q.resize((LARGURA, ALTURA), Image.LANCZOS).save(S + nome + '.webp', quality=88, alpha_quality=95, method=6)

if __name__ == '__main__':
    os.makedirs(S, exist_ok=True)
    for f, l in FOLHAS.items(): recorta(f, l)
    print(sum(os.path.getsize(S + n) for n in os.listdir(S)) // 1024, 'KB')
