# Tactical Naval Combat — Praktikum Pemrograman Web (Pertemuan 11)

Permainan pertempuran kapal laut (*Naval Combat*) berbasis peramban melawan kecerdasan buatan (**Bot AI**) di atas peta lautan berukuran $8 \times 8$. Proyek ini dibangun menggunakan **HTML5, CSS3 (CSS Grid), dan Vanilla JavaScript (ES6+)** murni dengan manipulasi DOM dinamis tanpa pustaka eksternal.

## Identitas Mahasiswa
* **Nama:** Gusti Ngurah Ardana Wijaya (Wi wahmank)
* **NIM:** 42530029
* **Mata Kuliah:** Pemrograman Web (Praktikum Pertemuan 11 — ES6+ & Manipulasi DOM Dinamis)

## Fitur Utama & Lab Challenge
1. **Pembangkitan Grid Dinamis ($8 \times 8$):** Kedua papan lautan (*Armada Anda* dan *Radar Musuh*) dibangkitkan secara dinamis di memori menggunakan `DocumentFragment` dan `replaceChildren()` untuk meminimalkan *layout reflow*.
2. **Penempatan 4 Armada Kapal Acak:** Sistem menempatkan Kapal Induk (4 petak), Kapal Penjelajah (3 petak), Kapal Perusak (2 petak), dan Kapal Selam (2 petak) secara horizontal atau vertikal tanpa saling bertumpuk.
3. **Event Delegation & Log Pertempuran Aman XSS:** Interaksi klik pada 64 petak radar ditangani oleh satu *event listener* pada kontainer induk, sedangkan riwayat serangan dicatat menggunakan `textContent`.
4. **Custom Modal DOM:** Dialog kemenangan dan kekalahan dibangun menggunakan elemen HTML/CSS dan `classList` sebagai pengganti fungsi bawaan `alert()` / `confirm()`.
5. **Lab Challenge — Panel Statistik Akurasi Real-Time:** Menghitung jumlah total tembakan, jumlah tembakan tepat sasaran (`HIT`), dan persentase akurasi pemain secara otomatis setiap giliran.
6. **Lab Challenge — Bot AI Target Mode:** Ketika tembakan Bot mengenai kapal pemain (`HIT`), giliran berikutnya Bot memprioritaskan petak bertetangga (atas, bawah, kiri, kanan) sebelum kembali ke mode pencarian acak.

## Cara Bermain
1. Buka berkas `index.html` melalui peramban modern (Google Chrome / Safari / Firefox).
2. Klik salah satu petak pada papan **Radar Musuh (Bot AI)** untuk menembakkan torpedo.
3. Jika tembakan mengenai kapal musuh (`HIT`), ikon ledakan muncul dan sisa unit musuh berkurang; jika meleset (`MISS`), ikon cipratan air muncul.
4. Setelah giliran pemain, **Bot AI** akan melakukan serangan balasan secara otomatis setelah jeda 700 milidetik.
5. Pihak yang lebih dahulu menghancurkan seluruh **11 petak** kapal lawan dinyatakan sebagai pemenang. Tekan tombol **Mulai Ulang Permainan** atau **Main Lagi** pada modal akhir untuk mengulang pertandingan.

## Kredit Sumber Aset Visual (Royalty-Free / CC0)
Seluruh aset grafis disimpan pada direktori `assets/images/` dan diunduh dari sumber bebas hak cipta berikut:

| Nama Berkas | Fungsi dalam Game | Sumber URL Asli |
| :--- | :--- | :--- |
| `ship-player.png` | Ikon unit kapal armada pemain | *(Ganti dengan URL halaman tempat mengunduh ikon kapal)* |
| `explosion.png` | Efek ledakan saat tembakan kena (`HIT`) | *(Ganti dengan URL halaman tempat mengunduh ikon ledakan)* |
| `splash.png` | Efek cipratan air saat tembakan meleset (`MISS`) | *(Ganti dengan URL halaman tempat mengunduh ikon cipratan air)* |
