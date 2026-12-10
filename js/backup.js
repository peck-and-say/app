// Backup: one JSON file with every saved setting and card, plus recorded/added sounds as data URLs.
import { store, audio } from './dc.js';

const toDataURL = (blob) => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = () => rej(r.error); r.readAsDataURL(blob); });

export async function saveBackup() {
  const data = { app: 'peck-and-say', version: 1, saved: new Date().toISOString(), settings: {}, audio: {} };
  store.keys().forEach((k) => { data.settings[k] = store.get(k); });
  const all = await audio.all();
  // Kokoro clips (k:...) are left out: the iPad remakes them.
  for (const id of Object.keys(all)) if (id.indexOf('k:') !== 0) data.audio[id] = await toDataURL(all[id]);
  const name = 'peck-and-say-backup-' + data.saved.slice(0, 10) + '.json';
  const file = new File([JSON.stringify(data)], name, { type: 'application/json' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], title: name }); }
    catch (e) { if (e && e.name === 'AbortError') return; throw e; }
  } else {
    const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = name;
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
  }
  store.set('lastBackup', Date.now());
}

export async function restoreBackup(file) {
  const data = JSON.parse(await file.text());
  if (!data || data.app !== 'peck-and-say') throw new Error('this is not a Peck & Say backup');
  store.keys().forEach((k) => store.remove(k));
  Object.keys(data.settings || {}).forEach((k) => store.set(k, data.settings[k]));
  await audio.clear();
  for (const id of Object.keys(data.audio || {})) {
    const blob = await (await fetch(data.audio[id])).blob();
    await audio.put(id, blob);
  }
}
