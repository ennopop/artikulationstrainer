import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';

const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
const liste = JSON.parse(/const DATEIEN = (\[[\s\S]*?\]);/.exec(sw)[1].replace(/'/g, '"').replace(/,\s*\]/, ']'));

test('Offline-Liste: jede Datei existiert, alle App-Dateien sind drin, nur relative Pfade', () => {
  for (const d of liste) {
    assert.ok(!d.startsWith('/') && !d.startsWith('http'), d);
    if (d !== './') assert.ok(existsSync(new URL('../' + d, import.meta.url)), d);
  }
  const js = [...readdirSync(new URL('../js', import.meta.url)).filter(f => f.endsWith('.js')).map(f => 'js/' + f),
    ...readdirSync(new URL('../js/views', import.meta.url)).map(f => 'js/views/' + f)];
  for (const f of [...js, 'index.html', 'css/styles.css', 'manifest.webmanifest']) assert.ok(liste.includes(f), f);
});

test('Manifest: eigenständig, relative Pfade', () => {
  const m = JSON.parse(readFileSync(new URL('../manifest.webmanifest', import.meta.url), 'utf8'));
  assert.equal(m.display, 'standalone');
  assert.equal(m.start_url, './');
  for (const i of m.icons) assert.ok(existsSync(new URL('../' + i.src, import.meta.url)), i.src);
});
