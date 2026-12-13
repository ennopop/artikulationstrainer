// Wiederverwendbarer Aufnahme-Baustein: Start/Stopp, Zeit, Anhören, Wiederholen, Fehlermeldung.
// Optional: 2 Sekunden Einmessen + Pausenmessung, „äh“-Knopf zum Zählen beim Anhören.

import { starteAufnahme, fehlermeldung } from '../recorder.js';
import { pegelAusBlob } from '../pegel.js';
import { analysierePegel, fuellwoerterProMinute } from '../analyse.js';

export const EINMESS_SEK = 2;

export function zeit(sekunden) {
  const s = Math.max(0, Math.ceil(sekunden));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

const zahl = x => x.toLocaleString('de-DE', { maximumFractionDigits: 1 });

// Optionen:
//   maxSekunden   automatischer Stopp nach so vielen Sprech-Sekunden (ohne Einmessen)
//   messen        vor dem Sprechen 2 Sekunden einmessen, danach Pausen und Sprechzeit messen
//   fuellwoerter  „äh“-Knopf zum Zählen beim Anhören anzeigen
//   beiFertig({blob, sekunden, messung})   messung = {sprechSek, pausen} oder null
//   beiFuellwort({anzahl, proMinute})
export function erstelleAufnahme(container, {
  maxSekunden = null, messen = false, fuellwoerter = false, startText = 'Aufnahme starten',
  beiFertig = () => {}, beiFuellwort = () => {},
} = {}) {
  container.innerHTML = `
    <div class="aufnahme">
      <button type="button" class="knopf aufnahme-knopf"></button>
      <p class="aufnahme-zeit" aria-live="polite"></p>
      <p class="meldung" role="status"></p>
      <audio controls hidden></audio>
      <div class="aeh" hidden>
        <p class="leise">Beim Anhören: Tippe bei jedem „äh“, „ähm“ oder „hm“.</p>
        <div class="aeh-zeile">
          <button type="button" class="knopf aeh-plus">„äh“ +1</button>
          <button type="button" class="knopf zweit aeh-minus" aria-label="einen abziehen">−1</button>
          <span class="aeh-zahl" aria-live="polite">0</span>
        </div>
      </div>
    </div>`;
  const knopf = container.querySelector('.aufnahme-knopf');
  const zeitEl = container.querySelector('.aufnahme-zeit');
  const meldung = container.querySelector('.meldung');
  const audio = container.querySelector('audio');
  const aeh = container.querySelector('.aeh');
  const aehZahl = container.querySelector('.aeh-zahl');

  let laufend = null;
  let uhr = null;
  let beginn = 0;
  let hatErgebnis = false;
  let beendet = false;
  let anzahl = 0;
  let sprechSek = null;
  const vorlauf = messen ? EINMESS_SEK : 0;

  function zeigeKnopf() {
    knopf.disabled = false;
    knopf.classList.toggle('laeuft', !!laufend);
    knopf.textContent = laufend ? 'Stopp' : (hatErgebnis ? 'Nochmal aufnehmen' : startText);
  }

  function tick() {
    const vergangen = (Date.now() - beginn) / 1000;
    if (vergangen < vorlauf) {
      zeitEl.innerHTML = `<span class="einmessen">Einmessen: still sein … ${Math.ceil(vorlauf - vergangen)}</span>`;
      return;
    }
    const sprech = vergangen - vorlauf;
    zeitEl.textContent = maxSekunden
      ? `● Jetzt sprechen – noch ${zeit(maxSekunden - sprech)}`
      : `● Jetzt sprechen – ${zeit(sprech)}`;
    if (maxSekunden && sprech >= maxSekunden) stoppe();
  }

  function meldeFuellwort() {
    aehZahl.textContent = String(anzahl);
    const dauer = sprechSek ?? 0;
    beiFuellwort({ anzahl, proMinute: fuellwoerterProMinute(anzahl, dauer) });
  }

  async function stoppe(hinweis = '') {
    if (!laufend) return;
    const a = laufend;
    laufend = null;
    clearInterval(uhr);
    uhr = null;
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

    let messung = null;
    if (messen) {
      knopf.disabled = true;
      zeitEl.textContent = 'Messe Pausen …';
      const p = await pegelAusBlob(ergebnis.blob);
      if (beendet) return;
      messung = p ? analysierePegel(p.pegel, p.frameSek, { einmessSek: EINMESS_SEK }) : null;
      zeitEl.textContent = '';
      knopf.disabled = false;
    }
    sprechSek = messung?.sprechSek || Math.max(0, ergebnis.sekunden - vorlauf);
    if (fuellwoerter) {
      anzahl = 0;
      aeh.hidden = false;
      aehZahl.textContent = '0'; // gezählt wird erst, wenn der Knopf benutzt wird
    }
    beiFertig({ ...ergebnis, messung, sprechSek });
  }

  async function starte() {
    if (laufend || beendet) return;
    knopf.disabled = true;
    meldung.textContent = '';
    aeh.hidden = true;
    try { audio.pause(); } catch { /* nichts abzuspielen */ }
    try {
      const a = await starteAufnahme({
        beiAbbruch: () => { if (laufend === a) stoppe(' Sie wurde gestoppt, weil die App verlassen wurde.'); },
      });
      if (beendet) { a.stoppe(); return; }
      laufend = a;
      beginn = Date.now();
      uhr = setInterval(tick, 200);
      tick();
    } catch (e) {
      meldung.textContent = fehlermeldung(e.message);
    }
    zeigeKnopf();
  }

  knopf.addEventListener('click', () => (laufend ? stoppe() : starte()));
  container.querySelector('.aeh-plus').addEventListener('click', () => { anzahl++; meldeFuellwort(); });
  container.querySelector('.aeh-minus').addEventListener('click', () => { if (anzahl > 0) { anzahl--; meldeFuellwort(); } });
  zeigeKnopf();

  return {
    starte,
    aufraeumen() {
      beendet = true;
      clearInterval(uhr);
      if (laufend) { laufend.stoppe(); laufend = null; }
      if (audio.src) { audio.pause(); URL.revokeObjectURL(audio.src); }
    },
  };
}

// Einheitliche Messzeile für Ergebnisse: Tempo, Pausen, Füllwörter.
export function messzeile({ wpm = null, pausen = null, pausenProMin = null, fuellProMin = null } = {}) {
  const teile = [];
  if (wpm !== null) teile.push(`Tempo <strong>${wpm}</strong> Wörter/Min.`);
  if (pausen !== null) teile.push(`<strong>${pausen}</strong> ${pausen === 1 ? 'Pause' : 'Pausen'}${pausenProMin !== null ? ` (${zahl(pausenProMin)}/Min.)` : ''}`);
  if (fuellProMin !== null) teile.push(`<strong>${zahl(fuellProMin)}</strong> Füllwörter/Min.`);
  return teile.join(' · ');
}
