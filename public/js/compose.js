export const FILTERS = {
  asli: 'none',
  bw: 'grayscale(1)',
  sepia: 'sepia(0.8)',
  hangat: 'sepia(0.3) saturate(1.4)',
  dingin: 'hue-rotate(15deg) saturate(0.9) brightness(1.05)'
};

export const LAYOUTS = {
  strip3: {
    width: 600,
    height: 1800,
    textArea: { y: 1530, maxChars: 30 }
  },

  strip4: {
    width: 600,
    height: 1800,
    textArea: { y: 1530, maxChars: 30 }
  },

  grid: {
    width: 1200,
    height: 1800,
    textArea: { y: 1530, maxChars: 30 }
  }
};

export const FRAME_CONFIG = {
  strip3: {
    f3: [
      { x: 117, y: 93, w: 335, h: 335 },
      { x: 117, y: 574, w: 336, h: 335 },
      { x: 117, y: 1031, w: 336, h: 335 }
    ],

    f5: [
      { x: 52, y: 94, w: 496, h: 408 },
      { x: 52, y: 584, w: 496, h: 407 },
      { x: 52, y: 1074, w: 496, h: 407 }
    ],

    f6: [
      { x: 82, y: 85, w: 436, h: 437 },
      { x: 82, y: 558, w: 436, h: 437 },
      { x: 82, y: 1032, w: 436, h: 436 }
    ]
  },

  strip4: {
    f1: [
      { x: 54, y: 54, w: 492, h: 323 },
      { x: 54, y: 409, w: 492, h: 323 },
      { x: 54, y: 763, w: 492, h: 323 },
      { x: 54, y: 1118, w: 492, h: 323 }
    ],

    f2: [
      { x: 42, y: 22, w: 526, h: 411 },
      { x: 41, y: 470, w: 527, h: 410 },
      { x: 39, y: 915, w: 526, h: 409 },
      { x: 37, y: 1363, w: 525, h: 410 }
    ],

    f4: [
      { x: 36, y: 209, w: 528, h: 340 },
      { x: 36, y: 586, w: 528, h: 340 },
      { x: 36, y: 963, w: 528, h: 340 },
      { x: 36, y: 1341, w: 528, h: 340 }
    ]
  },

  grid: {
    f1: [
      { x: 197, y: 0, w: 445, h: 558 },
      { x: 575, y: 394, w: 434, h: 585 },
      { x: 197, y: 833, w: 418, h: 575 },
      { x: 578, y: 1265, w: 427, h: 535 }
    ],

    f2: [
      { x: 62, y: 210, w: 524, h: 523 },
      { x: 629, y: 471, w: 522, h: 523 },
      { x: 63, y: 864, w: 523, h: 523 },
      { x: 629, y: 1089, w: 522, h: 523 }
    ],

    f3: [
      { x: 114, y: 572, w: 432, h: 345 },
      { x: 654, y: 572, w: 432, h: 345 },
      { x: 114, y: 1045, w: 435, h: 346 },
      { x: 660, y: 1049, w: 433, h: 345 }
    ],

    f4: [
      { x: 81, y: 119, w: 481, h: 570 },
      { x: 647, y: 119, w: 480, h: 570 },
      { x: 81, y: 774, w: 481, h: 569 },
      { x: 647, y: 774, w: 480, h: 569 }
    ],

    f5: [
      { x: 27, y: 328, w: 560, h: 422 },
      { x: 612, y: 539, w: 561, h: 422 },
      { x: 27, y: 856, w: 559, h: 423 },
      { x: 614, y: 1068, w: 559, h: 422 }
    ],

    f6: [
      { x: 71, y: 87, w: 508, h: 717 },
      { x: 618, y: 87, w: 508, h: 717 },
      { x: 71, y: 843, w: 508, h: 717 },
      { x: 618, y: 843, w: 508, h: 717 }
    ]
  }
};

