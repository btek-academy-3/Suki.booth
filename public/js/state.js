let state = {
    setuju: false,
    layout: "",
    frame: "",
    filter: "",
    timer: 3,
    photos: [],
    stickers: [],
    text: ""
};

function resetState() {
    state.setuju = false;
    state.layout = "";
    state.frame = "";
    state.filter = "";
    state.timer = 3;
    state.photos = [];
    state.stickers = [];
    state.text = "";
}