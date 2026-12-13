import test from 'node:test';
import assert from 'node:assert/strict';
import { erstelleSpeicher, pruefeExport, speichereAufnahme, ladeAufnahmen, EXPORT_FORMAT } from '../js/storage.js';

// Speicher im Arbeitsspeicher, mehrere Schlüssel.
const ram = (start = {}) => {
  const d = { ...start };
  return { getItem: k => d[k] ?? null, setItem: (k, v) => { d[k] = v; }, daten: d };
};
const check = { deutlichkeit: 3, tempo: 4, pausen: 2, struktur: 5, verbindung: 3 };
const eintrag = (wpm, datum = '2026-12-12') => ({ datum, check, wpm, pausen: 12.5, fuellwoerter: 2 });

test('ein Eintrag pro Tag', () => {
  const s = erstelleSpeicher(ram());
  s.speichere(eintrag(120)); s.speichere(eintrag(130));
  assert.deepEqual(s.ladeEintraege(), [eintrag(130)]);
});

test('kaputte Daten und voller Speicher bringen nichts zum Absturz', () => {
  assert.deepEqual(erstelleSpeicher(ram({ 'artikulationstrainer.eintraege.v2': '{kaputt' })).ladeEintraege(), []);
  const voll = { getItem: () => null, setItem: () => { throw new Error('quota'); } };
  assert.equal(erstelleSpeicher(voll).speichere(eintrag(1)), false);
  assert.equal(erstelleSpeicher(voll).setzeAuftrag('2026-12-12', true), false);
});

test('gesperrter oder fehlender Speicher bringt nichts zum Absturz', () => {
  const gesperrt = { getItem: () => { throw new Error('SecurityError'); }, setItem: () => { throw new Error('SecurityError'); } };
  for (const s of [erstelleSpeicher(gesperrt), erstelleSpeicher(null), erstelleSpeicher()]) {
    assert.deepEqual(s.ladeEintraege(), []);
    assert.equal(s.speichere(eintrag(1)), false);
    assert.deepEqual(s.ladeAuftraege(), []);
    assert.equal(s.ladeStart(), null);
  }
});

test('Werte 1 bis 5, ungültige Einträge werden nicht gespeichert', () => {
  const s = erstelleSpeicher(ram());
  assert.equal(s.speichere({ ...eintrag(1), check: { ...check, tempo: 6 } }), false);
  assert.equal(s.speichere({ ...eintrag(1), check: { ...check, tempo: 0 } }), false);
  assert.equal(s.speichere({ ...eintrag(1), check: { deutlichkeit: 3 } }), false);
  assert.equal(s.speichere({ ...eintrag(null), pausen: null, fuellwoerter: null }), true);
});

test('alte Einträge (Version 1) bleiben für Serie und Tage erhalten, ohne alte Bewertung', () => {
  const alt = JSON.stringify([{ datum: '2026-12-10', check: { deutlich: 2, tempo: 2, fuellwoerter: 1, punkt: 2, fuehrung: 3 }, wpm: 128 }]);
  const s = erstelleSpeicher(ram({ 'artikulationstrainer.eintraege.v1': alt }));
  assert.deepEqual(s.ladeEintraege(), [{ datum: '2026-12-10', check: null, wpm: 128, pausen: null, fuellwoerter: null }]);
  s.speichere(eintrag(130));
  assert.deepEqual(s.ladeEintraege().map(e => e.datum), ['2026-12-10', '2026-12-12']);
});

test('Alltagsaufträge abhaken und wieder entfernen', () => {
  const s = erstelleSpeicher(ram());
  assert.equal(s.setzeAuftrag('2026-12-12', true), true);
  s.setzeAuftrag('2026-12-13', true);
  s.setzeAuftrag('2026-12-12', false);
  assert.deepEqual(s.ladeAuftraege(), ['2026-12-13']);
  assert.equal(s.setzeAuftrag('kein-datum', true), false);
});

test('Starttag wird nur einmal gesetzt', () => {
  const s = erstelleSpeicher(ram());
  assert.equal(s.ladeStart(), null);
  s.setzeStartFallsLeer('2026-12-13');
  s.setzeStartFallsLeer('2027-01-01');
  assert.equal(s.ladeStart(), '2026-12-13');
});

test('Export: Prüfung erkennt gültige und ungültige Dateien', () => {
  const gut = {
    format: EXPORT_FORMAT, eintraege: [eintrag(120)], auftraege: ['2026-12-12'], start: '2026-12-01',
    aufnahmen: [{ id: 'x1', art: 'vergleich-text', datum: '2026-12-12', typ: 'audio/mp4', daten: 'AAEC' }],
  };
  const ok = pruefeExport(gut);
  assert.equal(ok.eintraege.length, 1);
  assert.equal(ok.aufnahmen.length, 1);
  assert.throws(() => pruefeExport({ format: 'etwas-anderes' }), /keine Sicherung/);
  assert.throws(() => pruefeExport(null), /keine Sicherung/);
  const gemischt = pruefeExport({ ...gut, eintraege: [eintrag(1), { datum: 'x' }], aufnahmen: [...gut.aufnahmen, { id: 'y' }] });
  assert.equal(gemischt.eintraege.length, 1);
  assert.equal(gemischt.aufnahmen.length, 1);
});

test('Aufnahmen ohne IndexedDB: kein Absturz', async () => {
  assert.equal(await speichereAufnahme({ art: 'vergleich-text', datum: '2026-12-12' }, new Blob(['x'])), null);
  assert.deepEqual(await ladeAufnahmen(), []);
});
