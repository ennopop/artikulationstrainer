// Täglicher Trainingsablauf: Schritt für Schritt mit Uhr und „Weiter“.

import { waehle, serie } from '../plan.js';
import { AUFWAERMEN, LESETEXTE, THEMEN } from '../inhalte.js';
import { erstelleSpeicher, MELDUNG_NICHT_GESPEICHERT } from '../storage.js';
import { woerterProMinute, tempoBewertung } from '../analyse.js';
import { erstelleAufnahme, zeit } from './aufnahme.js';
import { zeigeAnsage } from './ansage.js';

const DENKZEIT = 10;
const REDEZEIT = 60;

export const PUNKTE = [
  { id: 'deutlich', titel: 'Deutlich gesprochen' },
  { id: 'tempo', titel: 'Tempo passend' },
  { id: 'fuellwoerter', titel: 'Ohne Füllwörter' },
  { id: 'punkt', titel: 'Auf den Punkt' },
  { id: 'fuehrung', titel: 'Führung spürbar' },
];
const SKALA = { 1: 'noch nicht', 2: 'teilweise', 3: 'gut' };

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Schritte des Ablaufs. Weitere Schritte (z. B. „Ansage machen“) werden vor dem Selbstcheck eingefügt.
export const SCHRITTE = [
  { id: 'aufwaermen', titel: 'Aufwärmen', minuten: 2, zeichne: zeichneAufwaermen },
  { id: 'lesen', titel: 'Deutlich sprechen', minuten: 2, zeichne: zeichneLesen },
  { id: 'frei', titel: 'Frei reden', minuten: 3, zeichne: zeichneFrei },
  { id: 'ansage', titel: 'Ansage machen', minuten: 2, ohneWeiter: true, zeichne: (el, { datum, weiter }) => zeigeAnsage(el, datum, weiter) },
  { id: 'check', titel: 'Selbstcheck', minuten: 1, zeichne: zeichneCheck, ohneWeiter: true },
];

// Zustand bleibt beim Wechsel der Reiter erhalten (nicht beim Neuladen).
let zustand = null;

function neuerZustand(datum) {
  return { datum, schritt: -1, uhrEnde: {}, wpm: null, check: {}, gespeichert: false };
}