const FRAME_FILES = {
  strip3: {
    f3: 'f3.png',
    f5: 'f5.png',
    f6: 'f6.png'
  },

  strip4: {
    f1: 'f1.png',
    f2: 'f2.png',
    f4: 'f4.png'
  },

  grid: {
    f1: 'f1_2.png',
    f2: 'f2_2.png',
    f3: 'f3_2.png',
    f4: 'f4_2.png',
    f5: 'f5_2.png',
    f6: 'f6_2.png'
  }
};

const imageCache = new Map();

function loadImage(src) {
  if (!src) return Promise.resolve(null);

  if (imageCache.has(src)) {
    return imageCache.get(src);
  }

  const promise = new Promise(resolve => {
    const img = new Image();

    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });

  imageCache.set(src, promise);

  return promise;
}

function getFilterCss(filterId, filtersMap = FILTERS) {
  const filter = filtersMap?.[filterId];

  if (!filter) return 'none';

  return typeof filter === 'string'
    ? filter
    : filter.css || 'none';
}

// Frame strip ada yang 3 kotak dan 4 kotak, jadi cari di kedua daftar
function kelompok(layoutId, frameId) {
  if (layoutId === 'grid') return 'grid';
  return FRAME_CONFIG.strip3[frameId] ? 'strip3' : 'strip4';
}

export function getAvailableFrames(layoutId) {
  return Object.keys(FRAME_CONFIG[layoutId] || {});
}

export function getFrameFile(layoutId, frameId) {
  return FRAME_FILES[kelompok(layoutId, frameId)]?.[frameId] || null;
}

export function getFrameUrl(layoutId, frameId) {
  const filename = getFrameFile(layoutId, frameId);

  if (!filename) return null;

  return `/assets/frames/${filename}`;
}

export function getSlotsForState(currentState = {}) {
  const { layoutId, frameId } = currentState;

  const slots = FRAME_CONFIG[kelompok(layoutId, frameId)]?.[frameId];

  if (!slots) {
    throw new Error(
      `Frame ${frameId} tidak tersedia untuk layout ${layoutId}.`
    );
  }

  return slots;
}

export function drawCenterCrop(ctx, source, dx, dy, dw, dh) {
  if (!source) return;

  const sw =
    source.videoWidth ||
    source.naturalWidth ||
    source.width;

  const sh =
    source.videoHeight ||
    source.naturalHeight ||
    source.height;

  if (!sw || !sh || !dw || !dh) return;

  const targetRatio = dw / dh;
  const sourceRatio = sw / sh;

  let sx = 0;
  let sy = 0;
  let sWidth = sw;
  let sHeight = sh;

  if (sourceRatio > targetRatio) {
    sWidth = sh * targetRatio;
    sx = (sw - sWidth) / 2;
  } else {
    sHeight = sw / targetRatio;
    sy = (sh - sHeight) / 2;
  }

  ctx.drawImage(
    source,
    sx,
    sy,
    sWidth,
    sHeight,
    dx,
    dy,
    dw,
    dh
  );
}

export function exportPhotos(
  currentState = {},
  filtersMap = FILTERS,
  slotsOverride = null
) {
  const slots = Array.isArray(slotsOverride)
    ? slotsOverride
    : getSlotsForState(currentState);

  const photos = Array.isArray(currentState.photos)
    ? currentState.photos
    : [];

  const filterCss = getFilterCss(
    currentState.filterId,
    filtersMap
  );

  return slots.map((slot, index) => {
    const canvas = document.createElement('canvas');

    canvas.width = slot.w;
    canvas.height = slot.h;

    const ctx = canvas.getContext('2d');

    if (!ctx) return canvas;

    if (photos[index]) {
      ctx.save();
      ctx.filter = filterCss;

      drawCenterCrop(
        ctx,
        photos[index],
        0,
        0,
        slot.w,
        slot.h
      );

      ctx.restore();
    }

    return canvas;
  });
}

