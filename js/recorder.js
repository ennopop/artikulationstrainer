// Aufnehmen mit getUserMedia und MediaRecorder.
// Regel aus dem Test in Aufgabe 0: Nie gleichzeitig mit der Spracherkennung betreiben,
// sonst liefert das iPhone leere Aufnahmen.

const FORMATE = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm'];

export function waehleFormat(unterstuetzt) {
  for (const typ of FORMATE) {
    try {
      if (unterstuetzt(typ)) return typ;
    } catch { /* nächstes Format versuchen */ }
  }
  return '';
}

const MELDUNGEN = {
  'mikrofon-abgelehnt':
    'Die App darf das Mikrofon nicht benutzen. So erlaubst du es auf dem iPhone: Einstellungen → Apps → Safari → Mikrofon → „Fragen“ oder „Erlauben“. ' +
    'In Safari geht es auch über „aA“ links in der Adressleiste → Website-Einstellungen → Mikrofon. Am PC: auf das Schloss links neben der Adresse klicken und das Mikrofon erlauben. ' +
    'Danach die App neu öffnen. Bis dahin kannst du ohne Aufnahme weiter trainieren.',
  'mikrofon-fehler':
    'Das Mikrofon ist gerade nicht verfügbar. Vielleicht benutzt es eine andere App, zum Beispiel ein Telefonat. Beende das und versuche es noch einmal. Ohne Aufnahme kannst du weiter trainieren.',
  'nicht-unterstuetzt':
    'Dieser Browser kann keine Tonaufnahmen machen. Nutze auf dem iPhone Safari oder die App vom Home-Bildschirm. Ohne Aufnahme kannst du weiter trainieren.',
};

export function fehlermeldung(code) {
  return MELDUNGEN[code] ?? 'Die Aufnahme hat nicht geklappt. Versuche es noch einmal. Ohne Aufnahme kannst du weiter trainieren.';
}

function fehler(code) {
  return new Error(code);
}

// Startet eine Aufnahme. Rückgabe: { stoppe(): Promise<{blob, sekunden}> }.
// Wird die App ausgeblendet (iPhone gesperrt, App gewechselt) oder endet das Mikrofon,
// stoppt die Aufnahme von selbst; `beiAbbruch(grund)` meldet das der Ansicht.
// `umgebung` ist nur für Tests: Standard sind die echten Browser-Objekte.
export async function starteAufnahme({ beiAbbruch = () => {}, umgebung = {} } = {}) {
  const mediaDevices = 'mediaDevices' in umgebung ? umgebung.mediaDevices : globalThis.navigator?.mediaDevices;
  const Recorder = 'MediaRecorder' in umgebung ? umgebung.MediaRecorder : globalThis.MediaRecorder;
  const dokument = umgebung.document ?? globalThis.document;

  if (!mediaDevices?.getUserMedia || typeof Recorder !== 'function') throw fehler('nicht-unterstuetzt');

  let stream;
  try {
    stream = await mediaDevices.getUserMedia({ audio: true });
  } catch (e) {
    if (e?.name === 'NotAllowedError' || e?.name === 'SecurityError') throw fehler('mikrofon-abgelehnt');
    if (e?.name === 'NotSupportedError' || e?.name === 'TypeError') throw fehler('nicht-unterstuetzt');
    throw fehler('mikrofon-fehler');
  }

  const gibFrei = () => stream.getTracks().forEach(t => { try { t.stop(); } catch { /* schon beendet */ } });

  const format = waehleFormat(t => Recorder.isTypeSupported?.(t) ?? false);
  let recorder;
  try {
    recorder = format ? new Recorder(stream, { mimeType: format }) : new Recorder(stream);
  } catch {
    gibFrei();
    throw fehler('nicht-unterstuetzt');
  }

  const teile = [];
  const beginn = Date.now();
  let ende = null;
  let ergebnis = null;

  const fertig = new Promise(resolve => {
    recorder.ondataavailable = e => { if (e.data && e.data.size) teile.push(e.data); };
    recorder.onstop = () => {
      const typ = recorder.mimeType || format || '';
      resolve({ blob: new Blob(teile, { type: typ }), sekunden: ((ende ?? Date.now()) - beginn) / 1000 });
    };
    recorder.onerror = () => beende('fehler');
  });

  function beiSichtbarkeit() {
    if (dokument?.hidden) beende('versteckt');
  }
  const spur = stream.getAudioTracks?.()[0];
  const beiSpurEnde = () => beende('mikrofon-beendet');

  function beende(grund) {
    if (ergebnis) return ergebnis;
    ende = Date.now();
    dokument?.removeEventListener?.('visibilitychange', beiSichtbarkeit);
    spur?.removeEventListener?.('ended', beiSpurEnde);
    try {
      if (recorder.state !== 'inactive') recorder.stop();
      else recorder.onstop?.();
    } catch {
      recorder.onstop?.();
    }
    ergebnis = fertig.finally(gibFrei);
    if (grund) {
      try { beiAbbruch(grund); } catch { /* Ansicht-Fehler nicht weiterreichen */ }
    }
    return ergebnis;
  }

  dokument?.addEventListener?.('visibilitychange', beiSichtbarkeit);
  spur?.addEventListener?.('ended', beiSpurEnde);

  try {
    recorder.start();
  } catch {
    beende(null);
    throw fehler('nicht-unterstuetzt');
  }

  return { stoppe: () => beende(null) };
}
