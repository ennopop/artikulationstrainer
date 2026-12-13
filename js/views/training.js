// Tägliche Einheit (15 Minuten): Lockern, Atmen, Silben, Sätze und Text, Frei reden, Ansage, Selbstcheck.

import { waehle, serie, programmWoche, alltagsauftrag, isoWoche } from '../plan.js';
import { UEBUNGEN, UEBUNGSSAETZE, LESETEXTE, THEMEN, WOCHENPLAN, ALLTAGSAUFTRAEGE } from '../inhalte.js';
import { erstelleSpeicher, ladeAufnahmen, MELDUNG_NICHT_GESPEICHERT } from '../storage.js';
import { woerterProMinute, tempoBewertung, fuellwoerterProMinute } from '../analyse.js';
import { erstelleAufnahme, zeit, messzeile } from './aufnahme.js';
import { erstelleBewertung } from './bewertung.js';
import { zeigeAnsage } from './ansage.js';

const DENKZEIT = 10;
const REDEZEIT = 60;
const ATEM_EIN = 4;
const ATEM_AUS = 8;
const ATEM_RUNDEN = 10;

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uebung = id => UEBUNGEN.find(u => u.id === id);
const karte = u => `<div class="karte"><h2>${esc(u.titel)}</h2><p>${esc(u.text)}</p></div>`;

export const SCHRITTE = [
  { id: 'lockern', titel: 'Lockern', minuten: 2, zeichne: zeichneLockern },
  { id: 'atmen', titel: 'Atmen', minuten: 2, zeichne: zeichneAtmen },
  { id: 'silben', titel: 'Silben', minuten: 3, zeichne: zeichneSilben },
  { id: 'saetze', titel: 'Sätze und Text', minuten: 3, zeichne: zeichneSaetze },
  { id: 'frei', titel: 'Frei reden', minuten: 2, zeichne: zeichneFrei },
  { id: 'ansage', titel: 'Ansage machen', minuten: 2, ohneWeiter: true, zeichne: (el, { datum, weiter }) => zeigeAnsage(el, datum, weiter) },
  { id: 'check', titel: 'Selbstcheck', minuten: 1, zeichne: zeichneCheck, ohneWeiter: true },
];

let zustand = null;

function neuerZustand(datum) {
  return { datum, schritt: -1, uhrEnde: {}, wpm: null, pausen: null, fuellwoerter: null, check: {}, erledigt: {} };
}

