# Dokumen Proyek Web Photobooth

## 1. Tentang proyek

Web photobooth untuk kafe, tugas PKL 6 orang dengan pembimbing sebagai klien. Semua berjalan lokal di satu laptop, tanpa cloud, tanpa transaksi, dan QR wajib ada. **Selesai 4 Januari 2027.** Tim tetap mengerjakan di rumah saat libur.

**Teknologi:** HTML, CSS, JavaScript vanilla, Node.js, Express. Library: `express`, `qrcode`, `gifenc`. Tidak memakai database.

## 2. Alur dan layar

| Layar (id) | Isi | Pemilik |
|---|---|---|
| `welcome` | Tombol Mulai | Job A |
| `consent` | Persetujuan foto; kamera belum aktif | Job A |
| `template` | Pilih layout dan frame | Job A |
| `capture` | Pratinjau kamera; pilih filter, timer, dan mirror (tombol: Job A); hitung mundur, jepret, retake atau lanjut | Job B |
| `decorate` | Stiker, teks bawah, tombol Selesai | Job D |
| `result` | Foto, QR WiFi, QR unduh, cetak, tombol X | Job F |
| Halaman unduhan (di HP) | Foto berframe, foto satuan, GIF | Job E |

## 3. Fitur dan aturan

- Layout: strip 3 foto, strip 4 foto, grid 2x2
- Frame: 6. Stiker: 18
- Filter: Asli, Hitam Putih, Sepia, Hangat, Dingin
- Timer: 3 atau 5 detik
- Mirror bisa dinyalakan atau dimatikan di layar kamera (awalnya aktif); hasil foto mengikuti pilihan
- Pilihan filter, timer, dan mirror berlaku untuk semua foto dalam satu sesi: dikunci setelah jepretan pertama, termasuk saat retake
- Retake per foto
- Stiker bisa digeser, diubah ukuran, dan dihapus
- Teks bawah boleh dikosongkan, maksimal 30 huruf
- Cetak 1 atau 2 lembar
- Layar `result` tampil paling lama 3 menit, tombol X kembali ke awal
- Layar lain kembali ke awal setelah 90 detik tidak disentuh
- Frame dan stiker bisa ditambah dengan menaruh file di folder
- Foto dihapus manual dari folder `data/` dan tidak dicadangkan
- Tidak ada: halaman admin, akun, pembayaran, bunyi

Teks persetujuan: "Foto kamu disimpan di laptop booth agar bisa diunduh lewat QR. Foto tidak dikirim ke internet. Kamu bisa meminta tim menghapusnya."

## 4. Struktur folder

```
photobooth/
  public/
    index.html
    css/base.css          (Job A)
    js/main.js state.js   (Job A)
    js/screens-awal.js    (Job A)
    js/camera.js          (Job B)
    js/compose.js         (Job C)
    js/decorate.js filters.js (Job D)
    js/result.js gif.js   (Job F)
  server/server.js        (Job E)
  assets/frames/ assets/stickers/
  data/                   (foto, tidak di-commit)
  .env.example  .gitignore  package.json
```

Tiap job boleh punya file CSS sendiri, misalnya `css/capture.css`, supaya tidak bentrok.

## 5. Kesepakatan antar job

Jangan mengubah bagian ini tanpa memberi tahu semua anggota.

### Data bersama (`state.js`)

```js
export const state = {
  layoutId: 'strip3',   // 'strip3' | 'strip4' | 'grid'
  frameId: 'f1',
  filterId: 'asli',     // 'asli' | 'bw' | 'sepia' | 'hangat' | 'dingin'
  timer: 3,             // 3 | 5
  mirror: true,         // hasil jepret mengikuti pilihan ini
  photos: [],           // canvas per slot, sudah mengikuti mirror, tanpa filter
  stickers: [],         // {src, x, y, w, h} dalam piksel gambar akhir
  text: ''
};
```

### Fungsi yang dipakai bersama

| Fungsi | Dibuat | Dipakai | Guna |
|---|---|---|---|
| `goTo(layar)` dan `resetState()` | A | Semua | Pindah layar, kosongkan data |
| `LAYOUTS[id]` | C | A, B | Ukuran gambar dan daftar slot |
| `FILTERS[id]` | D | A, B, C | Teks CSS filter |
| `compose(state, {stickers})` | C | D, F | Mengembalikan canvas foto berframe |
| `exportPhotos(state)` | C | F | Mengembalikan canvas tiap foto dengan filter |
| `makeGif(canvases)` | F | F | Mengembalikan GIF |

