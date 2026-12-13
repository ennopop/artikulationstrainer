// Auswertung von Text und Aufnahme.

export const RICHTWERT = { min: 110, max: 150 };
// Außerhalb dieser Grenzen wurde der Text kaum vollständig gelesen (zu früh oder zu spät gestoppt).
export const PLAUSIBEL = { min: 50, max: 250 };

// Zählt nur Wörter mit mindestens einem Buchstaben oder einer Ziffer (Gedankenstriche zählen nicht).
export function zaehleWoerter(text) {
  return (text ?? '').split(/\s+/).filter(t => /[\p{L}\p{N}]/u.test(t)).length;
}

// Wörter pro Minute, gerundet. Unter 3 Sekunden ist die Messung zu ungenau: null.
export function woerterProMinute(text, sekunden) {
  if (!Number.isFinite(sekunden) || sekunden < 3) return null;
  return Math.round(zaehleWoerter(text) / sekunden * 60);
}

export function tempoBewertung(wpm) {
  if (wpm === null || !Number.isFinite(wpm)) return null;
  if (wpm < PLAUSIBEL.min || wpm > PLAUSIBEL.max) return { stufe: 'unplausibel', text: 'Das passt nicht zur Textlänge. Hast du den ganzen Text gelesen und direkt danach gestoppt? Nimm ihn noch einmal auf.' };
  if (wpm < RICHTWERT.min) return { stufe: 'langsam', text: `Etwas langsam. Richtwert: ${RICHTWERT.min} bis ${RICHTWERT.max}. Ruhig zu sprechen ist bei Ansagen aber gut.` };
  if (wpm > RICHTWERT.max) return { stufe: 'schnell', text: `Zu schnell. Richtwert: ${RICHTWERT.min} bis ${RICHTWERT.max}. Mach mehr Pausen.` };
  return { stufe: 'gut', text: `Im Richtwert (${RICHTWERT.min} bis ${RICHTWERT.max}). Gut so.` };
}

export const WEICHMACHER = [
  'vielleicht', 'eigentlich', 'eventuell', 'irgendwie', 'mal', 'ein bisschen', 'ich denke', 'ich glaube',
  'sozusagen', 'quasi', 'könntet ihr', 'wäre es möglich', 'wenn es geht',
];

// Längere Wendungen zuerst, Leerzeichen flexibel. Wortgrenzen über Buchstaben-Lookarounds,
// weil \b bei Umlauten versagt.
const MUSTER = new RegExp(
  '(?<!\\p{L})(?:' +
  [...WEICHMACHER].sort((a, b) => b.length - a.length).map(w => w.split(' ').join('\\s+')).join('|') +
  ')(?!\\p{L})',
  'giu',
);

export function findeWeichmacher(text) {
  return [...(text ?? '').matchAll(MUSTER)].map(m => ({ wort: m[0], index: m.index }));
}

const PUNKT_IDS = ['deutlich', 'tempo', 'fuellwoerter', 'punkt', 'fuehrung'];

// Kennzahlen für den Fortschritt. Einträge nach Datum sortiert (wie ladeEintraege sie liefert).
export function auswertung(eintraege, anzahl = 7) {
  if (!eintraege.length) return { tage: 0, schnitt: null, tempoLetztes: null, tempoSchnitt: null };
  const letzte = eintraege.slice(-anzahl);
  const schnitt = {};
  for (const p of PUNKT_IDS) schnitt[p] = letzte.reduce((s, e) => s + e.check[p], 0) / letzte.length;
  const tempi = letzte.map(e => e.wpm).filter(w => w !== null);
  const alleTempi = eintraege.map(e => e.wpm).filter(w => w !== null);
  return {
    tage: eintraege.length,
    schnitt,
    tempoLetztes: alleTempi.length ? alleTempi[alleTempi.length - 1] : null,
    tempoSchnitt: tempi.length ? Math.round(tempi.reduce((s, w) => s + w, 0) / tempi.length) : null,
  };
}
