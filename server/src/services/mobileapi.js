const fs = require('fs');
const path = require('path');

const CACHE = process.env.HH_CACHE_DIR || path.join(__dirname, '..', '..', 'data', 'cache');
const base = () => (process.env.MOBILEAPI_BASE || 'https://api.mobileapi.dev').replace(/\/$/, '');
const galleryLimit = () => Math.max(0, Number(process.env.MOBILEAPI_GALLERY ?? 3) || 0);
const NOT_FOUND_TTL = 24 * 3600 * 1000;
const inflight = new Map();
let pausedUntil = 0;

class ApiError extends Error {
  constructor(code, message) { super(message); this.code = code; }
}

async function request(url) {
  if (Date.now() < pausedUntil) throw new ApiError('limit', 'Đã chạm giới hạn lượt gọi');
  const target = new URL(url, base() + '/');
  const headers = target.origin === new URL(base()).origin
    ? { Authorization: `Token ${process.env.MOBILEAPI_KEY}` } : {};
  const res = await fetch(target, { headers, signal: AbortSignal.timeout(12000) });
  if (res.status === 429) {
    pausedUntil = Date.now() + 60000;
    throw new ApiError('limit', 'Đã chạm giới hạn lượt gọi');
  }
  if (res.status === 401 || res.status === 403) throw new ApiError('auth', 'Khóa API không hợp lệ hoặc không đủ quyền');
  if (!res.ok) throw new ApiError('http', `MobileAPI trả về mã ${res.status}`);
  return res;
}

const BRANDS = /\b(apple|samsung|xiaomi|oppo|vivo|google|realme|asus|dell|hp|lenovo|acer|msi|garmin|huawei|amazfit)\b/g;
const normalize = s => String(s || '').toLowerCase().replace(/\+/g, ' plus ')
  .replace(/\b(5g|4g|gps|\d+\s?mm|\d+\s?(gb|tb))\b/g, ' ').replace(BRANDS, ' ').replace(/[^a-z0-9]/g, '');

function pick(body, wanted) {
  const rows = Array.isArray(body) ? body : body?.results || body?.devices || (body?.id ? [body] : []);
  return rows.find(d => normalize(d.name) === normalize(wanted)) || null;
}

async function findDevice(p) {
  if (p.mobileApiId) return (await request(`devices/${p.mobileApiId}/`)).json();
  const q = new URLSearchParams({ name: p.apiName || p.name, limit: '10' });
  return pick(await (await request(`devices/search/?${q}`)).json(), p.apiName || p.name);
}

const text = v => (typeof v === 'string' || typeof v === 'number') ? String(v).trim() : '';

function specsOf(d) {
  const rows = {
    'Màn hình': [d.display?.size, d.display?.type].map(text).filter(Boolean).join(', '),
    'Độ phân giải': text(d.display?.resolution) || text(d.screen_resolution),
    'Chip': text(d.platform?.chipset) || text(d.hardware),
    'CPU': text(d.platform?.cpu),
    'Đồ họa': text(d.platform?.gpu),
    'Hệ điều hành': text(d.platform?.os),
    'Bộ nhớ': text(d.memory?.internal) || text(d.storage),
    'Camera sau': text(d.main_camera?.modules) || text(d.camera),
    'Camera trước': text(d.selfie_camera?.modules),
    'Pin': text(d.battery_capacity) || text(d.battery?.type),
    'Sạc': text(d.battery?.charging),
    'Wi-Fi': text(d.comms?.wlan),
    'Bluetooth': text(d.comms?.bluetooth),
    'Kích thước': text(d.body?.dimensions),
    'Trọng lượng': text(d.body?.weight) || text(d.weight),
    'Màu sắc': text(d.colors),
    'Ngày ra mắt': text(d.release_date),
  };
  return Object.fromEntries(Object.entries(rows).filter(([, v]) => v));
}

function fromBase64(b64) {
  if (!b64) return null;
  if (b64.startsWith('data:image/')) return b64;
  const mime = b64.startsWith('/9j') ? 'jpeg' : b64.startsWith('UklGR') ? 'webp' : 'png';
  return `data:image/${mime};base64,${b64}`;
}

function sniff(b) {
  const head = b.subarray(0, 12).toString('latin1');
  if (head.startsWith('\x89PNG')) return 'png';
  if (head.startsWith('\xff\xd8\xff')) return 'jpeg';
  if (head.startsWith('RIFF') && head.endsWith('WEBP')) return 'webp';
  if (head.startsWith('GIF8')) return 'gif';
  return null;
}

async function download(url) {
  const res = await request(url);
  const bytes = Buffer.from(await res.arrayBuffer());
  const type = sniff(bytes);
  if (!type) throw new ApiError('http', 'Tệp trả về không phải ảnh');
  return `data:image/${type};base64,${bytes.toString('base64')}`;
}

async function imagesOf(d) {
  const out = [];
  const main = fromBase64(d.image_b64);
  if (main) out.push(main);
  let complete = true;
  const want = galleryLimit() - out.length;
  if (want > 0) {
    try {
      const body = await (await request(`devices/${d.id}/images/?limit=${want}`)).json();
      const rows = Array.isArray(body) ? body : body?.results || body?.images || [];
      for (const img of rows.slice(0, want)) if (img.image_url) out.push(await download(img.image_url));
      if (!out.length && d.image_url) out.push(await download(d.image_url));
    } catch (e) {
      complete = e.code === 'http';
      console.warn(`Ảnh của thiết bị ${d.id}: ${e.message}`);
    }
  }
  return { images: out, complete };
}

async function fetchProduct(p, file) {
  const device = await findDevice(p);
  if (!device) {
    fs.writeFileSync(file, JSON.stringify({ notFound: Date.now() }));
    return null;
  }
  const { images, complete } = await imagesOf(device);
  const data = { deviceId: device.id, deviceName: device.name, specs: specsOf(device), images };
  if (complete) fs.writeFileSync(file, JSON.stringify(data));
  return data;
}

async function lookup(p) {
  if (p.category === 'earphone' && !p.mobileApiId) return { status: 'unsupported' };
  fs.mkdirSync(CACHE, { recursive: true });
  const file = path.join(CACHE, `${p.id}-${p.mobileApiId || normalize(p.apiName || p.name)}.json`);
  try {
    const saved = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (!saved.notFound) return { data: saved, status: 'ok' };
    if (Date.now() - saved.notFound < NOT_FOUND_TTL) return { status: 'not-found' };
  } catch {}
  if (!process.env.MOBILEAPI_KEY) return { status: 'no-key' };
  if (!inflight.has(file)) inflight.set(file, fetchProduct(p, file).finally(() => inflight.delete(file)));
  try {
    const data = await inflight.get(file);
    return data ? { data, status: 'ok' } : { status: 'not-found' };
  } catch (e) {
    console.warn(`MobileAPI [${p.name}]: ${e.message}`);
    return { status: ['limit', 'auth'].includes(e.code) ? e.code : 'error' };
  }
}

module.exports = { lookup, normalize };