### Ukuran gambar

| Layout | Gambar akhir | Ukuran slot | Posisi slot (x, y) |
|---|---|---|---|
| `strip3` | 600 x 1800 | 540 x 480 | (30,30) (30,540) (30,1050) |
| `strip4` | 600 x 1800 | 540 x 360 | (30,30) (30,410) (30,790) (30,1170) |
| `grid` | 1200 x 1800 | 555 x 740 | (30,30) (615,30) (30,790) (615,790) |

Bagian bawah mulai y = 1530 dipakai untuk teks. Foto dipotong di tengah agar pas dengan slot, tidak digepengkan.

Urutan menggambar: **frame (latar), foto dengan filter, stiker, teks.**

### Filter

| id | CSS filter |
|---|---|
| `asli` | `none` |
| `bw` | `grayscale(1)` |
| `sepia` | `sepia(0.8)` |
| `hangat` | `sepia(0.3) saturate(1.4)` |
| `dingin` | `hue-rotate(15deg) saturate(0.9) brightness(1.05)` |

### API server

| Alamat | Kirim | Terima |
|---|---|---|
| `GET /api/assets` | - | `{frames:[{id,strip,grid}], stickers:[url]}` |
| `GET /api/wifi-qr` | - | `{qr}` (gambar data URL) |
| `POST /api/sessions` | `{framed, photos:[], gif}` berupa data URL | `{sessionId, downloadUrl, qr}` |
| `GET /s/:sessionId` | - | Halaman unduhan |
| `GET /s/:sessionId/:file` | - | File foto |

- `framed` dan `photos` berformat JPEG. Batas ukuran kiriman 30 MB.
- File tersimpan: `berframe.jpg`, `foto-1.jpg` dan seterusnya, `animasi.gif`.
- Nama folder sesi: tanggal, jam, dan 8 karakter acak dari `crypto.randomBytes`.
- Server memeriksa format `sessionId` dan hanya melayani nama file di atas, supaya file lain di laptop tidak bisa dibuka.

### Konfigurasi `.env`

```
PORT=3000
DATA_DIR=./data
BASE_URL=http://ALAMAT-IP-LAPTOP:3000
WIFI_SSID=
WIFI_PASSWORD=
```

Di laptop booth, buka `http://localhost:3000` (kamera tidak aktif kalau dibuka lewat alamat IP biasa). HP memakai `BASE_URL`. Izinkan port 3000 di firewall.

## 6. Pembagian tugas

Setiap job: 8 poin coding, tampilan bagiannya sendiri, menguji sendiri, me-review 1 job lain (A→B→C→D→E→F→A), menulis penjelasan di README, serta membuat **1 frame dan 3 stiker**. Poin adalah perkiraan; cek bersama 30 Desember.

### Job A: Alur dan layar awal (`feature/alur`)

| Tugas | Poin |
|---|---|
| `index.html`, `state.js`, `goTo`, `resetState` | 3 |
| Layar welcome dan consent | 1 |
| Layar template (pratinjau) dan tombol filter, timer, mirror di layar kamera | 2 |
| Kembali otomatis setelah 90 detik | 1 |
| `base.css`: warna, tombol, huruf | 1 |

**Selesai bila:** semua layar bisa dilewati berurutan dan data pilihan tersimpan.

### Job B: Kamera (`feature/kamera`)

| Tugas | Poin |
|---|---|
| `getUserMedia`, pratinjau filter, dan mirror | 2 |
| Hitung mundur 3 atau 5 detik | 2 |
| Jepret sesuai jumlah slot | 2 |
| Retake atau lanjut | 2 |

**Selesai bila:** jumlah foto sesuai layout dan retake hanya mengganti satu foto.

### Job C: Komposisi (`feature/komposisi`)

| Tugas | Poin |
|---|---|
| `LAYOUTS` dan menggambar tiga layout | 3 |
| Memuat frame | 2 |
| Menggambar teks bawah | 1 |
| `compose` dan `exportPhotos` | 2 |

**Selesai bila:** tiga layout tersusun benar dengan semua frame.

### Job D: Stiker dan filter (`feature/hias`)

| Tugas | Poin |
|---|---|
| Menambah stiker | 1 |
| Menggeser stiker (pointer events) | 2 |
| Mengubah ukuran stiker | 2 |
| Menghapus stiker | 1 |
| `FILTERS` (lima filter), kolom teks, tombol Selesai | 2 |

**Selesai bila:** posisi stiker di hasil sama dengan di layar.

### Job E: Server (`feature/server`)

