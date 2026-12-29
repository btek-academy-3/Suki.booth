function goTo(namaLayar) {
    let semua = document.getElementsByClassName("layar");

    for (let i = 0; i < semua.length; i++) {
    semua[i].style.display = "none";
    }

    document.getElementById(namaLayar).style.display = "block";

    if (namaLayar == "welcome") {
    resetState();
    document.getElementById("cek").checked = false;
    document.getElementById("lanjut").disabled = true;
    }
}

goTo("welcome");