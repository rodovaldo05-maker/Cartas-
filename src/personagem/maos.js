// Formas da mão. Cada dedo tem três juntas próprias; aqui está quanto cada uma dobra, em graus a partir da mão espalmada (+ para dentro da palma, − para trás), e o leque: quanto o dedo abre para o lado do polegar.
// Uma pose escolhe a forma com `dL` e `dR`. Sem forma, vale a mão que só abre e fecha (`mL`, `mR`). O punho cerrado é o de cada corpo, que vem no modelo.
const D = ['Index', 'Middle', 'Ring', 'Pinky'];
/** quatro dedos com a mesma dobra, ou uma dobra para cada um · leque de cada dedo · polegar [três juntas] e o leque dele */
const f = (dobra, leque, polegar, abre) => ({ ...Object.fromEntries(D.map((n, i) => [n, [...(Array.isArray(dobra[0]) ? dobra[i] : dobra), leque[i]]])), Thumb: [...polegar, abre] });
const FECHADO = [82, 94, 58];
export const FORMAS = {
  aberta: f([[4, 10, 8], [8, 14, 10], [12, 18, 12], [15, 22, 14]], [5, 1, -3, -8], [2, 8, 6], -8), // solta, dedos quase retos
  frouxa: f([[34, 44, 28], [38, 50, 30], [42, 54, 32], [46, 56, 34]], [3, 0, -2, -5], [8, 20, 16], -20), // meio fechada: a guarda de quem agarra e chuta
  palma: f([-16, 30, 26], [4, 0, -2, -6], [6, 30, 24], -34), // o calcanhar da mão à frente, pontas recolhidas
  faca: f([[0, 5, 4], [2, 6, 5], [2, 6, 5], [0, 5, 4]], [-3, 0, 2, 5], [16, 34, 26], -44), // dedos juntos e retos, polegar guardado: corte e estocada de mão
  tigre: f([[-24, 74, 52], [-26, 76, 52], [-24, 74, 52], [-20, 70, 50]], [12, 3, -6, -16], [-12, 42, 46], 10), // garra de tigre: palma aberta, pontas em gancho
  gancho: f([[56, 26, 10], [62, 30, 12], [86, 92, 56], [90, 94, 56]], [-2, 2, 2, 4], [26, 24, 12], -46), // louva-a-deus: indicador e médio pendem, o resto fecha
  dragao: f([[-14, 8, 6], [0, 18, 12], [12, 26, 16], [16, 28, 18]], [18, 5, -5, -13], [-8, 20, 12], 8), // boca de tigre redonda e indicador em pé: palma do bagua
  sinal: f([[2, 2, 2], [2, 2, 2], FECHADO, FECHADO], [-1, 1, 0, 0], [26, 44, 40], -40), // o selo do ninja: indicador e médio juntos e retos
  aponta: f([[0, 2, 2], FECHADO, FECHADO, FECHADO], [0, 0, 0, 0], [26, 40, 36], -34),
  charuto: f([[26, 26, 10], [24, 30, 12], [58, 62, 34], [68, 70, 38]], [5, -4, 0, -4], [10, 24, 18], -30), // indicador e médio seguram o charuto; os outros dois recolhem
  revolver: f([[24, 46, 30], [70, 80, 44], [76, 84, 48], [80, 86, 50]], [3, 0, 0, 0], [34, 34, 26], -52), // coronha fechada na palma, indicador na guarda do gatilho
  ameaca: f([[-10, 40, 30], [-10, 42, 32], [-8, 42, 32], [-6, 40, 30]], [13, 3, -8, -19], [-14, 10, 16], 20), // dedos abertos em garra
  solta: f([[18, 30, 20], [24, 36, 22], [30, 40, 24], [34, 42, 26]], [5, 1, -3, -8], [8, 20, 16], -18), // sem força: os dedos pendem, cada um num ponto
  garra: f([[-6, 40, 32], [-4, 44, 34], [-2, 42, 34], [2, 38, 30]], [12, 3, -7, -17], [-10, 24, 26], 6), // dedos em gancho
  coca: f([[8, 42, 30], [14, 46, 32], [20, 48, 34], [26, 50, 34]], [5, 1, -3, -8], [16, 26, 20], -20),
};
/** Quanto cada forma se mexe sozinha: a mão aberta nunca fica imóvel. */
export const VIDA = { aberta: 3, frouxa: 3.4, palma: 1.2, faca: 0.6, sinal: 0.5, tigre: 5, gancho: 2.4, dragao: 2.6, charuto: 2.2, revolver: 0.4, ameaca: 5, solta: 4, garra: 4.5, fio: 6, afago: 5, coca: 7 };
/** Os dedos não fecham juntos: o mínimo chega primeiro e o indicador por último. */
export const PRESSA = { Pinky: 30, Ring: 28, Middle: 26, Index: 24, Thumb: 21 };
export const FASE = { Index: 0, Middle: 0.13, Ring: 0.27, Pinky: 0.42, Thumb: 0.6 };
