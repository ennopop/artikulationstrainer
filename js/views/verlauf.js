// Verlauf: Kennzahlen, wöchentliche Vergleichsaufnahme, Vorher-Nachher-Vergleich, Wochenübersicht, Sicherung.

import { serie, isoWoche } from '../plan.js';
import {
  erstelleSpeicher, speichereAufnahme, ladeAufnahmen, erstelleExport, importiere, MELDUNG_NICHT_GESPEICHERT,
} from '../storage.js';
import { auswertung, wochenUebersicht, tempoBewertung, woerterProMinute, fuellwoerterProMinute, RICHTWERT } from '../analyse.js';
import { AUSGANGSTEXT, VERGLEICHSFRAGE } from '../inhalte.js';
import { erstelleAufnahme, messzeile } from './aufnahme.js';
import { BEWERTUNG, erstelleBewertung, bewertungSchnitt } from './bewertung.js';

const REDEZEIT = 60;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const zahl = (x, stellen = 1) => x.toLocaleString('de-DE', { minimumFractionDigits: stellen, maximumFractionDigits: stellen });
const kw = woche => `KW ${Number(woche.slice(6))}`;
const datumKurz = d => `${Number(d.slice(8, 10))}.${Number(d.slice(5, 7))}.${d.slice(2, 4)}`;
const leer = '–';

