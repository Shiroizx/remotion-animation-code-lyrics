# Lirik menjadi kode

- Lirik tetap terbaca bila tanda baca kode diabaikan: "i kept your side warm" -> `i.kept(your.side.warm);`
- Maksimal 34 karakter per baris. Baris lirik panjang dipecah dua; bagi waktunya sebanding panjang teks, tanpa tumpang tindih.
- Variasikan bentuk: method berantai, `return "kata";`, `await`, komentar `//` untuk bisikan hati, baris lanjutan `  .method();`.
- Teks bebas seperti apostrof masukkan ke komentar atau string bertanda kutip ganda.
- Ikuti sintaks bahasa yang dipilih secukupnya; tidak harus bisa dijalankan.
- Indentasi lewat `indent`; spasi di awal `code` hanya untuk baris lanjutan.

## Warna yang dihasilkan otomatis

Nama sebelum `(` emas, kata kunci oranye-merah, string pink, angka oranye, komentar ungu pudar miring, nama setelah `).` toska, selebihnya krem. Susun kode agar kata penting jatuh di warna kuat.

## Memilih efek

- `tab`: kata paling menentukan. Pilihan lain harus berlawanan makna atau berupa harapan (`stay` / `goodbye`).
- `error` + `hint`: momen yang menyakitkan. Label pendek, bahasa Indonesia ("galat: tak dibalas").
- `mark`: kata harapan atau kata yang dipegang.
