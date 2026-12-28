function awal() {
    return { consent: false, layout: null, frame: null, filter: null,
            timer: null, photos: [], stickers: [], text: '' };
}

export const state = awal();

export function resetState() {
    Object.assign(state, awal());
}