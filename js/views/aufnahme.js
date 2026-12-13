// Wiederverwendbarer Aufnahme-Baustein: Start/Stopp, Zeit, Anhören, Wiederholen, Fehlermeldung.

import { starteAufnahme, fehlermeldung } from '../recorder.js';

export function zeit(sekunden) {
  const s = Math.max(0, Math.ceil(sekunden));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

// container: leeres Element. maxSekunden: automatischer Stopp (optional).
// beiFertig({blob, sekunden}): nach jeder gelungenen Aufnahme.
export function erstelleAufnahme(container, { maxSekunden = null, beiFertig = () => {}, startText = 'Aufnahme starten' } = {}) {
  container.innerHTML = `
    <div class="aufnahme">
      <button type="button" class="knopf aufnahme-knopf"></button>
      <p class="aufnahme-zeit" aria-live="off"></p>
      <p class="meldung" role="status"></p>
      <audio controls hidden></audio>
    </div>`;
  const knopf = container.querySelector('.aufnahme-knopf');
  const zeitEl = container.querySelector('.aufnahme-zeit');
  const meldung = container.querySelector('.meldung');
  const audio = container.querySelector('audio');

  let laufend = null;   // aktuelle Aufnahme
  let uhr = null;
  let beginn = 0;
  let hatErgebnis = false;
  let beendet = false;

  function zeigeKnopf() {
    knopf.disabled = false;
    knopf.classList.toggle('laeuft', !!laufend);
    knopf.textContent = laufend ? 'Stopp' : (hatErgebnis ? 'Nochmal aufnehmen' : startText);
  }

  function stoppeUhr() {
    clearInterval(uhr);
    uhr = null;
  }

  function tick() {
    const vergangen = (Date.now() - beginn) / 1000;
    zeitEl.textContent = maxSekunden
      ? `● Aufnahme läuft – noch ${zeit(maxSekunden - vergangen)}`
      : `● Aufnahme läuft – ${zeit(vergangen)}`;
    if (maxSekunden && vergangen >= maxSekunden) stoppe();
  }

  async function stoppe(hinweis = '') {
    if (!laufend) return;
    const a = laufend;
    laufend = null;
    stoppeUhr();
    zeigeKnopf();
    const ergebnis = await a.stoppe();
    if (beendet) return;
    zeitEl.textContent = '';
    if (!ergebnis.blob.size) {
      meldung.textContent = 'Die Aufnahme ist leer. Versuche es noch einmal.';
      return;
    }
    if (audio.src) URL.revokeObjectURL(audio.src);
    audio.src = URL.createObjectURL(ergebnis.blob);
    audio.hidden = false;
    hatErgebnis = true;
    zeigeKnopf();
    meldung.textContent = `Aufnahme fertig (${zeit(ergebnis.sekunden)}). Hör sie dir an.${hinweis}`;
    beiFertig(ergebnis);
  }

  async function starte() {
    if (laufend || beendet) return;
    knopf.disabled = true;
    meldung.textContent = '';
    try {
      audio.pause();
    } catch { /* nichts abzuspielen */ }
    try {
      const a = await starteAufnahme({
        beiAbbruch: () => { if (laufend === a) stoppe(' Sie wurde gestoppt, weil die App verlassen wurde.'); },
      });
      if (beendet) { a.stoppe(); return; }
      laufend = a;
      beginn = Date.now();
      uhr = setInterval(tick, 250);
      tick();
    } catch (e) {
      meldung.textContent = fehlermeldung(e.message);
    }
    zeigeKnopf();
  }

  knopf.addEventListener('click', () => (laufend ? stoppe() : starte()));
  zeigeKnopf();

  return {
    starte,
    aufraeumen() {
      beendet = true;
      stoppeUhr();
      if (laufend) { laufend.stoppe(); laufend = null; }
      if (audio.src) { audio.pause(); URL.revokeObjectURL(audio.src); }
    },
  };
}
