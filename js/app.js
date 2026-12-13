// Einstieg der App: Reiter unten, Inhalt der gewählten Ansicht in <main>.

import { starteAufnahme, fehlermeldung } from './recorder.js';

// Vorübergehend (Aufgabe 4): einfacher Mikrofontest. Wird in Aufgabe 5 durch den Trainingsablauf ersetzt.
function richteMikrofonTestEin(el) {
  const knopf = el.querySelector('#test-knopf');
  const meldung = el.querySelector('#test-meldung');
  const audio = el.querySelector('#test-audio');
  let aufnahme = null;
  // Beim Wechsel der Ansicht Aufnahme beenden und Mikrofon freigeben.
  beimVerlassen = () => { if (aufnahme) { aufnahme.stoppe(); aufnahme = null; } };

  function zeigeErgebnis({ blob, sekunden }) {
    if (audio.src) URL.revokeObjectURL(audio.src);
    if (!blob.size) {
      meldung.textContent = 'Die Aufnahme ist leer. Versuche es noch einmal.';
      audio.hidden = true;
      return;
    }
    audio.src = URL.createObjectURL(blob);
    audio.hidden = false;
    meldung.textContent = `Aufnahme: ${sekunden.toFixed(1)} Sekunden.`;
  }

  function setzeKnopf(laeuft) {
    knopf.textContent = laeuft ? 'Stopp' : 'Aufnahme starten';
    knopf.classList.toggle('laeuft', laeuft);
  }

  knopf.addEventListener('click', async () => {
    if (aufnahme) {
      const a = aufnahme;
      aufnahme = null;
      setzeKnopf(false);
      zeigeErgebnis(await a.stoppe());
      return;
    }
    knopf.disabled = true;
    meldung.textContent = '';
    try {
      const a = await starteAufnahme({
        beiAbbruch: async () => {
          if (aufnahme !== a) return;
          aufnahme = null;
          setzeKnopf(false);
          zeigeErgebnis(await a.stoppe());
          meldung.textContent += ' Die Aufnahme wurde gestoppt, weil die App verlassen wurde.';
        },
      });
      aufnahme = a;
      setzeKnopf(true);
    } catch (e) {
      meldung.textContent = fehlermeldung(e.message);
    } finally {
      knopf.disabled = false;
    }
  });
}

let beimVerlassen = null;

const ANSICHTEN = {
  heute: {
    titel: 'Heute',
    zeichne: el => {
      el.innerHTML = `
        <div class="karte">
          <h2>Dein Training für heute</h2>
          <p class="leise">10 Minuten: Aufwärmen, deutlich sprechen, frei reden, Ansage machen, Selbstcheck.</p>
        </div>
        <div class="karte"><p class="leise">Der Trainingsablauf kommt in einem der nächsten Schritte.</p></div>
        <div class="karte">
          <h2>Mikrofon testen</h2>
          <p class="leise">Sprich ein paar Sätze, stoppe und hör sie dir an.</p>
          <button type="button" class="knopf" id="test-knopf">Aufnahme starten</button>
          <p id="test-meldung" class="meldung" role="status"></p>
          <audio id="test-audio" controls hidden></audio>
        </div>`;
      richteMikrofonTestEin(el);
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
  if (beimVerlassen) { const f = beimVerlassen; beimVerlassen = null; f(); }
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
