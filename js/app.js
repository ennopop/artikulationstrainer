// Einstieg der App: Reiter unten, Inhalt der gewählten Ansicht in <main>.

const ANSICHTEN = {
  heute: {
    titel: 'Heute',
    zeichne: el => {
      el.innerHTML = `
        <div class="karte">
          <h2>Dein Training für heute</h2>
          <p class="leise">10 Minuten: Aufwärmen, deutlich sprechen, frei reden, Ansage machen, Selbstcheck.</p>
        </div>
        <div class="karte"><p class="leise">Der Trainingsablauf kommt in einem der nächsten Schritte.</p></div>`;
    },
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
  document.getElementById('titel').textContent = titel;
  document.title = `${titel} · Artikulationstrainer`;
  zeichne(document.getElementById('inhalt'));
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
