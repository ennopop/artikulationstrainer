// Speichern auf dem Gerät. Jeder Zugriff ist abgesichert: Ein voller, gesperrter
// oder beschädigter Speicher darf die App nie zum Absturz bringen.

import { isoWoche } from './plan.js';

const S_EINTRAEGE = 'artikulationstrainer.eintraege.v2';
const S_EINTRAEGE_ALT = 'artikulationstrainer.eintraege.v1';
const S_AUFTRAEGE = 'artikulationstrainer.auftraege.v1';
const S_START = 'artikulationstrainer.start.v1';

export const PUNKTE = ['deutlichkeit', 'tempo', 'pausen', 'struktur', 'verbindung'];
const DATUM = /^\d{4}-\d{2}-\d{2}$/;

export const MELDUNG_NICHT_GESPEICHERT = 'Konnte nicht gespeichert werden';
export const EXPORT_FORMAT = 'artikulationstrainer-sicherung-1';

const zahlOderNull = w => w === null || w === undefined ? null : (typeof w === 'number' && Number.isFinite(w) ? w : undefined);

export function istBewertung(c) {
  return !!c && typeof c === 'object' && PUNKTE.every(p => Number.isInteger(c[p]) && c[p] >= 1 && c[p] <= 5);
}

function istEintrag(e) {
  return !!e && typeof e === 'object' && typeof e.datum === 'string' && DATUM.test(e.datum)
    && (e.check === null || istBewertung(e.check))
    && zahlOderNull(e.wpm) !== undefined && zahlOderNull(e.pausen) !== undefined && zahlOderNull(e.fuellwoerter) !== undefined;
}

function sauber(e) {
  let check = null;
  if (e.check) { check = {}; for (const p of PUNKTE) check[p] = e.check[p]; }
  return { datum: e.datum, check, wpm: e.wpm ?? null, pausen: e.pausen ?? null, fuellwoerter: e.fuellwoerter ?? null };
}

// Einträge aus Version 1 (Bewertung 1 bis 3, andere Punkte): Datum und Tempo bleiben, die alte Bewertung nicht.
function ausAltEintrag(e) {
  if (!e || typeof e.datum !== 'string' || !DATUM.test(e.datum)) return null;
  const wpm = typeof e.wpm === 'number' && Number.isFinite(e.wpm) ? e.wpm : null;
  return { datum: e.datum, check: null, wpm, pausen: null, fuellwoerter: null };
}