| Tugas | Poin |
|---|---|
| Server Express dan `.env` | 2 |
| Simpan hasil per folder sesi | 2 |
| Link acak dan halaman unduhan | 3 |
| Daftar frame dan stiker dari folder | 1 |

**Selesai bila:** HP bisa mengunduh semua file, dan menghapus folder membuat link tidak bisa dibuka.

### Job F: Hasil, QR, GIF, cetak (`feature/hasil`)

| Tugas | Poin |
|---|---|
| Layar result, tombol X, batas 3 menit | 1 |
| QR unduh dan QR WiFi (dengan `qrcode`, dibuat di server) | 2 |
| GIF di browser | 3 |
| Cetak 1 atau 2 lembar (`window.print`) | 2 |

QR dibuat lewat fungsi kecil yang dipasang Job E di server, jadi koordinasikan dengan Job E.

**Cara membuat GIF:** ambil foto dari `exportPhotos`, kecilkan selebar 480 piksel, masukkan satu per satu sebagai frame ke `gifenc` dengan jeda 0,5 detik, lalu kirim hasilnya ke server.

**Selesai bila:** QR terbaca di Android dan iPhone, dan cetakan tidak terpotong.

## 7. Aset gambar

| Aset | Jumlah per orang | Format | Nama file (contoh) |
|---|---|---|---|
| Frame untuk strip | 1 | PNG 600 x 1800 | `f1-strip.png` |
| Frame untuk grid (desain yang sama) | 1 | PNG 1200 x 1800 | `f1-grid.png` |
| Stiker | 3 | PNG transparan 300 x 300 | `s01.png` |

Frame adalah gambar latar: foto ditempel di atasnya. Taruh hiasan di tepi dan di bagian bawah. Buat gambar sendiri atau pakai yang boleh dipakai bebas.

Nomor: Job A memakai `f1` dan `s01`-`s03`, Job B `f2` dan `s04`-`s06`, seterusnya sampai Job F `f6` dan `s16`-`s18`.

## 8. Repository dan Git

Repository public di organisasi tim. Branch: `main` (stabil), `dev` (gabungan), `feature/*` (per job).

```bash
git clone <alamat-repository>
cd <nama-folder>
git switch dev
git switch -c feature/kamera     # sesuaikan dengan job

git add <file-yang-diubah>
git commit -m "kamera: tambah hitung mundur"
git push -u origin feature/kamera

git fetch origin                 # ambil perubahan teman
git merge origin/dev
```

- Pull request ke `dev` wajib disetujui 1 teman.
- Hanya Azka yang menggabungkan `dev` ke `main`.
- Semua anggota mengaktifkan verifikasi dua langkah (2FA).
- Dilarang: commit foto, `data/`, `.env`, atau password WiFi; `git push --force`; menambah library tanpa persetujuan.
- `.gitignore` minimal berisi `.env`, `node_modules/`, `data/`, `*.log`.

Server menulis log ke file lokal tanpa data foto. GitHub Actions menjalankan tes pada setiap pull request (dipasang Azka bersama Job E).

## 9. Jadwal

| Tanggal | Target |
|---|---|
| 27-28 Des | Repository siap, tes WiFi, Job A membuat `state.js` dan kerangka layar |
| 30 Des | Tiap job punya versi dasar; cek beban |
| 2 Jan | Semua job tergabung di `dev` |
| 3 Jan | Uji menyeluruh |
| 4 Jan | Demo |

Sebelum bagian teman selesai, pakai gambar contoh supaya tidak saling menunggu.

## 10. Uji sebelum demo

- [ ] Alur penuh berhasil untuk tiga layout
- [ ] Retake, filter, stiker, teks muncul benar di hasil
- [ ] QR terbuka di Android dan iPhone, tiga jenis file terunduh
- [ ] QR muncul paling lama 15 detik setelah tombol Selesai
- [ ] 100 sesi tanpa gagal simpan
- [ ] Berjalan di Windows dan Linux
- [ ] Alur berjalan tanpa internet
- [ ] Cetak 1 dan 2 lembar tidak terpotong
- [ ] Tidak ada foto atau password di repository

## 11. Yang harus segera dicek

1. **WiFi kantor:** apakah HP bisa mengakses laptop? Kalau tidak, QR tidak bisa dibuka. Tanyakan ke bagian IT.
2. **Printer:** merek, model, dan ukuran kertas belum diketahui. Ukuran gambar di atas dibuat dengan rasio kertas 4R. Untuk strip, rencananya dua strip berdampingan dalam satu lembar; sesuaikan setelah printer diketahui.
