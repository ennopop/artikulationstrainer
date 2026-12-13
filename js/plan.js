// Tagesplan und Serie. Gerechnet wird mit der Tagesnummer (Tage seit 1970 in UTC),
// nie mit 24-Stunden-Abständen in lokaler Zeit: so stören Zeitumstellung und Monatsenden nicht.

const MS_PRO_TAG = 86400000;

export function tagesnummer(datum) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(datum ?? '');
  if (!m) return NaN;
  return Date.UTC(+m[1], +m[2] - 1, +m[3]) / MS_PRO_TAG;
}

// Kleiner Zufallsgenerator mit festem Startwert (mulberry32): gleiche Eingabe, gleiche Folge.
function zufall(startwert) {
  let a = startwert >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Feste, gemischte Reihenfolge der Liste (abhängig nur von ihrer Länge).
function gemischt(liste) {
  const z = zufall(0x5eed + liste.length);
  const kopie = [...liste];
  for (let i = kopie.length - 1; i > 0; i--) {
    const j = Math.floor(z() * (i + 1));
    [kopie[i], kopie[j]] = [kopie[j], kopie[i]];
  }
  return kopie;
}

// Wählt `anzahl` Einträge für ein Datum. Gleiches Datum, gleiche Auswahl.
// Jeden Tag rückt das Fenster um `anzahl` weiter: Der nächste Tag ist immer anders,
// und über die Tage kommt jeder Eintrag gleich oft dran.
export function waehle(liste, datum, anzahl) {
  const n = liste.length;
  const k = Math.min(Math.max(0, Math.floor(anzahl)), n);
  if (k === 0) return [];
  const reihe = gemischt(liste);
  const tag = tagesnummer(datum);
  const start = Number.isFinite(tag) ? (((tag * k) % n) + n) % n : 0;
  return Array.from({ length: k }, (_, i) => reihe[(start + i) % n]);
}

// Tage in Folge, die heute oder gestern enden. Doppelte und ungültige Daten zählen nicht.
export function serie(tage, heute) {
  const gesehen = new Set(tage.map(tagesnummer).filter(Number.isFinite));
  let tag = tagesnummer(heute);
  if (!gesehen.has(tag)) tag -= 1;
  let zaehler = 0;
  while (gesehen.has(tag)) {
    zaehler++;
    tag -= 1;
  }
  return zaehler;
}

// Heutiges Datum als lokaler Kalendertag YYYY-MM-DD (nicht UTC: kurz nach Mitternacht zählt schon der neue Tag).
export function lokalesDatum(d = new Date()) {
  const zwei = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${zwei(d.getMonth() + 1)}-${zwei(d.getDate())}`;
}
