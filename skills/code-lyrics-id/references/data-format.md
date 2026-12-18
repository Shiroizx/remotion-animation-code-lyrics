# Format `src/data.json`

Semua waktu dalam detik, dihitung dari awal potongan (bukan awal lagu).

## Identitas, suara, penutup

| Kunci | Isi |
|---|---|
| `ui` | Bahasa tampilan editor: `"id"` (bawaan) atau `"en"`. Berlaku untuk penjelajah, panel, status bar, popup Tab, dan label galat/awas |
| `project` | Nama folder di penjelajah berkas (mis. nama artis atau tema) |
| `file`, `tab2`, `manifest`, `badge`, `language` | Lihat tabel bahasa di bawah |
| `title`, `crumb` | Judul jendela dan breadcrumb (`["proyek", "file", "ƒ fungsi"]`) |
| `audio`, `audioStart` | Nama file di `public/` (atau `""`) dan detik awal potongan di lagu |
| `musicVolume` | Bawaan `0.6`, supaya bunyi ketik terdengar dan campuran tidak pecah |
| `outro` | Lama penutup. Tanpa kartu: bawaan `3.8`, minimal 3.5. Dengan kartu: bawaan `6`, minimal 6. Musik memudar sampai tepat sebelum video habis |
| `cover` | Opsional: `{"file": "cover.jpg", "base": "#14236e", "glow": "#3967fb8c"}`. `base` = versi gelap warna dominan, `glow` = warna pendar sampul di kartu. `npm run cover` memberi saran warna |
| `song` | `{"title", "artist", "album"}`. Kartu penutup muncul bila `cover` dan `song` ada. `album` dikosongkan bila sudah tertulis di gambar sampul |

| Bahasa kode | `file` | `badge` | `manifest` | `command` |
|---|---|---|---|---|
| JavaScript | `x.js` | `JS` | `package.json` | `node x.js` |
| TypeScript | `x.ts` | `TS` | `package.json` | `npx tsx x.ts` |
| Rust | `x.rs` | `RS` | `Cargo.toml` | `cargo run` |
| Python | `x.py` | `PY` | `requirements.txt` | `python x.py` |

## Isi editor

- `header`: 2-3 baris yang sudah tertulis saat video mulai (`import`/`use`, komentar status, deklarasi fungsi). Ini mengisi pembuka.
- `terminal`: `log` (`[[tingkat, "brs N: pesan"]]` atau `"line N: ..."`, maks 3; tingkat `galat`/`awas`/`error`/`warning`), `prompt`, `command`, `done`. `N` = jumlah baris `header` + urutan baris lirik. Kurung `}` penutup dan status bar dibuat otomatis.
- Tulis `log`, `done`, komentar, dan `hint` dalam bahasa yang sama dengan `ui`.

## `lines[]`

Wajib: `code`, `start`, `end`.

| Opsional | Efek |
|---|---|
| `words` | `[["potongan", mulai, selesai], ...]`: tiap potongan diketik selama dinyanyikan. Gabungan potongan harus persis sama dengan `code` (tanpa spasi di awal) |
| `indent` | Jumlah spasi (2 atau 4), menggambar garis indent |
| `tab` | `{"word", "options": [["kata","tipe"], ...], "pick"}`: daftar pilihan terbuka, sorotan turun, Tab ditekan. `options[pick]` = `word`. Dengan `words`, `word` harus satu potongan utuh |
| `error` | Potongan teks bergaris bawah bergelombang |
| `hint` | `"galat: ..."`/`"error: ..."` (pita merah + label) atau `"awas: ..."`/`"warning: ..."` (pita kuning) di akhir baris |
| `mark` | Potongan teks disorot kotak hijau |
| `tip` | Tooltip tanda tangan fungsi di atas kursor |
| `wide` | Kamera mundur melihat seluruh file di akhir baris ini. Perlu jeda minimal 0.6 detik sebelum baris berikutnya |

Tanpa `words`, huruf diketik dengan kecepatan tetap dan selesai sebelum `end`.

Takaran untuk potongan 30-60 detik: `tab` 1-2, `wide` 2 (saat jeda terasa), `hint` 3-5, `mark` 1-3, `tip` 0-1.
