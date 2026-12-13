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

import { auswertung, wochenUebersicht } from '../js/analyse.js';

const c = w => ({ deutlichkeit: w, tempo: w, pausen: 3, struktur: 5, verbindung: w });
const e = (datum, w, wpm = null, pausen = null, fuellwoerter = null) => ({ datum, check: w ? c(w) : null, wpm, pausen, fuellwoerter });

test('Auswertung: leer', () => {
  assert.deepEqual(auswertung([]), { tage: 0, schnitt: null, bewertet: 0, tempoLetztes: null, tempoSchnitt: null, pausenSchnitt: null, fuellSchnitt: null });
});

test('Auswertung: letzte 7 bewertete Einträge, Messwerte ohne Lücken', () => {
  const liste = [e('2026-12-01', 1, 100, 10, 5)];
  for (let i = 2; i <= 8; i++) liste.push(e(`2026-12-0${i}`, i % 2 ? 5 : 3, i === 8 ? null : 130, 12, i === 8 ? null : 2));
  liste.push(e('2026-12-09', null, null)); // alter Eintrag ohne Bewertung
  const a = auswertung(liste);
  assert.equal(a.tage, 9);
  assert.equal(a.bewertet, 7);
  assert.equal(a.schnitt.deutlichkeit, (3 + 5 + 3 + 5 + 3 + 5 + 3) / 7);
  assert.equal(a.schnitt.struktur, 5);
  assert.equal(a.tempoLetztes, 130);
  assert.equal(a.tempoSchnitt, 130);
  assert.equal(a.pausenSchnitt, 12);
  assert.equal(a.fuellSchnitt, 2);
});

test('Wochenübersicht: neueste Woche zuerst, Durchschnitte je Woche', () => {
  const w = wochenUebersicht([e('2026-12-07', 3, 120, 10, 4), e('2026-12-09', 5, 140, 14, 2), e('2026-12-14', 4, null, null, null)]);
  assert.deepEqual(w.map(x => x.woche), ['2026-W51', '2026-W50']);
  assert.equal(w[1].tage, 2);
  assert.equal(w[1].tempo, 130);
  assert.equal(w[1].pausen, 12);
  assert.equal(w[1].fuellwoerter, 3);
  assert.equal(w[1].bewertung, (3 + 3 + 3 + 5 + 3 + 5 + 5 + 3 + 5 + 5) / 10);
  assert.equal(w[0].tempo, null);
});
