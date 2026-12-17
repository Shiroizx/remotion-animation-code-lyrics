# Format `src/data.json`

Semua waktu dalam detik, dihitung dari awal potongan (bukan awal lagu).

## Identitas dan suara

| Kunci | Isi |
|---|---|
| `project` | Nama folder di penjelajah berkas (mis. nama artis atau tema) |
| `file`, `tab2`, `manifest` | Tab aktif, tab kedua, berkas konfigurasi (`package.json`, `Cargo.toml`, ...) |
| `badge`, `language` | Label kotak di tab (`JS`, `TS`, `PY`) dan nama bahasa di status bar |
| `title`, `crumb` | Judul jendela dan breadcrumb (`["proyek", "file", "ƒ fungsi"]`) |
| `audio`, `audioStart` | Nama file di `public/` (atau `""`) dan detik awal potongan di lagu |
| `musicVolume` | Bawaan `0.6`, supaya bunyi ketik terdengar dan campuran tidak pecah |
| `outro` | Lama penutup terminal, minimal 3.5 (bawaan 3.8) |

## Isi editor

- `header`: 2-3 baris yang sudah tertulis saat video mulai (`import`, komentar status, deklarasi fungsi). Ini mengisi pembuka.
- `terminal`: `log` (`[["galat"|"awas", "brs N: pesan"]]`, maks 3), `prompt`, `command`, `done`. `N` = jumlah baris `header` + urutan baris lirik. Kurung `}` penutup dan status bar dibuat otomatis.

## `lines[]`

Wajib: `code`, `start`, `end`. Huruf selesai diketik sebelum `end` (kecepatan dibatasi agar tetap terasa mengetik cepat).

| Opsional | Efek |
|---|---|
| `indent` | Jumlah spasi (2 atau 4), menggambar garis indent |
| `tab` | `{"word", "options": [["kata","tipe"], ...], "pick"}`: daftar pilihan terbuka, sorotan turun, Tab ditekan. `options[pick]` = `word` |
| `error` | Potongan teks bergaris bawah bergelombang |
| `hint` | `"galat: ..."` (pita merah + label) atau `"awas: ..."` (pita kuning) muncul di akhir baris |
| `mark` | Potongan teks disorot kotak hijau |
| `tip` | Tooltip tanda tangan fungsi di atas kursor |
| `wide` | Kamera mundur melihat seluruh file di akhir baris ini |

Takaran untuk potongan 45-60 detik: `tab` 1-2, `wide` 2-3 (saat jeda terasa), `hint` 3-5, `mark` 2-3, `tip` 0-1.
