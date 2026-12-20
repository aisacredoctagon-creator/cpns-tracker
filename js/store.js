// Penyimpanan progres di localStorage (kunci ber-versi), dibungkus try/catch.
// Sengaja berbentuk adapter kecil (load/save/export/import) agar sinkron jarak jauh
// (misalnya Supabase) bisa ditambahkan nanti tanpa mengubah UI. Lihat README: Tahap 2.

import { STORAGE_KEY, DEFAULT_STUDY_DAYS, STUDY_DAYS_COUNT, MAX } from './config.js';
import { parseYMD } from './dates.js';

export const VERSION = 1;
const MAX_TOPICS = 60;
const MAX_TITLE = 120;

export function defaultState() {
  return {
    version: VERSION,
    settings: { studyDays: [...DEFAULT_STUDY_DAYS], skdDate: null },
    checks: {},
    scores: {},
    skbTopics: [],
    updatedAt: null,
  };
}

export function validStudyDays(v) {
  return Array.isArray(v) && v.length === STUDY_DAYS_COUNT &&
    new Set(v).size === v.length && v.every((d) => Number.isInteger(d) && d >= 0 && d <= 6);
}

function cleanScore(v, max) {
  if (v === null || v === undefined || v === '') return null;
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 && n <= max ? Math.round(n) : null;
}

/** Bersihkan objek apa pun menjadi state yang aman. Mengembalikan null jika bukan state v1. */
export function normalize(obj) {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj) || obj.version !== VERSION) return null;
  const s = defaultState();
  const set = obj.settings || {};
  if (validStudyDays(set.studyDays)) s.settings.studyDays = [...set.studyDays].sort((a, b) => a - b);
  if (typeof set.skdDate === 'string' && parseYMD(set.skdDate)) s.settings.skdDate = set.skdDate;

  if (obj.checks && typeof obj.checks === 'object') {
    for (const [k, v] of Object.entries(obj.checks)) if (v === true && k.length <= 80) s.checks[k] = true;
  }
  if (obj.scores && typeof obj.scores === 'object') {
    for (const [k, v] of Object.entries(obj.scores)) {
      if (!v || typeof v !== 'object' || k.length > 80) continue;
      const sc = { twk: cleanScore(v.twk, MAX.twk), tiu: cleanScore(v.tiu, MAX.tiu), tkp: cleanScore(v.tkp, MAX.tkp) };
      if (sc.twk !== null || sc.tiu !== null || sc.tkp !== null) s.scores[k] = sc;
    }
  }
  if (Array.isArray(obj.skbTopics)) {
    const seen = new Set();
    for (const t of obj.skbTopics.slice(0, MAX_TOPICS)) {
      if (!t || typeof t.id !== 'string' || typeof t.title !== 'string') continue;
      const title = t.title.trim().slice(0, MAX_TITLE);
      if (!title || !/^[\w-]{1,24}$/.test(t.id) || seen.has(t.id)) continue;
      seen.add(t.id);
      s.skbTopics.push({ id: t.id, title });
    }
  }
  s.updatedAt = typeof obj.updatedAt === 'string' ? obj.updatedAt.slice(0, 40) : null;
  return s;
}

export function load(storage = safeStorage()) {
  try {
    const raw = storage && storage.getItem(STORAGE_KEY);
    if (!raw) return { state: defaultState(), ok: !!storage };
    return { state: normalize(JSON.parse(raw)) || defaultState(), ok: true };
  } catch {
    return { state: defaultState(), ok: false };
  }
}

/** true jika tersimpan. */
export function save(state, storage = safeStorage(), touch = true) {
  try {
    if (!storage) return false;
    if (touch) state.updatedAt = new Date().toISOString();
    storage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function clear(storage = safeStorage()) {
  try { storage && storage.removeItem(STORAGE_KEY); } catch { /* abaikan */ }
}

function safeStorage() {
  try { return globalThis.localStorage || null; } catch { return null; }
}

export function exportJSON(state) {
  return JSON.stringify({ ...state, exportedFrom: 'cpns-tracker' }, null, 2);
}

/** { ok: true, state } atau { ok: false, error } */
export function parseImport(text) {
  let obj;
  try { obj = JSON.parse(text); } catch { return { ok: false, error: 'File bukan JSON yang valid.' }; }
  if (!obj || typeof obj !== 'object') return { ok: false, error: 'Isi file tidak dikenali.' };
  if (typeof obj.version === 'number' && obj.version > VERSION) {
    return { ok: false, error: 'File dibuat oleh versi aplikasi yang lebih baru.' };
  }
  const state = normalize(obj);
  if (!state) return { ok: false, error: 'File bukan cadangan CPNS Tracker.' };
  return { ok: true, state };
}
