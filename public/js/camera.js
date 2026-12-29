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