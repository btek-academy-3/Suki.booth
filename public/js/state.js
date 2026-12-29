export let state = {
    setuju: false,
    layoutId: "strip4",
    frameId: "",
    filterId: "asli",
    timer: 3,
    mirror: true,
    photos: [],
    stickers: [],
    text: ""
};

export function resetState() {
    state.setuju = false;
    state.layoutId = "strip4";
    state.frameId = "";
    state.filterId = "asli";
    state.timer = 3;
    state.mirror = true;
    state.photos = [];
    state.stickers = [];
    state.text = "";
}