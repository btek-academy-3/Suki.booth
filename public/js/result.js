
/* Menampilkan foto hasil photobooth */
export function showResult(foto) {
    const photo = document.getElementById("result-photo");

    if (!photo || !foto) {
        console.error("Foto hasil tidak ditemukan!");
        return;
    }

    photo.src = foto.toDataURL("image/jpeg");
}


/* Mengambil QR WiFi dari server */
async function tampilkanWifiQR() {
    const gambarQR = document.getElementById("wifi-qr-image");
    const statusQR = document.getElementById("wifi-qr-status");

    if (!gambarQR || !statusQR) return;

    try {
        statusQR.textContent = "Memuat QR WiFi...";

        const response = await fetch("/api/wifi-qr");

        if (!response.ok) {
            throw new Error("Gagal mengambil QR WiFi");
        }

        const data = await response.json();

        if (!data.qr) {
            gambarQR.hidden = true;
            statusQR.textContent = "QR WiFi belum tersedia.";
            return;
        }

        gambarQR.onload = () => {
        gambarQR.hidden = false;
        statusQR.textContent = "Scan untuk terhubung ke WiFi";
    };

    gambarQR.onerror = () => {
        gambarQR.hidden = true;
        statusQR.textContent = "Gambar QR WiFi gagal ditampilkan.";
    };

    gambarQR.src = data.qr;gambarQR.onload = () => {
        gambarQR.hidden = false;
        statusQR.textContent = "Scan untuk terhubung ke WiFi";
    };

    gambarQR.onerror = () => {
        gambarQR.hidden = true;
        statusQR.textContent = "Gambar QR WiFi gagal ditampilkan.";
    };

    gambarQR.src = data.qr;

    } catch (error) {
        console.error("Kesalahan QR WiFi:", error);
        statusQR.textContent = "QR WiFi gagal dimuat.";
    }
}


/* Menampilkan QR Download dari server */
function tampilkanDownloadQR(qr) {
    const gambarQR = document.getElementById("download-qr-image");
    const statusQR = document.getElementById("download-qr-status");

    if (!gambarQR || !statusQR) return;

    if (!qr) {
        gambarQR.hidden = true;
        statusQR.textContent = "QR Download belum tersedia.";
        return;
    }

    gambarQR.src = qr;
    gambarQR.hidden = false;
    statusQR.textContent = "Scan menggunakan HP untuk mengunduh foto.";
}


/* Timer dan tombol result */
export function initResult(goTo) {
    const tombolX = document.getElementById("btn-close-result");
    const tombolPrint = document.getElementById("btn-print");
    const countdown = document.getElementById("result-countdown");
    const progress = document.getElementById("timer-progress");

    let timerResult = null;
    let sisaWaktu = 180;

    if (!tombolX) {
        console.error("Tombol X tidak ditemukan!");
        return;
    }

    function perbaruiTimer() {
        const menit = Math.floor(sisaWaktu / 60);
        const detik = sisaWaktu % 60;

        if (countdown) {
            countdown.textContent =
                `${String(menit).padStart(2, "0")}:${String(detik).padStart(2, "0")}`;
        }

        if (progress) {
            progress.style.width = `${(sisaWaktu / 180) * 100}%`;
        }
    }

    function kembaliKeAwal() {
        clearInterval(timerResult);
        timerResult = null;
        goTo("welcome");
    }

    function mulaiTimer() {
        clearInterval(timerResult);
        sisaWaktu = 180;
        perbaruiTimer();

        timerResult = setInterval(() => {
            sisaWaktu--;
            perbaruiTimer();

            if (sisaWaktu <= 0) {
                kembaliKeAwal();
            }
        }, 1000);
    }

    tombolX.onclick = kembaliKeAwal;

    if (tombolPrint) {
        tombolPrint.onclick = () => window.print();
    }

    document.addEventListener("layarAktif", (event) => {
        if (event.detail === "result") {
            tampilkanWifiQR();
            mulaiTimer();
        }

        if (event.detail === "welcome") {
            clearInterval(timerResult);
            timerResult = null;
        }
    });
}


/* Menyiapkan foto untuk dicetak */
export function siapkanFotoCetak(fotoUrl) {
    const stripKiri = document.getElementById("print-strip-left");
    const stripKanan = document.getElementById("print-strip-right");

    if (!stripKiri || !stripKanan || !fotoUrl) {
        console.error("Area cetak atau foto tidak tersedia!");
        return;
    }

    stripKiri.replaceChildren();
    stripKanan.replaceChildren();

    for (const [area, nama] of [
        [stripKiri, "Foto strip kiri"],
        [stripKanan, "Foto strip kanan"]
    ]) {
        const gambar = document.createElement("img");
        gambar.src = fotoUrl;
        gambar.alt = nama;
        area.appendChild(gambar);
    }
}