export function zeigeVerlauf(element, datum) {
  const speicher = erstelleSpeicher();
  let beendet = false;
  let aufraeumen = [];
  const urls = [];
  // Erst die Player leeren, dann die Adressen freigeben (sonst meldet der Browser fehlende Dateien).
  const freigeben = (bereich = element) => {
    for (const a of bereich.querySelectorAll('audio[data-eigen]')) { a.pause(); a.removeAttribute('src'); a.load(); }
    urls.splice(0).forEach(u => URL.revokeObjectURL(u));
  };
  const url = blob => { const u = URL.createObjectURL(blob); urls.push(u); return u; };

  const eintraege = speicher.ladeEintraege();
  const a = auswertung(eintraege);
  const n = serie(eintraege.map(e => e.datum), datum);
  const auftraege = speicher.ladeAuftraege().length;
  const woche = isoWoche(datum);

  element.innerHTML = `
    <div class="kacheln drei">
      <div class="karte kachel"><span class="gross">${n}</span><span class="leise">${n === 1 ? 'Tag' : 'Tage'} Serie</span></div>
      <div class="karte kachel"><span class="gross">${a.tage}</span><span class="leise">${a.tage === 1 ? 'Trainingstag' : 'Trainingstage'}</span></div>
      <div class="karte kachel"><span class="gross">${auftraege}</span><span class="leise">${auftraege === 1 ? 'Auftrag' : 'Aufträge'} erledigt</span></div>
    </div>
    <div class="vergleich-aufnahme"></div>
    <div class="vergleich-anhoeren"></div>
    ${a.tage ? `
    <div class="karte">
      <h2>Selbstcheck</h2>
      ${a.schnitt ? `
        <p class="leise">Durchschnitt der letzten ${a.bewertet} ${a.bewertet === 1 ? 'Bewertung' : 'Bewertungen'} (1 bis 5)</p>
        ${BEWERTUNG.map(p => `
          <div class="wert">
            <span>${esc(p.titel)}</span>
            <span class="wert-balken"><span style="width:${(a.schnitt[p.id] / 5) * 100}%"></span></span>
            <strong>${zahl(a.schnitt[p.id])}</strong>
          </div>`).join('')}` : '<p class="leise">Noch keine Bewertung im neuen Format (1 bis 5).</p>'}
    </div>
    <div class="karte">
      <h2>Messwerte (letzte 7 Trainings)</h2>
      ${a.tempoLetztes === null && a.pausenSchnitt === null && a.fuellSchnitt === null ? '<p class="leise">Noch keine Messwerte.</p>' : `
      <ul class="messliste">
        ${a.tempoSchnitt !== null ? `<li>Lesetempo: <strong>${a.tempoSchnitt} Wörter/Min.</strong> <span class="leise">(Richtwert ${RICHTWERT.min} bis ${RICHTWERT.max})</span></li>` : ''}
        ${a.pausenSchnitt !== null ? `<li>Pausen beim Lesen: <strong>${zahl(a.pausenSchnitt)}</strong> pro Minute</li>` : ''}
        ${a.fuellSchnitt !== null ? `<li>Füllwörter beim freien Reden: <strong>${zahl(a.fuellSchnitt)}</strong> pro Minute</li>` : ''}
      </ul>`}
    </div>
    ${wochenTabelle(eintraege)}` : `
    <div class="karte"><h2>Noch kein Training</h2><p class="leise">Starte im Reiter „Heute“ dein erstes Training. Danach siehst du hier deine Werte.</p></div>`}
    <div class="karte sicherung">
      <h2>Sicherung</h2>
      <p class="leise">Alle Daten liegen nur auf diesem Gerät. Exportiere ab und zu eine Sicherung, z. B. in die Dateien-App. Damit kannst du alles auf einem neuen Gerät wieder einlesen.</p>
      <button type="button" class="knopf" data-aktion="export">Sicherung exportieren</button>
      <label class="knopf zweit als-link datei-knopf">Sicherung einlesen<input type="file" accept="application/json,.json" data-aktion="import" hidden></label>
      <p class="meldung sicherung-meldung" role="status"></p>
    </div>`;

  // --- Sicherung ---
  const sMeldung = element.querySelector('.sicherung-meldung');
  element.querySelector('[data-aktion=export]').addEventListener('click', async () => {
    sMeldung.textContent = 'Sicherung wird erstellt …';
    try {
      const daten = await erstelleExport(speicher);
      const name = `artikulationstrainer-sicherung-${datum}.json`;
      const datei = new File([JSON.stringify(daten)], name, { type: 'application/json' });
      if (navigator.canShare?.({ files: [datei] })) {
        try {
          await navigator.share({ files: [datei], title: 'Artikulationstrainer: Sicherung' });
          sMeldung.textContent = 'Sicherung erstellt. Wähle „In Dateien sichern“, wenn du sie aufheben willst.';
        } catch (e) {
          sMeldung.textContent = e?.name === 'AbortError' ? 'Abgebrochen.' : 'Teilen ging nicht. Versuche es noch einmal.';
        }
        return;
      }
      const link = document.createElement('a');
      link.href = URL.createObjectURL(datei);
      link.download = name;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(link.href), 10000);
      sMeldung.textContent = `Sicherung „${name}“ heruntergeladen (${daten.eintraege.length} Trainingstage, ${daten.aufnahmen.length} Aufnahmen).`;
    } catch {
      sMeldung.textContent = 'Die Sicherung konnte nicht erstellt werden.';
    }
  });
  element.querySelector('[data-aktion=import]').addEventListener('change', async ev => {
    const datei = ev.target.files?.[0];
    ev.target.value = '';
    if (!datei) return;
    sMeldung.textContent = 'Sicherung wird eingelesen …';
    try {
      const r = await importiere(JSON.parse(await datei.text()), speicher);
      if (beendet) return;
      sMeldung.textContent = r.ok
        ? `Eingelesen: ${r.eintraege} Trainingstage, ${r.aufnahmen} von ${r.aufnahmenGesamt} Aufnahmen. Vorhandene Daten bleiben erhalten.`
        : `${MELDUNG_NICHT_GESPEICHERT}. Ist der Speicher voll?`;
      if (r.ok) setTimeout(() => { if (!beendet) neu(); }, 1500);
    } catch (e) {
      sMeldung.textContent = e instanceof SyntaxError ? 'Die Datei ist beschädigt oder keine Sicherung.' : (e?.message || 'Einlesen fehlgeschlagen.');
    }
  });

  // Ansicht neu aufbauen (nach Speichern oder Import).
  function neu() {
    aufraeumenAlles();
    beendet = false;
    const r = zeigeVerlauf(element, datum);
    aufraeumen = [r];
  }

  // --- Wöchentliche Vergleichsaufnahme ---
  async function vergleichAufnahme(aufnahmen) {
    const platz = element.querySelector('.vergleich-aufnahme');
    const hatText = aufnahmen.some(x => x.art === 'vergleich-text' && x.woche === woche);
    const hatFrei = aufnahmen.some(x => x.art === 'vergleich-frei' && x.woche === woche);
    const ersteMal = !aufnahmen.some(x => x.art === 'vergleich-text');
    if (hatText && hatFrei) {
      platz.innerHTML = `<div class="karte"><h2>Vergleichsaufnahme ${kw(woche)}</h2><p class="stufe-gut">Für diese Woche erledigt ✓</p></div>`;
      return;
    }
    const teil = hatText ? 'frei' : 'text';
    platz.innerHTML = `
      <div class="karte hinweis-karte">
        <h2>${ersteMal ? 'Ausgangsaufnahme' : `Vergleichsaufnahme ${kw(woche)}`}</h2>
        <p class="leise">Einmal pro Woche: ${hatText ? '✓' : '1.'} derselbe Text, ${hatFrei ? '✓' : '2.'} 60 Sekunden freie Antwort. So hörst du später, wie du dich entwickelst.</p>
        ${teil === 'text' ? `
          <p class="leise">Vor dem Sprechen 2 Sekunden still bleiben (Einmessen). Dann ruhig und deutlich lesen.</p>
          <div class="lesetext"><p>${esc(AUSGANGSTEXT)}</p></div>` : `
          <p><strong>Frage:</strong> ${esc(VERGLEICHSFRAGE)}</p>`}
        <div class="aufnahme-platz"></div>
        <p class="tempo" role="status"></p>
        <div class="bewertung-platz" hidden></div>
        <p class="meldung fehler" role="alert"></p>
        <button type="button" class="knopf" data-aktion="vergleich-speichern" hidden>${teil === 'text' ? 'Speichern und weiter zur freien Antwort' : 'Speichern'}</button>
      </div>`;
    const ergebnisEl = platz.querySelector('.tempo');
    const speichern = platz.querySelector('[data-aktion=vergleich-speichern]');
    const fehler = platz.querySelector('.meldung.fehler');
    const bewertung = {};
    let ergebnis = null;
    let fuell = null;
    let wpm = null;
    let b = null;
    const zeige = () => {
      const pausen = ergebnis?.messung?.pausen ?? null;
      ergebnisEl.innerHTML = messzeile({ wpm, pausen, pausenProMin: pausen !== null ? fuellwoerterProMinute(pausen, ergebnis.sprechSek) : null, fuellProMin: fuell });
    };
    const pruefe = () => { speichern.disabled = !ergebnis || (teil === 'frei' && !b.vollstaendig()); };
    if (teil === 'frei') {
      const bp = platz.querySelector('.bewertung-platz');
      b = erstelleBewertung(bp, bewertung, pruefe);
    }
    const aufnahme = erstelleAufnahme(platz.querySelector('.aufnahme-platz'), {
      messen: true,
      fuellwoerter: teil === 'frei',
      maxSekunden: teil === 'frei' ? REDEZEIT : null,
      startText: teil === 'text' ? 'Text aufnehmen' : 'Antwort aufnehmen (60 Sek.)',
      beiFertig: e => {
        ergebnis = e;
        fuell = null;
        if (teil === 'text') {
          const w = woerterProMinute(AUSGANGSTEXT, e.sprechSek);
          const t = tempoBewertung(w);
          wpm = t && t.stufe !== 'unplausibel' ? w : null;
          if (t?.stufe === 'unplausibel') fehler.textContent = t.text; else fehler.textContent = '';
        } else {
          platz.querySelector('.bewertung-platz').hidden = false;
        }
        speichern.hidden = false;
        pruefe();
        zeige();
      },
      beiFuellwort: ({ proMinute }) => { fuell = proMinute; zeige(); },
    });
    aufraeumen.push(aufnahme.aufraeumen);

    speichern.addEventListener('click', async () => {
      if (!ergebnis) return;
      speichern.disabled = true;
      const id = await speichereAufnahme({
        art: `vergleich-${teil}`, datum, sekunden: ergebnis.sekunden,
        messung: { sprechSek: ergebnis.sprechSek, pausen: ergebnis.messung?.pausen ?? null, wpm, fuellwoerter: fuell },
        ...(teil === 'frei' ? { bewertung: { ...bewertung } } : {}),
      }, ergebnis.blob);
      if (beendet) return;
      if (!id) { fehler.textContent = `${MELDUNG_NICHT_GESPEICHERT}. Ist der Speicher voll?`; speichern.disabled = false; return; }
      neu();
    });
  }

  // --- Vorher und nachher anhören ---
  function vergleichAnhoeren(aufnahmen) {
    const platz = element.querySelector('.vergleich-anhoeren');
    let art = 'vergleich-text';
    const zeichne = () => {
      freigeben(platz);
      const liste = aufnahmen.filter(x => x.art === art);
      const alleArten = ['vergleich-text', 'vergleich-frei'].filter(x => aufnahmen.some(y => y.art === x));
      if (!alleArten.length) { platz.innerHTML = ''; return; }
      if (!liste.length) { art = alleArten[0]; zeichne(); return; }
      const optionen = sel => liste.map((x, i) => `<option value="${i}" ${i === sel ? 'selected' : ''}>${kw(x.woche)} · ${datumKurz(x.datum)}</option>`).join('');
      const auswahl = platz.dataset.auswahl ? JSON.parse(platz.dataset.auswahl) : null;
      let ia = auswahl?.art === art ? auswahl.a : 0;
      let ib = auswahl?.art === art ? auswahl.b : liste.length - 1;
      ia = Math.min(ia, liste.length - 1); ib = Math.min(ib, liste.length - 1);
      const spalte = (x, titel, name, sel) => {
        const m = x.messung ?? {};
        const pm = m.pausen != null && m.sprechSek ? fuellwoerterProMinute(m.pausen, m.sprechSek) : null;
        const schnitt = bewertungSchnitt(x.bewertung);
        return `<div class="vergleich-spalte">
          <label><span class="leise">${titel}</span><select data-wahl="${name}">${optionen(sel)}</select></label>
          <audio controls preload="metadata" data-eigen src="${url(x.blob)}"></audio>
          <p class="klein">${messzeile({ wpm: m.wpm ?? null, pausen: m.pausen ?? null, pausenProMin: pm, fuellProMin: m.fuellwoerter ?? null }) || leer}${schnitt ? ` · Bewertung ${zahl(schnitt)}` : ''}</p>
        </div>`;
      };
      platz.innerHTML = `
        <div class="karte">
          <h2>Vorher und nachher</h2>
          ${alleArten.length > 1 ? `<div class="umschalter">
            <button type="button" data-art="vergleich-text" aria-pressed="${art === 'vergleich-text'}">Text</button>
            <button type="button" data-art="vergleich-frei" aria-pressed="${art === 'vergleich-frei'}">Frei (60 Sek.)</button>
          </div>` : ''}
          ${liste.length === 1 ? '<p class="leise">Erst eine Aufnahme. Ab nächster Woche kannst du vergleichen.</p>' : ''}
          ${spalte(liste[ia], 'Vorher', 'a', ia)}
          ${liste.length > 1 ? spalte(liste[ib], 'Nachher', 'b', ib) : ''}
          <p class="leise klein">Tipp: Spiel beide ab und frag ab und zu jemanden, ob er dich besser versteht.</p>
        </div>`;
      for (const k of platz.querySelectorAll('[data-art]')) k.addEventListener('click', () => { art = k.dataset.art; platz.dataset.auswahl = ''; zeichne(); });
      for (const s of platz.querySelectorAll('[data-wahl]')) {
        s.addEventListener('change', () => {
          const neueAuswahl = { art, a: ia, b: ib, [s.dataset.wahl]: Number(s.value) };
          platz.dataset.auswahl = JSON.stringify(neueAuswahl);
          zeichne();
        });
      }
    };
    zeichne();
  }

  ladeAufnahmen().then(aufnahmen => {
    if (beendet) return;
    vergleichAufnahme(aufnahmen);
    vergleichAnhoeren(aufnahmen.filter(x => x.art.startsWith('vergleich-')));
  });

  function aufraeumenAlles() {
    beendet = true;
    aufraeumen.forEach(f => f());
    aufraeumen = [];
    freigeben();
  }
  return aufraeumenAlles;
}

function wochenTabelle(eintraege) {
  const wochen = wochenUebersicht(eintraege).slice(0, 12);
  if (!wochen.length) return '';
  const z = (w, s = 1) => (w === null ? leer : zahl(w, s));
  return `
    <div class="karte">
      <h2>Über die Wochen</h2>
      <div class="tabelle-rahmen">
        <table class="wochen">
          <thead><tr><th>Woche</th><th>Tage</th><th>Tempo</th><th>Pausen</th><th>Füllw.</th><th>1–5</th></tr></thead>
          <tbody>${wochen.map(w => `<tr><td>${kw(w.woche)}</td><td>${w.tage}</td><td>${z(w.tempo, 0)}</td><td>${z(w.pausen)}</td><td>${z(w.fuellwoerter)}</td><td>${z(w.bewertung)}</td></tr>`).join('')}</tbody>
        </table>
      </div>
      <p class="leise klein">Tempo in Wörtern pro Minute, Pausen und Füllwörter je Minute, 1–5 = Selbstbewertung.</p>
    </div>`;
}
