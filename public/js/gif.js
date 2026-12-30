import {
    GIFEncoder,
    quantize,
    applyPalette
} from "./vendor/gifenc.esm.js";

/* Membuat GIF dari kumpulan canvas */
export async function makeGif(canvases) {
    if (!Array.isArray(canvases) || canvases.length < 2) {
        throw new Error("Minimal diperlukan 2 gambar untuk membuat GIF.");
    }

    const width = 480;
    const firstCanvas = canvases[0];

    if (!firstCanvas.width || !firstCanvas.height) {
        throw new Error("Ukuran canvas tidak valid.");
    }

    const height = Math.round(
        firstCanvas.height * (width / firstCanvas.width)
    );

    const encoder = GIFEncoder();

    for (const canvas of canvases) {
        if (!canvas || !canvas.width || !canvas.height) {
            throw new Error("Ada gambar canvas yang tidak valid.");
        }

        const tempCanvas = document.createElement("canvas");
        tempCanvas.width = width;
        tempCanvas.height = height;

        const ctx = tempCanvas.getContext("2d");

        ctx.drawImage(canvas, 0, 0, width, height);

        const imageData = ctx.getImageData(
            0, 0, width, height
        );

        const palette = quantize(imageData.data, 256);
        const indexed = applyPalette(imageData.data, palette);

        encoder.writeFrame(indexed, width, height, {
            palette,
            delay: 500
        });
    }

    encoder.finish();

    return new Blob([encoder.bytes()], {
        type: "image/gif"
    });
}