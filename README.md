# CPNS Tracker 2026

Tracker dan checklist belajar SKD dan SKB CPNS 2026. Satu halaman, satu pengguna, tanpa login, bisa dipakai offline dan dipasang di layar utama HP. HTML + CSS + JavaScript murni (ES modules), tanpa build step, tanpa font eksternal.

## Menjalankan lokal

```powershell
node tools/serve.mjs        # http://localhost:4173/
node --test                 # semua tes
node tests/print-schedule.mjs [1,3,6] [2027-02-10]   # cetak tanggal + hari semua sesi
```

Butuh Node 22+ (tanpa dependensi npm). Jalankan tes di zona waktu lain dengan `TZ=America/Los_Angeles node --test` (bash) untuk memastikan tanggal tidak bergantung pada zona waktu perangkat.

## Mengubah rencana

| Ingin mengubah | Sunting |
|---|---|
| Tanggal mulai, hari belajar bawaan, tanggal Fase B, passing grade | `js/config.js` |
| Daftar sesi dan isi checklist | `data/curriculum.js` |
| Timeline 15 milestone | `data/timeline.js` |

Tanggal sesi tidak disimpan, selalu dihitung dari `START_DATE` + hari belajar. Hari belajar dan "Tanggal SKD-ku" juga bisa diubah langsung di aplikasi (Pengaturan). Id sesi dan id item (`A02.1`, dst.) adalah kunci progres: ubah teksnya sesukamu, tetapi jangan ganti id setelah dipakai.

Setiap kali berkas aplikasi berubah, naikkan `CACHE` di `sw.js` (mis. `cpns-v2`) supaya service worker mengambil versi baru.

## Data dan cadangan

Progres disimpan di `localStorage` kunci `cpns-tracker:v1`, hanya di perangkat dan browser yang dipakai. **Tidak ada sinkron otomatis antar perangkat.** Untuk pindah perangkat: Pengaturan, Ekspor JSON di perangkat lama, lalu Impor JSON di perangkat baru. Menghapus data situs di browser menghapus progres, jadi ekspor cadangan sesekali.

### Tahap 2 (belum dibuat): sinkron otomatis

Rencananya Supabase dengan satu tabel `progress(sync_code text primary key, data jsonb, updated_at timestamptz)`, kode sinkron rahasia yang dimasukkan di tiap perangkat, adapter remote di `js/store.js` (`load`/`save` sudah dipisah dari UI), dan aturan last-write-wins berdasarkan `updatedAt`. Butuh akun Supabase dan RLS yang hanya mengizinkan akses dengan kode sinkron, jadi dikerjakan terpisah.

## Deploy (GitHub Pages)

Semua path relatif, jadi jalan di subpath `/<nama-repo>/`.

```powershell
gh repo create cpns-tracker --public --source . --push
gh api -X POST repos/{owner}/cpns-tracker/pages -f "source[branch]=main" -f "source[path]=/"
```

Repo publik hanya berisi kode dan kurikulum, tanpa data pribadi. Netlify (seret folder ke app.netlify.com/drop) atau Cloudflare Pages juga bisa; tidak ada langkah build.

## Sumber dan verifikasi

Angka dan tanggal dikutip dari media yang merujuk KepmenPANRB 674/2026 dan Surat Kepala BKN 7758/B-KS.04.01/SD/K/2026. Naskah resminya belum diverifikasi langsung. Daftar butir yang perlu dicek ada di `CLAUDE.md`. Selalu rujuk pengumuman resmi BKN, SSCASN, dan instansi Anda.
