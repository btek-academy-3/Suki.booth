import { state } from './state.js';
import { getSlotsForState } from './compose.js';
import { startCamera, stopCamera, takePhotos, pesanErrorKamera } from './camera.js';

const el = id => document.getElementById(id);
const kunci = terkunci =>
  document.querySelectorAll('#capture .opsi-foto').forEach(t => t.disabled = terkunci);

// main.js mengirim event ini setiap pindah layar
document.addEventListener('layarAktif', async event => {
  if (event.detail !== 'capture') {
    stopCamera();
    return;
  }

  const mulai = el('tombolMulai');
  const lanjut = document.querySelector('#capture .lanjut');
  const kembali = document.querySelector('#capture .kembali');
  const info = el('infoFoto');

  // bersihkan sisa sesi sebelumnya
  state.photos = [];
  info.textContent = '';
  el('hitung').textContent = '';
  el('pratinjauFoto').replaceChildren();
  el('tombolUlangi').hidden = el('tombolSimpan').hidden = true;
  mulai.disabled = lanjut.disabled = true;
  kunci(false);

  try {
    await startCamera(el('video'));
    mulai.disabled = false;
  } catch (err) {
    info.textContent = pesanErrorKamera(err);
    return;
  }

  mulai.onclick = async () => {
    kunci(true);
    mulai.disabled = lanjut.disabled = kembali.disabled = true;
    el('pratinjauFoto').style.filter = el('video').style.filter;

    state.photos = await takePhotos({
      video: el('video'),
      total: getSlotsForState(state).length, // ikut jumlah kotak frame
      timer: state.timer,
      mirror: state.mirror,
      angka: el('hitung'),
      info,
      preview: el('pratinjauFoto'),
      ulangi: el('tombolUlangi'),
      lanjut: el('tombolSimpan')
    });

    lanjut.disabled = kembali.disabled = false;
  };
});