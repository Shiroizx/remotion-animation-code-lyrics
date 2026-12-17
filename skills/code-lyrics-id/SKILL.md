---
name: code-lyrics-id
description: Gunakan saat pengguna ingin membuat video lirik bergaya kode di editor 3D (TikTok/Reels/Shorts 9:16) dari potongan lagu dan liriknya, dengan Remotion, dalam bahasa Indonesia. Teks diketik huruf demi huruf dengan deep glow, kamera sinematik, Tab autocomplete, bunyi keyboard, dan penutup terminal.
license: MIT
compatibility: Requires Node.js 20+ and network access for npm packages, Google Fonts and the Remotion headless browser. Optional Python with faster-whisper for drafting lyric timing.
---

# Video Lirik Kode

Template di `<skill-dir>/template/` sudah berisi gaya final yang lengkap. Untuk video baru yang diubah hanya `src/data.json` dan `public/`. Jangan menulis ulang komponen atau "menambah efek" atas inisiatif sendiri; ubah kode hanya bila pengguna meminta hal yang tidak bisa diatur lewat data.

## Gaya bawaan (hasil revisi pengguna, jangan dilanggar)

- Teks masuk **huruf demi huruf** dengan animasi naik dari bawah. Tidak boleh langsung muncul satu kata atau satu baris.
- **Tab hanya 1-2 kata** per video (kata yang paling berat secara emosi), selalu didahului daftar pilihan. Ketikan tetap dominan.
- **Bunyi keyboard** satu per huruf, terdengar seperti mengetik cepat dan menyambung.
- **Tanpa emoji atau ikon hias.** Tanpa camera shake.
- **Kamera tidak pernah diam**, sudutnya bergantian (tidak hanya dari bawah), pindah baris memakai easing.
- Deep glow, baris yang sudah lewat menjadi blur, pantulan di baris aktif.
- **Jangan render sebelum diminta.** Pengguna memeriksa dulu di Remotion Studio.

Rincian warna dan ukuran: `references/gaya-visual.md`.

## Alur

1. **Minta bahan:** file lagu, rentang yang dipakai (mis. 2:11 sampai 3:04), lirik berwaktu (`.lrc`/`.srt`), dan bahasa kode. Kamu tidak bisa mendengar audio: jangan mengarang lirik atau waktu. Bila tidak ada `.lrc`, lihat "Tanpa lirik berwaktu". Pastikan rentang berakhir setelah baris terakhir selesai dinyanyikan; bila memotong kalimat, sarankan batas baru. **STOP & TUNGGU.**
2. **Siapkan proyek:** salin seluruh `template/` ke folder kerja (tanpa `node_modules` dan `out`), `npm install`, salin lagu ke `public/lagu.mp3`, isi `"audio": "lagu.mp3"`. Lalu:
   `node <skill-dir>/scripts/lrc-to-json.mjs lirik.lrc src/data.json --dari 2:11 --sampai 3:04`
3. **Lirik jadi kode:** ikuti `references/lirik-ke-kode.md`. Tampilkan tabel waktu, lirik, kode, dan efek per baris (Tab, galat, awas, sorot). **STOP & TUNGGU** persetujuan.
4. **Isi `src/data.json`** mengikuti `references/data-format.md`, termasuk nama proyek, file, header, dan terminal. Semua contoh bawaan harus terganti.
5. **Validasi dan bunyi:** `node <skill-dir>/scripts/validate.mjs src/data.json` (perbaiki semua ERROR, jelaskan AWAS yang dibiarkan), `npm run typecheck`, `npm run sfx`.
6. **Cek frame diam:** `npx remotion still Lyrics out/cek.png --frame=N` di pembuka, saat daftar Tab terbuka, saat kamera mundur, baris panjang, dan penutup. Lihat gambarnya: kursor di dalam layar, popup dan label tidak terpotong, teks terminal terbaca.
7. **Preview:** jalankan `npm run dev` di latar belakang, beri alamatnya, sebutkan apa yang perlu dinilai dengan mata dan telinga (gerak, sinkron, volume ketik). **STOP & TUNGGU.** Revisi: ikuti `references/revisi.md`.
8. **Render** hanya setelah pengguna bilang render: `npm run render`, hasil di `out/video.mp4`.

## Tanpa lirik berwaktu

Utamakan meminta `.lrc`. Bila tidak ada, tawarkan draf dengan `faster-whisper` (tanya dulu sebelum memasang; model diunduh). Draf dari nyanyian sering salah kata dan waktu: minta pengguna mencocokkannya sebelum dipakai.

## Batasan

- Kamu tidak bisa mendengar: yang bisa diperiksa hanya angka (waktu, level puncak). Sinkron dan keseimbangan volume dinilai pengguna.
- Video referensi hanya ditiru tekniknya. Jangan memakai nama akun, watermark, atau isi kode kreatornya.
- Ingatkan sekali bahwa pengguna perlu hak memakai lagunya.
- Remotion gratis untuk individu dan tim maksimal 3 orang; di atas itu perlu lisensi perusahaan.