function standardBackend() {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

const nachDatum = (a, b) => a.datum.localeCompare(b.datum);

export function erstelleSpeicher(backend = standardBackend()) {
  function lese(schluessel) {
    try {
      const roh = backend?.getItem(schluessel);
      return roh ? JSON.parse(roh) : null;
    } catch {
      return null;
    }
  }
  function schreibe(schluessel, wert) {
    if (!backend) return false;
    try {
      backend.setItem(schluessel, JSON.stringify(wert));
      return true;
    } catch {
      return false;
    }
  }

  function ladeEintraege() {
    const proTag = new Map();
    const alt = lese(S_EINTRAEGE_ALT);
    if (Array.isArray(alt)) for (const e of alt) { const m = ausAltEintrag(e); if (m) proTag.set(m.datum, m); }
    const neu = lese(S_EINTRAEGE);
    if (Array.isArray(neu)) for (const e of neu) if (istEintrag(e)) proTag.set(e.datum, sauber(e));
    return [...proTag.values()].sort(nachDatum);
  }

  function speichereAlle(liste) {
    return schreibe(S_EINTRAEGE, liste.map(sauber).sort(nachDatum));
  }

  function speichere(eintrag) {
    if (!istEintrag(eintrag)) return false;
    const andere = ladeEintraege().filter(e => e.datum !== eintrag.datum);
    return speichereAlle([...andere, eintrag]);
  }

  function ladeAuftraege() {
    const l = lese(S_AUFTRAEGE);
    return Array.isArray(l) ? [...new Set(l.filter(d => typeof d === 'string' && DATUM.test(d)))].sort() : [];
  }

  function setzeAuftrag(datum, erledigt) {
    if (typeof datum !== 'string' || !DATUM.test(datum)) return false;
    const rest = ladeAuftraege().filter(d => d !== datum);
    return schreibe(S_AUFTRAEGE, erledigt ? [...rest, datum].sort() : rest);
  }

  function ladeStart() {
    const s = lese(S_START);
    return typeof s === 'string' && DATUM.test(s) ? s : null;
  }

  function setzeStartFallsLeer(datum) {
    if (ladeStart() || !DATUM.test(datum ?? '')) return false;
    return schreibe(S_START, datum);
  }

  // Für den Import: zusammenführen, bei gleichem Datum gewinnt die Sicherung.
  function uebernimm({ eintraege = [], auftraege = [], start = null }) {
    const map = new Map(ladeEintraege().map(e => [e.datum, e]));
    for (const e of eintraege) map.set(e.datum, e);
    const ok1 = speichereAlle([...map.values()]);
    const ok2 = schreibe(S_AUFTRAEGE, [...new Set([...ladeAuftraege(), ...auftraege])].sort());
    const bisher = ladeStart();
    const ok3 = start && (!bisher || start < bisher) ? schreibe(S_START, start) : true;
    return ok1 && ok2 && ok3;
  }

  return { ladeEintraege, speichere, ladeAuftraege, setzeAuftrag, ladeStart, setzeStartFallsLeer, uebernimm };
}

// --- Aufnahmen (IndexedDB) ---
// Gespeichert werden Vergleichs- und Führungsaufnahmen, nicht die täglichen Übungsaufnahmen.
// Der Inhalt liegt als ArrayBuffer plus Typ vor, nicht als Blob: Das ist in Safari am zuverlässigsten.

const DB_NAME = 'artikulationstrainer';
const DB_VERSION = 2;
const ST_ALT = 'referenzen';
const ST = 'aufnahmen';
const WARTEZEIT_MS = 4000;

function mitFrist(versprechen, ersatz) {
  return new Promise(resolve => {
    const uhr = setTimeout(() => resolve(ersatz), WARTEZEIT_MS);
    versprechen.then(
      wert => { clearTimeout(uhr); resolve(wert); },
      () => { clearTimeout(uhr); resolve(ersatz); },
    );
  });
}

function oeffneDb() {
  return new Promise((resolve, reject) => {
    const idb = globalThis.indexedDB;
    if (!idb) { reject(new Error('keine IndexedDB')); return; }
    const anfrage = idb.open(DB_NAME, DB_VERSION);
    anfrage.onupgradeneeded = () => {
      const db = anfrage.result;
      const tx = anfrage.transaction;
      if (!db.objectStoreNames.contains(ST)) db.createObjectStore(ST, { keyPath: 'id' });
      // Monatliche Referenzen aus Version 1 übernehmen.
      if (db.objectStoreNames.contains(ST_ALT)) {
        const ziel = tx.objectStore(ST);
        tx.objectStore(ST_ALT).openCursor().onsuccess = ev => {
          const c = ev.target.result;
          if (!c) { db.deleteObjectStore(ST_ALT); return; }
          const r = c.value;
          if (r && /^\d{4}-\d{2}$/.test(r.monat) && r.daten) {
            const datum = `${r.monat}-01`;
            ziel.put({ id: `ref-${r.monat}`, art: 'vergleich-text', datum, woche: isoWoche(datum), typ: r.typ || '', daten: r.daten, sekunden: null, messung: {} });
          }
          c.continue();
        };
      }
    };
    anfrage.onsuccess = () => resolve(anfrage.result);
    anfrage.onerror = () => reject(anfrage.error);
    anfrage.onblocked = () => reject(new Error('blockiert'));
  });
}

async function vorgang(modus, arbeit) {
  const db = await oeffneDb();
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(ST, modus);
      const ergebnis = arbeit(tx.objectStore(ST));
      tx.oncomplete = () => resolve(ergebnis?.result);
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error ?? new Error('abgebrochen'));
    });
  } finally {
    db.close();
  }
}

const neueId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

function istMeta(m) {
  return !!m && typeof m.art === 'string' && typeof m.datum === 'string' && DATUM.test(m.datum);
}

