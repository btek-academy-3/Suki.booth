import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import QRCode from 'qrcode';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

// Load .env otomatis kalau ada (tanpa nambah dependency)
const ENV_FILE = path.join(ROOT_DIR, '.env');
if (typeof process.loadEnvFile === 'function' && fs.existsSync(ENV_FILE)) {
  process.loadEnvFile(ENV_FILE);
}

const PORT = Number(process.env.PORT) || 3000;
const DATA_DIR = path.resolve(ROOT_DIR, process.env.DATA_DIR || './data');
const BASE_URL = (process.env.BASE_URL || `http://localhost:${PORT}`).replace(/\/+$/, '');
const WIFI_SSID = process.env.WIFI_SSID || '';
const WIFI_PASSWORD = process.env.WIFI_PASSWORD || '';

const PUBLIC_DIR = path.join(ROOT_DIR, 'public');
const ASSETS_DIR = path.join(ROOT_DIR, 'assets');
const FRAMES_DIR = path.join(ASSETS_DIR, 'frames');
const STICKERS_DIR = path.join(ASSETS_DIR, 'stickers');
const LOG_FILE = path.join(ROOT_DIR, 'server.log');

fs.mkdirSync(DATA_DIR, { recursive: true });

function writeLog(message) {
  const line = `[${new Date().toISOString()}] ${message}\n`;
  fs.appendFile(LOG_FILE, line, (err) => {
    if (err) console.error('Gagal menulis server.log:', err.message);
  });
}

function escapeHtml(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function parseFrameFile(file) {
  const hyphenMatch = file.match(/^(.+)-(strip|grid)\.png$/i);
  if (hyphenMatch) {
    return { id: hyphenMatch[1], variant: hyphenMatch[2].toLowerCase() };
  }
  const gridMatch = file.match(/^(.+)_2\.png$/i);
  if (gridMatch) return { id: gridMatch[1], variant: 'grid' };
  const stripMatch = file.match(/^(.+)\.png$/i);
  if (stripMatch) return { id: stripMatch[1], variant: 'strip' };
  return null;
}

function decodeBase64Image(input) {
  if (typeof input !== 'string' || !input.trim()) return null;
  const match = input.match(/^data:image\/(png|jpe?g|webp|gif);base64,(.+)$/i);
  const ext = match ? match[1].toLowerCase().replace('jpeg', 'jpg') : 'png';
  const base64Data = match ? match[2] : input.trim();

  const cleaned = base64Data.replace(/\s+/g, '');
  if (!/^[A-Za-z0-9+/=]+$/.test(cleaned)) {
    return null;
  }

  const buffer = Buffer.from(cleaned, 'base64');
  if (!buffer.length) return null;
  return { buffer, ext };
}

function isValidSessionId(id) {
  return typeof id === 'string' && /^[a-zA-Z0-9_-]{6,64}$/.test(id);
}

function listFilesByPattern(dir, pattern) {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => pattern.test(f))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
}

function findSessionFiles(sessionDir) {
  const files = fs.readdirSync(sessionDir);
  const resultFile = files.find((f) => /^result\.(png|jpe?g|webp|gif)$/i.test(f)) || '';
  const gifFile = files.find((f) => /^animation\.gif$/i.test(f)) || '';

  const individualDir = path.join(sessionDir, 'individual');
  const individualFiles = listFilesByPattern(
    individualDir,
    /^shot_\d+\.(png|jpe?g|webp|gif)$/i
  ).map((f) => `/sessions/${path.basename(sessionDir)}/individual/${f}`);

  // Fallback jika sesi lama masih menyimpan shot_* langsung di root folder sesi
  const legacyShotFiles =
    individualFiles.length === 0
      ? files
          .filter((f) => /^shot_\d+\.(png|jpe?g|webp|gif)$/i.test(f))
          .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
          .map((f) => `/sessions/${path.basename(sessionDir)}/${f}`)
      : [];

  const gifFramesDir = path.join(sessionDir, 'gif-frames');
  const gifFrameFiles = listFilesByPattern(
    gifFramesDir,
    /^frame_\d+\.(png|jpe?g|webp|gif)$/i
  ).map((f) => `/sessions/${path.basename(sessionDir)}/gif-frames/${f}`);

  return {
    resultFile,
    gifFile,
    individualFiles: individualFiles.length ? individualFiles : legacyShotFiles,
    gifFrameFiles,
  };
}