export function zeigeTraining(element, datum) {
  if (!zustand || zustand.datum !== datum) zustand = neuerZustand(datum);
  const speicher = erstelleSpeicher();
  let aufraeumenSchritt = () => {};

  function wechsle(neu) {
    aufraeumenSchritt();
    aufraeumenSchritt = () => {};
    zustand.schritt = neu;
    zeichne();
    window.scrollTo(0, 0);
  }

  function zeichne() {
    if (zustand.schritt < 0) return zeichneStart();
    if (zustand.schritt >= SCHRITTE.length) return zeichneFertig();
    const nr = zustand.schritt;
    const s = SCHRITTE[nr];
    element.innerHTML = `
      <div class="schrittkopf">
        <span>Schritt ${nr + 1} von ${SCHRITTE.length} · ${esc(s.titel)}</span>
        <span class="uhr" aria-label="verbleibende Zeit"></span>
      </div>
      <div class="balken"><div style="width:${(nr / SCHRITTE.length) * 100}%"></div></div>
      <div class="schritt-inhalt"></div>
      <div class="aktionen">
        <button type="button" class="knopf zweit" data-aktion="zurueck">Zurück</button>
        ${s.ohneWeiter ? '' : '<button type="button" class="knopf" data-aktion="weiter">Weiter</button>'}
      </div>`;
    element.querySelector('[data-aktion=zurueck]').addEventListener('click', () => wechsle(nr - 1));
    element.querySelector('[data-aktion=weiter]')?.addEventListener('click', () => wechsle(nr + 1));

    // Uhr für den Schritt: läuft auch weiter, wenn man kurz den Reiter wechselt.
    zustand.uhrEnde[s.id] ??= Date.now() + s.minuten * 60000;
    const uhrEl = element.querySelector('.uhr');
    const tick = () => {
      const rest = (zustand.uhrEnde[s.id] - Date.now()) / 1000;
      uhrEl.textContent = rest > 0 ? zeit(rest) : 'Zeit um';
      uhrEl.classList.toggle('vorbei', rest <= 0);
    };
    tick();
    const uhr = setInterval(tick, 500);

    const aufraeumen = s.zeichne(element.querySelector('.schritt-inhalt'), {
      datum, zustand, speicher, weiter: () => wechsle(nr + 1),
    }) ?? (() => {});
    aufraeumenSchritt = () => { clearInterval(uhr); aufraeumen(); };
  }

  function zeichneStart() {
    const eintraege = speicher.ladeEintraege();
    const heuteSchon = eintraege.some(e => e.datum === datum);
    const n = serie(eintraege.map(e => e.datum), datum);
    element.innerHTML = `
      <div class="karte">
        <h2>Dein Training für heute</h2>
        <ol class="ablauf">
          ${SCHRITTE.map(s => `<li><span>${esc(s.titel)}</span><span class="leise">${s.minuten} Min.</span></li>`).join('')}
        </ol>
        ${n ? `<p class="serie">🔥 Serie: ${n} ${n === 1 ? 'Tag' : 'Tage'} in Folge</p>` : ''}
        ${heuteSchon ? '<p class="leise">Du hast heute schon trainiert. Ein neues Training ersetzt den heutigen Eintrag.</p>' : ''}
        <button type="button" class="knopf" data-aktion="start">Training starten</button>
      </div>`;
    element.querySelector('[data-aktion=start]').addEventListener('click', () => {
      zustand = neuerZustand(datum);
      wechsle(0);
    });
  }

  function zeichneFertig() {
    const n = serie(speicher.ladeEintraege().map(e => e.datum), datum);
    const t = tempoBewertung(zustand.wpm);
    element.innerHTML = `
      <div class="karte fertig">
        <h2>Geschafft!</h2>
        <p>Training für heute gespeichert.</p>
        ${n ? `<p class="serie">🔥 Serie: ${n} ${n === 1 ? 'Tag' : 'Tage'} in Folge</p>` : ''}
        ${t ? `<p>Lesetempo: <strong>${zustand.wpm} Wörter/Min.</strong> ${esc(t.text)}</p>` : ''}
        <p class="leise">Ruhig, klar, verbindlich. Bis morgen!</p>
      </div>
      <button type="button" class="knopf zweit" data-aktion="neu">Noch einmal trainieren</button>`;
    element.querySelector('[data-aktion=neu]').addEventListener('click', () => {
      zustand = neuerZustand(datum);
      wechsle(-1);
    });
  }

  zeichne();
  return () => aufraeumenSchritt();
}

// --- Die einzelnen Schritte ---

function zeichneAufwaermen(el, { datum }) {
  const uebungen = waehle(AUFWAERMEN, datum, 3);
  el.innerHTML = `
    <p class="leise">Lockere Atem, Zunge und Lippen. Etwa 40 Sekunden pro Übung.</p>
    ${uebungen.map(u => `<div class="karte"><h2>${esc(u.titel)}</h2><p>${esc(u.text)}</p></div>`).join('')}`;
}

function zeichneLesen(el, { datum, zustand }) {
  const [text] = waehle(LESETEXTE, datum, 1);
  el.innerHTML = `
    <p class="leise">Lies den Text laut vor. Deutlich, jede Endsilbe hörbar, Pause an jedem Punkt.</p>
    <div class="karte lesetext"><h2>${esc(text.titel)}</h2><p>${esc(text.text)}</p></div>
    <div class="karte"><div class="aufnahme-platz"></div><p class="tempo" role="status"></p></div>`;
  const tempoEl = el.querySelector('.tempo');
  const zeigeTempo = () => {
    const t = tempoBewertung(zustand.wpm);
    tempoEl.innerHTML = t ? `Tempo: <strong>${zustand.wpm} Wörter/Min.</strong> <span class="stufe-${t.stufe}">${esc(t.text)}</span>` : '';
  };
  zeigeTempo();
  const aufnahme = erstelleAufnahme(el.querySelector('.aufnahme-platz'), {
    beiFertig: ({ sekunden }) => {
      const wpm = woerterProMinute(text.text, sekunden);
      const t = tempoBewertung(wpm);
      // Unsinnige Werte nicht speichern, nur den Hinweis zeigen.
      zustand.wpm = t && t.stufe !== 'unplausibel' ? wpm : null;
      tempoEl.innerHTML = t?.stufe === 'unplausibel' ? `<span class="stufe-unplausibel">${esc(t.text)}</span>` : '';
      if (zustand.wpm !== null) zeigeTempo();
    },
  });
  return aufnahme.aufraeumen;
}