export function zeigeTraining(element, datum) {
  if (!zustand || zustand.datum !== datum) zustand = neuerZustand(datum);
  const speicher = erstelleSpeicher();
  speicher.setzeStartFallsLeer(datum);
  let aufraeumenSchritt = () => {};
  let beendet = false;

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

  function auftragKarte() {
    const start = speicher.ladeStart() ?? datum;
    const a = alltagsauftrag(ALLTAGSAUFTRAEGE, start, datum);
    const erledigt = speicher.ladeAuftraege().includes(datum);
    return `
      <div class="karte auftrag">
        <h2>Alltagsauftrag für heute</h2>
        <p><strong>${esc(a.titel)}:</strong> ${esc(a.text)}</p>
        <label class="haken"><input type="checkbox" data-aktion="auftrag" ${erledigt ? 'checked' : ''}> Erledigt (abends abhaken)</label>
        <p class="meldung fehler auftrag-fehler" role="alert"></p>
      </div>`;
  }

  function verbindeAuftrag() {
    const box = element.querySelector('[data-aktion=auftrag]');
    box?.addEventListener('change', () => {
      if (!speicher.setzeAuftrag(datum, box.checked)) {
        element.querySelector('.auftrag-fehler').textContent = MELDUNG_NICHT_GESPEICHERT;
        box.checked = !box.checked;
      }
    });
  }

  function zeichneStart() {
    const eintraege = speicher.ladeEintraege();
    const heuteSchon = eintraege.some(e => e.datum === datum);
    const n = serie(eintraege.map(e => e.datum), datum);
    const woche = WOCHENPLAN[programmWoche(speicher.ladeStart() ?? datum, datum) - 1];
    const minuten = SCHRITTE.reduce((s, x) => s + x.minuten, 0);
    element.innerHTML = `
      <div class="karte">
        <p class="leise wochenzeile">Woche ${woche.nr} von 4 · ${esc(woche.schwerpunkt)}</p>
        <h2>Dein Training für heute (${minuten} Min.)</h2>
        <ol class="ablauf">
          ${SCHRITTE.map(s => `<li><span>${esc(s.titel)}</span><span class="leise">${s.minuten} Min.</span></li>`).join('')}
        </ol>
        ${n ? `<p class="serie">🔥 Serie: ${n} ${n === 1 ? 'Tag' : 'Tage'} in Folge</p>` : ''}
        ${heuteSchon ? '<p class="leise">Du hast heute schon trainiert. Ein neues Training ersetzt den heutigen Eintrag.</p>' : ''}
        <button type="button" class="knopf" data-aktion="start">Training starten</button>
      </div>
      <div class="vergleich-hinweis"></div>
      ${auftragKarte()}`;
    element.querySelector('[data-aktion=start]').addEventListener('click', () => {
      zustand = neuerZustand(datum);
      wechsle(0);
    });
    verbindeAuftrag();
    // Hinweis, wenn diese Woche noch keine Vergleichsaufnahme gemacht wurde.
    ladeAufnahmen().then(liste => {
      if (beendet || zustand.schritt !== -1) return;
      const woche = isoWoche(datum);
      const fehlt = !liste.some(a => a.art === 'vergleich-text' && a.woche === woche);
      const ersteMal = !liste.some(a => a.art === 'vergleich-text');
      const platz = element.querySelector('.vergleich-hinweis');
      if (fehlt && platz) {
        platz.innerHTML = `
          <div class="karte hinweis-karte">
            <h2>${ersteMal ? 'Zuerst: deine Ausgangsaufnahme' : 'Vergleichsaufnahme dieser Woche'}</h2>
            <p class="leise">${ersteMal ? 'Ein fester Text und 60 Sekunden frei. So hörst du später, wie weit du gekommen bist.' : 'Einmal pro Woche: derselbe Text und 60 Sekunden frei. Dauert 3 Minuten.'}</p>
            <a class="knopf zweit als-link" href="#verlauf">Jetzt aufnehmen</a>
          </div>`;
      }
    });
  }

  function zeichneFertig() {
    const n = serie(speicher.ladeEintraege().map(e => e.datum), datum);
    const t = tempoBewertung(zustand.wpm);
    const werte = messzeile({ wpm: zustand.wpm, pausenProMin: null, fuellProMin: zustand.fuellwoerter });
    element.innerHTML = `
      <div class="karte fertig">
        <h2>Geschafft!</h2>
        <p>Training für heute gespeichert.</p>
        ${n ? `<p class="serie">🔥 Serie: ${n} ${n === 1 ? 'Tag' : 'Tage'} in Folge</p>` : ''}
        ${werte ? `<p>${werte}</p>` : ''}
        ${zustand.pausen !== null ? `<p>Pausen beim Lesen: <strong>${zustand.pausen.toLocaleString('de-DE')}</strong> pro Minute</p>` : ''}
        ${t ? `<p class="stufe-${t.stufe}">${esc(t.text)}</p>` : ''}
        <p class="leise">Ruhig, klar, verbindlich. Bis morgen!</p>
      </div>
      ${auftragKarte()}
      <button type="button" class="knopf zweit" data-aktion="neu">Noch einmal trainieren</button>`;
    verbindeAuftrag();
    element.querySelector('[data-aktion=neu]').addEventListener('click', () => {
      zustand = neuerZustand(datum);
      wechsle(-1);
    });
  }

  zeichne();
  return () => { beendet = true; aufraeumenSchritt(); };
}

// --- Die einzelnen Schritte ---

// Abhakbare Übungskarten (nur zur eigenen Orientierung).
function abhakbar(el, zustand, uebungen) {
  el.insertAdjacentHTML('beforeend', uebungen.map(u => `
    <button type="button" class="karte abhak" data-id="${u.id}" aria-pressed="${!!zustand.erledigt[u.id]}">
      <span class="abhak-kopf"><span class="haekchen" aria-hidden="true"></span><strong>${esc(u.titel)}</strong></span>
      <span class="abhak-text">${esc(u.text)}</span>
    </button>`).join(''));
  for (const b of el.querySelectorAll('.abhak')) {
    b.addEventListener('click', () => {
      const an = b.getAttribute('aria-pressed') !== 'true';
      zustand.erledigt[b.dataset.id] = an;
      b.setAttribute('aria-pressed', String(an));
    });
  }
}

function zeichneLockern(el, { zustand }) {
  el.innerHTML = '<p class="leise">Erst Körper und Mund lockern. Tippe eine Übung an, wenn du sie gemacht hast.</p>';
  abhakbar(el, zustand, ['u-stand', 'u-kiefer', 'u-lippen', 'u-zunge'].map(uebung));
}

