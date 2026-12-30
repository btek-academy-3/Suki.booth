
/* Menampilkan foto hasil photobooth */
export function showResult(foto) {
    const photo = document.getElementById("result-photo");

    if (!photo || !foto) {
        console.error("Foto hasil tidak ditemukan!");
        return;
    }

    photo.src = foto.toDataURL("image/jpeg");
}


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

        gambarQR.src = data.qr;

    } catch (error) {
        console.error("Kesalahan QR WiFi:", error);
        gambarQR.hidden = true;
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

    gambarQR.onload = () => {
        gambarQR.hidden = false;
        statusQR.textContent = "Scan menggunakan HP untuk mengunduh foto.";
    };

    gambarQR.onerror = () => {
        gambarQR.hidden = true;
        statusQR.textContent = "QR Download gagal ditampilkan.";
    };

    gambarQR.src = qr;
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
    tombolPrint.onclick = async () => {
        const foto = document.getElementById("result-photo");
        const pilihanLembar = document.getElementById("print-copies");

        if (!foto || !foto.src || !foto.complete || foto.naturalWidth === 0) {
            alert("Foto belum tersedia untuk dicetak.");
            return;
        }

        const jumlahLembar = Number(pilihanLembar?.value || 1);

        try {
            siapkanFotoCetak(foto.src, jumlahLembar);

            const gambarCetak = document.querySelectorAll(
                "#print-area img"
            );

            await Promise.all(
                [...gambarCetak].map((img) => {
                    if (img.complete && img.naturalWidth > 0) {
                        return Promise.resolve();
                    }

                    return new Promise((resolve, reject) => {
                        img.onload = resolve;
                        img.onerror = reject;
                    });
                })
            );

            window.print();

        } catch (error) {
            console.error("Gagal menyiapkan cetakan:", error);
            alert("Foto gagal disiapkan untuk dicetak.");
        }
    };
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


/* Menyiapkan 1 atau 2 halaman cetak */
export function siapkanFotoCetak(fotoUrl, jumlahLembar = 1) {
    const areaCetak = document.getElementById("print-area");

    if (!areaCetak || !fotoUrl) {
        console.error("Area cetak atau foto tidak tersedia!");
        return;
    }

    areaCetak.replaceChildren();

    const jumlah = Math.min(2, Math.max(1, Number(jumlahLembar) || 1));

    for (let i = 0; i < jumlah; i++) {
        const halaman = document.createElement("div");
        halaman.className = "print-page";

        const susunan = document.createElement("div");
        susunan.className = "print-layout";

        // Dua salinan foto 4R pada setiap halaman A4
        for (let j = 0; j < 2; j++) {
            const gambar = document.createElement("img");
            gambar.src = fotoUrl;
            gambar.alt = "Foto photobooth 4R";
            susunan.appendChild(gambar);
        }

        halaman.appendChild(susunan);
        areaCetak.appendChild(halaman);
    }
}

function blobKeDataURL(blob) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();

        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(reader.error);

        reader.readAsDataURL(blob);
    });
}

export async function simpanFotoKeServer(
    foto,
    gifBlob = null,
    semuaCanvas = []
) {
    if (!foto) {
        throw new Error("Foto hasil tidak tersedia.");
    }

    const payload = {
        photo: foto.toDataURL("image/jpeg", 0.9),

        // Mengirim foto individual ke server
        photos: semuaCanvas.map(canvas =>
            canvas.toDataURL("image/jpeg", 0.9)
        )
    };

    if (gifBlob) {
        payload.gif = await blobKeDataURL(gifBlob);
    }

    const response = await fetch("/api/sessions", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.error || "Gagal menyimpan foto.");
    }

    tampilkanDownloadQR(data.qr);

    return data;
}