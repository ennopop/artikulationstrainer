// Speichern auf dem Gerät. Jeder Zugriff ist abgesichert: Ein voller, gesperrter
// oder beschädigter Speicher darf die App nie zum Absturz bringen.

const SCHLUESSEL = 'artikulationstrainer.eintraege.v1';
const PUNKTE = ['deutlich', 'tempo', 'fuellwoerter', 'punkt', 'fuehrung'];
const DATUM = /^\d{4}-\d{2}-\d{2}$/;

export const MELDUNG_NICHT_GESPEICHERT = 'Konnte nicht gespeichert werden';

function istEintrag(e) {
  return !!e && typeof e === 'object'
    && typeof e.datum === 'string' && DATUM.test(e.datum)
    && !!e.check && typeof e.check === 'object'
    && PUNKTE.every(p => Number.isInteger(e.check[p]) && e.check[p] >= 1 && e.check[p] <= 3)
    && (e.wpm === null || (typeof e.wpm === 'number' && Number.isFinite(e.wpm)));
}

// Nur die bekannten Felder übernehmen, in fester Reihenfolge.
function sauber(e) {
  const check = {};
  for (const p of PUNKTE) check[p] = e.check[p];
  return { datum: e.datum, check, wpm: e.wpm };
}

function standardBackend() {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null; // Zugriff kann selbst schon eine Ausnahme werfen (gesperrter Speicher)
  }
}

export function erstelleSpeicher(backend = standardBackend()) {
  function ladeEintraege() {
    try {
      const roh = backend?.getItem(SCHLUESSEL);
      if (!roh) return [];
      const daten = JSON.parse(roh);
      if (!Array.isArray(daten)) return [];
      const proTag = new Map();
      for (const e of daten) if (istEintrag(e)) proTag.set(e.datum, sauber(e));
      return [...proTag.values()].sort((a, b) => a.datum.localeCompare(b.datum));
    } catch {
      return [];
    }
  }

  function speichere(eintrag) {
    if (!backend || !istEintrag(eintrag)) return false;
    try {
      const andere = ladeEintraege().filter(e => e.datum !== eintrag.datum);
      const alle = [...andere, sauber(eintrag)].sort((a, b) => a.datum.localeCompare(b.datum));
      backend.setItem(SCHLUESSEL, JSON.stringify(alle));
      return true;
    } catch {
      return false;
    }
  }

  return { ladeEintraege, speichere };
}

// --- Referenzaufnahmen (IndexedDB), eine pro Monat ---
// Gespeichert wird der Inhalt als ArrayBuffer plus Typ, nicht der Blob selbst:
// Das ist in Safari am zuverlässigsten.

const DB_NAME = 'artikulationstrainer';
const DB_STORE = 'referenzen';
const WARTEZEIT_MS = 4000; // falls IndexedDB nie antwortet, nicht ewig hängen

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
    const anfrage = idb.open(DB_NAME, 1);
    anfrage.onupgradeneeded = () => {
      if (!anfrage.result.objectStoreNames.contains(DB_STORE)) {
        anfrage.result.createObjectStore(DB_STORE, { keyPath: 'monat' });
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
      const tx = db.transaction(DB_STORE, modus);
      const ergebnis = arbeit(tx.objectStore(DB_STORE));
      tx.oncomplete = () => resolve(ergebnis.result);
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error ?? new Error('abgebrochen'));
    });
  } finally {
    db.close();
  }
}

export function speichereReferenz(monat, blob) {
  if (!/^\d{4}-\d{2}$/.test(monat ?? '') || !blob || typeof blob.arrayBuffer !== 'function') {
    return Promise.resolve(false);
  }
  return mitFrist((async () => {
    const daten = await blob.arrayBuffer();
    await vorgang('readwrite', store => store.put({ monat, typ: blob.type || '', daten }));
    return true;
  })(), false);
}

export function ladeReferenzen() {
  return mitFrist((async () => {
    const alle = await vorgang('readonly', store => store.getAll());
    return (Array.isArray(alle) ? alle : [])
      .filter(r => r && /^\d{4}-\d{2}$/.test(r.monat) && r.daten)
      .sort((a, b) => a.monat.localeCompare(b.monat))
      .map(r => ({ monat: r.monat, blob: new Blob([r.daten], { type: r.typ }) }));
  })(), []);
}
