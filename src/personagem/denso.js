// Dados binários como texto da página: 13 bits em cada 2 letras, das 91 que passam sem escape num texto entre aspas dentro do HTML. Ocupa 8% menos que base64.
const LETRAS = Array.from({ length: 95 }, (_, i) => i + 32).filter((c) => !'"\'\\<'.includes(String.fromCharCode(c)));
export function adensa(b) {
  const s = new Uint8Array(Math.ceil(b.length * 8 / 13) * 2); let n = 0, k = 0, v = 0; const poe = (x) => { s[n++] = LETRAS[x % 91]; s[n++] = LETRAS[(x / 91) | 0]; };
  for (const x of b) { v |= x << k; k += 8; if (k >= 13) { poe(v & 8191); v >>>= 13; k -= 13; } } if (k > 0) poe(v & 8191); // o começo do texto diz o tamanho
  return b.length + '|' + new TextDecoder().decode(s);
}
export function dilui(t) {
  const i0 = t.indexOf('|') + 1, b = new Uint8Array(+t.slice(0, i0 - 1)), V = new Uint8Array(127); LETRAS.forEach((c, i) => { V[c] = i; }); let v = 0, k = 0, n = 0;
  for (let i = i0; n < b.length; i += 2) { v |= (V[t.charCodeAt(i)] + 91 * V[t.charCodeAt(i + 1)]) << k; k += 13; while (k >= 8 && n < b.length) { b[n++] = v & 255; v >>>= 8; k -= 8; } }
  return b;
}
