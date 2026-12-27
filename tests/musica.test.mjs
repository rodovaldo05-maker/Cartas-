import test from 'node:test';
import assert from 'node:assert/strict';
import { TEMAS, le } from '../src/personagem/musica.js';

// uma melodia mais longa que os acordes derrubava a luta inteira quando a música começava
test('a melodia de cada música cabe exatamente nos compassos dela', () => {
  for (const [id, tema] of Object.entries(TEMAS)) assert.ok(le(structuredClone(tema)).fecha, id);
});
