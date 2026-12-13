import test from 'node:test';
import assert from 'node:assert/strict';
import * as I from '../js/inhalte.js';
import { zaehleWoerter } from '../js/analyse.js';

test('genug Inhalte, eindeutige IDs', () => {
  const minimum = { UEBUNGEN: 25, LESETEXTE: 20, THEMEN: 30, ANSAGEN: 20, LEKTIONEN: 14, UEBUNGSSAETZE: 4, ALLTAGSAUFTRAEGE: 28 };
  for (const [name, n] of Object.entries(minimum)) {
    assert.ok(I[name].length >= n, name);
    assert.equal(new Set(I[name].map(e => e.id)).size, I[name].length, name);
    assert.ok(I[name].every(e => e.titel && e.text), name);
  }
});

test('Übungsbibliothek: jede Stufe ist belegt und bekannt', () => {
  const stufen = I.STUFEN.map(s => s.id);
  for (const u of I.UEBUNGEN) assert.ok(stufen.includes(u.stufe), u.id);
  for (const s of stufen) assert.ok(I.UEBUNGEN.some(u => u.stufe === s), s);
});

test('Ausgangstext hat 60 bis 90 Wörter, Vergleichsfrage vorhanden', () => {
  const n = zaehleWoerter(I.AUSGANGSTEXT);
  assert.ok(n >= 60 && n <= 90, `${n} Wörter`);
  assert.ok(I.VERGLEICHSFRAGE.length > 20);
});

test('Vier-Wochen-Plan: 4 Wochen, je 7 Alltagsaufträge', () => {
  assert.equal(I.WOCHENPLAN.length, 4);
  for (const w of I.WOCHENPLAN) {
    assert.ok(w.schwerpunkt && w.alltag);
    assert.equal(I.ALLTAGSAUFTRAEGE.filter(a => a.woche === w.nr).length, 7, `Woche ${w.nr}`);
  }
});

test('Führungsmodus: drei Szenen mit Schritten und Situationen', () => {
  assert.deepEqual(I.FUEHRUNG.map(s => s.id), ['schichtstart', 'aufgabe', 'kritik']);
  for (const s of I.FUEHRUNG) {
    assert.ok(s.titel && s.aufgabe && s.schritte.length >= 3 && s.situationen.length >= 4, s.id);
  }
});
