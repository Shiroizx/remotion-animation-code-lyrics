# Menangani revisi

1. Sebelum mengubah kode, salin `src/` ke `backup/src-vN/`.
2. Bila pengguna mengirim video referensi: buat lembar kontak frame (`ffmpeg -vf "fps=12/DURASI,scale=360:-1,tile=6x2"`), dan untuk animasi huruf ambil frame rapat. Rekaman layar dari HP dipotong dulu ke area videonya.
3. Ubah, `npm run typecheck`, cek frame diam, **jangan render**. Laporkan apa yang berubah dan apa yang hanya bisa dinilai saat diputar.
4. Sebelum menimpa `out/video.mp4`, salin ke `out/video-vN.mp4`.

## Jebakan yang pernah terjadi

- "Tambah efek emoji/shake" pernah diminta lalu dibatalkan. Jangan menambahkannya kecuali diminta lagi, dan emoji (bila diminta) menempel di teks, bukan di layar.
- "Tab" bukan memunculkan seluruh sisa baris; hanya satu kata terpilih, dan ada daftar pilihan dulu.
- Teks yang muncul per kata terasa "bukan mengetik" dan bunyinya putus-putus. Tetap per huruf.
- Ketikan yang selesai sebelum liriknya habis terasa salah. Isi `words`; vokal panjang jadi huruf berulang.
- Bunyi ketik dan Tab mudah terlalu keras.
- Fade yang pendek memotong kata terakhir. Pastikan `end` baris terakhir sampai kata itu selesai dinyanyikan.
- Selama fade, lirik berikutnya bisa terdengar samar. Sebutkan ke pengguna; bila mengganggu, kecilkan `outro`.
- Teks bahasa campur (label, popup, terminal, status bar). Periksa semuanya sebahasa dengan `ui`.
- Kartu penutup muncul sebelum terminal sempat terlihat utuh terasa terburu-buru.
- Kamera mundur (`wide`) tidak terlihat bila jeda sesudah baris terlalu pendek.
- Sebagian `.lrc` menaruh waktu tidak berurutan; periksa baris yang dihasilkan pengubah.
- Kursor bisa keluar layar saat kamera berpindah; cek frame tepat di awal baris.
- Popup Tab atau tooltip di baris panjang bisa terpotong di tepi layar.
- Teks terminal penutup bisa tenggelam oleh vignette.
- File lagu bisa sudah melewati 0 dBFS; ditambah bunyi ketik jadi pecah. Turunkan `musicVolume`.
- Waktu lirik atau sampul diubah berarti `npm run siapkan` lagi (otomatis lewat `npm run dev`/`render`, tidak lewat `npx remotion`).

## Render

Glow dan blur berlapis membuat render lama. Jangan memotong keluaran dengan `tail` agar progres terlihat, dan jalankan satu render saja. `npm run render:gpu` memakai GPU untuk menggambar dan (bila bisa) encoding. Untuk cek cepat: `npm run render:cek` (540x960). Keluaran bawaan sudah terkompresi (H.264), bukan lossless.