function zeichneFrei(el, { datum }) {
  const [thema] = waehle(THEMEN, datum, 1);
  el.innerHTML = `
    <div class="karte"><h2>${esc(thema.titel)}</h2><p>${esc(thema.text)}</p></div>
    <p class="leise">Erst ${DENKZEIT} Sekunden nachdenken, dann ${REDEZEIT} Sekunden reden. Tipp: das Wichtigste zuerst, dann ein Beispiel, dann ein klarer Schlusssatz.</p>
    <div class="karte">
      <button type="button" class="knopf" data-aktion="denken">Denkzeit starten (${DENKZEIT} Sek.)</button>
      <p class="denkzeit" hidden></p>
      <div class="aufnahme-platz" hidden></div>
    </div>`;
  const denkKnopf = el.querySelector('[data-aktion=denken]');
  const denkEl = el.querySelector('.denkzeit');
  const platz = el.querySelector('.aufnahme-platz');
  let uhr = null;
  let aufnahme = null;

  denkKnopf.addEventListener('click', () => {
    denkKnopf.hidden = true;
    denkEl.hidden = false;
    const ende = Date.now() + DENKZEIT * 1000;
    const tick = () => {
      const rest = (ende - Date.now()) / 1000;
      if (rest > 0) {
        denkEl.textContent = `Nachdenken … ${Math.ceil(rest)}`;
        return;
      }
      clearInterval(uhr);
      denkEl.hidden = true;
      platz.hidden = false;
      aufnahme = erstelleAufnahme(platz, { maxSekunden: REDEZEIT });
      aufnahme.starte();
    };
    tick();
    uhr = setInterval(tick, 200);
  });

  return () => { clearInterval(uhr); aufnahme?.aufraeumen(); };
}

function zeichneCheck(el, { zustand, speicher, weiter }) {
  el.innerHTML = `
    <p class="leise">Wie lief es heute? 1 = noch nicht, 2 = teilweise, 3 = gut.</p>
    ${PUNKTE.map(p => `
      <fieldset class="punkt" data-punkt="${p.id}">
        <legend>${esc(p.titel)}</legend>
        <div class="wahl">
          ${[1, 2, 3].map(w => `<button type="button" data-wert="${w}" aria-pressed="${zustand.check[p.id] === w}" aria-label="${w}: ${SKALA[w]}">${w}</button>`).join('')}
        </div>
      </fieldset>`).join('')}
    <p class="meldung fehler" role="alert"></p>
    <button type="button" class="knopf" data-aktion="speichern">Speichern</button>`;
  const speichernKnopf = el.querySelector('[data-aktion=speichern]');
  const meldung = el.querySelector('.meldung');
  const pruefe = () => { speichernKnopf.disabled = !PUNKTE.every(p => zustand.check[p.id]); };

  for (const feld of el.querySelectorAll('.punkt')) {
    feld.addEventListener('click', e => {
      const b = e.target.closest('button[data-wert]');
      if (!b) return;
      zustand.check[feld.dataset.punkt] = Number(b.dataset.wert);
      for (const x of feld.querySelectorAll('button')) x.setAttribute('aria-pressed', String(x === b));
      pruefe();
    });
  }
  speichernKnopf.addEventListener('click', () => {
    const ok = speicher.speichere({ datum: zustand.datum, check: { ...zustand.check }, wpm: zustand.wpm });
    if (!ok) {
      meldung.textContent = `${MELDUNG_NICHT_GESPEICHERT}. Ist der Speicher voll oder bist du im privaten Modus?`;
      return;
    }
    zustand.gespeichert = true;
    weiter();
  });
  pruefe();
}
