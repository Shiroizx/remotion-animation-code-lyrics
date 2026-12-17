# Gaya visual final

Nilai ini sudah ada di template. Pakai sebagai acuan bila diminta penyesuaian.

| Bagian | Nilai | File |
|---|---|---|
| Font | JetBrains Mono 800, 66 px, tinggi baris 84 | `CodeLine.tsx`, `Lyrics.tsx` |
| Latar | `#06040d`, semburat mengikuti warna kata, bokeh jingga melayang | `Background.tsx` |
| Warna teks | krem `#fff1dc`, emas `#ffc41f`, oranye `#ff5a26`, pink `#ff7aa8`, toska `#2fe3c0` | `syntax.ts` |
| Deep glow | tiga lapis blur 6/20/48, `GLOW` | `Lyrics.tsx` |
| Baris aktif | pita ungu bergaris, pantulan, kursor krem berpendar sewarna kata | `Lyrics.tsx` |
| Depth of field | baris lewat blur 1.6 px per baris, maks 11 | `Lyrics.tsx` |
| Bingkai | jendela 3 tombol, tab bergaris emas, breadcrumb, penjelajah berkas, minimap, status bar emas | `Chrome.tsx` |
| Nomor baris | besar, garis status hijau/kuning/merah, garis indent | `Lyrics.tsx` |
| Huruf masuk | naik 40 px, `back` easing, 0.24 dtk; hasil Tab 70 px sambil membesar | `CodeLine.tsx` |
| Kecepatan ketik | 0.06-0.082 dtk per huruf | `reveal.ts` |
| Kamera | zoom 1.38 + dorong maju, pindah baris 0.55 dtk, 8 sudut bergantian, orbit `DRIFT`, blur gerak | `camera.ts`, `Lyrics.tsx` |
| Pembuka | dari tab bar turun ke baris pertama | `camera.ts` |
| Penutup | turun ke terminal, ketik perintah, Enter, mundur melihat seluruh jendela | `camera.ts`, `Chrome.tsx` |

Permintaan umum: gerak lebih kalem/terasa -> `DRIFT` (0.7 / 1.5). Pendar -> `GLOW`. Volume musik -> `musicVolume`. Bunyi ketik -> volume di `scripts/typing-sfx.mjs`.
