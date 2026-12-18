# Gaya visual final

Nilai ini sudah ada di template. Pakai sebagai acuan bila diminta penyesuaian.

| Bagian | Nilai | File |
|---|---|---|
| Font | JetBrains Mono 800, 66 px, tinggi baris 84 | `CodeLine.tsx`, `Lyrics.tsx` |
| Latar tanpa sampul | `#06040d`, semburat mengikuti warna kata, bokeh jingga melayang | `Background.tsx` |
| Latar dengan sampul | sampul diburamkan, 4 salinan berputar (7, -12, 15, -19 derajat per detik), peredup 34% | `Background.tsx`, `scripts/cover-blur.mjs` |
| Jendela dan vignette | lebih tembus dan kebiruan bila ada sampul | `Chrome.tsx`, `Lyrics.tsx` |
| Warna teks | krem `#fff1dc`, emas `#ffc41f`, oranye `#ff5a26`, pink `#ff7aa8`, toska `#2fe3c0` | `syntax.ts` |
| Deep glow | tiga lapis blur 6/20/48, `GLOW` | `Lyrics.tsx` |
| Baris aktif | pita ungu bergaris, pantulan, kursor krem berpendar sewarna kata | `Lyrics.tsx` |
| Depth of field | baris lewat blur 1.6 px per baris, maks 11 | `Lyrics.tsx` |
| Bingkai | jendela 3 tombol, tab bergaris emas, breadcrumb, penjelajah berkas, minimap, status bar emas | `Chrome.tsx` |
| Nomor baris | besar, garis status hijau/kuning/merah, garis indent | `Lyrics.tsx` |
| Huruf masuk | naik 40 px, `back` easing, 0.24 dtk; hasil Tab 70 px sambil membesar | `CodeLine.tsx` |
| Kecepatan ketik | dengan `words`: selama kata dinyanyikan; tanpa: 0.06-0.082 dtk per huruf | `reveal.ts` |
| Kamera | zoom 1.38 + dorong maju, pindah baris 0.55 dtk, 8 sudut bergantian, orbit `DRIFT`, blur gerak | `camera.ts`, `Lyrics.tsx` |
| Pembuka | dari tab bar turun ke baris pertama | `camera.ts` |
| Penutup | turun ke terminal, ketik perintah, Enter, mundur melihat seluruh jendela | `camera.ts`, `Chrome.tsx` |
| Kartu penutup | 3.3 dtk setelah baris terakhir; editor meredup; sampul 640 px, judul, artis, album muncul bergantian | `EndCard.tsx` |
| Suara | musik 0.6; bunyi ketik puncak 0.2; Tab 0.7 | `data.json`, `scripts/typing-sfx.mjs` |
| Fade | mulai 0.3 dtk setelah baris terakhir, melandai, habis 0.2 dtk sebelum video selesai | `Lyrics.tsx` |

Permintaan umum: gerak lebih kalem/terasa -> `DRIFT` (0.7 / 1.5). Pendar -> `GLOW`. Volume musik -> `musicVolume`. Bunyi ketik -> angka `gain` di `scripts/typing-sfx.mjs`. Putaran latar -> `LAYERS` di `Background.tsx`.
