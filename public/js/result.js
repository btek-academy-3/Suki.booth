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

    if (!gambarQR || !statusQR) {
        console.error("Tempat QR WiFi tidak ditemukan!");
        return;
    }

    try {
        statusQR.textContent = "Memuat QR WiFi...";

        const response = await fetch("/api/wifi-qr");

        if (!response.ok) {
            throw new Error("Gagal mengambil QR WiFi");
        }

        const data = await response.json();

        if (!data.qr) {
            statusQR.textContent = "QR WiFi belum tersedia.";
            return;
        }

        gambarQR.src = data.qr;
        statusQR.textContent = "Scan untuk terhubung ke WiFi";

    } catch (error) {
        console.error("Kesalahan QR WiFi:", error);
        statusQR.textContent = "QR WiFi gagal dimuat.";
    }
}


export function initResult(goTo) {
    const tombolX = document.getElementById("btn-close-result");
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
            progress.style.width =
                `${(sisaWaktu / 180) * 100}%`;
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

        timerResult = setInterval(function () {
            sisaWaktu--;
            perbaruiTimer();

            if (sisaWaktu <= 0) {
                kembaliKeAwal();
            }
        }, 1000);
    }

    tombolX.onclick = kembaliKeAwal;

    document.addEventListener("layarAktif", function (event) {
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
/* Timer otomatis 3 menit */
let timerResult = null;

document.addEventListener("layarAktif", function (event) {
    if (event.detail === "result") {
        clearTimeout(timerResult);

        timerResult = setTimeout(function () {
            window.location.hash = "";
            document.querySelector('[data-ke="welcome"]')?.click();
        }, 180000);
    }

    if (event.detail === "welcome") {
        clearTimeout(timerResult);
    }
});

const tombolPrint = document.getElementById("btn-print");

if (tombolPrint) {
    tombolPrint.onclick = function () {
        window.print();
    };
}

/* Menyiapkan foto untuk dicetak */
export function siapkanFotoCetak(fotoUrl) {
    const stripKiri = document.getElementById("print-strip-left");
    const stripKanan = document.getElementById("print-strip-right");

    if (!stripKiri || !stripKanan || !fotoUrl) {
        console.error("Area cetak atau foto tidak tersedia!");
        return;
    }

    stripKiri.innerHTML = "";
    stripKanan.innerHTML = "";

    const foto1 = document.createElement("img");
    foto1.src = fotoUrl;
    foto1.alt = "Foto strip kiri";

    const foto2 = document.createElement("img");
    foto2.src = fotoUrl;
    foto2.alt = "Foto strip kanan";

    stripKiri.appendChild(foto1);
    stripKanan.appendChild(foto2);
}