// Backup: one JSON file with every saved setting and card, plus recorded/added sounds as data URLs.
// Kokoro clips (ids starting k:) are never in a backup: the iPad remakes them, and a restore keeps the ones it has.
import { store, audio } from './dc.js';

const toDataURL = (blob) => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = () => rej(r.error); r.readAsDataURL(blob); });
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const dayLabel = (t) => { const d = new Date(t); return isNaN(d) ? '' : String(d.getDate()).padStart(2, '0') + '-' + MON[d.getMonth()] + '-' + d.getFullYear(); };
const tick = () => new Promise((r) => setTimeout(r, 0));

// Step 1 of saving: pack everything into a file. onStep(done, total) reports progress.
export async function makeBackup(onStep) {
  const data = { app: 'peck-and-say', version: 1, saved: new Date().toISOString(), settings: {}, audio: {} };
  store.keys().forEach((k) => { data.settings[k] = store.get(k); });
  const all = await audio.all();
  const ids = Object.keys(all).filter((id) => id.indexOf('k:') !== 0);
  for (let i = 0; i < ids.length; i++) { data.audio[ids[i]] = await toDataURL(all[ids[i]]); if (onStep) onStep(i + 1, ids.length); await tick(); }
  const name = 'peck-and-say-backup-' + dayLabel(data.saved) + '.json';
  return new File([JSON.stringify(data)], name, { type: 'application/json' });
}

// Step 2 of saving: hand the file to the share sheet (Save to Files, iCloud Drive…).
// Returns 'saved', 'cancel', or 'needs-tap' when iPadOS wants a fresh tap before it opens the share sheet.
export async function shareBackup(file) {
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], title: file.name }); }
    catch (e) {
      if (e && e.name === 'AbortError') return 'cancel';
      if (e && e.name === 'NotAllowedError') return 'needs-tap';
      throw e;
    }
  } else {
    const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = file.name;
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
  }
  store.set('lastBackup', Date.now());
  return 'saved';
}

// Step 1 of restoring: read and check the whole file before anything on the iPad is touched.
export async function readBackup(file, onStep) {
  let data;
  try { data = JSON.parse(await file.text()); } catch (e) { throw new Error('This file isn’t a Peck & Say backup.'); }
  if (!data || data.app !== 'peck-and-say' || typeof data.settings !== 'object') throw new Error('This file isn’t a Peck & Say backup.');
  const ids = Object.keys(data.audio || {});
  const blobs = {};
  for (let i = 0; i < ids.length; i++) {
    try { blobs[ids[i]] = await (await fetch(data.audio[ids[i]])).blob(); }
    catch (e) { throw new Error('A sound in this backup is damaged, so nothing was changed.'); }
    if (onStep) onStep(i + 1, ids.length);
  }
  return { settings: data.settings, blobs, saved: data.saved, sounds: ids.length };
}

// Step 2 of restoring: replace settings, cards and sounds with the checked backup.
export async function applyBackup(b, onStep) {
  store.keys().forEach((k) => store.remove(k));
  Object.keys(b.settings).forEach((k) => store.set(k, b.settings[k]));
  const all = await audio.all();
  for (const id of Object.keys(all)) if (id.indexOf('k:') !== 0) await audio.del(id);
  const ids = Object.keys(b.blobs);
  for (let i = 0; i < ids.length; i++) { await audio.put(ids[i], b.blobs[ids[i]]); if (onStep) onStep(i + 1, ids.length); }
}
