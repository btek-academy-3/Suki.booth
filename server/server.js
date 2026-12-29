import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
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

const app = express();
app.use(express.json({ limit: '30mb' }));
app.use('/assets', express.static(ASSETS_DIR, { fallthrough: false }));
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

app.get('/', (req, res) => {
  const indexPath = path.join(PUBLIC_DIR, 'index.html');
  if (fs.existsSync(indexPath)) {
    return res.sendFile(indexPath);
  }
  res.status(200).json({
    status: 'ok',
    endpoints: ['/api/health', '/api/assets', '/api/wifi-qr'],
  });
});

app.use((err, req, res, next) => {
  const status = err.status || (err.code === 'ENOENT' ? 404 : 500);
  writeLog(`ERROR ${req.method} ${req.originalUrl}: ${err.message}`);
  res.status(status).json({ error: status === 404 ? 'Aset tidak ditemukan.' : 'Terjadi kesalahan server.' });
});

app.listen(PORT, '0.0.0.0', () => {
  const msg = `Server berjalan di http://localhost:${PORT} (BASE_URL: ${BASE_URL})`;
  console.log(msg);
  writeLog(msg);
});