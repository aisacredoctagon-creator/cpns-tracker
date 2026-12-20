// 15 milestone seleksi CPNS 2026 (tanggal dalam WIB, format YYYY-MM-DD, end inklusif).
// verify: true = belum terkonfirmasi ke dokumen resmi (ditandai "*" di UI).
// Sumber utama: Surat Kepala BKN 7758/B-KS.04.01/SD/K/2026 yang dikutip media; naskah belum bisa diakses.

export const TIMELINE = [
  { id: 1, title: 'Pengumuman Lowongan', start: '2026-11-25', end: '2026-12-09' },
  { id: 2, title: 'Pendaftaran', start: '2026-11-27', end: '2026-12-21' },
  { id: 3, title: 'Pengumuman Hasil Seleksi Administrasi', start: '2027-01-05', end: '2027-01-08' },
  { id: 4, title: 'Masa Sanggah Administrasi', start: '2027-01-09', end: '2027-01-11' },
  { id: 5, title: 'Pengumuman Pasca Sanggah Administrasi', start: '2027-01-14', end: '2027-01-16' },
  { id: 6, title: 'Pengumuman Jadwal SKD/Selkom', start: '2027-01-27', end: '2027-02-01' },
  { id: 7, title: 'Pelaksanaan SKD/Selkom', start: '2027-02-02', end: '2027-02-21' },
  // Satu media menyebut 10–12 Feb 2027; brief dan pola tahun lalu 1–7 Mar. Pakai brief.
  { id: 8, title: 'Pengumuman Hasil SKD/Selkom', start: '2027-03-01', end: '2027-03-07', verify: true },
  { id: 9, title: 'Pengumuman Jadwal SKB/SKT/SKTT', start: '2027-03-24', end: '2027-03-29' },
  { id: 10, title: 'Pelaksanaan SKB CAT/SKT CAT/SKTT CAT', start: '2027-03-30', end: '2027-04-06' },
  { id: 11, title: 'Pelaksanaan SKB Tambahan/SKT non CAT/SKTT non CAT', start: '2027-04-03', end: '2027-04-12' },
  { id: 12, title: 'Pengumuman Pra Sanggah Hasil Integrasi Akhir', start: '2027-04-15', end: '2027-04-20' },
  { id: 13, title: 'Masa Sanggah Hasil Integrasi Akhir', start: '2027-04-21', end: '2027-04-23' },
  { id: 14, title: 'Pengumuman Pasca Sanggah Hasil Integrasi Akhir', start: '2027-04-29', end: '2027-05-02' },
  { id: 15, title: 'Pengisian DRH', start: '2027-05-03', end: '2027-05-17' },
];