// meta: { art: 'vergleich-text'|'vergleich-frei'|'fuehrung', datum, szene?, situation?, sekunden?, messung?, bewertung? }
// Rückgabe: id oder null.
export function speichereAufnahme(meta, blob) {
  if (!istMeta(meta) || !blob || typeof blob.arrayBuffer !== 'function') return Promise.resolve(null);
  return mitFrist((async () => {
    const daten = await blob.arrayBuffer();
    const id = meta.id ?? neueId();
    await vorgang('readwrite', st => st.put({ messung: {}, ...meta, id, woche: isoWoche(meta.datum), typ: blob.type || '', daten }));
    return id;
  })(), null);
}

export function ladeAufnahmen() {
  return mitFrist((async () => {
    const alle = await vorgang('readonly', st => st.getAll());
    return (Array.isArray(alle) ? alle : [])
      .filter(r => istMeta(r) && r.daten)
      .sort((a, b) => a.datum.localeCompare(b.datum) || String(a.id).localeCompare(String(b.id)))
      .map(({ daten, ...rest }) => ({ ...rest, blob: new Blob([daten], { type: rest.typ }) }));
  })(), []);
}

// Felder einer Aufnahme ändern (z. B. gezählte Füllwörter oder Bewertung).
export function aktualisiereAufnahme(id, aenderung) {
  return mitFrist((async () => {
    const alt = await vorgang('readonly', st => st.get(id));
    if (!alt) return false;
    const { id: _ignoriert, daten: _auchNicht, ...rest } = aenderung ?? {};
    await vorgang('readwrite', st => st.put({ ...alt, ...rest, messung: { ...alt.messung, ...rest.messung } }));
    return true;
  })(), false);
}

export function loescheAufnahmen(ids) {
  if (!ids?.length) return Promise.resolve(true);
  return mitFrist(vorgang('readwrite', st => { for (const id of ids) st.delete(id); return null; }).then(() => true), false);
}

// --- Export und Import ---

function zuBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
}

function ausBase64(text) {
  const s = atob(text);
  const bytes = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) bytes[i] = s.charCodeAt(i);
  return bytes.buffer;
}

export async function erstelleExport(speicher = erstelleSpeicher()) {
  const aufnahmen = await ladeAufnahmen();
  return {
    format: EXPORT_FORMAT,
    exportiert: new Date().toISOString(),
    eintraege: speicher.ladeEintraege(),
    auftraege: speicher.ladeAuftraege(),
    start: speicher.ladeStart(),
    aufnahmen: await Promise.all(aufnahmen.map(async ({ blob, ...meta }) => ({ ...meta, daten: zuBase64(await blob.arrayBuffer()) }))),
  };
}

// Prüft eine Sicherung und behält nur gültige Teile. Wirft, wenn es gar keine Sicherung ist.
export function pruefeExport(obj) {
  if (!obj || typeof obj !== 'object' || obj.format !== EXPORT_FORMAT) {
    throw new Error('Das ist keine Sicherung aus dieser App.');
  }
  return {
    eintraege: Array.isArray(obj.eintraege) ? obj.eintraege.filter(istEintrag).map(sauber) : [],
    auftraege: Array.isArray(obj.auftraege) ? obj.auftraege.filter(d => typeof d === 'string' && DATUM.test(d)) : [],
    start: typeof obj.start === 'string' && DATUM.test(obj.start) ? obj.start : null,
    aufnahmen: Array.isArray(obj.aufnahmen)
      ? obj.aufnahmen.filter(a => istMeta(a) && typeof a.id === 'string' && typeof a.daten === 'string')
      : [],
  };
}

// Führt eine Sicherung mit den vorhandenen Daten zusammen. Rückgabe: Anzahl übernommener Teile.
export async function importiere(obj, speicher = erstelleSpeicher()) {
  const daten = pruefeExport(obj);
  const ok = speicher.uebernimm(daten);
  let aufnahmen = 0;
  for (const { daten: b64, typ, ...meta } of daten.aufnahmen) {
    try {
      const id = await speichereAufnahme(meta, new Blob([ausBase64(b64)], { type: typ || '' }));
      if (id) aufnahmen++;
    } catch { /* einzelne kaputte Aufnahme überspringen */ }
  }
  return { ok, eintraege: daten.eintraege.length, aufnahmen, aufnahmenGesamt: daten.aufnahmen.length };
}