const app = express();
app.use(express.json({ limit: '50mb' }));
app.use('/assets', express.static(ASSETS_DIR, { fallthrough: false }));
app.use('/sessions', express.static(DATA_DIR, { fallthrough: false }));
app.use(express.static(PUBLIC_DIR));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', port: PORT });
});

app.get('/api/assets', (req, res) => {
  try {
    const frameMap = new Map();
    if (fs.existsSync(FRAMES_DIR)) {
      const files = fs.readdirSync(FRAMES_DIR).sort();
      for (const file of files) {
        const parsed = parseFrameFile(file);
        if (!parsed) continue;
        const { id, variant } = parsed;
        if (!frameMap.has(id)) frameMap.set(id, { id, strip: null, grid: null });
        const entry = frameMap.get(id);
        if (!entry[variant] || file.includes('-')) {
          entry[variant] = `/assets/frames/${file}`;
        }
      }
    }

    const stickers = fs.existsSync(STICKERS_DIR)
      ? fs.readdirSync(STICKERS_DIR)
          .filter((file) => /\.png$/i.test(file))
          .sort()
          .map((file) => `/assets/stickers/${file}`)
      : [];

    const frames = Array.from(frameMap.values()).sort((a, b) => a.id.localeCompare(b.id));
    res.json({ frames, stickers });
  } catch (err) {
    writeLog(`ERROR GET /api/assets: ${err.message}`);
    res.status(500).json({ error: 'Gagal membaca daftar aset.' });
  }
});

