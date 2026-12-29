let nama = document.getElementById("nama");
if (nama) {
    let huruf = [...nama.textContent].map(i => `<span>${i}</span>`).join("");
    nama.innerHTML = huruf;
}

let cek = document.getElementById("cek");
let lanjut = document.getElementById("lanjut");
function cekPersetujuan() {
    if (cek.checked == true) {
        lanjut.disabled = false;
    } else {
        lanjut.disabled = true;
    }
}
function pindahHalaman() {
    window.location.href = "pilihLayout.html";
}

function pilihLayout(input) {
    document.getElementById("lanjut").disabled = false;
    localStorage.setItem("layout", input.value);
}

function pindahKamera() {
    window.location.href = "pemotretan.html";
}