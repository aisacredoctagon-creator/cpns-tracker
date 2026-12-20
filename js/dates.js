// Tanggal kalender sebagai string "YYYY-MM-DD". Semua aritmetika memakai UTC-siang
// internal, jadi hasilnya tidak bergantung pada zona waktu perangkat.
// "Hari ini" dihitung untuk Asia/Jakarta (WIB), bukan lewat toISOString().

const MS_DAY = 86400000;
const pad = (n) => String(n).padStart(2, '0');

export function parseYMD(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s));
  if (!m) return null;
  const y = +m[1], mo = +m[2], d = +m[3];
  const dt = new Date(Date.UTC(y, mo - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) return null;
  return { y, m: mo, d };
}

function toMs(s) {
  const p = parseYMD(s);
  if (!p) throw new RangeError('Tanggal tidak valid: ' + s);
  return Date.UTC(p.y, p.m - 1, p.d, 12);
}

export function toYMD(ms) {
  const d = new Date(ms);
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
}

export const addDays = (s, n) => toYMD(toMs(s) + n * MS_DAY);
/** 0 = Minggu ... 6 = Sabtu */
export const weekday = (s) => new Date(toMs(s)).getUTCDay();
/** Selisih hari: b - a */
export const diffDays = (a, b) => Math.round((toMs(b) - toMs(a)) / MS_DAY);
/** Senin pada minggu yang memuat s */
export const weekStart = (s) => addDays(s, -((weekday(s) + 6) % 7));

export function todayWIB(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta', year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(now);
  const get = (t) => parts.find((p) => p.type === t).value;
  return `${get('year')}-${get('month')}-${get('day')}`;
}

// ---- Format id-ID ----
const dayFmt = new Intl.DateTimeFormat('id-ID', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
const dayLongFmt = new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const monthShort = Array.from({ length: 12 }, (_, i) =>
  new Intl.DateTimeFormat('id-ID', { month: 'short', timeZone: 'UTC' }).format(Date.UTC(2027, i, 15)));
export const weekdayShort = (n) =>
  new Intl.DateTimeFormat('id-ID', { weekday: 'short', timeZone: 'UTC' }).format(Date.UTC(2027, 0, 3 + n, 12));

/** "Sen, 21 Des" */
export const formatDay = (s) => dayFmt.format(toMs(s)).replace(/\./g, '');
/** "Senin, 21 Desember 2026" */
export const formatLong = (s) => dayLongFmt.format(toMs(s));

/** "21–27 Des", "28 Des–3 Jan"; dengan { year: true } ditambah tahun. */
export function formatRange(a, b, { year = false } = {}) {
  const pa = parseYMD(a), pb = parseYMD(b);
  const ma = monthShort[pa.m - 1].replace('.', ''), mb = monthShort[pb.m - 1].replace('.', '');
  if (a === b) return `${pa.d} ${ma}${year ? ' ' + pa.y : ''}`;
  if (pa.y === pb.y && pa.m === pb.m) return `${pa.d}–${pb.d} ${ma}${year ? ' ' + pa.y : ''}`;
  if (pa.y === pb.y) return `${pa.d} ${ma}–${pb.d} ${mb}${year ? ' ' + pa.y : ''}`;
  return year ? `${pa.d} ${ma} ${pa.y}–${pb.d} ${mb} ${pb.y}` : `${pa.d} ${ma}–${pb.d} ${mb}`;
}
