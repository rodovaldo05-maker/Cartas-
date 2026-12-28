// As provocações: uma cena por lutador, sempre causada pelo gesto dele.
export { criarCena } from './base.js';
import { vulto } from './vulto.js';
import { tempestade } from './tempestade.js';
import { pantano } from './pantano.js';
import { falange } from './falange.js';
import { lancas } from './lancas.js';
import { rochedo } from './rochedo.js';
import { floresta } from './floresta.js';
import { cortes } from './cortes.js';
import { higanbana } from './higanbana.js';
import { alcateia } from './alcateia.js';
import { expresso } from './expresso.js';
import { vulcao } from './vulcao.js';
import { relogio } from './relogio.js';
import { balanca } from './balanca.js';
import { milharal } from './milharal.js';
import { era } from './era.js';
import { laboratorio } from './laboratorio.js';
import { pararaios } from './pararaios.js';
import { coroacao } from './coroacao.js';
import { vozes } from './vozes.js';
import { teto } from './teto.js';
import { sincronia } from './sincronia.js';
import { desfaz } from './desfaz.js';
import { fecha, FINAIS, MIOLO } from './finais.js';
export const CENAS = { vulto, tempestade, pantano, falange, lancas, rochedo, floresta, cortes, higanbana, alcateia, expresso, vulcao, relogio, balanca, milharal, era, laboratorio, pararaios, coroacao, vozes, teto, sincronia };
/** `so` numa finalização: ela não começa pela provocação; traz o clima e os planos de câmera desde o primeiro segundo. */
/** A provocação que não para no susto: a mesma cena, com o rival pronto para se desfazer e o fim que cabe a ela (finais.js). `avisa`: recebe o nome e os planos de câmera. */
export const remate = (nome, avisa) => (P) => {
  const X = P.mata = {}, r = P.lut.rival, so = FINAIS[nome].so, c = so ? { ...so, marcos: [], anda() {} } : CENAS[nome](P), D = desfaz(P, r, { miolo: MIOLO[r.id], planos: FINAIS[nome].planos }), f = fecha(P, D, r, X); avisa(f);
  return { ...c, marcos: [...c.marcos, ...f.marcos].sort((a, b) => a[0] - b[0]), anda(e) { f.anda(e); c.anda(e); } };
};
