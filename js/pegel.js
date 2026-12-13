// Lautstärkeverlauf aus einer fertigen Aufnahme (für die Pausenmessung).
// Läuft erst nach dem Stopp, das Mikrofon ist dann schon frei.

const FRIST_MS = 8000;

function dekodiere(ctx, buffer) {
  return new Promise((resolve, reject) => {
    // Ältere Safari-Versionen kennen nur die Rückruf-Form.
    const p = ctx.decodeAudioData(buffer, resolve, reject);
    if (p && typeof p.then === 'function') p.then(resolve, reject);
  });
}

export async function pegelAusBlob(blob, frameSek = 0.02) {
  const Ctx = globalThis.OfflineAudioContext || globalThis.webkitOfflineAudioContext;
  if (!Ctx || !blob?.size) return null;
  const arbeit = (async () => {
    const buffer = await blob.arrayBuffer();
    const ctx = new Ctx(1, 1, 44100);
    const audio = await dekodiere(ctx, buffer);
    const kanal = audio.getChannelData(0);
    const n = Math.max(1, Math.round(audio.sampleRate * frameSek));
    const pegel = new Array(Math.floor(kanal.length / n));
    for (let f = 0; f < pegel.length; f++) {
      let summe = 0;
      for (let i = f * n, ende = i + n; i < ende; i++) summe += kanal[i] * kanal[i];
      pegel[f] = Math.sqrt(summe / n);
    }
    return { pegel, frameSek: n / audio.sampleRate, dauer: audio.duration };
  })();
  try {
    return await Promise.race([arbeit, new Promise(r => setTimeout(() => r(null), FRIST_MS))]);
  } catch {
    return null;
  }
}
