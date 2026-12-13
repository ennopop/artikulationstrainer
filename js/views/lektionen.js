// Lektionen als aufklappbare Liste.

import { LEKTIONEN } from '../inhalte.js';

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function zeigeLektionen(element) {
  element.innerHTML = `
    <p class="leise einleitung">Kurze Grundlagen für deutliches Sprechen und klare Ansagen. Tippe auf ein Thema.</p>
    ${LEKTIONEN.map((l, i) => `
      <details class="karte lektion">
        <summary><span class="nr">${i + 1}</span>${esc(l.titel)}</summary>
        <p>${esc(l.text)}</p>
      </details>`).join('')}`;
}
