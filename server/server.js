import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import QRCode from 'qrcode';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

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

const app = express();
app.use(express.json({ limit: '30mb' }));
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
      gif = '',
      layout = '',
      frameId = '',
      filter = '',
    } = req.body || {};

    const mainDecoded = decodeBase64Image(photo);
    if (!mainDecoded) {
      return res.status(400).json({ error: 'Field photo wajib berupa base64 atau data URL gambar yang valid.' });
    }

    const sessionId = `${Date.now().toString(36)}-${crypto.randomBytes(4).toString('hex')}`;
    const sessionDir = path.join(DATA_DIR, sessionId);
    fs.mkdirSync(sessionDir, { recursive: true });

    const mainFilename = `result.${mainDecoded.ext}`;
    fs.writeFileSync(path.join(sessionDir, mainFilename), mainDecoded.buffer);

    const savedPhotos = [];
    if (Array.isArray(photos)) {
      photos.forEach((item, idx) => {
        const decoded = decodeBase64Image(item);
        if (!decoded) return;
        const filename = `shot_${idx + 1}.${decoded.ext}`;
        fs.writeFileSync(path.join(sessionDir, filename), decoded.buffer);
        savedPhotos.push(`/sessions/${sessionId}/${filename}`);
      });
    }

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
    const downloadUrl = `${BASE_URL}${resultPath}`;
    const qrDataUrl = await QRCode.toDataURL(downloadUrl, { width: 320, margin: 2 });

    const metadata = {
      sessionId,
      createdAt: new Date().toISOString(),
      layout,
      frameId,
      filter,
      resultUrl: downloadUrl,
      gifUrl,
      photos: savedPhotos.map((p) => `${BASE_URL}${p}`),
    };

    fs.writeFileSync(path.join(sessionDir, 'meta.json'), JSON.stringify(metadata, null, 2));
    writeLog(`INFO POST /api/sessions: tersimpan ${sessionId}`);

    res.status(201).json({
      sessionId,
      resultUrl: downloadUrl,
      gifUrl,
      qr: qrDataUrl,
      photos: metadata.photos,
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
app.get('/', (req, res) => {
  const indexPath = path.join(PUBLIC_DIR, 'index.html');
  if (fs.existsSync(indexPath)) {
    return res.sendFile(indexPath);
  }
  res.status(200).json({
    status: 'ok',
    endpoints: ['/api/health', '/api/assets', '/api/wifi-qr', '/api/sessions'],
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