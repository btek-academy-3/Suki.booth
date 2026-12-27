# Timeline Pengerjaan Photobooth

27 Desember 2026 sampai 4 Januari 2027. Tim tetap mengerjakan di rumah saat libur.

## Nama pemegang job

| Job | Bagian | Nama |
|---|---|---|
| A | Alur dan layar awal | |
| B | Kamera | |
| C | Komposisi layout dan frame | |
| D | Stiker dan filter | |
| E | Server | |
| F | Hasil, QR, GIF, cetak | |

## Rutinitas harian

- Push ke branch sendiri paling lambat pukul 21.00.
- Kirim kabar di grup: **selesai / belum / kendala**.
- Kalau ada PR yang perlu direview (A review B, B review C, dan seterusnya, F review A), selesaikan hari itu atau paling lambat besok pagi.
- Target belum tercapai: beri tahu hari itu juga.

## Ringkasan

| Tanggal | Fokus |
|---|---|
| Minggu, 27 Desember | Persiapan |
| Senin, 28 Desember | Pondasi |
| Selasa, 29 Desember | Fitur utama |
| Rabu, 30 Desember | Versi dasar selesai |
| Kamis, 31 Desember | Fitur lengkap |
| Jumat, 1 Januari | Aset dan rapikan |
| Sabtu, 2 Januari | Gabung semua |
| Minggu, 3 Januari | Uji menyeluruh |
| Senin, 4 Januari | Demo |

## Minggu, 27 Desember: Persiapan

Semua: pasang Git, Node.js, editor, Chrome; aktifkan 2FA; clone repository; buat branch sendiri. Tes apakah HP bisa mengakses laptop lewat WiFi (di kantor bila bisa, kalau libur tes hari kerja pertama). Tanyakan printer ke pembimbing.

| Job | Kerjakan | Selesai bila |
|:--:|---|---|
| **A** | Buat struktur folder, index.html, state.js, goTo | Semua layar kosong bisa dipindah lewat tombol |
| **B** | Latihan getUserMedia di halaman percobaan | Video kamera tampil di browser |
| **C** | Buat LAYOUTS (ukuran dan posisi slot) | Job A dan B bisa mengimpornya |
| **D** | Buat FILTERS (lima filter) | Job A dan C bisa mengimpornya |
| **E** | Server Express menyajikan folder public dan .env | localhost:3000 membuka aplikasi |
| **F** | Latihan gifenc dengan 3 gambar contoh | Satu file GIF jadi dan bergerak |

## Senin, 28 Desember: Pondasi

Malam hari: PR pondasi (A, C, D, E) masuk dev, supaya yang lain bisa memakainya.

| Job | Kerjakan | Selesai bila |
|:--:|---|---|
| **A** | Layar welcome dan consent; base.css | Tidak bisa lanjut tanpa menyetujui |
| **B** | Kamera di layar capture dengan efek cermin | Pratinjau tercermin, hasil jepret tidak |
| **C** | compose untuk strip3 dengan foto contoh | Tiga foto contoh tersusun tanpa gepeng |
| **D** | Layar decorate: tampilkan hasil compose dan daftar stiker contoh | Klik stiker menambahkannya ke gambar |
| **E** | GET /api/assets membaca folder; fungsi buat QR | File baru di folder muncul di daftar |
| **F** | makeGif dari daftar canvas | GIF 480 piksel, jeda 0,5 detik |

## Selasa, 29 Desember: Fitur utama

Semua: ambil perubahan dari dev sebelum mulai.

| Job | Kerjakan | Selesai bila |
|:--:|---|---|
| **A** | Layar template dan setup | Pilihan layout, frame, filter, timer tersimpan di state |
| **B** | Hitung mundur 3/5 detik dan jepret satu foto | Foto masuk ke state.photos |
| **C** | Layout strip4 dan grid; exportPhotos | Tiga layout menghasilkan canvas benar |
| **D** | Geser stiker dengan pointer events | Stiker mengikuti kursor dan tersimpan |
| **E** | POST /api/sessions menyimpan ke folder sesi | Kiriman contoh menjadi file di data/ |
| **F** | Layar result: foto, tempat QR, tombol X | X kembali ke awal |

## Rabu, 30 Desember: Versi dasar selesai

Malam hari: setiap job mengirim PR versi dasar ke dev. Cek beban bersama; pindahkan tugas kalau ada yang jauh lebih berat.

