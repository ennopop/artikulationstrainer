// Selbstbewertung 1 bis 5 (Deutlichkeit, Tempo, Pausen, Struktur, Verbindung zum Zuhörer).

import { PUNKTE } from '../storage.js';

export const BEWERTUNG = [
  { id: 'deutlichkeit', titel: 'Deutlichkeit', hilfe: 'Jeder Laut und jede Endung klar' },
  { id: 'tempo', titel: 'Tempo', hilfe: 'Ruhig, nicht gehetzt' },
  { id: 'pausen', titel: 'Pausen', hilfe: 'Pause statt „äh“, nach jedem Kernsatz' },
  { id: 'struktur', titel: 'Struktur', hilfe: 'Das Wichtigste zuerst, roter Faden' },
  { id: 'verbindung', titel: 'Verbindung zum Zuhörer', hilfe: 'Ansprechend, zugewandt, Rückfrage' },
];

// Sicherheitsnetz: Die Liste muss zu den gespeicherten Punkten passen.
if (BEWERTUNG.map(b => b.id).join() !== PUNKTE.join()) throw new Error('Bewertungspunkte passen nicht zum Speicher');

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// container: leeres Element. werte: Objekt, das direkt befüllt wird. beiAenderung(vollstaendig)
export function erstelleBewertung(container, werte, beiAenderung = () => {}) {
  container.innerHTML = `
    <p class="leise">1 = schwach, 3 = in Ordnung, 5 = sehr gut.</p>
    ${BEWERTUNG.map(p => `
      <fieldset class="punkt" data-punkt="${p.id}">
        <legend>${esc(p.titel)} <span class="leise klein">· ${esc(p.hilfe)}</span></legend>
        <div class="wahl">
          ${[1, 2, 3, 4, 5].map(w => `<button type="button" data-wert="${w}" aria-pressed="${werte[p.id] === w}" aria-label="${esc(p.titel)}: ${w}">${w}</button>`).join('')}
        </div>
      </fieldset>`).join('')}`;
  const vollstaendig = () => BEWERTUNG.every(p => werte[p.id]);
  for (const feld of container.querySelectorAll('.punkt')) {
    feld.addEventListener('click', e => {
      const b = e.target.closest('button[data-wert]');
      if (!b) return;
      werte[feld.dataset.punkt] = Number(b.dataset.wert);
      for (const x of feld.querySelectorAll('button')) x.setAttribute('aria-pressed', String(x === b));
      beiAenderung(vollstaendig());
    });
  }
  return { vollstaendig };
}

export function bewertungSchnitt(werte) {
  const w = BEWERTUNG.map(p => werte?.[p.id]).filter(Boolean);
  return w.length ? w.reduce((s, x) => s + x, 0) / w.length : null;
}
