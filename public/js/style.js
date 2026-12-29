let nama = document.getElementById("nama");
let huruf = [...nama.textContent].map(i => `<span>${i}</span>`).join("");
nama.innerHTML = huruf