app.get('/api/wifi-qr', async (req, res) => {
  try {
    if (!WIFI_SSID) return res.json({ qr: '' });
    const escapeWifi = (value) => value.replace(/([\\;,:"])/g, '\\$1');
    const authType = WIFI_PASSWORD ? 'WPA' : 'nopass';
    const wifiPayload = `WIFI:T:${authType};S:${escapeWifi(WIFI_SSID)};P:${escapeWifi(WIFI_PASSWORD)};;`;
    const qr = await QRCode.toDataURL(wifiPayload, { width: 320, margin: 2 });
    res.json({ qr });
  } catch (err) {
    writeLog(`ERROR GET /api/wifi-qr: ${err.message}`);
    res.status(500).json({ error: 'Gagal membuat QR WiFi.' });
  }
});

app.post('/api/sessions', async (req, res) => {
  try {
    const {
      photo,
      photos = [],
      individualPhotos = [],
      shots = [],
      gif = '',
      gifFrames = [],
      frames = [],
      layout = '',
      frameId = '',
      filter = '',
    } = req.body || {};

    const mainDecoded = decodeBase64Image(photo);
    if (!mainDecoded) {
      return res.status(400).json({
        error: 'Field photo wajib berupa base64 atau data URL gambar yang valid.',
      });
    }

    const sessionId = `${Date.now().toString(36)}-${crypto.randomBytes(4).toString('hex')}`;
    const sessionDir = path.join(DATA_DIR, sessionId);
    const individualDir = path.join(sessionDir, 'individual');
    const gifFramesDir = path.join(sessionDir, 'gif-frames');

    fs.mkdirSync(sessionDir, { recursive: true });
    fs.mkdirSync(individualDir, { recursive: true });
    fs.mkdirSync(gifFramesDir, { recursive: true });

    const mainFilename = `result.${mainDecoded.ext}`;
    fs.writeFileSync(path.join(sessionDir, mainFilename), mainDecoded.buffer);

    // Gabungkan sumber foto individual dari beberapa nama field yang mungkin dipakai Job F
    const rawIndividual = Array.isArray(photos) && photos.length
      ? photos
      : Array.isArray(individualPhotos) && individualPhotos.length
        ? individualPhotos
        : Array.isArray(shots)
          ? shots
          : [];

    const savedIndividualPaths = [];
    rawIndividual.forEach((item, idx) => {
      const decoded = decodeBase64Image(item);
      if (!decoded) return;
      const filename = `shot_${idx + 1}.${decoded.ext}`;
      fs.writeFileSync(path.join(individualDir, filename), decoded.buffer);
      savedIndividualPaths.push(`/sessions/${sessionId}/individual/${filename}`);
    });

    // Simpan frame GIF individual ke folder gif-frames/
    const rawGifFrames = Array.isArray(gifFrames) && gifFrames.length
      ? gifFrames
      : Array.isArray(frames)
        ? frames
        : [];

    const savedGifFramePaths = [];
    rawGifFrames.forEach((item, idx) => {
      const decoded = decodeBase64Image(item);
      if (!decoded) return;
      const filename = `frame_${idx + 1}.${decoded.ext}`;
      fs.writeFileSync(path.join(gifFramesDir, filename), decoded.buffer);
      savedGifFramePaths.push(`/sessions/${sessionId}/gif-frames/${filename}`);
    });

    let gifUrl = '';
    if (gif) {
      const gifDecoded = decodeBase64Image(gif);
      if (gifDecoded) {
        const gifFilename = 'animation.gif';
        fs.writeFileSync(path.join(sessionDir, gifFilename), gifDecoded.buffer);
        gifUrl = `${BASE_URL}/sessions/${sessionId}/${gifFilename}`;
      }
    }

    const resultPath = `/sessions/${sessionId}/${mainFilename}`;
    const resultUrl = `${BASE_URL}${resultPath}`;
    const downloadUrl = `${BASE_URL}/download/${sessionId}`;
    const qrDataUrl = await QRCode.toDataURL(downloadUrl, { width: 320, margin: 2 });

    const individualUrls = savedIndividualPaths.map((p) => `${BASE_URL}${p}`);
    const gifFrameUrls = savedGifFramePaths.map((p) => `${BASE_URL}${p}`);

    const metadata = {
      sessionId,
      createdAt: new Date().toISOString(),
      layout,
      frameId,
      filter,
      downloadUrl,
      resultUrl,
      gifUrl,
      photos: individualUrls,
      individualPhotos: individualUrls,
      gifFrames: gifFrameUrls,
    };

    fs.writeFileSync(path.join(sessionDir, 'meta.json'), JSON.stringify(metadata, null, 2));
    writeLog(
      `INFO POST /api/sessions: tersimpan ${sessionId} (individual=${individualUrls.length}, gifFrames=${gifFrameUrls.length})`
    );

    res.status(201).json({
      sessionId,
      downloadUrl,
      resultUrl,
      gifUrl,
      qr: qrDataUrl,
      photos: individualUrls,
      individualPhotos: individualUrls,
      gifFrames: gifFrameUrls,
    });
  } catch (err) {
    writeLog(`ERROR POST /api/sessions: ${err.message}`);
    res.status(500).json({ error: 'Gagal menyimpan sesi foto.' });
  }
});

app.get('/api/sessions/:id', (req, res) => {
  const { id } = req.params;
  if (!isValidSessionId(id)) {
    return res.status(400).json({ error: 'Format sessionId tidak valid.' });
  }

  const metaPath = path.join(DATA_DIR, id, 'meta.json');
  if (!fs.existsSync(metaPath)) {
    return res.status(404).json({ error: 'Sesi tidak ditemukan.' });
  }

  try {
    const raw = fs.readFileSync(metaPath, 'utf8');
    res.json(JSON.parse(raw));
  } catch (err) {
    writeLog(`ERROR GET /api/sessions/${id}: ${err.message}`);
    res.status(500).json({ error: 'Gagal membaca data sesi.' });
  }
});

app.get('/download/:id', (req, res) => {
  const { id } = req.params;
  if (!isValidSessionId(id)) {
    return res.status(400).send('ID sesi tidak valid.');
  }

  const sessionDir = path.join(DATA_DIR, id);
  const metaPath = path.join(sessionDir, 'meta.json');
  if (!fs.existsSync(metaPath)) {
    return res.status(404).send('Sesi foto tidak ditemukan.');
  }

  try {
    const { resultFile, gifFile, individualFiles, gifFrameFiles } = findSessionFiles(sessionDir);
    const photoSrc = resultFile ? `/sessions/${id}/${resultFile}` : '';
    const gifSrc = gifFile ? `/sessions/${id}/${gifFile}` : '';

    const individualHtml = individualFiles
      .map((src, i) => {
        const ext = path.extname(src) || '.png';
        return `<div class="item">
          <img src="${escapeHtml(src)}" alt="Foto individual ${i + 1}" />
          <a class="btn btn-secondary" href="${escapeHtml(src)}" download="${escapeHtml(`${id}-shot-${i + 1}${ext}`)}">Unduh Foto ${i + 1}</a>
        </div>`;
      })
      .join('');

    const gifFramesHtml = gifFrameFiles
      .map((src, i) => {
        const ext = path.extname(src) || '.png';
        return `<div class="item">
          <img src="${escapeHtml(src)}" alt="Frame GIF ${i + 1}" />
          <a class="btn btn-secondary" href="${escapeHtml(src)}" download="${escapeHtml(`${id}-frame-${i + 1}${ext}`)}">Unduh Frame ${i + 1}</a>
        </div>`;
      })
      .join('');

    res.type('html').send(`<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Unduh Foto - Suki.booth</title>
  <style>
    body { font-family: system-ui, sans-serif; background: #0d0f14; color: #f3f4f6; margin: 0; padding: 24px; text-align: center; }
    .card { max-width: 540px; margin: 0 auto; background: #161a22; border-radius: 16px; padding: 20px; }
    img { width: 100%; border-radius: 12px; margin: 12px 0; }
    .btn { display: inline-block; width: 100%; box-sizing: border-box; padding: 12px; margin-top: 8px; border-radius: 10px; background: #22d3ee; color: #091017; font-weight: 700; text-decoration: none; }
    .btn-secondary { background: #2a3140; color: #f3f4f6; font-size: 13px; padding: 10px; }
    .meta { font-size: 12px; color: #9ca3af; }
    .section { margin-top: 24px; text-align: left; }
    .section h3 { font-size: 15px; margin-bottom: 10px; color: #e5e7eb; }
    .grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
    .item { background: #1d2330; padding: 8px; border-radius: 12px; }
    .item img { margin: 0 0 6px 0; aspect-ratio: 4/3; object-fit: cover; }
  </style>
</head>
<body>
  <div class="card">
    <h2>Hasil Photobooth</h2>
    <p class="meta">Sesi: ${escapeHtml(id)}</p>
    ${photoSrc ? `<img src="${escapeHtml(photoSrc)}" alt="Hasil foto" />` : '<p>File foto belum tersedia.</p>'}
    ${photoSrc ? `<a class="btn" href="${escapeHtml(photoSrc)}" download="${escapeHtml(`${id}-${resultFile}`)}">Unduh Foto Utama</a>` : ''}
    ${gifSrc ? `<img src="${escapeHtml(gifSrc)}" alt="GIF Photobooth" /><a class="btn" href="${escapeHtml(gifSrc)}" download="${escapeHtml(`${id}-animation.gif`)}">Unduh GIF</a>` : ''}

    ${
      individualFiles.length
        ? `<div class="section">
            <h3>Foto Individual (${individualFiles.length})</h3>
            <div class="grid">${individualHtml}</div>
          </div>`
        : ''
    }

    ${
      gifFrameFiles.length
        ? `<div class="section">
            <h3>Frame GIF (${gifFrameFiles.length})</h3>
            <div class="grid">${gifFramesHtml}</div>
          </div>`
        : ''
    }
  </div>
</body>
</html>`);
  } catch (err) {
    writeLog(`ERROR GET /download/${id}: ${err.message}`);
    res.status(500).send('Gagal memuat halaman unduhan.');
  }
});

app.get('/', (req, res) => {
  const indexPath = path.join(PUBLIC_DIR, 'index.html');
  if (fs.existsSync(indexPath)) {
    return res.sendFile(indexPath);
  }
  res.status(200).json({
    status: 'ok',
    endpoints: ['/api/health', '/api/assets', '/api/wifi-qr', '/api/sessions', '/download/:id'],
  });
});

app.use((err, req, res, next) => {
  const status = err.status || (err.code === 'ENOENT' ? 404 : 500);
  writeLog(`ERROR ${req.method} ${req.originalUrl}: ${err.message}`);
  res.status(status).json({
    error: status === 404 ? 'Aset atau sesi tidak ditemukan.' : 'Terjadi kesalahan server.',
  });
});

app.listen(PORT, '0.0.0.0', () => {
  const msg = `Server berjalan di http://localhost:${PORT} (BASE_URL: ${BASE_URL})`;
  console.log(msg);
  writeLog(msg);
});