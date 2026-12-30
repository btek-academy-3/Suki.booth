# Suki.booth

## Job B: Kamera (public/js/camera.js, screens-capture.js)
- startCamera / stopCamera: menyalakan dan mematikan kamera
- capturePhoto: menggambar video ke canvas, dibalik kalau mirror aktif
- countdown: hitung mundur 3 atau 5 detik
- takePhotos: jepret sebanyak kotak di frame, bisa diulang per foto
- Pilihan filter, timer, dan mirror dikunci setelah mulai

## Job C — Komposisi Layout dan Frame (`public/js/compose.js`)
- Menggabungkan foto hasil jepretan sesuai layout dan frame yang dipilih.
- Menyesuaikan posisi dan ukuran foto agar sesuai dengan slot frame.
- Menerapkan filter foto.
- Menambahkan frame ke hasil komposisi.
- Menggabungkan stiker dan teks ke dalam gambar akhir.
- Teks dapat ditambahkan dan dipindahkan posisinya seperti objek stiker.
- Memastikan posisi teks tetap sesuai ketika gambar akhir dihasilkan.

## Job D — Hias Foto (`public/js/decorate.js`)
- Menampilkan layar editor untuk menghias hasil foto.
- Menampilkan daftar stiker yang tersedia.
- Menambahkan stiker ke area foto.
- Menggeser, mengubah ukuran, dan menghapus stiker.
- Menambahkan teks pada foto.
- Memungkinkan pengguna menggeser posisi teks pada area editor.
- Mengirim perubahan posisi teks dan objek hiasan agar dapat diproses oleh Job C.
- Menyediakan tombol selesai untuk melanjutkan ke layar hasil.


## Job E — Server & API (`server/server.js`)

Menyediakan server Express untuk melayani aset statis, aplikasi web dari `public/`, pembuatan QR WiFi, penyimpanan sesi foto, serta halaman unduhan untuk HP.



- `PORT` — port server (default: `3000`).
- `BASE_URL` — alamat dasar server, gunakan IP LAN laptop saat tes dengan HP (contoh: `http://192.168.137.1:3000`).
- `WIFI_SSID` & `WIFI_PASSWORD` — kredensial hotspot untuk generate QR WiFi.
- `DATA_DIR` — folder penyimpanan sesi (default: `./data`, diabaikan Git).

### Endpoint & Rute
- `GET /api/health` — cek status server dan port aktif.
- `GET /api/assets` — mengambil daftar frame (`strip` / `grid`) dan stiker PNG.
- `GET /api/wifi-qr` — membuat QR Code data URL untuk koneksi WiFi dari `.env`.
- `POST /api/sessions` — menerima `photo` (wajib, base64/data URL), opsional `photos`, `gif`, `layout`, `frameId`, dan `filter`; menyimpan file ke `data/<sessionId>/` beserta `meta.json`, lalu mengembalikan `sessionId`, `downloadUrl`, `resultUrl`, `gifUrl`, dan `qr` (mengarah ke halaman unduhan).
- `GET /api/sessions/:id` — membaca metadata sesi yang tersimpan.
- `GET /download/:id` — halaman unduhan responsif untuk HP (menampilkan hasil foto/GIF dan tombol unduh).
- `/assets` & `/sessions` — static file untuk aset dan hasil sesi.

### Menjalankan Server


## Job F: Result Screen

**Fitur yang dikerjakan:**
- Menampilkan hasil akhir foto.
- Menyimpan foto ke server.
- Menampilkan QR Code untuk download foto.
- Download foto individual (JPG).
- Membuat dan mengunduh animasi GIF.
- Mencetak foto dengan layout A4 (4R).
- Tombol keluar dari Result Screen.

**File yang dikerjakan:**
- public/js/result.js
- public/js/gif.js
- public/js/vendor/gifenc.esm.js
- public/css/result.css

**Library:**
- gifenc – Untuk encoding dan pembuatan animasi GIF.
