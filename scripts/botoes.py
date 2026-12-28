"""Botões e passivas: recorta das cinco folhas (assets/personagem/folhas/botoes) e das artes avulsas (a pasta `avulsas`, uma figura por arquivo) cada figura, com o contorno que ela já tem.
Só recorta: nada é redesenhado. `acoes` traz os sete botões que todos usam e o raio, que representa "habilidade" nos menus; `habilidades-*`, a habilidade de cada lutador; `armas`, a troca de arma da Sombra; `passivas`, os símbolos sem moldura.
Uso: python3 scripts/botoes.py   (precisa de Pillow e numpy)   Saída: assets/personagem/botoes/<ação>, hab-<lutador>, arma-<n>, alma-<n> e passiva-<lutador>[-off].webp, e as fotos de perfil em assets/personagem/retratos"""
import os
import numpy as np
from PIL import Image
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../assets/personagem/'); D, S = A + 'folhas/botoes/', A + 'botoes/'
FOLHAS = {
    'acoes': [['pulo', 'chute', 'habilidade', 'defesa'], ['soco', 'forte', 'agarrar', 'esquiva']],
    'habilidades-1': [[None, 'hab-bruto', 'hab-septico', 'hab-vanguarda', 'hab-automato'], ['hab-laminar', 'hab-lobisomem', 'hab-trovao', 'hab-chamas', 'hab-sombra']],
    'habilidades-2': [['hab-espantalho', 'hab-behemoth', 'hab-peste'], ['hab-imperial', None, 'hab-lord'], ['hab-anubis', 'hab-arauto', None]],
    'armas': [['arma-0', 'arma-1', 'arma-2']],
    'passivas': [['passiva-bruto', 'passiva-septico', 'passiva-vanguarda'], ['passiva-automato', 'passiva-laminar', 'passiva-lobisomem'], ['passiva-trovao', 'passiva-chamas', 'passiva-sombra']],
}
AVULSAS = { # arquivo de `avulsas` -> nome no jogo; estas tomam o lugar do que a folha trazia (None, ali em cima)
    'Cerne_Raizes_Vivas': 'hab-original', 'Don_Cronos_Volta_Temporal': 'hab-cronos', 'Arauto_do_Eclipse_Colapso_Solar': 'hab-eclipse', 'Vael_Ruptura_de_Teto': 'hab-vael',
    'Arauto_das_Sombras_Convocacao_de_Almas': 'hab-almas', 'Arauto_das_Sombras_Troca_de_lugar': 'hab-almas-lugar', 'Arauto_das_Sombras_Fluxo': 'alma-0', 'Arauto_das_Sombras_Impacto': 'alma-1', 'Arauto_das_Sombras_Sombra': 'alma-2',
}
PASSIVAS = { # as duas versões de cada uma: `coloridas` (valendo) e `apagadas` (esperando, com -off no nome)
    'Kaelen_Sincronia_do_Nucleo': 'passiva-kaelen', 'Zero_Zero_Absoluto': 'passiva-zero', # o Zero é a segunda forma do Kaelen; a do Colosso ainda não veio
    'Cerne_Aneis_de_Carvalho': 'passiva-original', 'Vael_Negacao_Parcial': 'passiva-vael', 'Arauto_das_Sombras_Tres_Almas': 'passiva-almas',
    'Arauto_das_Sombras_Cadencia_Lunar': 'passiva-alma-0', 'Arauto_das_Sombras_Peso_da_Sombra': 'passiva-alma-1', 'Arauto_das_Sombras_Rastro_Espectral': 'passiva-alma-2',
}
APAGADAS = { # as que só vieram apagadas; nas nove primeiras, a colorida está na folha `passivas`
    'Bruto_Massa_Inercial': 'bruto', 'Septico_Toque_Corrosivo': 'septico', 'Vanguarda_Baluarte': 'vanguarda', 'Automato_Pressao_Constante': 'automato', 'Laminar_Fio_de_Navalha': 'laminar', 'Lobisomem_Furia_Acorrentada': 'lobisomem', 'Trovao_Condutor_do_Abismo': 'trovao', 'Chamas_Ignicao_Acanista': 'chamas', 'Sombra_Arsenal_das_Sombras': 'sombra',
    'Espantalho_Corvo_e_Brasa': 'espantalho', 'Behemoth_Instinto_Primordial': 'behemoth', 'Doutor_Triagem_Carmim': 'peste', 'Vanguarda_Imperial_Imposicao_Imperial': 'imperial', 'Don_Cronos_Presenca_Intimidadora': 'cronos', 'Laminar_Lord_Desabrochar_Carmesim': 'lord', 'Anubis_Peso_do_Coracao': 'anubis', 'Arauto_Capacitor': 'arauto', 'Arauto_do_Eclipse_Brasa_Latente': 'eclipse',
}
PERFIS = {
    'Cerne': 'original', 'Bruto': 'bruto', 'Septico': 'septico', 'Vanguarda': 'vanguarda', 'Automato': 'automato', 'Laminar': 'laminar', 'Lobisomem': 'lobisomem', 'Trovao': 'trovao', 'Chamas': 'chamas', 'Sombra': 'sombra', 'Espantalho': 'espantalho', 'Behemoth': 'behemoth', 'Doutor': 'peste', 'Vanguarda_Imperial': 'imperial',
    'Don_Cronos': 'cronos', 'Laminar_Lord': 'lord', 'Anubis': 'anubis', 'Arauto_da_Tempestade': 'arauto', 'Arauto_do_Eclipse': 'eclipse', 'Arauto_das_Sombras': 'almas', 'Vael': 'vael', 'Kaelen': 'kaelen', 'Zero': 'zero',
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
            if not nome: continue
            c = a[y0:y1, x0:x1]; solto = folha == 'passivas'; xs, ys = np.flatnonzero(c.sum(0) > (2 if solto else c.shape[0] * .1)), np.flatnonzero(c.sum(1) > 2)
            q = im.crop((x0 + xs[0], y0 + ys[0], x0 + xs[-1] + 1, y0 + ys[-1] + 1)); print(nome, q.size)
            if solto: # sem moldura: guarda a proporção, no meio de um quadrado
                m = max(q.size); f = Image.new('RGBA', (m, m)); f.paste(q, ((m - q.width) // 2, (m - q.height) // 2)); f.resize((LADO, LADO), Image.LANCZOS).save(S + nome + '.webp', quality=88, alpha_quality=95, method=6); continue
            q.resize((LARGURA, ALTURA), Image.LANCZOS).save(S + nome + '.webp', quality=88, alpha_quality=95, method=6)

def avulsas():
    """Uma figura por arquivo: tira só a margem vazia. As duas versões da passiva usam o mesmo recorte, para não pularem quando uma dá lugar à outra."""
    abre = lambda n: Image.open(D + 'avulsas/' + n + '.png').convert('RGBA')
    def quadrado(im, c): x0, y0, x1, y1 = c; m = max(x1 - x0, y1 - y0); x, y = (x0 + x1 - m) // 2, (y0 + y1 - m) // 2; return im.crop((x, y, x + m, y + m)).resize((LADO, LADO), Image.LANCZOS)
    def margem(im): return im.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox()
    def grava(im, nome): im.save(S + nome + '.webp', quality=88, alpha_quality=95, method=6); print(nome, im.size)
    for f, nome in AVULSAS.items(): im = abre(f); grava(im.crop(margem(im)).resize((LARGURA, ALTURA), Image.LANCZOS), nome)
    for f, nome in PASSIVAS.items():
        a, b = abre('coloridas/' + f), abre('apagadas/' + f)
        for im, fim in ((a, ''), (b, '-off')): grava(quadrado(im, margem(b)), nome + fim)
    for f, id in APAGADAS.items(): im = abre('apagadas/' + f); grava(quadrado(im, margem(im)), 'passiva-' + id + '-off')

def perfis():
    """As fotos de perfil já vêm com fundo e moldura: tira só a margem vazia."""
    for f, id in PERFIS.items():
        im = Image.open(A + 'folhas/perfis/' + f + '.webp').convert('RGBA'); im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox())
        im.resize((320, 368), Image.LANCZOS).save(A + 'retratos/' + id + '.webp', quality=86, alpha_quality=95, method=6); print(id, im.size)

if __name__ == '__main__':
    os.makedirs(S, exist_ok=True)
    for f, l in FOLHAS.items(): recorta(f, l)
    avulsas(); perfis()
    print(sum(os.path.getsize(S + n) for n in os.listdir(S)) // 1024, 'KB')
