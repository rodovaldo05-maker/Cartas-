import { original } from './original.js';
import { bruto } from './bruto.js';
import { septico } from './septico.js';
import { vanguarda } from './vanguarda.js';
import { imperial } from './imperial.js';
import { automato } from './automato.js';
import { cronos } from './cronos.js';
import { laminar } from './laminar.js';
import { lord } from './lord.js';
import { lobisomem } from './lobisomem.js';
import { anubis } from './anubis.js';
import { trovao } from './trovao.js';
import { espantalho } from './espantalho.js';
import { sombra } from './sombra.js';
import { chamas } from './chamas.js';

/** Como cada lutador entra na arena antes da luta. As poses estão em ../animacoes/chegadas.js. */
export const CHEGADAS = { original, espantalho, bruto, behemoth: bruto, septico, peste: septico, vanguarda, imperial, automato, cronos, laminar, lord, lobisomem, anubis, trovao, arauto: trovao, sombra, chamas };
