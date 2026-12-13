import test from 'node:test';
import assert from 'node:assert/strict';
import { waehleFormat, starteAufnahme, fehlermeldung } from '../js/recorder.js';

test('Format je nach Gerät', () => {
  assert.equal(waehleFormat(t => t === 'audio/mp4'), 'audio/mp4');
  assert.equal(waehleFormat(t => t.startsWith('audio/webm')), 'audio/webm;codecs=opus');
  assert.equal(waehleFormat(() => false), '');
});

// --- Nachgebaute Umgebung (Mikrofon, MediaRecorder, Seite) ---
function umgebung({ fehler = null } = {}) {
  const spuren = [];
  const hoerer = {};
  const dokument = {
    hidden: false,
    addEventListener: (typ, f) => { (hoerer[typ] ??= new Set()).add(f); },
    removeEventListener: (typ, f) => { hoerer[typ]?.delete(f); },
    verstecke() { this.hidden = true; for (const f of hoerer.visibilitychange ?? []) f(); },
    anzahlHoerer: () => hoerer.visibilitychange?.size ?? 0,
  };
  class FakeRecorder {
    static isTypeSupported(t) { return t === 'audio/mp4'; }
    constructor(stream, opt) { this.stream = stream; this.mimeType = opt?.mimeType ?? ''; this.state = 'inactive'; }
    start() { this.state = 'recording'; }
    stop() {
      if (this.state === 'inactive') return;
      this.state = 'inactive';
      queueMicrotask(() => { this.ondataavailable?.({ data: new Blob(['ton'], { type: this.mimeType }) }); this.onstop?.(); });
    }
  }
  const mediaDevices = {
    getUserMedia: async () => {
      if (fehler) { const e = new Error(fehler); e.name = fehler; throw e; }
      const spur = { readyState: 'live', stop() { this.readyState = 'ended'; }, addEventListener() {}, removeEventListener() {} };
      spuren.push(spur);
      return { getTracks: () => [spur], getAudioTracks: () => [spur] };
    },
  };
  return { umgebung: { mediaDevices, MediaRecorder: FakeRecorder, document: dokument }, spuren, dokument };
}

test('Aufnahme: stoppe liefert Blob und gibt das Mikrofon frei', async () => {
  const { umgebung: u, spuren, dokument } = umgebung();
  const a = await starteAufnahme({ umgebung: u });
  assert.equal(spuren[0].readyState, 'live');
  const { blob, sekunden } = await a.stoppe();
  assert.equal(blob.type, 'audio/mp4');
  assert.ok(blob.size > 0);
  assert.ok(sekunden >= 0);
  assert.equal(spuren[0].readyState, 'ended');
  assert.equal(dokument.anzahlHoerer(), 0);
  assert.deepEqual(await a.stoppe(), { blob, sekunden }); // zweimal stoppen ist harmlos
});

test('Aufnahme: App ausgeblendet stoppt die Aufnahme und gibt das Mikrofon frei', async () => {
  const { umgebung: u, spuren, dokument } = umgebung();
  let grund = null;
  const a = await starteAufnahme({ umgebung: u, beiAbbruch: g => { grund = g; } });
  dokument.verstecke();
  const { blob } = await a.stoppe();
  assert.equal(spuren[0].readyState, 'ended');
  assert.equal(grund, 'versteckt');
  assert.ok(blob.size > 0);
});

test('Aufnahme: Fehler haben klare Codes und Meldungen', async () => {
  await assert.rejects(starteAufnahme({ umgebung: umgebung({ fehler: 'NotAllowedError' }).umgebung }), { message: 'mikrofon-abgelehnt' });
  await assert.rejects(starteAufnahme({ umgebung: umgebung({ fehler: 'NotReadableError' }).umgebung }), { message: 'mikrofon-fehler' });
  await assert.rejects(starteAufnahme({ umgebung: { document: umgebung().dokument } }), { message: 'nicht-unterstuetzt' });
  await assert.rejects(starteAufnahme({ umgebung: umgebung({ fehler: 'NotSupportedError' }).umgebung }), { message: 'nicht-unterstuetzt' });
  for (const code of ['mikrofon-abgelehnt', 'mikrofon-fehler', 'nicht-unterstuetzt', 'unbekannt']) {
    assert.ok(fehlermeldung(code).length > 20, code);
  }
});
