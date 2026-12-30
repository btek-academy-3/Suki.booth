import { state } from "./state.js";

import {
    compose,
    LAYOUTS,
    exportPhotos
} from "./compose.js";

import {
    showResult,
    simpanFotoKeServer
} from "./result.js";

import { makeGif } from "./gif.js";

let selected = null;
let textObject = null;
let action = null;
let startX = 0;
let startY = 0;
let startW = 0;
let startH = 0;
let startObjX = 0;
let startObjY = 0;
let startRotation = 0;
let startAngle = 0;
let startFontSize = 0;

export async function showDecorateScreen(container) {
    container.innerHTML = `
        <div class="decorate">
            <header class="decorate-header">
                <h2>Hias Foto</h2>
                <button id="finish-decorate">Selesai</button>
            </header>

            <div class="decorate-layout">
                <aside class="decorate-tools">
                    <h3>Stiker</h3>
                    <div id="sticker-list" class="sticker-list"></div>
                    <button id="add-text" class="tool-button">+ Tambah Teks</button>
                    <button id="delete-object" class="delete-button">Hapus Objek</button>
                    <p class="decorate-hint">Pilih objek untuk mengedit. Tarik sudut untuk memperbesar, dan titik atas untuk memutar.</p>
                </aside>

                <main class="decorate-workspace">
                    <div id="stage" class="decorate-stage">
                        <canvas id="preview"></canvas>
                        <div id="objects"></div>
                    </div>
                </main>
            </div>
        </div>
    `;

    selected = null;
    textObject = null;
    action = null;

    const stage = container.querySelector('#stage');
    const preview = container.querySelector('#preview');
    const objectLayer = container.querySelector('#objects');
    const layout = LAYOUTS[state.layoutId];

    stage.style.aspectRatio = `${layout.width} / ${layout.height}`;

    const result = await compose(state, { stickers: false });

    preview.width = result.width;
    preview.height = result.height;
    preview.getContext('2d').drawImage(result, 0, 0);

    if (state.text) {
        textObject = {
            type: 'text',
            text: state.text,
            x: layout.width * 0.3,
            y: layout.height * 0.45,
            w: layout.width * 0.4,
            h: 60,
            fontSize: 36,
            rotation: 0
        };
    }

    const response = await fetch('/api/assets');
    const data = await response.json();
    const stickerList = container.querySelector('#sticker-list');

    (data.stickers || []).forEach(src => {
        const button = document.createElement('button');
        button.className = 'sticker-choice';

        const image = document.createElement('img');
        image.src = src;
        image.alt = 'Stiker';

        button.appendChild(image);

        button.onclick = () => {
            const obj = {
                type: 'sticker',
                src,
                x: layout.width * 0.4,
                y: layout.height * 0.4,
                w: layout.width * 0.2,
                h: layout.height * 0.2,
                rotation: 0
            };

            state.stickers.push(obj);
            createObject(obj);
            selectObject(obj);
        };

        stickerList.appendChild(button);
    });

    function updateElement(obj) {
        const element = obj.element;

        element.style.left = `${obj.x / layout.width * 100}%`;
        element.style.top = `${obj.y / layout.height * 100}%`;
        element.style.width = `${obj.w / layout.width * 100}%`;
        element.style.height = `${obj.h / layout.height * 100}%`;
        element.style.transform = `rotate(${obj.rotation}deg)`;

        if (obj.type === 'text') {
            element.style.fontSize = `${obj.fontSize}px`;
        }
    }

    function selectObject(obj) {
        if (selected?.element) {
            selected.element.classList.remove('selected');
            selected.element.querySelectorAll('.resize-handle, .rotate-handle').forEach(handle => handle.remove());
        }

        selected = obj;

        if (!selected) return;

        selected.element.classList.add('selected');
        addHandles(selected.element);
    }

    function createObject(obj) {
        const element = document.createElement('div');
        element.className = 'decorate-object';
        obj.element = element;

        if (obj.type === 'sticker') {
            const image = document.createElement('img');
            image.src = obj.src;
            image.draggable = false;
            element.appendChild(image);
        } else {
            element.classList.add('text-object');
            element.contentEditable = 'true';
            element.spellcheck = false;
            element.textContent = obj.text || '';
            element.style.fontSize = `${obj.fontSize || 36}px`;

            element.addEventListener('input', () => {
                let text = element.innerText.slice(0, 30);

                if (element.innerText.length > 30) {
                    element.textContent = text;
                }

                obj.text = text;
                state.text = text;
            });

            element.addEventListener('keydown', event => {
                if (event.key === 'Enter') {
                    event.preventDefault();

                    if (obj.text.length < 30) {
                        obj.text += '\n';
                        element.textContent = obj.text;
                        placeCaretAtEnd(element);
                        state.text = obj.text;
                    }
                }
            });
        }

        element.addEventListener('pointerdown', event => {
            const handle = event.target.closest('[data-handle]');

            if (handle) {
                action = handle.dataset.handle;
            } else {
                action = 'move';
            }

            if (selected !== obj) {
                selectObject(obj);
            }

            event.preventDefault();

            const rect = stage.getBoundingClientRect();

            startX = event.clientX;
            startY = event.clientY;
            startW = obj.w;
            startH = obj.h;
            startObjX = obj.x;
            startObjY = obj.y;
            startRotation = obj.rotation;
            startFontSize = obj.fontSize || 36;

            const centerX = rect.left + (obj.x + obj.w / 2) / layout.width * rect.width;
            const centerY = rect.top + (obj.y + obj.h / 2) / layout.height * rect.height;

            startAngle = Math.atan2(
                event.clientY - centerY,
                event.clientX - centerX
            );

            element.setPointerCapture(event.pointerId);
        });

        element.addEventListener('pointermove', event => {
            if (!action || selected !== obj) return;

            const rect = stage.getBoundingClientRect();
            const dx = (event.clientX - startX) / rect.width * layout.width;
            const dy = (event.clientY - startY) / rect.height * layout.height;

            if (action === 'move') {
                obj.x = Math.max(0, Math.min(layout.width - obj.w, startObjX + dx));
                obj.y = Math.max(0, Math.min(layout.height - obj.h, startObjY + dy));
}

            if (action === 'resize') {
                const size = Math.max(30, startW + dx + dy);

                if (obj.type === 'sticker') {
                    obj.w = size;
                    obj.h = size;
                    obj.w = Math.min(obj.w, layout.width - obj.x, layout.height - obj.y);
                    obj.h = obj.w;
                } else {
                    obj.w = Math.max(50, startW + dx);
                    obj.h = Math.max(30, startH + dy);
                    obj.fontSize = Math.max(12, startFontSize * obj.w / startW);
                }
            }

            if (action === 'rotate') {
                const centerX = rect.left + (obj.x + obj.w / 2) / layout.width * rect.width;
                const centerY = rect.top + (obj.y + obj.h / 2) / layout.height * rect.height;

                const angle = Math.atan2(
                    event.clientY - centerY,
                    event.clientX - centerX
                );

                obj.rotation = startRotation + (angle - startAngle) * 180 / Math.PI;
            }

            updateElement(obj);
        });

        element.addEventListener('pointerup', () => {
            action = null;
        });

        element.addEventListener('pointercancel', () => {
            action = null;
        });

        objectLayer.appendChild(element);
        updateElement(obj);
    }

    function placeCaretAtEnd(element) {
        element.focus();

        const selection = window.getSelection();
        const range = document.createRange();

        range.selectNodeContents(element);
        range.collapse(false);

        selection.removeAllRanges();
        selection.addRange(range);
    }

    function addHandles(element) {
        ['nw', 'ne', 'sw', 'se'].forEach(position => {
            const handle = document.createElement('div');
            handle.className = 'resize-handle';
            handle.dataset.handle = 'resize';
            handle.dataset.position = position;
            element.appendChild(handle);
        });

        const rotate = document.createElement('div');
        rotate.className = 'rotate-handle';
        rotate.dataset.handle = 'rotate';
        element.appendChild(rotate);
    }

    [...state.stickers].forEach(obj => createObject(obj));

    if (textObject) {
        createObject(textObject);
    }

    container.querySelector('#add-text').onclick = () => {
        if (!textObject) {
            textObject = {
                type: 'text',
                text: '',
                x: layout.width * 0.3,
                y: layout.height * 0.45,
                w: layout.width * 0.4,
                h: 60,
                fontSize: 36,
                rotation: 0
            };

            createObject(textObject);
        }

        selectObject(textObject);
        textObject.element.focus();
    };

    container.querySelector('#delete-object').onclick = () => {
        if (!selected) return;

        selected.element.remove();

        if (selected.type === 'sticker') {
            state.stickers = state.stickers.filter(obj => obj !== selected);
        }

        if (selected === textObject) {
            textObject = null;
            state.text = '';
        }

        selected = null;
    };

    
container.querySelector("#finish-decorate").onclick = async () => {
    const tombolSelesai = container.querySelector("#finish-decorate");

    try {
        tombolSelesai.disabled = true;
        tombolSelesai.textContent = "Memproses foto...";

        // Membuat foto akhir
        const fotoAkhir = await compose(state);

        // Menampilkan foto akhir
        showResult(fotoAkhir);

        // Mengambil seluruh foto individual
        const semuaCanvas = exportPhotos(state);

        // Menyesuaikan jumlah foto dengan jumlah foto yang diambil
        const fotoIndividual = semuaCanvas.slice(0, state.photos.length);

        // Membuat GIF
        let gifBlob = null;

        try {
            if (fotoIndividual.length >= 2) {
                gifBlob = await makeGif(fotoIndividual);
            }
        } catch (error) {
            console.error("GIF gagal dibuat:", error);
        }

        // Menyimpan foto akhir, GIF, dan foto individual
        await simpanFotoKeServer(
            fotoAkhir,
            gifBlob,
            fotoIndividual
        );

        // Berpindah ke halaman Result
        document.getElementById("decorate").style.display = "none";
        document.getElementById("result").style.display = "block";

        document.dispatchEvent(new CustomEvent("layarAktif", {
            detail: "result"
        }));

        window.scrollTo(0, 0);

    } catch (error) {
        console.error("Gagal memproses hasil:", error);
        alert("Foto gagal diproses atau disimpan. Silakan coba lagi.");

    } finally {
        tombolSelesai.disabled = false;
        tombolSelesai.textContent = "Selesai";
    }
};

}

document.addEventListener('layarAktif', event => {
    if (event.detail === 'decorate') {
        showDecorateScreen(document.getElementById('decorate'));
    }
});
