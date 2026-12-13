import test from 'node:test';
import assert from 'node:assert/strict';
import { markiere } from '../js/views/ansage.js';
import { findeWeichmacher } from '../js/analyse.js';

test('Markierung setzt <mark> und entschärft HTML im getippten Text', () => {
  const t = 'Bitte <b>vielleicht</b> mal & jetzt';
  assert.equal(markiere(t, findeWeichmacher(t)), 'Bitte &lt;b&gt;<mark>vielleicht</mark>&lt;/b&gt; <mark>mal</mark> &amp; jetzt');
  assert.equal(markiere('Klar.', []), 'Klar.');
});
