import test from 'node:test';
import assert from 'node:assert/strict';
import * as I from '../js/inhalte.js';

test('genug Inhalte, eindeutige IDs', () => {
  const minimum = { AUFWAERMEN: 8, LESETEXTE: 20, THEMEN: 30, ANSAGEN: 20, LEKTIONEN: 8 };
  for (const [name, n] of Object.entries(minimum)) {
    assert.ok(I[name].length >= n, name);
    assert.equal(new Set(I[name].map(e => e.id)).size, I[name].length, name);
    assert.ok(I[name].every(e => e.titel && e.text), name);
  }
});

test('Referenztext hat 60 bis 90 Wörter', () => {
  const woerter = I.REFERENZTEXT.split(/\s+/).filter(w => /[\p{L}\p{N}]/u.test(w)).length;
  assert.ok(woerter >= 60 && woerter <= 90, `${woerter} Wörter`);
});
