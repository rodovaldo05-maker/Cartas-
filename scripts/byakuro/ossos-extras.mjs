/** Ossos do cabelo, dos brincos, do manto, do cinto, das armas e do trono. */
export function maisOssos(E, fio, lados) {
  const YC = [134, 184, 236, 288], pc = [984, 994, 1010, 1020];
  fio('CabeloM', 'Head', YC.map((y, i) => [0, y, pc[i] + 4]));
  fio('Rabo', 'Head', [[0, 74, 980], [0, 66, 1004], [0, 84, 1034]]);
  const YM = [300, 500, 730, 970];
  fio('MantoM', 'Spine2', [[0, 300, 1052], [0, 500, 1103], [0, 730, 1141], [0, 970, 1180]]);
  E.Lanca = [[-254, 571, 1003], 'RightHand']; // o motor chama de Lanca a arma comprida que vai na mão; montar-byakuro.mjs a põe no meio do punho
  E.Bainha = [[116, 522, 838], 'Hips']; E.Trono = [[0, 1297, 905], 'Hips'];
  fio('PendA', 'Hips', [[44, 592, 826], [44, 648, 826], [44, 702, 826]]); fio('PendB', 'Hips', [[86, 590, 834], [86, 634, 834], [86, 678, 834]]);
  lados((s, l) => {
    fio(s + 'MantoF', 'Spine2', YM.map((y, i) => [l * [74, 108, 133, 146][i], y, [931, 942, 949, 950][i]]));
    fio(s + 'MantoS', s + 'Ombreira', YM.map((y, i) => [l * [166, 204, 256, 308][i], y, [965, 985, 998, 1008][i]]), s + 'Ombreira');
    fio(s + 'MantoT', 'Spine2', YM.map((y, i) => [l * [120, 148, 186, 222][i], y, [1038, 1080, 1108, 1136][i]]));
    fio(s + 'Cabelo', 'Head', YC.map((y, i) => [l * (26 + i * 2), y, pc[i] - 2]));
    fio(s + 'Mecha', 'Head', [[l * 37, 178, 958], [l * 44, 222, 914], [l * 50, 262, 868]]);
    fio(s + 'Franja', 'Head', [[l * 22, 106, 888], [l * 29, 138, l > 0 ? 871 : 906]]);
    E[s + 'Brinco1'] = [[l * 35.3, 158, 946.7], 'Head', null];
  });
}
