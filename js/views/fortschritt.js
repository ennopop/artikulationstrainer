// Fortschritt: Serie, Trainingstage, Durchschnitt der letzten 7 Einträge, Tempo, Referenzaufnahme.

import { serie, lokalesDatum } from '../plan.js';
import { erstelleSpeicher, speichereReferenz, ladeReferenzen, MELDUNG_NICHT_GESPEICHERT } from '../storage.js';
import { auswertung, tempoBewertung, RICHTWERT } from '../analyse.js';
import { REFERENZTEXT } from '../inhalte.js';
import { PUNKTE } from './training.js';
import { erstelleAufnahme } from './aufnahme.js';

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const zahl = x => x.toLocaleString('de-DE', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const MONATE = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
const monatsname = m => `${MONATE[Number(m.slice(5, 7)) - 1]} ${m.slice(0, 4)}`;

export function zeigeFortschritt(element, datum = lokalesDatum()) {
  const eintraege = erstelleSpeicher().ladeEintraege();
  const a = auswertung(eintraege);
  const n = serie(eintraege.map(e => e.datum), datum);
  const monat = datum.slice(0, 7);
  let aufraeumen = () => {};
  let beendet = false;
  const urls = [];

  if (!a.tage) {
    element.innerHTML = `
      <div class="karte"><h2>Noch kein Training</h2><p class="leise">Starte im Reiter „Heute“ dein erstes Training. Danach siehst du hier deine Werte.</p></div>
      <div class="referenz-platz"></div>`;
  } else {
    const t = tempoBewertung(a.tempoLetztes);
    element.innerHTML = `
      <div class="kacheln">
        <div class="karte kachel"><span class="gross">${n}</span><span class="leise">${n === 1 ? 'Tag' : 'Tage'} Serie</span></div>
        <div class="karte kachel"><span class="gross">${a.tage}</span><span class="leise">${a.tage === 1 ? 'Trainingstag' : 'Trainingstage'}</span></div>
      </div>
      <div class="karte">
        <h2>Selbstcheck</h2>
        <p class="leise">${a.tage === 1 ? 'Dein erstes Training' : `Durchschnitt der letzten ${Math.min(7, a.tage)} Trainings`} (1 bis 3)</p>
        ${PUNKTE.map(p => `
          <div class="wert">
            <span>${esc(p.titel)}</span>
            <span class="wert-balken"><span style="width:${(a.schnitt[p.id] / 3) * 100}%"></span></span>
            <strong>${zahl(a.schnitt[p.id])}</strong>
          </div>`).join('')}
      </div>
      <div class="karte">
        <h2>Lesetempo</h2>
        ${a.tempoLetztes === null
          ? `<p class="leise">Noch kein Tempo gemessen. Nimm beim Lesetext den ganzen Text auf.</p>`
          : `<p>Zuletzt: <strong>${a.tempoLetztes} Wörter/Min.</strong> <span class="stufe-${t.stufe}">${esc(t.text)}</span></p>
             ${a.tempoSchnitt !== null ? `<p class="leise">Durchschnitt der letzten Trainings: ${a.tempoSchnitt} Wörter/Min. Richtwert: ${RICHTWERT.min} bis ${RICHTWERT.max}.</p>` : ''}`}
      </div>
      <div class="referenz-platz"></div>`;
  }

  const platz = element.querySelector('.referenz-platz');

  async function zeigeReferenzen() {
    aufraeumen();
    aufraeumen = () => {};
    const refs = await ladeReferenzen();
    if (beendet) return;
    urls.splice(0).forEach(u => URL.revokeObjectURL(u));
    const hatMonat = refs.some(r => r.monat === monat);
    const spieler = r => {
      const url = URL.createObjectURL(r.blob);
      urls.push(url);
      return `<div class="ref"><span>${esc(monatsname(r.monat))}</span><audio controls preload="metadata" src="${url}"></audio></div>`;
    };
    const vergleich = refs.length === 0 ? ''
      : refs.length === 1 ? spieler(refs[0])
      : spieler(refs[0]) + spieler(refs[refs.length - 1]);

    platz.innerHTML = `
      <div class="karte">
        <h2>Referenzaufnahme</h2>
        <p class="leise">Einmal im Monat liest du denselben Text. So hörst du, wie du dich entwickelst.</p>
        ${refs.length > 1 ? '<p class="leise">Erste und neueste Aufnahme im Vergleich:</p>' : ''}
        <div class="refs">${vergleich}</div>
        ${hatMonat
          ? `<p class="stufe-gut">Für ${esc(monatsname(monat))} ist die Aufnahme erledigt.</p>`
          : `<button type="button" class="knopf" data-aktion="ref-start">Aufnahme für ${esc(monatsname(monat))} machen</button>
             <div class="ref-aufnahme" hidden>
               <div class="lesetext"><p>${esc(REFERENZTEXT)}</p></div>
               <div class="aufnahme-platz"></div>
               <button type="button" class="knopf" data-aktion="ref-speichern" hidden>Referenz speichern</button>
               <p class="meldung fehler" role="alert"></p>
             </div>`}
      </div>`;

    if (hatMonat) return;
    const start = platz.querySelector('[data-aktion=ref-start]');
    const bereich = platz.querySelector('.ref-aufnahme');
    const speichern = platz.querySelector('[data-aktion=ref-speichern]');
    const fehler = platz.querySelector('.meldung.fehler');
    let letzte = null;
    start.addEventListener('click', () => {
      start.hidden = true;
      bereich.hidden = false;
      const aufnahme = erstelleAufnahme(platz.querySelector('.aufnahme-platz'), {
        startText: 'Text vorlesen und aufnehmen',
        beiFertig: ({ blob }) => { letzte = blob; speichern.hidden = false; fehler.textContent = ''; },
      });
      aufraeumen = aufnahme.aufraeumen;
    });
    speichern.addEventListener('click', async () => {
      if (!letzte) return;
      speichern.disabled = true;
      const ok = await speichereReferenz(monat, letzte);
      if (beendet) return;
      speichern.disabled = false;
      if (!ok) { fehler.textContent = `${MELDUNG_NICHT_GESPEICHERT}. Ist der Speicher voll?`; return; }
      zeigeReferenzen();
    });
  }

  zeigeReferenzen();

  return () => {
    beendet = true;
    aufraeumen();
    urls.forEach(u => URL.revokeObjectURL(u));
  };
}
