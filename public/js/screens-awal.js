function cekSetuju() {
    let cek = document.getElementById("cek");
    state.setuju = cek.checked;
    document.getElementById("lanjut").disabled = !cek.checked;
    console.log(cek);
    console.log(cek.checked)
}