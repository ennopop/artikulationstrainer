// Ansage machen: Situation lesen, Ansage tippen, Weichmacher prüfen, sprechen und anhören.

import { waehle } from '../plan.js';
import { ANSAGEN } from '../inhalte.js';
import { findeWeichmacher } from '../analyse.js';
import { erstelleAufnahme } from './aufnahme.js';

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Getippte Ansage bleibt beim Reiterwechsel erhalten (pro Tag).
const entwurf = { datum: null, text: '' };

// Text mit markierten Weichmachern als HTML.
export function markiere(text, funde) {
  let html = '';
  let pos = 0;
  for (const f of funde) {
    html += esc(text.slice(pos, f.index)) + `<mark>${esc(f.wort)}</mark>`;
    pos = f.index + f.wort.length;
  }
  return html + esc(text.slice(pos));
}

export function zeigeAnsage(element, datum, fertig) {
  if (entwurf.datum !== datum) { entwurf.datum = datum; entwurf.text = ''; }
  const [situation] = waehle(ANSAGEN, datum, 1);

  element.innerHTML = `
    <div class="karte"><h2>${esc(situation.titel)}</h2><p>${esc(situation.text)}</p></div>
    <div class="karte">
      <label for="ansage-text"><h2>Deine Ansage</h2></label>
      <p class="leise hilfe">Drei Sätze: Was? Wer? Bis wann? Das Wichtigste zuerst, zum Schluss eine Rückfrage anbieten.</p>
      <textarea id="ansage-text" rows="4" placeholder="z. B. „Gang fünf ist bis zehn Uhr gesperrt. Ihr zwei übernehmt Gang sechs, fertig bis halb elf.“"></textarea>
      <div class="pruefung" aria-live="polite"></div>
    </div>
    <div class="karte">
      <h2>Jetzt sprechen</h2>
      <ul class="hinweise">
        <li>Ruhig stehen, kurz warten, bis du die Aufmerksamkeit hast.</li>
        <li>Den ersten Satz ruhig und tief ansetzen.</li>
        <li>Nach jedem Satz eine Pause.</li>
        <li>Stimme am Satzende senken: Anweisung, keine Frage.</li>
        <li>Zum Schluss eine echte Rückfrage: „Was ist dafür noch unklar?“</li>
        <li>Freundlich im Ton, klar in der Sache. Nicht lauter, nicht herablassend.</li>
      </ul>
      <div class="aufnahme-platz"></div>
    </div>
    <button type="button" class="knopf" data-aktion="fertig">Weiter</button>`;

  const feld = element.querySelector('#ansage-text');
  const pruefung = element.querySelector('.pruefung');
  feld.value = entwurf.text;

  function pruefe() {
    const text = feld.value;
    entwurf.text = text;
    if (!text.trim()) { pruefung.innerHTML = ''; return; }
    const funde = findeWeichmacher(text);
    const liste = [...new Set(funde.map(f => f.wort.toLowerCase().replace(/\s+/g, ' ')))];
    pruefung.innerHTML = `
      <p class="vorschau">${markiere(text, funde)}</p>
      ${funde.length
        ? `<p class="stufe-schnell">${funde.length} Weichmacher gefunden: ${liste.map(w => `„${esc(w)}“`).join(', ')}. Streich sie oder formuliere klarer.</p>`
        : '<p class="stufe-gut">Keine Weichmacher. Klar formuliert.</p>'}`;
  }
  feld.addEventListener('input', pruefe);
  pruefe();

  const aufnahme = erstelleAufnahme(element.querySelector('.aufnahme-platz'), { startText: 'Ansage aufnehmen', fuellwoerter: true });
  element.querySelector('[data-aktion=fertig]').addEventListener('click', () => fertig());

  return aufnahme.aufraeumen;
}
