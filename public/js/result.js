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

    if (!tombolX) {
        console.error("Tombol X tidak ditemukan!");
        return;
    }

    tombolX.onclick = function () {
        goTo("welcome");
    };

    document.addEventListener("layarAktif", function (event) {
        if (event.detail === "result") {
            tampilkanWifiQR();
        }
    });
}