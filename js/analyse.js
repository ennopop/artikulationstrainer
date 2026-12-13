// Auswertung von Text und Aufnahme.

import { isoWoche } from './plan.js';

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

const PUNKT_IDS = ['deutlichkeit', 'tempo', 'pausen', 'struktur', 'verbindung'];
const schnitt = werte => werte.length ? werte.reduce((s, w) => s + w, 0) / werte.length : null;
const runde = (w, stellen = 0) => w === null ? null : Math.round(w * 10 ** stellen) / 10 ** stellen;
const vorhanden = (liste, feld) => liste.map(e => e[feld]).filter(w => w !== null && w !== undefined);

// Kennzahlen für den Verlauf. Einträge nach Datum sortiert (wie ladeEintraege sie liefert).
export function auswertung(eintraege, anzahl = 7) {
  const bewertete = eintraege.filter(e => e.check).slice(-anzahl);
  let s = null;
  if (bewertete.length) {
    s = {};
    for (const p of PUNKT_IDS) s[p] = schnitt(bewertete.map(e => e.check[p]));
  }
  const letzte = eintraege.slice(-anzahl);
  const alleTempi = vorhanden(eintraege, 'wpm');
  return {
    tage: eintraege.length,
    schnitt: s,
    bewertet: bewertete.length,
    tempoLetztes: alleTempi.length ? alleTempi[alleTempi.length - 1] : null,
    tempoSchnitt: runde(schnitt(vorhanden(letzte, 'wpm'))),
    pausenSchnitt: runde(schnitt(vorhanden(letzte, 'pausen')), 1),
    fuellSchnitt: runde(schnitt(vorhanden(letzte, 'fuellwoerter')), 1),
  };
}

// Durchschnitte je Kalenderwoche, neueste zuerst.
export function wochenUebersicht(eintraege) {
  const gruppen = new Map();
  for (const e of eintraege) {
    const w = isoWoche(e.datum);
    if (!gruppen.has(w)) gruppen.set(w, []);
    gruppen.get(w).push(e);
  }
  return [...gruppen.entries()].sort((a, b) => b[0].localeCompare(a[0])).map(([woche, liste]) => ({
    woche,
    tage: liste.length,
    tempo: runde(schnitt(vorhanden(liste, 'wpm'))),
    pausen: runde(schnitt(vorhanden(liste, 'pausen')), 1),
    fuellwoerter: runde(schnitt(vorhanden(liste, 'fuellwoerter')), 1),
    bewertung: schnitt(liste.filter(e => e.check).flatMap(e => PUNKT_IDS.map(p => e.check[p]))),
  }));
}

// --- Pausen aus dem Lautstärkeverlauf ---
// pegel: Lautstärke (RMS) je Messpunkt, frameSek: Länge eines Messpunkts.
// Die ersten `einmessSek` Sekunden sind Ruhe zum Einmessen der Schwelle.
// Gezählt wird Stille ab `minPause` Sekunden zwischen erstem und letztem gesprochenen Laut.
export const PAUSE_AB_SEK = 0.4;

function quantil(werte, q) {
  if (!werte.length) return 0;
  const s = [...werte].sort((a, b) => a - b);
  return s[Math.min(s.length - 1, Math.floor(q * s.length))];
}

export function analysierePegel(pegel, frameSek, { einmessSek = 2, minPause = PAUSE_AB_SEK, minSprache = 0.06 } = {}) {
  if (!pegel?.length || !(frameSek > 0)) return null;
  const start = Math.min(pegel.length, Math.round(einmessSek / frameSek));
  const ruhe = pegel.slice(Math.round(0.2 / frameSek), start);
  const grundrauschen = ruhe.length ? quantil(ruhe, 0.9) : quantil(pegel, 0.1);
  const schwelle = Math.max(grundrauschen * 3, 0.004);

  const sprache = pegel.slice(start).map(w => w > schwelle);
  // Sehr kurze „Sprache“ (Knacken, Klicks) zählt als Stille.
  const minFrames = Math.max(1, Math.round(minSprache / frameSek));
  for (let i = 0; i < sprache.length;) {
    if (!sprache[i]) { i++; continue; }
    let j = i;
    while (j < sprache.length && sprache[j]) j++;
    if (j - i < minFrames) sprache.fill(false, i, j);
    i = j;
  }
  const erste = sprache.indexOf(true);
  if (erste < 0) return { sprechSek: 0, pausen: 0 };
  const letzte = sprache.lastIndexOf(true);
  const pauseFrames = minPause / frameSek - 1e-9;
  let pausen = 0;
  for (let i = erste; i <= letzte;) {
    if (sprache[i]) { i++; continue; }
    let j = i;
    while (j <= letzte && !sprache[j]) j++;
    if (j - i >= pauseFrames) pausen++;
    i = j;
  }
  return { sprechSek: (letzte - erste + 1) * frameSek, pausen };
}

export function fuellwoerterProMinute(anzahl, sekunden) {
  if (!Number.isFinite(sekunden) || sekunden < 3) return null;
  return Math.round(anzahl / sekunden * 600) / 10;
}
