import { GIFEncoder, quantize, applyPalette } from "gifenc";

/* Membuat GIF dari kumpulan canvas */
export async function makeGif(canvases) {
    if (!canvases || canvases.length === 0) {
        throw new Error("Canvas untuk membuat GIF tidak tersedia.");
    }

    const encoder = GIFEncoder();

    for (const canvas of canvases) {
        const width = 480;
        const height = Math.round(
            canvas.height * (width / canvas.width)
        );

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