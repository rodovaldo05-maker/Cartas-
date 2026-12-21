// Visual do guerreiro escolhido no menu de personalização. Viaja como texto curto:
// 10 cores em hexadecimal (6 dígitos cada) seguidas do número do símbolo da camisa.
// Um "-" no lugar de uma cor mantém a cor original do laboratório.

/** peças personalizáveis, na ordem do texto. mats: materiais do laboratório que a peça recolore
 * (o primeiro é a cor de referência; os outros mantêm o contraste que tinham com ele). */
export const LOOK_SLOTS = [
  { id: 'cabelo', name: 'Cabelo', mats: ['Cachos • 1', 'Cachos • 0', 'Cachos • 2', 'Cachos • 3', 'Cachos • 4', 'Cachos • 5', 'Sobrancelha'], def: '382325' },
  { id: 'olhos', name: 'Olhos', mats: ['Mel', 'Olho • âmbar'], def: 'F9A22C' },
  { id: 'cachecol', name: 'Cachecol', mats: ['Cachecol • tangerina', 'Laranja • luz', 'Laranja • vinco'], def: 'F24A03' },
  { id: 'camisa', name: 'Camisa', mats: ['Colete • índigo'], def: '22253D' },
  { id: 'jaqueta', name: 'Jaqueta', mats: ['Reforços azuis', 'Tecido • sombra'], def: '323550' },
  { id: 'calca', name: 'Calça', mats: ['Calça • petróleo', 'Bolsos • verde', 'Calça • dobras'], def: '214344' },
  { id: 'sapatos', name: 'Sapatos', mats: ['Botas • noite', 'Botas • reforços'], def: '292538' },
  { id: 'manopla', name: 'Linha da manopla', mats: ['Energia • anéis', 'Energia • turquesa', 'Isolador'], def: '13F4FF' },
  { id: 'luvas', name: 'Luvas', mats: ['Luvas', 'Palma'], def: '30202C' },
  { id: 'simbolo', name: 'Cor do símbolo', mats: ['Insígnia • 0', 'Insígnia • 1', 'Insígnia • 2', 'Insígnia • 3', 'Insígnia • 4', 'Insígnia • 5'], def: 'FFE6BE' },
];
export const SYMBOLS = ['Coroa partida', 'Raio', 'Estrela', 'Coração', 'Chama', 'Diamante', 'Nenhum'];
export const SYMBOL_NONE = SYMBOLS.length - 1;
export const SCARF_SLOT = 2;

/** sugestões de cor por peça (a primeira é a original) */
export const SWATCHES = {
  cabelo: ['382325', '0E0B0D', '5A3418', '8C5A2B', 'D9A441', 'F2D78A', 'B8361E', 'E8E4DC', '3A6FD8', 'C04BD6', '3FB86B', 'FF6FA8'],
  olhos: ['F9A22C', '6B3A1E', '2E7BD6', '3FBF6A', '8FD4FF', 'B04BFF', 'E8352C', 'FFE14A', '9AA0A8', '1FD6C0'],
  cachecol: ['F24A03', 'E8352C', 'FFC21A', '2FC25A', '1F8FFF', '7A4BFF', 'FF4FA8', 'F4F1EA', '1C1C24', '1FD6C0'],
  camisa: ['22253D', '0F1015', 'F1EEE6', '7A1E22', '1F5B3A', '2E5FBF', '5B2A86', 'C9A227', '6B6F78', 'D3541E'],
  jaqueta: ['323550', '18191F', '6B3A1E', '8A1F2B', '2C6B47', '2E5FBF', 'C9A227', 'B9B6AE', 'D3541E', '4B2A6B'],
  calca: ['214344', '1A1C22', '2B3F73', '5A4632', '6B6F45', '7A1E22', 'C7B48A', '4A4F59', '2C6B47', 'E8E4DC'],
  sapatos: ['292538', '101014', 'F1EEE6', '7A1E22', '6B3A1E', '2E5FBF', '2C6B47', 'D3541E', 'C9A227', '8A8F99'],
  manopla: ['13F4FF', 'FF3B30', 'FFB21A', '4DFF6A', 'B474FF', 'FF4FD8', 'FFFFFF', '2F6BFF', 'FFE14A', '00FFB3'],
  luvas: ['30202C', '111114', '6B3A1E', 'C7A57A', 'F1EEE6', '8A1F2B', '2C6B47', '2E5FBF', 'D3541E', 'C9A227'],
  simbolo: ['FFE6BE', 'FFFFFF', 'FFC21A', 'FF3B30', '1F8FFF', '2FC25A', 'B474FF', '13F4FF', '111114', 'FF7A1A'],
};

const HEX = /^[0-9a-f]{6}$/i;
/** visual padrão: tudo original, com a coroa partida */
export function defaultLook() { return { colors: LOOK_SLOTS.map(() => null), symbol: 0 }; }
export function encodeLook(look) {
  const L = normalizeLook(look);
  return L.colors.map((c) => (c ? c.toUpperCase() : '-')).join('.') + ':' + L.symbol;
}
/** lê um texto de visual (de qualquer origem: armazenamento, rede); valores inválidos viram o original */
export function decodeLook(s) {
  const L = defaultLook();
  if (typeof s !== 'string' || s.length > 120) return L;
  const [cols, sym] = s.split(':');
  const parts = (cols || '').split('.');
  for (let i = 0; i < LOOK_SLOTS.length; i++) if (HEX.test(parts[i] || '')) L.colors[i] = parts[i].toUpperCase();
  const k = parseInt(sym, 10); if (Number.isInteger(k) && k >= 0 && k < SYMBOLS.length) L.symbol = k;
  return L;
}
export function normalizeLook(look) {
  const L = defaultLook();
  if (!look || typeof look !== 'object') return L;
  for (let i = 0; i < LOOK_SLOTS.length; i++) { const c = look.colors?.[i]; if (typeof c === 'string' && HEX.test(c)) L.colors[i] = c.toUpperCase(); }
  if (Number.isInteger(look.symbol) && look.symbol >= 0 && look.symbol < SYMBOLS.length) L.symbol = look.symbol;
  return L;
}
/** texto de visual seguro (para o servidor e a simulação) ou null */
export function cleanLook(s) { return typeof s === 'string' && s.length <= 120 ? encodeLook(decodeLook(s)) : null; }