async function drawStickers(ctx, stickers = []) {
  for (const sticker of stickers) {
    if (!sticker) continue;

    const image = sticker.img ||
      (sticker.src ? await loadImage(sticker.src) : null);

    if (!image) continue;

    ctx.drawImage(
      image,
      sticker.x ?? 0,
      sticker.y ?? 0,
      sticker.w ?? 300,
      sticker.h ?? 300
    );
  }
}

function drawText(ctx, currentState, layout, options = {}) {
  const value = (currentState.text || '')
    .trim()
    .slice(0, layout.textArea.maxChars);

  if (!value) return;

  ctx.save();

  ctx.filter = 'none';
  ctx.fillStyle = options.textColor || '#1f2937';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const centerX = layout.width / 2;

  const centerY =
    layout.textArea.y +
    (layout.height - layout.textArea.y) / 2;

  const maxWidth = layout.width - 60;

  const fontSize = options.fontSize || 36;
  const fontWeight = options.fontWeight || 600;
  const fontFamily = options.fontFamily || 'sans-serif';

  let currentFontSize = fontSize;

  ctx.font = `${fontWeight} ${currentFontSize}px ${fontFamily}`;

  while (
    ctx.measureText(value).width > maxWidth &&
    currentFontSize > 12
  ) {
    currentFontSize -= 1;

    ctx.font = `${fontWeight} ${currentFontSize}px ${fontFamily}`;
  }

  ctx.fillText(
    value,
    centerX,
    centerY,
    maxWidth
  );

  ctx.restore();
}

export async function compose(currentState = {}, options = {}) {
  const layout = LAYOUTS[currentState.layoutId];

  if (!layout) {
    throw new Error(
      `Layout tidak ditemukan: ${currentState.layoutId}`
    );
  }

  const slots = getSlotsForState(currentState);

  const canvas = document.createElement('canvas');

  canvas.width = layout.width;
  canvas.height = layout.height;

  const ctx = canvas.getContext('2d');

  if (!ctx) {
    throw new Error('Canvas context tidak dapat dibuat.');
  }

  ctx.fillStyle = options.background || '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const photos = Array.isArray(currentState.photos)
    ? currentState.photos
    : [];

  const filterCss = getFilterCss(
    currentState.filterId,
    options.filters || FILTERS
  );

  slots.forEach((slot, index) => {
    const photo = photos[index];

    if (!photo) return;

    ctx.save();
    ctx.filter = filterCss;

    drawCenterCrop(
      ctx,
      photo,
      slot.x,
      slot.y,
      slot.w,
      slot.h
    );

    ctx.restore();
  });

  const frameUrl = options.frameSrc ||
    getFrameUrl(
      currentState.layoutId,
      currentState.frameId
    );

  if (!frameUrl) {
    throw new Error(
      `Frame tidak tersedia: ${currentState.frameId}`
    );
  }

  const frameImg = await loadImage(frameUrl);

  if (!frameImg) {
    throw new Error(`Frame gagal dimuat: ${frameUrl}`);
  }

  ctx.drawImage(
    frameImg,
    0,
    0,
    canvas.width,
    canvas.height
  );

  await drawStickers(
    ctx,
    options.stickers || currentState.stickers || []
  );

  drawText(ctx, currentState, layout, options);

  return canvas;
}

export function createTestPhotos(
  total = 3,
  width = 1280,
  height = 960
) {
  const colors = [
    '#fca5a5',
    '#93c5fd',
    '#86efac',
    '#fde68a'
  ];

  return Array.from({ length: total }, (_, index) => {
    const canvas = document.createElement('canvas');

    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext('2d');

    if (!ctx) return canvas;

    ctx.fillStyle = colors[index % colors.length];
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = '#1f2937';
    ctx.font = 'bold 70px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.fillText(
      `FOTO ${index + 1}`,
      width / 2,
      height / 2
    );

    return canvas;
  });
}