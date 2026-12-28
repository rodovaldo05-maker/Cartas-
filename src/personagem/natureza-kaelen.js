// KAELEN, PORTADOR DO CÓDIGO: tudo o que é número dele está aqui e em ./golpes-kaelen.js, na base e transformado no ZERO.
import { criarAcoes } from './animacoes/comum.js';
import kaelen_ from './animacoes/kaelen.js';
import zero_ from './animacoes/kaelen-zero.js';
import { KIT_KAELEN, KIT_ZERO } from './golpes-kaelen.js';

export const kaelen = ({ vis, QUENTE }) => {
  const kl = vis({ cabelo: 'curto', jaqueta: 'cintura', topo: null, pescoco: null, costas: null, braco: null, punho: null }, { pele: '#1d1c1f', rosto: '#464749', junta: '#c4561c', energia: '#ff9a2a', pano: '#49586a', carne: '#dba57e' });
  return {
    nome: 'Kaelen', apelido: 'Portador do Código', tipo: 'Versátil · Código',
    passiva: ['Sincronia do Núcleo', 'cada golpe que pega acende um dos três pontos do núcleo e adianta a recarga da habilidade. Com os três acesos, a transformação dura mais. No Zero ela vira Zero Absoluto: cada golpe esfria o rival, que fica mais lento; no terceiro grau, um golpe forte o congela em pé.'],
    ativa: ['Ativação do Código', 'HABILIDADE transforma o Kaelen no ZERO: ele desliza, bate com o braço de gelo e, com HABILIDADE de novo, solta a Lança de Geada, que deixa o chão congelado. Para voltar antes do tempo: DEFESA, DEFESA, HABILIDADE.'],
    efeitos: ['transforma'], carga: ['#ff7a1a', '#ffc65a'], brilho: ['#ff7a1a', '#ffc65a', '#fff0d0'], vida: 10300, mitiga: 0.12, custoH: 30, esperaH: 4, escala: [1, 0.86, 0.73, 0.61, 0.49, 0.33], cancela: { SS: 'habilidade' }, armadura: false, raio: 0.66,
    sincronia: { max: 3, dura: 5, corta: 0.5 }, // pontos, segundos até apagar, segundos que cada acerto tira da recarga
    // A transformação. `blend` e `volta`: segundos da troca de corpo, na ida e na volta · `dura`: segundos de Zero; `cheio`: quantos a mais com os três pontos acesos · `recarga`: segundos até poder virar de novo, se ele mesmo voltou ou se o tempo acabou
    // `onda`: o que a chegada do Zero empurra · `frio`: graus, quanto duram, quanto cada um tira do passo, da esquiva e do retorno dos golpes do rival; `congela` e `chao`: segundos de gelo em pé e caído; `degelo`: até poder congelar outra vez · `lanca`: metros, m/s, segundos da trilha, meia largura dela, e o passo do rival em cima
    codigo: { blend: 0.11, volta: 0.18, dura: 12, cheio: 3, recarga: { pedido: 2, tempo: 4.5 }, onda: { raio: 2.2, empurra: 9 }, frio: { max: 3, dura: 2.5, passo: 0.09, esquiva: 0.1, retorno: 0.09, congela: 0.7, chao: 0.75, degelo: 5 }, lanca: { alcance: 8, veloc: 17, dura: 5, larga: 0.95, passo: 0.62, desliza: 1.22 } },
    // O que está em cada forma passa por cima do que vale para o lutador inteiro. `desliza`: quanto o chão o segura (os outros: 13) e quanto do empurrão dos golpes leves ele sente
    posturas: [
      { postura: 'Base', kit: 'kaelen' },
      { postura: 'Zero', kit: 'kaelen_zero', estilo: 'geada', sincronia: null, velocidade: 1.18, custoH: 26, esperaH: 2, efeitos: ['geada'], cancela: { SS: 'habilidade', CC: 'habilidade' }, raio: 0.68, agarra: 'chaveGelo', carga: ['#8fd8f5', '#eafaff'], brilho: ['#8fd8f5', '#dff6fd', '#ffffff'], desliza: { chao: 5.2, empurra: 0.65 }, guarda: { com: 'geada', cor: '#8fd8f5' }, esquiva: { quadros: 20, dist: 4.9, livre: 12, efeito: 'patina' } },
    ],
    terror: { nome: 'Sincronia Total', cena: 'sincronia', cam: { r: 7.9, y: 1.35, mira: 1.55 }, crava: 0.45, cresce: 0.3, abre: 1.5, solta: 3.75, energia: 34, raio: 9, dura: 4.5, lento: 0.72, fraco: 0.85 },
    estilo: 'codigo', velocidade: 1.08, alcance: 0, guarda: { com: 'ferro', reduz: 0.74, sobe: 6, aparo: 6, folga: 10, para: 4, recua: 1.5, choca: 0, cor: '#ff9a2a' }, esquiva: { quadros: 18, dist: 4.1, livre: 11, efeito: 'codigo' }, agarra: 'pulso', braco: 0.1,
    acoes: () => Object.assign(criarAcoes(kaelen_, KIT_KAELEN), { posturas: [null, criarAcoes(zero_, KIT_ZERO)], formas: [null, { tamanho: 1.045, cores: { pele: '#1d1c1f', rosto: '#464749', junta: '#c4561c', pano: '#49586a', carne: '#dba57e', acabamento: 'fosco' } }] }), // `formas`: o Zero tem as cores da folha dele, seja qual for a roupa; só a energia acompanha
    conjuntos: {
      Código: kl(),
      'Turno da Noite': kl({ pele: '#2b3346', junta: '#b8641e', pano: '#33343c', topo: ['gorro'], pescoco: ['fone'], jaqueta: ['colete'], costas: ['mochila', '#4a4e58'], punho: ['luva'] }),
      'Rua de Baixo': kl({ pele: '#d8d2c6', rosto: '#5a5f6b', junta: '#2f5c96', energia: '#3cc8ff', pano: '#2c2c34', cabelo: ['raspado'], topo: ['bone'], pescoco: ['placa'], costas: ['skate'], punho: ['munhequeira'] }),
      Sucateiro: kl({ pele: '#4a3a2c', rosto: '#7a5c36', junta: '#8a5a2a', energia: '#ffc65a', pano: '#4c4436', topo: ['solda', '#9a7a52'], jaqueta: ['cinto'], costas: ['espada', '#9a7a52'], braco: ['corrente'], punho: ['faixa'] }),
      Sobrecarga: kl({ pele: '#232126', rosto: '#383a42', junta: '#7a1a24', energia: '#ff4a2a', pano: '#2a2a31', cabelo: ['moicano'], jaqueta: ['colete'], costas: ['radiador', '#5a3a3c'], braco: ['tubos'], punho: ['luva'] }),
      'Rede Fantasma': kl({ pele: '#1b1f2a', rosto: '#2c2f3a', junta: '#3a2f5c', energia: '#c06cff', pano: '#24262f', cabelo: ['preso', '#2a2224'], pescoco: ['cachecol'], braco: ['lamina'], punho: ['faixa', '#3a3a46'], acabamento: 'perolado' }),
      'Vírus Verde': kl({ pele: '#1d2620', rosto: '#4a5248', junta: '#3f6238', energia: '#8dff5a', pano: '#5a5a44', topo: ['bandana'], jaqueta: ['cinto', '#4a4a30'], costas: ['mochila', '#3f4a34'], braco: ['pano'], punho: ['faixa'] }),
      'Núcleo de Ouro': kl({ pele: '#1d1c1f', rosto: '#b98a3c', junta: '#e0d8c6', energia: '#ffd25a', pano: '#2c2a2c', cabelo: ['raspado'], pescoco: ['placa', '#b98a3c'], costas: ['radiador', '#b98a3c'], punho: ['munhequeira'], acabamento: 'polido' }),
    },
    rival: { ...kl({ pele: '#2b3346', rosto: '#5a5f6b', junta: '#2f5c96', energia: '#3cc8ff', pano: '#33343c' }), contra: QUENTE },
    fixos: ['cabelo'], sem: { cabelo: 'Careca' }, // no sorteio e nos conjuntos vai sempre com cabelo; careca, só se a pessoa escolher
    brigam: [['pescoco:cachecol', 'costas']], // o que não combina: no sorteio sai o segundo; à mão, fica o que a pessoa acabou de escolher
    abas: { pele: 'Camiseta', rosto: 'Ferro', junta: 'Jaqueta', energia: 'Código', pano: 'Calça', carne: 'Pele', cabelo: 'Cabelo', pescoco: 'Pescoço', jaqueta: 'Roupa', costas: 'Costas', braco: 'Braço de ferro', punho: 'Mão direita' },
    foco: { topo: [2.3, 0.4, 0.45], cabelo: [2.25, 0.4, 0.55], pescoco: [2.1, 0.42, 0.3], jaqueta: [1.3, 0.68, 0.4], costas: [1.72, 0.56, 2.75], braco: [1.62, 0.56, 1.35], punho: [1.42, 0.58, -0.6] }, ossos: { topo: 'Head', cabelo: 'Head', pescoco: 'Neck', jaqueta: 'Hips', costas: 'Spine2', braco: 'LeftForeArm', punho: 'RightForeArm' }, // onde a câmera do guarda-roupa olha e onde fica o ponto de toque
    paletas: {
      pele: ['#1d1c1f', '#2b3346', '#4a1a1e', '#26352c', '#4a3a2c', '#d8d2c6'], rosto: ['#464749', '#2c2f3a', '#5a5f6b', '#8a8f9c', '#7a5c36', '#b98a3c'], junta: ['#c4561c', '#2f5c96', '#7a1a24', '#3f6238', '#3a2f5c', '#8a5a2a', '#e0d8c6', '#26262c'], energia: ['#ff9a2a', '#3cc8ff', '#ff4a2a', '#8dff5a', '#c06cff', '#ffd25a', '#ffffff'], pano: ['#49586a', '#2c2c34', '#6a5a42', '#3f5a44', '#8a8f9c'], carne: ['#dba57e', '#b07a52', '#7a4e34', '#f0c8a8'],
      topo: ['#c4561c', '#2f5c96', '#7a1a24', '#3f6238', '#3a2f5c', '#3a3f4a', '#e0d8c6', '#6a6f7a'], cabelo: ['#573828', '#2a2224', '#8a5a34', '#c9a86a', '#8a8f9c', '#d8d2c6', '#7a2a1e', '#2f5c96'], pescoco: ['#b9bfca', '#b98a3c', '#464749', '#c4561c', '#2f5c96', '#7a1a24', '#3f6238', '#3a2f5c'],
      jaqueta: ['#c4561c', '#2f5c96', '#7a1a24', '#3f6238', '#3a2f5c', '#5a3d2a', '#26262c'], braco: ['#4d5058', '#26262b', '#8d939f', '#b98a3c', '#c4561c', '#2f5c96', '#7a1a24', '#3f6238'], punho: ['#cfc4ae', '#c4561c', '#2f5c96', '#7a1a24', '#33291f', '#3a3a46'], '': ['#6b5a3c', '#4d5058', '#7d8390', '#c4561c', '#2f5c96', '#3f4a34', '#b98a3c'],
    },
  };
};
