---
name: code-lyrics-id
description: Gunakan saat pengguna ingin membuat video lirik bergaya kode di editor 3D (TikTok/Reels/Shorts 9:16) dari potongan lagu dan liriknya, dengan Remotion, dalam bahasa Indonesia. Ketikan mengikuti nyanyian per kata, deep glow, kamera sinematik, Tab autocomplete, bunyi keyboard, penutup terminal, serta opsional background dari sampul album dan kartu judul lagu.
license: MIT
compatibility: Requires Node.js 20+ and network access for npm packages, Google Fonts and the Remotion headless browser. Optional Python with faster-whisper for per-word timing, and FFmpeg on PATH for the best album-art blur (Remotion's bundled FFmpeg is the fallback).
---

# Video Lirik Kode

Template di `<skill-dir>/template/` sudah berisi gaya final yang lengkap. Untuk video baru yang diubah hanya `src/data.json` dan `public/`. Jangan menulis ulang komponen atau "menambah efek" atas inisiatif sendiri; ubah kode hanya bila pengguna meminta hal yang tidak bisa diatur lewat data.

## Gaya bawaan (hasil revisi pengguna, jangan dilanggar)

- Teks masuk **huruf demi huruf** dengan animasi naik dari bawah. Tidak boleh langsung muncul satu kata atau satu baris.
- **Ketikan mengikuti nyanyian per kata** (`words`). Ketikan tidak boleh selesai jauh sebelum liriknya. Kata yang ditahan panjang diketik dengan huruf berulang (`iiiiii.`).
- **Tab hanya 1-2 kata** per video (kata yang paling berat secara emosi), selalu didahului daftar pilihan. Ketikan tetap dominan.
- **Bunyi keyboard** satu per huruf, menyambung, dan **pelan**: tidak menutupi lagu.
- **Fade out panjang** yang habis bersama video. Kata terakhir tidak boleh terpotong.
- Semua teks editor **satu bahasa** (`ui`), tanpa campuran.
- **Tanpa emoji atau ikon hias.** Tanpa camera shake.
- **Kamera tidak pernah diam**, sudutnya bergantian (tidak hanya dari bawah), pindah baris memakai easing.
- Deep glow, baris yang sudah lewat menjadi blur, pantulan di baris aktif.
- **Jangan render sebelum diminta.** Pengguna memeriksa dulu di Remotion Studio.

Dengan sampul album: background dari sampul yang diburamkan dan berputar, lalu kartu penutup (sampul, judul, artis, album). Tanpa sampul: latar gelap dengan bokeh. Rincian: `references/gaya-visual.md`.

## Alur

1. **Minta bahan:** file lagu, rentang yang dipakai (mis. 2:11 sampai 3:04), lirik berwaktu (`.lrc`/`.srt`), bahasa kode, bahasa tampilan editor (`id` atau `en`), dan bila ada: gambar sampul album beserta judul, artis, dan nama album. Kamu tidak bisa mendengar audio: jangan mengarang lirik atau waktu. Bila tidak ada `.lrc`, lihat "Tanpa lirik berwaktu". Pastikan rentang berakhir setelah baris terakhir selesai dinyanyikan; bila memotong kalimat, sarankan batas baru. **STOP & TUNGGU.**
2. **Siapkan proyek:** salin seluruh `template/` ke folder kerja (tanpa `node_modules` dan `out`), `npm install`, salin lagu ke `public/lagu.mp3`, isi `"audio": "lagu.mp3"`. Sampul disalin ke `public/cover.jpg` (atau `.png`). Lalu:
   `node <skill-dir>/scripts/lrc-to-json.mjs lirik.lrc src/data.json --dari 2:11 --sampai 3:04`
3. **Lirik jadi kode:** ikuti `references/lirik-ke-kode.md`. Tampilkan tabel waktu, lirik, kode, dan efek per baris (Tab, galat, awas, sorot). **STOP & TUNGGU** persetujuan.
4. **Waktu per kata:** cek `python -c "import faster_whisper"`. Bila belum ada, tanya dulu sebelum memasang (model ikut diunduh). Jalankan:
   `python <skill-dir>/scripts/waktu-kata.py public/lagu.mp3 src/data.json --lrc lirik.lrc --bahasa en`
   Tulis hasilnya sebagai `words` di tiap baris, dicocokkan dengan lirik asli: Whisper sering salah mendengar kata di nyanyian. Bila pengguna menolak Whisper, lewati dan katakan bahwa ketikan hanya mengikuti waktu per baris.
5. **Isi `src/data.json`** mengikuti `references/data-format.md`: nama proyek, file, header, terminal, `ui`, dan bila ada sampul: `cover`, `song`, `outro`. Semua contoh bawaan harus terganti.
6. **Validasi dan siapkan:** `node <skill-dir>/scripts/validate.mjs src/data.json` (perbaiki semua ERROR, jelaskan AWAS yang dibiarkan), `npm run typecheck`, `npm run siapkan` (bunyi ketik dan blur sampul).
7. **Cek frame diam:** `npx remotion still Lyrics out/cek.png --frame=N` di pembuka, saat vokal panjang, saat daftar Tab terbuka, saat kamera mundur, baris panjang, terminal, dan kartu penutup. Lihat gambarnya: kursor di dalam layar, popup dan label tidak terpotong, satu bahasa, teks terbaca di atas background.
8. **Preview:** jalankan `npm run dev` di latar belakang, beri alamatnya, sebutkan apa yang perlu dinilai dengan mata dan telinga (sinkron per kata, volume ketik, fade akhir, gerak). **STOP & TUNGGU.** Revisi: ikuti `references/revisi.md`.
9. **Render** hanya setelah pengguna bilang render. `npm run render` atau, dengan GPU, `npm run render:gpu`; hasil di `out/video.mp4`. Bila pengguna ingin melihat progresnya, jangan jalankan sendiri: beri perintah `cd <folder>` lalu `npm run render:gpu` untuk dijalankan di terminalnya.

## Tanpa lirik berwaktu

Utamakan meminta `.lrc`. Bila tidak ada, tawarkan draf dengan `faster-whisper` (tanya dulu sebelum memasang). Draf dari nyanyian sering salah kata dan waktu: minta pengguna mencocokkannya sebelum dipakai.

## Batasan

- Kamu tidak bisa mendengar: yang bisa diperiksa hanya angka (waktu, level). Sinkron dan keseimbangan volume dinilai pengguna.
- Video referensi hanya ditiru tekniknya. Jangan memakai nama akun, watermark, atau isi kode kreatornya.
- Ingatkan sekali bahwa pengguna perlu hak memakai lagu dan sampul albumnya.
- Remotion gratis untuk individu dan tim maksimal 3 orang; di atas itu perlu lisensi perusahaan.
