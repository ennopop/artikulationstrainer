// Einstieg der App: Reiter unten, Inhalt der gewählten Ansicht in <main>.

import { zeigeTraining } from './views/training.js';
import { lokalesDatum } from './plan.js';

// Aufräumen der aktuellen Ansicht (Aufnahme stoppen, Uhren anhalten), bevor eine andere gezeigt wird.
let beimVerlassen = null;

const ANSICHTEN = {
  heute: {
    titel: 'Heute',
    zeichne: el => zeigeTraining(el, lokalesDatum()),
  },
  fortschritt: {
    titel: 'Fortschritt',
    zeichne: el => {
      el.innerHTML = '<div class="karte"><p>Noch kein Training.</p></div>';
    },
  },
  lektionen: {
    titel: 'Lektionen',
    zeichne: el => {
      el.innerHTML = '<div class="karte"><p class="leise">Die Lektionen kommen in einem der nächsten Schritte.</p></div>';
    },
  },
};

export function zeige(ansicht) {
  const eintrag = ANSICHTEN[ansicht] ? ansicht : 'heute';
  const { titel, zeichne } = ANSICHTEN[eintrag];
  if (beimVerlassen) { const f = beimVerlassen; beimVerlassen = null; f(); }
  document.getElementById('titel').textContent = titel;
  document.title = `${titel} · Artikulationstrainer`;
  const aufraeumen = zeichne(document.getElementById('inhalt'));
  if (typeof aufraeumen === 'function') beimVerlassen = aufraeumen;
  for (const knopf of document.querySelectorAll('.reiter button')) {
    if (knopf.dataset.ansicht === eintrag) knopf.setAttribute('aria-current', 'page');
    else knopf.removeAttribute('aria-current');
  }
  if (location.hash !== `#${eintrag}`) history.replaceState(null, '', `#${eintrag}`);
  window.scrollTo(0, 0);
}

function start() {
  for (const knopf of document.querySelectorAll('.reiter button')) {
    knopf.addEventListener('click', () => zeige(knopf.dataset.ansicht));
  }
  zeige(location.hash.slice(1));
}

if (typeof document !== 'undefined') start();
