# Lirik menjadi kode

- Lirik tetap terbaca bila tanda baca kode diabaikan: "i kept your side warm" -> `i.kept(your.side.warm);`
- Maksimal 34 karakter per baris. Baris lirik panjang dipecah dua; batas waktunya dari waktu per kata.
- Variasikan bentuk: method berantai, `return "kata";`, `await`, komentar `//` untuk bisikan hati, baris lanjutan `  .method();`.
- Rust: `use memories::you;`, `async fn nama() {`, `Nama::Properti;`, `return Err("...");`. Python: komentar `#`, tanpa titik koma.
- Teks bebas seperti apostrof masukkan ke komentar atau string bertanda kutip ganda.
- Ikuti sintaks bahasa yang dipilih secukupnya; tidak harus bisa dijalankan.
- Indentasi lewat `indent`; spasi di awal `code` hanya untuk baris lanjutan.

## Vokal panjang dan `words`

- Kata yang ditahan lama ditulis dengan huruf berulang sebanding lamanya: "I" selama 0.8 detik menjadi `iiiiii`.
- Potong `code` di batas kata yang dinyanyikan; tanda baca kode ikut kata di dekatnya:
  `back_patio.at(BoweryHotel);` -> `"back_"`, `"patio."`, `"at("`, `"Bowery"`, `"Hotel);"`.
- Jeda di antara dua kata dibiarkan sebagai celah waktu; ketikan ikut berhenti.
- Kata yang di-Tab jadi potongan sendiri, waktunya saat kata itu mulai dinyanyikan.

## Warna yang dihasilkan otomatis

Nama sebelum `(` emas, kata kunci oranye-merah, string pink, angka oranye, komentar ungu pudar miring, nama setelah `).` toska, selebihnya krem. Susun kode agar kata penting jatuh di warna kuat.

## Memilih efek

- `tab`: kata paling menentukan. Pilihan lain harus berlawanan makna atau berupa harapan (`stay` / `goodbye`).
- `error` + `hint`: momen yang menyakitkan. Label pendek, sebahasa dengan `ui`.
- `mark`: kata harapan atau kata yang dipegang.
