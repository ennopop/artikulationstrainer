// Übungen: Bibliothek nach Stufen, Übungssätze, 4-Wochen-Plan, Wissen.

import { STUFEN, UEBUNGEN, UEBUNGSSAETZE, WOCHENPLAN, LEKTIONEN } from '../inhalte.js';
import { erstelleSpeicher } from '../storage.js';
import { programmWoche } from '../plan.js';

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function zeigeUebungen(element, datum) {
  const aktuell = programmWoche(erstelleSpeicher().ladeStart(), datum);
  element.innerHTML = `
    <p class="leise einleitung">Alle Übungen zum Nachschlagen und für zwischendurch. Von oben nach unten werden sie anspruchsvoller.</p>

    <h2 class="abschnitt">Übungsbibliothek</h2>
    ${STUFEN.map((s, i) => {
      const liste = UEBUNGEN.filter(u => u.stufe === s.id);
      return `
      <details class="karte lektion">
        <summary><span class="nr">${i + 1}</span>${esc(s.titel)} <span class="leise klein">· ${liste.length}</span></summary>
        ${liste.map(u => `<div class="uebung"><h3>${esc(u.titel)}</h3><p>${esc(u.text)}</p></div>`).join('')}
      </details>`;
    }).join('')}

    <h2 class="abschnitt">Übungssätze</h2>
    <div class="karte">
      <p class="leise">Erst langsam und überdeutlich, dann flüssig. Nur so schnell, wie jeder Laut sauber bleibt.</p>
      <ul class="saetze">${UEBUNGSSAETZE.map(s => `<li><span class="marke">${esc(s.titel)}</span>${esc(s.text)}</li>`).join('')}</ul>
    </div>

    <h2 class="abschnitt">4-Wochen-Plan</h2>
    <div class="karte">
      <p class="leise">Täglich 15 Minuten. Nach Woche 4 beginnt der Plan von vorn, mit deinen neuen Werten.</p>
      <ol class="wochenplan">${WOCHENPLAN.map(w => `
        <li${w.nr === aktuell ? ' class="aktuell" aria-current="step"' : ''}>
          <strong>Woche ${w.nr}${w.nr === aktuell ? ' (jetzt)' : ''}</strong>
          <span>${esc(w.schwerpunkt)}</span>
          <span class="leise klein">Alltag: ${esc(w.alltag)}</span>
        </li>`).join('')}
      </ol>
    </div>

    <h2 class="abschnitt">Wissen</h2>
    ${LEKTIONEN.map((l, i) => `
      <details class="karte lektion">
        <summary><span class="nr">${i + 1}</span>${esc(l.titel)}</summary>
        <p>${esc(l.text)}</p>
      </details>`).join('')}`;
}
