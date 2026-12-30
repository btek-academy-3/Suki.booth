let stream = null;

export async function startCamera(video) {
  if (!stream) {
    stream = await navigator.mediaDevices.getUserMedia({
      video: { width: { ideal: 1280 }, height: { ideal: 960 } },
      audio: false
    });
  }
  video.srcObject = stream;
  await video.play();
}

export function stopCamera() {
  stream?.getTracks().forEach(track => track.stop());
  stream = null;
}

// Ambil satu gambar dari video, hasilnya canvas
export function capturePhoto(video, mirror) {
  const canvas = document.createElement('canvas');
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  const ctx = canvas.getContext('2d');

  if (mirror) {
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
  }
  ctx.drawImage(video, 0, 0);
  return canvas;
}

// Hitung mundur: tampilkan angka tiap 1 detik di elemen
export async function countdown(seconds, element) {
  for (let n = seconds; n > 0; n--) {
    element.textContent = n;
    await new Promise(resolve => setTimeout(resolve, 1000));
  }
  element.textContent = '';
} 

// Tunggu pengguna memilih: true = lanjut, false = ulangi
function tungguPilihan(tombolUlangi, tombolLanjut) {
  return new Promise(resolve => {
    const pilih = lanjut => {
      tombolUlangi.hidden = tombolLanjut.hidden = true;
      tombolUlangi.onclick = tombolLanjut.onclick = null;
      resolve(lanjut);
    };
    tombolUlangi.onclick = () => pilih(false);
    tombolLanjut.onclick = () => pilih(true);
    tombolUlangi.hidden = tombolLanjut.hidden = false;
  });
}

// Jepret sebanyak "total" foto, hasilnya array canvas
export async function takePhotos({ video, total, timer, mirror, angka, info, preview, ulangi, lanjut }) {
  const photos = [];

  while (photos.length < total) {
    info.textContent = `Foto ${photos.length + 1} dari ${total}`;
    preview.replaceChildren();

    await countdown(timer, angka);
    const foto = capturePhoto(video, mirror);
    preview.append(foto);

    if (await tungguPilihan(ulangi, lanjut)) {
      photos.push(foto);
    }
  }

  info.textContent = 'Selesai';
  preview.replaceChildren();
  return photos;
}

// Ubah error kamera jadi pesan yang dimengerti pengguna
export function pesanErrorKamera(err) {
  if (err.name === 'NotAllowedError') return 'Izin kamera ditolak. Izinkan kamera di browser, lalu muat ulang.';
  if (err.name === 'NotFoundError') return 'Kamera tidak ditemukan.';
  if (err.name === 'NotReadableError') return 'Kamera sedang dipakai aplikasi lain.';
  return 'Kamera tidak bisa dibuka.';
}