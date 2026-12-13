import test from 'node:test';
import assert from 'node:assert/strict';
import { woerterProMinute, tempoBewertung } from '../js/analyse.js';

test('Tempo', () => {
  assert.equal(woerterProMinute('eins zwei drei vier fünf sechs – sieben', 3), 140);
  assert.equal(woerterProMinute('eins zwei', 2), null);
});

test('Tempo: Randfälle', () => {
  assert.equal(woerterProMinute('', 30), 0);
  assert.equal(woerterProMinute('Gang 3, Tor 12!', 3), 80);
  assert.equal(woerterProMinute('a b', NaN), null);
  assert.equal(woerterProMinute('a b', Infinity), null);
});

test('Tempo-Bewertung nach Richtwert 110 bis 150', () => {
  assert.equal(tempoBewertung(null), null);
  assert.equal(tempoBewertung(100).stufe, 'langsam');
  assert.equal(tempoBewertung(110).stufe, 'gut');
  assert.equal(tempoBewertung(150).stufe, 'gut');
  assert.equal(tempoBewertung(151).stufe, 'schnell');
  assert.ok(tempoBewertung(130).text.length > 0);
});

test('Unplausibles Tempo (Text nicht ganz gelesen) wird erkannt', () => {
  assert.equal(tempoBewertung(260).stufe, 'unplausibel');
  assert.equal(tempoBewertung(40).stufe, 'unplausibel');
  assert.equal(tempoBewertung(200).stufe, 'schnell');
});

import { findeWeichmacher } from '../js/analyse.js';

test('Weichmacher nur als ganze Wörter', () => {
  const t = 'Könntet ihr vielleicht einmal normal mal aufräumen?';
  assert.deepEqual(findeWeichmacher(t).map(f => f.wort.toLowerCase()), ['könntet ihr', 'vielleicht', 'mal']);
  assert.deepEqual(findeWeichmacher('Gang 3 ist bis 10 Uhr frei.'), []);
});

test('Weichmacher: mehrteilig, Position, Groß/klein, Zeilenumbruch', () => {
  const t = 'Ich glaube, wir sollten eventuell,\nwenn es geht, ein  bisschen früher anfangen. Eigentlich quasi sofort.';
  const f = findeWeichmacher(t);
  assert.deepEqual(f.map(x => x.wort.toLowerCase().replace(/\s+/g, ' ')), ['ich glaube', 'eventuell', 'wenn es geht', 'ein bisschen', 'eigentlich', 'quasi']);
  for (const x of f) assert.equal(t.slice(x.index, x.index + x.wort.length), x.wort);
  assert.deepEqual(findeWeichmacher('Malte, das ist normal. Diesmal mal nicht.').map(x => x.wort), ['mal']);
  assert.deepEqual(findeWeichmacher(''), []);
});

import { auswertung } from '../js/analyse.js';

const e = (datum, w, wpm = null) => ({ datum, check: { deutlich: w, tempo: w, fuellwoerter: 1, punkt: 3, fuehrung: w }, wpm });

test('Auswertung: leer', () => {
  assert.deepEqual(auswertung([]), { tage: 0, schnitt: null, tempoLetztes: null, tempoSchnitt: null });
});

test('Auswertung: Durchschnitt der letzten 7 Einträge, Tempo ohne Lücken', () => {
  const liste = [e('2026-12-01', 1, 100)];
  for (let i = 2; i <= 8; i++) liste.push(e(`2026-12-0${i}`, i % 2 ? 3 : 2, i === 8 ? null : 130));
  const a = auswertung(liste);
  assert.equal(a.tage, 8);
  // letzte 7: Tage 2..8 → Werte 2,3,2,3,2,3,2 → 17/7
  assert.equal(a.schnitt.deutlich, 17 / 7);
  assert.equal(a.schnitt.punkt, 3);
  assert.equal(a.tempoLetztes, 130);   // Tag 8 ohne Tempo: letztes vorhandenes
  assert.equal(a.tempoSchnitt, 130);   // Tage 2..7 innerhalb der letzten 7
});
