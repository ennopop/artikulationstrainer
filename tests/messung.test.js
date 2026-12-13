import test from 'node:test';
import assert from 'node:assert/strict';
import { analysierePegel, fuellwoerterProMinute } from '../js/analyse.js';
import { isoWoche, programmWoche, alltagsauftrag } from '../js/plan.js';
import { ALLTAGSAUFTRAEGE } from '../js/inhalte.js';

const F = 0.02; // 20 ms pro Messpunkt
// Baut einen Pegelverlauf: [['ruhe'|'sprache', sekunden], ...]
function verlauf(teile, { rauschen = 0.002, laut = 0.1 } = {}) {
  const p = [];
  for (const [art, sek] of teile) for (let i = 0; i < Math.round(sek / F); i++) p.push(art === 'sprache' ? laut : rauschen);
  return p;
}

test('Pausen: Stille ab 0,4 s zwischen Sprache zählt, kürzere nicht, Rand nicht', () => {
  const p = verlauf([['ruhe', 2], ['ruhe', 1], ['sprache', 3], ['ruhe', 0.5], ['sprache', 2], ['ruhe', 0.3], ['sprache', 2], ['ruhe', 1.2], ['sprache', 1], ['ruhe', 2]]);
  const m = analysierePegel(p, F);
  assert.equal(m.pausen, 2);
  assert.ok(Math.abs(m.sprechSek - (3 + 0.5 + 2 + 0.3 + 2 + 1.2 + 1)) < 0.05, String(m.sprechSek));
});

test('Pausen: kurzes Knacken in der Stille teilt keine Pause', () => {
  const p = verlauf([['ruhe', 2], ['sprache', 2], ['ruhe', 0.4], ['sprache', 0.02], ['ruhe', 0.4], ['sprache', 2]]);
  assert.equal(analysierePegel(p, F).pausen, 1);
});

test('Pausen: Schwelle passt sich lauter Umgebung an (Einmessen)', () => {
  const leise = verlauf([['ruhe', 2], ['sprache', 2], ['ruhe', 1], ['sprache', 2]], { rauschen: 0.03, laut: 0.2 });
  assert.equal(analysierePegel(leise, F).pausen, 1);
});

test('Pausen: ohne Sprache oder zu kurz', () => {
  assert.deepEqual(analysierePegel(verlauf([['ruhe', 4]]), F), { sprechSek: 0, pausen: 0 });
  assert.equal(analysierePegel([], F), null);
});

test('Füllwörter pro Minute', () => {
  assert.equal(fuellwoerterProMinute(3, 60), 3);
  assert.equal(fuellwoerterProMinute(1, 40), 1.5);
  assert.equal(fuellwoerterProMinute(0, 30), 0);
  assert.equal(fuellwoerterProMinute(2, 2), null);
});

test('ISO-Kalenderwoche, auch über den Jahreswechsel', () => {
  assert.equal(isoWoche('2026-12-13'), '2026-W50');
  assert.equal(isoWoche('2026-12-31'), '2026-W53');
  assert.equal(isoWoche('2027-01-03'), '2026-W53');
  assert.equal(isoWoche('2027-01-04'), '2027-W01');
  assert.equal(isoWoche('2025-12-29'), '2026-W01');
});

test('Plan-Woche 1 bis 4 ab dem Start, dann von vorn', () => {
  assert.equal(programmWoche('2026-12-13', '2026-12-13'), 1);
  assert.equal(programmWoche('2026-12-13', '2026-12-19'), 1);
  assert.equal(programmWoche('2026-12-13', '2026-12-20'), 2);
  assert.equal(programmWoche('2026-12-13', '2027-01-09'), 4);
  assert.equal(programmWoche('2026-12-13', '2027-01-10'), 1);
  assert.equal(programmWoche(null, '2026-12-13'), 1);
});

test('Alltagsauftrag passt zur Plan-Woche und wechselt täglich', () => {
  const a = alltagsauftrag(ALLTAGSAUFTRAEGE, '2026-12-13', '2026-12-13');
  const b = alltagsauftrag(ALLTAGSAUFTRAEGE, '2026-12-13', '2026-12-14');
  const c = alltagsauftrag(ALLTAGSAUFTRAEGE, '2026-12-13', '2026-12-21');
  assert.equal(a.woche, 1);
  assert.notEqual(a.id, b.id);
  assert.equal(c.woche, 2);
});