| Job | Kerjakan | Selesai bila |
|:--:|---|---|
| **A** | Pratinjau layout dan resetState | Pilihan terlihat; data kosong setelah reset |
| **B** | Jepret berurutan sesuai slot; retake atau lanjut | Berhasil untuk 3 dan 4 foto |
| **C** | Memuat frame dan teks bawah | Frame di belakang foto; teks di tengah bawah |
| **D** | Ubah ukuran dan hapus stiker | Bisa untuk lebih dari satu stiker |
| **E** | Halaman unduhan /s/:sessionId | HP bisa mengunduh file contoh |
| **F** | Kirim hasil ke server; tampilkan QR unduh | Data contoh menghasilkan QR yang terbuka |

## Kamis, 31 Desember: Fitur lengkap

Semua: gambar 1 frame dalam dua ukuran (600x1800 dan 1200x1800).

| Job | Kerjakan | Selesai bila |
|:--:|---|---|
| **A** | Kembali otomatis 90 detik | Semua layar selain result kembali ke awal |
| **B** | Penanganan kamera ditolak atau tidak ada | Muncul pesan jelas, tidak layar kosong |
| **C** | Filter dan stiker ikut tergambar | Urutan: frame, foto, stiker, teks |
| **D** | Kolom teks bawah dan tombol Selesai | Teks tampil; Selesai pindah ke result |
| **E** | Validasi id dan nama file; GET /api/wifi-qr | Alamat ngawur ditolak; QR WiFi tersambung |
| **F** | Tampilkan QR WiFi; batas 3 menit | Otomatis kembali setelah 3 menit |

## Jumat, 1 Januari: Aset dan rapikan

Semua: gambar 3 stiker (300x300, transparan) dan tulis penjelasan job di README.

| Job | Kerjakan | Selesai bila |
|:--:|---|---|
| **A** | Rapikan tampilan layar A | Nyaman di layar laptop, tidak terpotong |
| **B** | Matikan timer saat keluar layar; rapikan tampilan | Tidak ada hitung mundur yang jalan sendiri |
| **C** | Uji semua frame yang sudah jadi | Teks 30 huruf tidak keluar gambar |
| **D** | Batas geser dan rapikan tampilan | Stiker tidak hilang keluar gambar |
| **E** | Log lokal, tes server, GitHub Actions bersama Azka | Tes jalan otomatis di pull request |
| **F** | Cetak 1 atau 2 lembar | Pratinjau cetak tidak terpotong |

## Sabtu, 2 Januari: Gabung semua

Semua job harus sudah ada di dev. Coba alur penuh bersama sampai berhasil sekali.

| Job | Kerjakan | Selesai bila |
|:--:|---|---|
| **A** | Sambungkan semua layar | Alur welcome sampai result tanpa error |
| **B** | Uji dengan komposisi Job C | Foto pas di slot ketiga layout |
| **C** | Perbaiki posisi setelah digabung | Hasil sama untuk tiga layout |
| **D** | Uji dengan komposisi Job C | Posisi di hasil sama dengan di layar |
| **E** | Sambungkan dengan Job F | Hasil asli tersimpan dan terunduh |
| **F** | Sambungkan dengan Job C, D, E | Selesai sampai QR dalam 15 detik |

## Minggu, 3 Januari: Uji menyeluruh

100 sesi uji bergiliran di laptop booth (sekitar 17 sesi per orang). Catat bug, perbaiki hari itu. Tidak menambah fitur.

| Job | Kerjakan | Selesai bila |
|:--:|---|---|
| **A** | Uji dan perbaiki perpindahan layar | Sesi baru tidak membawa data lama |
| **B** | Uji di Windows dan Linux | Kamera jalan di keduanya |
| **C** | Uji 3 layout x 6 frame | 18 kombinasi benar |
| **D** | Uji banyak stiker dan semua filter | Tidak macet; filter benar di hasil |
| **E** | Uji hapus folder dan banyak sesi | Link terhapus tidak bisa dibuka |
| **F** | Uji QR di Android dan iPhone; cetak nyata | Tiga file terunduh; cetakan utuh |

## Senin, 4 Januari: Demo

Gladi sekali sebelum demo. Azka menggabungkan dev ke main. Tidak ada perubahan kode setelah gladi.

| Job | Kerjakan | Selesai bila |
|:--:|---|---|
| **A** | Siapkan laptop booth | Aplikasi jalan dengan satu perintah |
| **B** | Cek kamera dan pencahayaan di tempat demo | Wajah terlihat jelas |
| **C** | Siapkan contoh hasil untuk demo | Tiga contoh, satu per layout |
| **D** | Cek terakhir layar hias | Bisa dipakai tanpa penjelasan |
| **E** | Atur BASE_URL dan firewall di tempat demo | HP membuka halaman unduhan |
| **F** | Cek printer dan kertas sebelum demo | Satu cetakan contoh berhasil |
