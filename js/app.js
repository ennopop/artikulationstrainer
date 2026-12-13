// Einstieg der App: Reiter unten, Inhalt der gewählten Ansicht in <main>.

import { zeigeTraining } from './views/training.js';
import { zeigeFuehrung } from './views/fuehrung.js';
import { zeigeVerlauf } from './views/verlauf.js';
import { zeigeUebungen } from './views/uebungen.js';
import { lokalesDatum } from './plan.js';

// Aufräumen der aktuellen Ansicht (Aufnahme stoppen, Uhren anhalten), bevor eine andere gezeigt wird.
let beimVerlassen = null;

const ANSICHTEN = {
  heute: {
    titel: 'Heute',
    zeichne: el => zeigeTraining(el, lokalesDatum()),
  },
  fuehrung: {
    titel: 'Führung',
    zeichne: el => zeigeFuehrung(el, lokalesDatum()),
  },
  verlauf: {
    titel: 'Verlauf',
    zeichne: el => zeigeVerlauf(el, lokalesDatum()),
  },
  uebungen: {
    titel: 'Übungen',
    zeichne: el => zeigeUebungen(el, lokalesDatum()),
  },
};

// Alte Adressen aus der ersten Version weiter unterstützen.
const ALT = { fortschritt: 'verlauf', lektionen: 'uebungen' };

export function zeige(ansicht) {
  const ziel = ALT[ansicht] ?? ansicht;
  const eintrag = ANSICHTEN[ziel] ? ziel : 'heute';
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
  window.addEventListener('hashchange', () => zeige(location.hash.slice(1)));
  zeige(location.hash.slice(1));
}

if (typeof document !== 'undefined') {
  start();
  // Offline-Fähigkeit. Fehler hier dürfen die App nie stören.
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
}
