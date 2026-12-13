import test from 'node:test';
import assert from 'node:assert/strict';
import { waehle, serie } from '../js/plan.js';

const L = [1, 2, 3, 4, 5];

test('Auswahl ist pro Tag stabil und wechselt täglich', () => {
  assert.deepEqual(waehle(L, '2026-12-12', 2), waehle(L, '2026-12-12', 2));
  assert.notDeepEqual(waehle(L, '2026-12-12', 2), waehle(L, '2026-12-13', 2));
  assert.equal(new Set(waehle(L, '2026-12-12', 3)).size, 3);
});

test('Serie', () => {
  assert.equal(serie([], '2026-12-12'), 0);
  assert.equal(serie(['2026-12-11', '2026-12-12'], '2026-12-12'), 2);
  assert.equal(serie(['2026-12-10', '2026-12-11'], '2026-12-12'), 2);
  assert.equal(serie(['2026-12-10'], '2026-12-12'), 0);
  assert.equal(serie(['2026-11-30', '2026-12-01', '2026-12-01'], '2026-12-01'), 2);
  assert.equal(serie(['2027-03-27', '2027-03-28', '2027-03-29'], '2027-03-29'), 3);
});

test('Auswahl: nie zwei Tage hintereinander gleich, auch über Monats- und Jahreswechsel', () => {
  const themen = Array.from({ length: 32 }, (_, i) => i);
  let tag = new Date(Date.UTC(2026, 11, 1));
  let vorher = null;
  for (let i = 0; i < 400; i++) {
    const datum = tag.toISOString().slice(0, 10);
    const heute = waehle(themen, datum, 1);
    assert.equal(heute.length, 1);
    if (vorher) assert.notDeepEqual(heute, vorher, datum);
    vorher = heute;
    tag = new Date(tag.getTime() + 86400000);
  }
});

test('Auswahl: Randfälle und Liste bleibt unverändert', () => {
  const kopie = [...L];
  waehle(L, '2026-12-12', 3);
  assert.deepEqual(L, kopie);
  assert.deepEqual(waehle([], '2026-12-12', 2), []);
  assert.equal(waehle(L, '2026-12-12', 9).length, 5);
});

import { lokalesDatum } from '../js/plan.js';

test('lokales Datum als YYYY-MM-DD', () => {
  assert.equal(lokalesDatum(new Date(2026, 0, 5, 23, 59)), '2026-01-05');
  assert.equal(lokalesDatum(new Date(2026, 11, 31, 0, 1)), '2026-12-31');
});
