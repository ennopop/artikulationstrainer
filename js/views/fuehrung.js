// Führungsmodus: Schichtstart, Aufgabe verteilen, Kritikgespräch.
// Aufgabe anzeigen, 60 Sekunden aufnehmen, selbst bewerten, speichern.

import { FUEHRUNG } from '../inhalte.js';
import { waehle } from '../plan.js';
import { speichereAufnahme, ladeAufnahmen, loescheAufnahmen, MELDUNG_NICHT_GESPEICHERT } from '../storage.js';
import { fuellwoerterProMinute } from '../analyse.js';
import { erstelleAufnahme, messzeile } from './aufnahme.js';
import { erstelleBewertung, bewertungSchnitt } from './bewertung.js';

const REDEZEIT = 60;
const BEHALTEN_PRO_SZENE = 5;

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const datumKurz = d => `${Number(d.slice(8, 10))}.${Number(d.slice(5, 7))}.`;
const zahl = x => x.toLocaleString('de-DE', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

// Gewählte Szene und Situation bleiben beim Reiterwechsel erhalten.
const merk = { szene: null, versatz: 0 };

export function zeigeFuehrung(element, datum) {
  let aufraeumen = () => {};
  let beendet = false;
  const urls = [];
  // Erst die Player leeren, dann die Adressen freigeben (sonst meldet der Browser fehlende Dateien).
  const freigeben = () => {
    for (const a of element.querySelectorAll('audio[data-eigen]')) { a.pause(); a.removeAttribute('src'); a.load(); }
    urls.splice(0).forEach(u => URL.revokeObjectURL(u));
  };

  function liste() {
    aufraeumen(); aufraeumen = () => {};
    merk.szene = null;
    element.innerHTML = `
      <p class="leise einleitung">Klar, ruhig, verbindlich. Wähle eine Szene, sprich 60 Sekunden und bewerte dich danach.</p>
      ${FUEHRUNG.map(s => `
        <button type="button" class="karte szene-wahl" data-szene="${s.id}">
          <strong>${esc(s.titel)}</strong>
          <span class="leise">${esc(s.aufgabe)}</span>
        </button>`).join('')}`;
    for (const b of element.querySelectorAll('[data-szene]')) {
      b.addEventListener('click', () => { merk.szene = b.dataset.szene; merk.versatz = 0; szene(); window.scrollTo(0, 0); });
    }
  }

  function szene() {
    aufraeumen(); aufraeumen = () => {};
    freigeben();
    const s = FUEHRUNG.find(x => x.id === merk.szene);
    const reihe = waehle(s.situationen, datum, s.situationen.length);
    const situation = reihe[merk.versatz % reihe.length];
    const bewertung = {};
    let ergebnis = null;
    let fuell = null;

    element.innerHTML = `
      <button type="button" class="zurueck-link" data-aktion="liste">‹ Alle Szenen</button>
      <div class="karte">
        <h2>${esc(s.titel)}</h2>
        <p>${esc(s.aufgabe)}</p>
        <ol class="schritte">${s.schritte.map(x => `<li>${esc(x)}</li>`).join('')}</ol>
      </div>
      <div class="karte">
        <h2>Situation</h2>
        <p>${esc(situation)}</p>
        <button type="button" class="knopf zweit klein-knopf" data-aktion="andere">Andere Situation</button>
      </div>
      <div class="karte">
        <h2>Sprechen (${REDEZEIT} Sek.)</h2>
        <p class="leise">Erst 2 Sekunden still (Einmessen), dann los. Ersten Satz ruhig und tief, Pause nach jedem Satz, Stimme am Ende senken.</p>
        <div class="aufnahme-platz"></div>
        <p class="tempo" role="status"></p>
      </div>
      <div class="karte bewerten" hidden>
        <h2>Selbst bewerten</h2>
        <div class="bewertung-platz"></div>
        <p class="meldung fehler" role="alert"></p>
        <button type="button" class="knopf" data-aktion="speichern" disabled>Aufnahme speichern</button>
      </div>
      <div class="frueher"></div>`;

    element.querySelector('[data-aktion=liste]').addEventListener('click', liste);
    element.querySelector('[data-aktion=andere]').addEventListener('click', () => { merk.versatz++; szene(); });
    const ergebnisEl = element.querySelector('.tempo');
    const bewerten = element.querySelector('.bewerten');
    const speichern = element.querySelector('[data-aktion=speichern]');
    const fehler = element.querySelector('.meldung.fehler');
    const zeige = () => {
      ergebnisEl.innerHTML = ergebnis ? messzeile({
        pausen: ergebnis.messung?.pausen ?? null,
        pausenProMin: ergebnis.messung ? fuellwoerterProMinute(ergebnis.messung.pausen, ergebnis.sprechSek) : null,
        fuellProMin: fuell,
      }) : '';
    };
    const b = erstelleBewertung(element.querySelector('.bewertung-platz'), bewertung, voll => { speichern.disabled = !voll || !ergebnis; });

    const aufnahme = erstelleAufnahme(element.querySelector('.aufnahme-platz'), {
      maxSekunden: REDEZEIT, messen: true, fuellwoerter: true,
      beiFertig: e => { ergebnis = e; fuell = null; bewerten.hidden = false; speichern.disabled = !b.vollstaendig(); speichern.textContent = 'Aufnahme speichern'; zeige(); },
      beiFuellwort: ({ proMinute }) => { fuell = proMinute; zeige(); },
    });
    aufraeumen = aufnahme.aufraeumen;

    speichern.addEventListener('click', async () => {
      if (!ergebnis) return;
      speichern.disabled = true;
      const id = await speichereAufnahme({
        art: 'fuehrung', szene: s.id, situation, datum,
        sekunden: ergebnis.sekunden,
        messung: {
          sprechSek: ergebnis.sprechSek,
          pausen: ergebnis.messung?.pausen ?? null,
          fuellwoerter: fuell,
        },
        bewertung: { ...bewertung },
      }, ergebnis.blob);
      if (beendet) return;
      if (!id) { fehler.textContent = `${MELDUNG_NICHT_GESPEICHERT}. Ist der Speicher voll?`; speichern.disabled = false; return; }
      fehler.textContent = '';
      speichern.textContent = 'Gespeichert ✓';
      await aufraeumenAlte(s.id);
      zeigeFruehere(s);
    });

    zeigeFruehere(s);
  }

  // Pro Szene nur die neuesten Aufnahmen behalten, damit der Speicher nicht vollläuft.
  async function aufraeumenAlte(szeneId) {
    const alle = (await ladeAufnahmen()).filter(a => a.art === 'fuehrung' && a.szene === szeneId);
    const zuViel = alle.slice(0, Math.max(0, alle.length - BEHALTEN_PRO_SZENE));
    await loescheAufnahmen(zuViel.map(a => a.id));
  }

  async function zeigeFruehere(s) {
    const alle = (await ladeAufnahmen()).filter(a => a.art === 'fuehrung' && a.szene === s.id).reverse();
    const platz = element.querySelector('.frueher');
    if (beendet || !platz || merk.szene !== s.id) return;
    freigeben();
    if (!alle.length) { platz.innerHTML = ''; return; }
    platz.innerHTML = `
      <div class="karte">
        <h2>Deine letzten Aufnahmen</h2>
        <p class="leise">Die neuesten ${BEHALTEN_PRO_SZENE} bleiben gespeichert.</p>
        ${alle.map(a => {
          const url = URL.createObjectURL(a.blob);
          urls.push(url);
          const schnitt = bewertungSchnitt(a.bewertung);
          return `<div class="ref">
            <span>${datumKurz(a.datum)}${schnitt ? ` · Bewertung ${zahl(schnitt)}` : ''}${a.messung?.fuellwoerter != null ? ` · ${zahl(a.messung.fuellwoerter)} Füllw./Min.` : ''}</span>
            <span class="leise klein">${esc(a.situation ?? '')}</span>
            <audio controls preload="metadata" data-eigen src="${url}"></audio>
          </div>`;
        }).join('')}
      </div>`;
  }

  if (merk.szene && FUEHRUNG.some(x => x.id === merk.szene)) szene(); else liste();

  return () => { beendet = true; aufraeumen(); freigeben(); };
}
