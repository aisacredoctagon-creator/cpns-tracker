// Cetak tabel tanggal + hari untuk pemeriksaan manual:
//   node tests/print-schedule.mjs [1,3,6] [YYYY-MM-DD tanggal SKD]
import { buildSchedule } from '../js/schedule.js';
import { weekdayShort, weekday } from '../js/dates.js';

const days = process.argv[2] ? JSON.parse(process.argv[2]) : [1, 3, 6];
const skdDate = process.argv[3] || null;
const sch = buildSchedule({ studyDays: days, skdDate });
console.log(`Hari belajar: ${days.map(weekdayShort).join(', ')} | SKD: ${skdDate || '-'} | sesi tampil: ${sch.sessions.length}`);
for (const s of sch.all) {
  console.log(`${s.id.padEnd(4)} ${s.date} ${weekdayShort(weekday(s.date)).padEnd(4)} ${s.hidden ? '(sembunyi) ' : ''}${s.title}`);
}
