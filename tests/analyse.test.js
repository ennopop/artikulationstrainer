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
