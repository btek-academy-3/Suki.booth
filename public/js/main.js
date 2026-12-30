import { resetState } from "./state.js";
import { siapkanLayarAwal, segarkan } from "./screens-awal.js";
import { initResult } from "./result.js";
import "./screens-capture.js";
import './decorate.js';

let layar = document.getElementsByClassName("layar");

export function goTo(namaLayar) {
    if (namaLayar == "welcome") {
        resetState();
    }

    for (let i = 0; i < layar.length; i++) {
        layar[i].style.display = "none";
    }

    document.getElementById(namaLayar).style.display = "block";
    segarkan();
    document.dispatchEvent(new CustomEvent("layarAktif", { detail: namaLayar }));
    window.scrollTo(0, 0);
}

function pasangTombol() {
    let tombol = document.querySelectorAll("[data-ke]");

    for (let i = 0; i < tombol.length; i++) {
        tombol[i].onclick = function () {
            goTo(tombol[i].getAttribute("data-ke"));
            return false;
        };
    }
}

async function mulai() {
    for (let i = 0; i < layar.length; i++) {
        let jawaban = await fetch("views/" + layar[i].id + ".html");
        layar[i].innerHTML = await jawaban.text();
    }

    pasangTombol();
    siapkanLayarAwal();

    initResult(goTo);

    goTo("welcome");
}

mulai();