import { state } from "./state.js";

let daftarFrame = [];

export function siapkanLayarAwal() {
    let fotoFrame = document.getElementById("fotoFrame");
    let frameKe = 1;
    let nama = document.getElementById("nama");
    let teks = nama.textContent;
    let hasil = "";

    fotoFrame.onclick = function(){
        frameKe = frameKe + 1;

        if (frameKe > 6){
            frameKe = 1;
        }
        fotoFrame.src = "/assets/frames/f" + frameKe + ".png";
    }

    for (let i = 0; i < teks.length; i++) {
        hasil = hasil + "<span>" + teks[i] + "</span>";
    }
    nama.innerHTML = hasil;

    document.getElementById("cek").onchange = function () {
        state.setuju = document.getElementById("cek").checked;
        segarkan();
    };

    pasangPilihan("layout");
    pasangPilihan("filter");
    pasangPilihan("timer");

    document.getElementById("tombolMirror").onclick = function () {
        state.mirror = !state.mirror;
        segarkan();
    };

    muatFrame();
}

function pasangPilihan(jenis) {
    let tombol = document.querySelectorAll("[data-" + jenis + "]");

    for (let i = 0; i < tombol.length; i++) {
        tombol[i].onclick = function () {
            let nilai = tombol[i].getAttribute("data-" + jenis);

            if (jenis == "layout") {
                state.layoutId = nilai;
                state.frameId = "";
                tampilkanFrame();
            } else if (jenis == "filter") {
                state.filterId = nilai;
            } else {
                state.timer = Number(nilai);
            }
            segarkan();
        };
    }
}

async function muatFrame() {
    let jawaban = await fetch("/api/assets");
    let data = await jawaban.json();
    daftarFrame = data.frames;
    tampilkanFrame();
}

function tampilkanFrame() {
    let wadah = document.getElementById("daftarFrame");
    let jenis = "strip";

    if (state.layoutId == "grid") {
        jenis = "grid";
    }
    wadah.innerHTML = "";

    for (let i = 0; i < daftarFrame.length; i++) {
        let frame = daftarFrame[i];

        if (frame[jenis]) {
            let tombol = document.createElement("button");
            tombol.type = "button";
            tombol.className = "kartuMemilihLayout";
            tombol.setAttribute("data-frame", frame.id);
            tombol.innerHTML = '<img src="' + frame[jenis] + '">';
            tombol.onclick = function () {
                state.frameId = frame.id;
                segarkan();
            };
            wadah.appendChild(tombol);
        }
    }
}

export function segarkan() {
    document.getElementById("cek").checked = state.setuju;
    document.getElementById("lanjutConsent").disabled = !state.setuju;
    document.getElementById("lanjutTemplate").disabled = state.frameId == "";

    tandai("layout", state.layoutId);
    tandai("filter", state.filterId);
    tandai("timer", state.timer);
    tandai("frame", state.frameId);

    let mirror = document.getElementById("tombolMirror");
    let video = document.getElementById("video");

    if (state.mirror) {
        mirror.classList.add("aktif");
        video.style.transform = "scaleX(-1)";
    } else {
        mirror.classList.remove("aktif");
        video.style.transform = "none";
    }

    if (state.filterId == "bw") {
        video.style.filter = "grayscale(1)";
    } else if (state.filterId == "sepia") {
        video.style.filter = "sepia(0.8)";
    } else if (state.filterId == "hangat") {
        video.style.filter = "sepia(0.3) saturate(1.4)";
    } else if (state.filterId == "dingin") {
        video.style.filter = "hue-rotate(15deg) saturate(0.9) brightness(1.05)";
    } else {
        video.style.filter = "none";
    }
}

function tandai(jenis, nilai) {
    let tombol = document.querySelectorAll("[data-" + jenis + "]");

    for (let i = 0; i < tombol.length; i++) {
        if (tombol[i].getAttribute("data-" + jenis) == nilai) {
            tombol[i].classList.add("aktif");
        } else {
            tombol[i].classList.remove("aktif");
        }
    }
}