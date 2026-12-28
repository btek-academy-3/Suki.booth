export function goTo(layar) {
    document.querySelectorAll('section').forEach((s) => {
    s.hidden = s.id !== layar;
    });
    document.dispatchEvent(new CustomEvent('screen', { detail: layar }));
}

document.addEventListener('click', (e) => {
    const tombol = e.target.closest('[data-go]');
    if (tombol) goTo(tombol.dataset.go);
});