function zeichneAtmen(el) {
  el.innerHTML = `
    <p class="leise">${ATEM_EIN} Sekunden durch die Nase einatmen, ${ATEM_AUS} Sekunden gleichmäßig auf „fffff“ aus. Schultern bleiben unten. ${ATEM_RUNDEN} Runden.</p>
    <div class="karte atem">
      <div class="atem-kreis" aria-hidden="true"></div>
      <p class="atem-text" aria-live="polite">Bereit?</p>
      <p class="leise atem-runde"></p>
      <button type="button" class="knopf" data-aktion="atem">Atmen starten</button>
    </div>`;
  const kreis = el.querySelector('.atem-kreis');
  const text = el.querySelector('.atem-text');
  const runde = el.querySelector('.atem-runde');
  const knopf = el.querySelector('[data-aktion=atem]');
  let uhr = null;

  function stopp(fertig) {
    clearInterval(uhr);
    uhr = null;
    kreis.className = 'atem-kreis';
    text.textContent = fertig ? 'Gut gemacht.' : 'Pausiert.';
    knopf.textContent = fertig ? 'Noch einmal' : 'Weiter atmen';
  }

  knopf.addEventListener('click', () => {
    if (uhr) { stopp(false); return; }
    const beginn = Date.now();
    const zyklus = ATEM_EIN + ATEM_AUS;
    knopf.textContent = 'Pause';
    const tick = () => {
      const t = (Date.now() - beginn) / 1000;
      const r = Math.floor(t / zyklus);
      if (r >= ATEM_RUNDEN) { stopp(true); runde.textContent = `${ATEM_RUNDEN} von ${ATEM_RUNDEN} Runden`; return; }
      const imZyklus = t - r * zyklus;
      const ein = imZyklus < ATEM_EIN;
      kreis.className = `atem-kreis ${ein ? 'ein' : 'aus'}`;
      text.textContent = ein ? `Einatmen … ${Math.ceil(ATEM_EIN - imZyklus)}` : `Ausatmen auf „f“ … ${Math.ceil(zyklus - imZyklus)}`;
      runde.textContent = `Runde ${r + 1} von ${ATEM_RUNDEN}`;
    };
    tick();
    uhr = setInterval(tick, 200);
  });
  return () => clearInterval(uhr);
}

function zeichneSilben(el, { datum, zustand }) {
  const zusatz = waehle(UEBUNGEN.filter(u => u.stufe === 'stimme' || u.stufe === 'woerter'), datum, 1);
  el.innerHTML = '<p class="leise">Überdeutlich und langsam. Erst sauber, dann schneller.</p>';
  abhakbar(el, zustand, [...['u-ptk', 'u-pataka', 'u-vokale'].map(uebung), ...zusatz]);
}

function zeichneSaetze(el, { datum, zustand }) {
  const [zungenbrecher] = waehle(UEBUNGEN.filter(u => u.stufe === 'saetze'), datum, 1);
  const [text] = waehle(LESETEXTE, datum, 1);
  el.innerHTML = `
    <div class="karte">
      <h2>Übungssätze</h2>
      <p class="leise">Jeden Satz dreimal: erst langsam, dann normal, dann überdeutlich.</p>
      <ul class="saetze">${UEBUNGSSAETZE.map(s => `<li>${esc(s.text)}</li>`).join('')}<li>${esc(zungenbrecher.text.split('. ')[0])}.</li></ul>
    </div>
    <p class="leise">Jetzt den Text laut lesen, überdeutlich, mit Pause an jedem Punkt. Vor dem Sprechen misst die App 2 Sekunden die Ruhe ein, bleib dabei still.</p>
    <div class="karte lesetext"><h2>${esc(text.titel)}</h2><p>${esc(text.text)}</p></div>
    <div class="karte"><div class="aufnahme-platz"></div><p class="tempo" role="status"></p></div>`;
  const ergebnisEl = el.querySelector('.tempo');
  const zeigeErgebnis = () => {
    const t = tempoBewertung(zustand.wpm);
    const zeile = messzeile({ wpm: zustand.wpm });
    ergebnisEl.innerHTML = [
      zeile && t ? `${zeile} <span class="stufe-${t.stufe}">${esc(t.text)}</span>` : '',
      zustand.pausen !== null ? `<br>Pausen: <strong>${zustand.pausenAnzahl}</strong> (${zustand.pausen.toLocaleString('de-DE')} pro Minute). Gut sind Pausen an jedem Punkt.` : '',
    ].join('');
  };
  if (zustand.wpm !== null || zustand.pausen !== null) zeigeErgebnis();
  const aufnahme = erstelleAufnahme(el.querySelector('.aufnahme-platz'), {
    messen: true,
    startText: 'Text aufnehmen',
    beiFertig: ({ messung, sprechSek }) => {
      const wpm = woerterProMinute(text.text, sprechSek);
      const t = tempoBewertung(wpm);
      zustand.wpm = t && t.stufe !== 'unplausibel' ? wpm : null;
      zustand.pausenAnzahl = messung ? messung.pausen : null;
      zustand.pausen = messung ? fuellwoerterProMinute(messung.pausen, sprechSek) : null;
      if (t?.stufe === 'unplausibel') {
        ergebnisEl.innerHTML = `<span class="stufe-unplausibel">${esc(t.text)}</span>`;
        return;
      }
      zeigeErgebnis();
    },
  });
  return aufnahme.aufraeumen;
}

