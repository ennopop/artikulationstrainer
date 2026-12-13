import test from 'node:test';
import assert from 'node:assert/strict';
import { erstelleSpeicher, speichereReferenz, ladeReferenzen } from '../js/storage.js';

const ram = (start = null) => { let v = start; return { getItem: () => v, setItem: (_, n) => { v = n; } }; };
const eintrag = wpm => ({ datum: '2026-12-12', check: { deutlich: 2, tempo: 2, fuellwoerter: 1, punkt: 2, fuehrung: 3 }, wpm });

test('ein Eintrag pro Tag', () => {
  const s = erstelleSpeicher(ram());
  s.speichere(eintrag(120)); s.speichere(eintrag(130));
  assert.deepEqual(s.ladeEintraege(), [eintrag(130)]);
});

test('kaputte Daten und voller Speicher bringen nichts zum Absturz', () => {
  assert.deepEqual(erstelleSpeicher(ram('{kaputt')).ladeEintraege(), []);
  const voll = { getItem: () => null, setItem: () => { throw new Error('quota'); } };
  assert.equal(erstelleSpeicher(voll).speichere(eintrag(1)), false);
});

test('gesperrter oder fehlender Speicher bringt nichts zum Absturz', () => {
  const gesperrt = { getItem: () => { throw new Error('SecurityError'); }, setItem: () => { throw new Error('SecurityError'); } };
  assert.deepEqual(erstelleSpeicher(gesperrt).ladeEintraege(), []);
  assert.equal(erstelleSpeicher(gesperrt).speichere(eintrag(1)), false);
  assert.deepEqual(erstelleSpeicher(null).ladeEintraege(), []);
  assert.equal(erstelleSpeicher(null).speichere(eintrag(1)), false);
  // In Node gibt es kein localStorage: Standardwert darf nicht abstürzen.
  assert.deepEqual(erstelleSpeicher().ladeEintraege(), []);
});

test('einzelne kaputte Einträge werden übersprungen, Rest nach Datum sortiert', () => {
  const gut1 = { ...eintrag(null), datum: '2026-12-10' };
  const gut2 = { ...eintrag(140), datum: '2026-12-05' };
  const daten = JSON.stringify([gut1, null, 'x', { datum: 'gestern' }, { ...gut1, datum: '2026-12-11', check: { deutlich: 7 } }, gut2]);
  assert.deepEqual(erstelleSpeicher(ram(daten)).ladeEintraege(), [gut2, gut1]);
  assert.deepEqual(erstelleSpeicher(ram('{"kein":"array"}')).ladeEintraege(), []);
});

test('ungültige Einträge werden nicht gespeichert', () => {
  const s = erstelleSpeicher(ram());
  assert.equal(s.speichere({ datum: '2026-12-12', check: {}, wpm: null }), false);
  assert.equal(s.speichere(eintrag(120)), true);
  assert.deepEqual(s.ladeEintraege(), [eintrag(120)]);
});

test('Referenzaufnahmen ohne IndexedDB: kein Absturz', async () => {
  assert.equal(await speichereReferenz('2026-12', new Blob(['x'])), false);
  assert.deepEqual(await ladeReferenzen(), []);
});