function zeichneFrei(el, { datum, zustand }) {
  const [thema] = waehle(THEMEN, datum, 1);
  el.innerHTML = `
    <div class="karte"><h2>${esc(thema.titel)}</h2><p>${esc(thema.text)}</p></div>
    <p class="leise">Erst ${DENKZEIT} Sekunden nachdenken, dann 2 Sekunden still (Einmessen), dann ${REDEZEIT} Sekunden reden. Tipp Fünfsatz: Einstieg, drei Gründe oder Schritte, Zielsatz.</p>
    <div class="karte">
      <button type="button" class="knopf" data-aktion="denken">Denkzeit starten (${DENKZEIT} Sek.)</button>
      <p class="denkzeit" hidden></p>
      <div class="aufnahme-platz" hidden></div>
      <p class="tempo" role="status"></p>
    </div>`;
  const denkKnopf = el.querySelector('[data-aktion=denken]');
  const denkEl = el.querySelector('.denkzeit');
  const platz = el.querySelector('.aufnahme-platz');
  const ergebnisEl = el.querySelector('.tempo');
  let uhr = null;
  let aufnahme = null;
  let pausen = null;

  const zeige = () => {
    ergebnisEl.innerHTML = messzeile({ pausen: pausen?.anzahl ?? null, pausenProMin: pausen?.proMin ?? null, fuellProMin: zustand.fuellwoerter });
  };

  denkKnopf.addEventListener('click', () => {
    denkKnopf.hidden = true;
    denkEl.hidden = false;
    const ende = Date.now() + DENKZEIT * 1000;
    const tick = () => {
      const rest = (ende - Date.now()) / 1000;
      if (rest > 0) { denkEl.textContent = `Nachdenken … ${Math.ceil(rest)}`; return; }
      clearInterval(uhr);
      denkEl.hidden = true;
      platz.hidden = false;
      aufnahme = erstelleAufnahme(platz, {
        maxSekunden: REDEZEIT, messen: true, fuellwoerter: true,
        beiFertig: ({ messung, sprechSek }) => {
          pausen = messung ? { anzahl: messung.pausen, proMin: fuellwoerterProMinute(messung.pausen, sprechSek) } : null;
          zeige();
        },
        beiFuellwort: ({ proMinute }) => { zustand.fuellwoerter = proMinute; zeige(); },
      });
      aufnahme.starte();
    };
    tick();
    uhr = setInterval(tick, 200);
  });

  return () => { clearInterval(uhr); aufnahme?.aufraeumen(); };
}

function zeichneCheck(el, { zustand, speicher, weiter }) {
  el.innerHTML = `
    <p class="leise">Wie lief es heute insgesamt?</p>
    <div class="bewertung-platz"></div>
    <p class="meldung fehler" role="alert"></p>
    <button type="button" class="knopf" data-aktion="speichern">Speichern</button>`;
  const knopf = el.querySelector('[data-aktion=speichern]');
  const meldung = el.querySelector('.meldung');
  const b = erstelleBewertung(el.querySelector('.bewertung-platz'), zustand.check, voll => { knopf.disabled = !voll; });
  knopf.disabled = !b.vollstaendig();
  knopf.addEventListener('click', () => {
    const ok = speicher.speichere({
      datum: zustand.datum, check: { ...zustand.check },
      wpm: zustand.wpm, pausen: zustand.pausen, fuellwoerter: zustand.fuellwoerter,
    });
    if (!ok) {
      meldung.textContent = `${MELDUNG_NICHT_GESPEICHERT}. Ist der Speicher voll oder bist du im privaten Modus?`;
      return;
    }
    weiter();
  });
}
