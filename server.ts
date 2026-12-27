import express from 'express';
import type { Request, Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

const DATA_DIR = path.resolve(__dirname, 'data');
const GIFTS_DIR = path.join(DATA_DIR, 'gifts');
const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');

fs.mkdirSync(GIFTS_DIR, { recursive: true });
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

const ALLOWED_MEDIA: Record<string, { ext: string; kind: 'image' | 'audio'; maxBytes: number }> = {
  'image/jpeg': { ext: 'jpg', kind: 'image', maxBytes: 5 * 1024 * 1024 },
  'image/png': { ext: 'png', kind: 'image', maxBytes: 5 * 1024 * 1024 },
  'image/webp': { ext: 'webp', kind: 'image', maxBytes: 5 * 1024 * 1024 },
  'image/gif': { ext: 'gif', kind: 'image', maxBytes: 5 * 1024 * 1024 },
  'audio/mpeg': { ext: 'mp3', kind: 'audio', maxBytes: 10 * 1024 * 1024 },
  'audio/wav': { ext: 'wav', kind: 'audio', maxBytes: 10 * 1024 * 1024 },
  'audio/ogg': { ext: 'ogg', kind: 'audio', maxBytes: 10 * 1024 * 1024 },
  'audio/mp4': { ext: 'm4a', kind: 'audio', maxBytes: 10 * 1024 * 1024 },
  'audio/x-m4a': { ext: 'm4a', kind: 'audio', maxBytes: 10 * 1024 * 1024 },
  'audio/webm': { ext: 'webm', kind: 'audio', maxBytes: 10 * 1024 * 1024 },
};

const MIME_ALIASES: Record<string, string> = {
  'image/jpg': 'image/jpeg',
  'audio/mp3': 'audio/mpeg',
  'audio/x-wav': 'audio/wav',
};

const EXT_TO_MIME: Record<string, string> = {
  jpg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  gif: 'image/gif',
  mp3: 'audio/mpeg',
  wav: 'audio/wav',
  ogg: 'audio/ogg',
  m4a: 'audio/mp4',
  webm: 'audio/webm',
};

const SAFE_GIFT_ID_RE = /^[A-Za-z0-9_-]{12,32}$/;
const SAFE_EDIT_TOKEN_RE = /^[A-Za-z0-9_-]{32,128}$/;
const SAFE_FILE_RE = /^[A-Za-z0-9_-]{16,48}\.(jpg|png|webp|gif|mp3|wav|ogg|m4a|webm)$/;
const FORBIDDEN_KEYS = new Set([
  'edit_token_hash',
  'editTokenHash',
  'editToken',
  'edit_token',
  '__proto__',
  'constructor',
  'prototype',
]);

function generateGiftId(): string {
  return crypto.randomBytes(12).toString('base64url');
}

function generateEditToken(): string {
  return crypto.randomBytes(32).toString('base64url');
}

const LOCAL_UPLOAD_SIGN_SECRET = process.env.TOKEN_PEPPER || crypto.randomBytes(32).toString('hex');

function hashEditToken(token: string): string {
  const pepper = process.env.TOKEN_PEPPER || '';
  if (pepper) {
    return crypto.createHmac('sha256', pepper).update(token).digest('hex');
  }
  return crypto.createHash('sha256').update(`atelier-edit-v1:${token}`).digest('hex');
}

function signDirectUpload(giftId: string, filename: string, mime: string, maxBytes: number, exp: number): string {
  const data = `${giftId}:${filename}:${mime}:${maxBytes}:${exp}`;
  return crypto.createHmac('sha256', LOCAL_UPLOAD_SIGN_SECRET).update(data).digest('base64url');
}

function verifyDirectUploadSig(
  giftId: string,
  filename: string,
  mime: string,
  maxBytes: number,
  exp: number,
  sig: string
): boolean {
  if (!sig || !Number.isFinite(exp) || Date.now() > exp) return false;
  const expected = signDirectUpload(giftId, filename, mime, maxBytes, exp);
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function verifyEditToken(provided: string, storedHashHex: string): boolean {
  if (!SAFE_EDIT_TOKEN_RE.test(provided) || !/^[a-f0-9]{64}$/.test(storedHashHex)) {
    return false;
  }
  const computed = hashEditToken(provided);
  const a = Buffer.from(computed, 'hex');
  const b = Buffer.from(storedHashHex, 'hex');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function matchesMagicBytes(mime: string, buf: Buffer): boolean {
  if (buf.length < 12) return false;
  switch (mime) {
    case 'image/jpeg':
      return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
    case 'image/png':
      return (
        buf[0] === 0x89 &&
        buf[1] === 0x50 &&
        buf[2] === 0x4e &&
        buf[3] === 0x47 &&
        buf[4] === 0x0d &&
        buf[5] === 0x0a &&
        buf[6] === 0x1a &&
        buf[7] === 0x0a
      );
    case 'image/gif': {
      const hdr = buf.subarray(0, 6).toString('ascii');
      return hdr === 'GIF87a' || hdr === 'GIF89a';
    }
    case 'image/webp':
      return buf.subarray(0, 4).toString('ascii') === 'RIFF' && buf.subarray(8, 12).toString('ascii') === 'WEBP';
    case 'audio/wav':
      return buf.subarray(0, 4).toString('ascii') === 'RIFF' && buf.subarray(8, 12).toString('ascii') === 'WAVE';
    case 'audio/ogg':
      return buf.subarray(0, 4).toString('ascii') === 'OggS';
    case 'audio/mpeg':
      return buf.subarray(0, 3).toString('ascii') === 'ID3' || (buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0);
    case 'audio/mp4':
    case 'audio/x-m4a':
      return buf.subarray(4, 8).toString('ascii') === 'ftyp';
    case 'audio/webm':
      return buf[0] === 0x1a && buf[1] === 0x45 && buf[2] === 0xdf && buf[3] === 0xa3;
    default:
      return false;
  }
}

function stripForbiddenDeep(value: unknown, depth = 0): unknown {
  if (depth > 8) return null;
  if (value === null || typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
    return value;
  }
  if (Array.isArray(value)) {
    return value.slice(0, 120).map((item) => stripForbiddenDeep(item, depth + 1));
  }
  if (typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (FORBIDDEN_KEYS.has(k)) continue;
      out[k] = stripForbiddenDeep(v, depth + 1);
    }
    return out;
  }
  return null;
}

function resolveGiftPath(id: string): string | null {
  if (!SAFE_GIFT_ID_RE.test(id)) return null;
  const candidate = path.resolve(GIFTS_DIR, `${id}.json`);
  if (!candidate.startsWith(GIFTS_DIR + path.sep)) return null;
  return candidate;
}

function resolveGiftMediaDir(id: string): string | null {
  if (!SAFE_GIFT_ID_RE.test(id)) return null;
  const candidate = path.resolve(UPLOADS_DIR, id);
  if (!candidate.startsWith(UPLOADS_DIR + path.sep)) return null;
  return candidate;
}

function isOwnedLocalPath(storagePath: string, giftId: string): boolean {
  const prefix = `gifts/${giftId}/`;
  if (!storagePath.startsWith(prefix) || storagePath.includes('..')) return false;
  const file = storagePath.slice(prefix.length);
  return SAFE_FILE_RE.test(file);
}

function isSafeStaticOrRemoteUrl(url: string): boolean {
  return url.startsWith('/assets/aistudio/') || url.startsWith('https://');
}

function sanitizeGiftPayload(rawGift: Record<string, unknown>, giftId: string): Record<string, unknown> {
  const cleaned = stripForbiddenDeep(rawGift) as Record<string, unknown>;
  const gallery = (cleaned.gallery && typeof cleaned.gallery === 'object' ? cleaned.gallery : { photos: [] }) as Record<string, unknown>;
  const photos = Array.isArray(gallery.photos)
    ? gallery.photos.slice(0, 15).map((item) => {
        const photo = (item && typeof item === 'object' ? item : {}) as Record<string, unknown>;
        const sp = typeof photo.storagePath === 'string' ? photo.storagePath : '';
        if (sp && isOwnedLocalPath(sp, giftId)) {
          const filename = sp.slice(`gifts/${giftId}/`.length);
          return { ...photo, storagePath: sp, url: `/uploads/${giftId}/${filename}` };
        }
        const safeUrl = typeof photo.url === 'string' && isSafeStaticOrRemoteUrl(photo.url) ? photo.url : '';
        return { ...photo, storagePath: undefined, url: safeUrl };
      })
    : [];

  const music = (cleaned.music && typeof cleaned.music === 'object' ? cleaned.music : {}) as Record<string, unknown>;
  const musicSp = typeof music.storagePath === 'string' ? music.storagePath : '';
  const sanitizedMusic =
    musicSp && isOwnedLocalPath(musicSp, giftId)
      ? { ...music, storagePath: musicSp, audioUrl: `/uploads/${giftId}/${musicSp.slice(`gifts/${giftId}/`.length)}` }
      : {
          ...music,
          storagePath: undefined,
          audioUrl: typeof music.audioUrl === 'string' && isSafeStaticOrRemoteUrl(music.audioUrl) ? music.audioUrl : null,
        };

  const letter = (cleaned.letter && typeof cleaned.letter === 'object' ? cleaned.letter : {}) as Record<string, unknown>;
  const sigSp = typeof letter.signatureStoragePath === 'string' ? letter.signatureStoragePath : '';
  const sigInline =
    typeof letter.signatureDataUrl === 'string' &&
    letter.signatureDataUrl.startsWith('data:image/png;base64,') &&
    letter.signatureDataUrl.length <= 120_000
      ? letter.signatureDataUrl
      : null;
  const closingText =
    typeof letter.closingText === 'string'
      ? letter.closingText.trim().slice(0, 120)
      : undefined;
  const baseLetter =
    closingText !== undefined ? { ...letter, closingText } : { ...letter };
  const sanitizedLetter =
    sigSp && isOwnedLocalPath(sigSp, giftId)
      ? { ...baseLetter, signatureStoragePath: sigSp, signatureDataUrl: `/uploads/${giftId}/${sigSp.slice(`gifts/${giftId}/`.length)}` }
      : { ...baseLetter, signatureStoragePath: undefined, signatureDataUrl: sigInline };

  return {
    ...cleaned,
    id: giftId,
    gallery: { ...gallery, photos },
    music: sanitizedMusic,
    letter: sanitizedLetter,
  };
}

interface StoredGiftRecord {
  id: string;
  createdAt: string;
  updatedAt: string;
  editTokenHash: string;
  gift: Record<string, unknown>;
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.use(express.json({ limit: '16mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json({ ok: true, service: 'the-little-gift-atelier' });
  });

  // Serve gift-scoped uploads safely (no directory listing, strict confinement)
  app.get('/uploads/:giftId/:filename', (req: Request, res: Response) => {
    const giftId = String(req.params.giftId || '');
    const filename = String(req.params.filename || '');
    if (!SAFE_GIFT_ID_RE.test(giftId) || !SAFE_FILE_RE.test(filename)) {
      res.status(400).json({ error: 'Invalid media path.' });
      return;
    }
    const mediaDir = resolveGiftMediaDir(giftId);
    if (!mediaDir) {
      res.status(400).json({ error: 'Invalid media path.' });
      return;
    }
    const filePath = path.resolve(mediaDir, filename);
    if (!filePath.startsWith(mediaDir + path.sep) || !fs.existsSync(filePath)) {
      res.status(404).json({ error: 'Media not found.' });
      return;
    }
    const ext = filename.split('.').pop() || '';
    res.setHeader('Content-Type', EXT_TO_MIME[ext] || 'application/octet-stream');
    res.setHeader('Cache-Control', 'private, max-age=3600');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.sendFile(filePath);
  });

  // Create a new gift (no login required) — returns CSPRNG id & one-time editToken
  app.post('/api/gifts', (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      const body = req.body as { gift?: unknown };
      const rawGift = body?.gift as Record<string, unknown> | undefined;
      if (!rawGift || typeof rawGift !== 'object' || Array.isArray(rawGift)) {
        res.status(400).json({ error: 'Missing gift configuration.' });
        return;
      }

      let id = generateGiftId();
      let filePath = resolveGiftPath(id);
      if (!filePath) {
        res.status(500).json({ error: 'Could not allocate gift ID.' });
        return;
      }
      while (fs.existsSync(filePath)) {
        id = generateGiftId();
        filePath = resolveGiftPath(id);
        if (!filePath) return;
      }

      const editToken = generateEditToken();
      const now = new Date().toISOString();
      const sanitized = sanitizeGiftPayload(rawGift, id);

      if (Buffer.byteLength(JSON.stringify(sanitized), 'utf8') > 1_200_000) {
        res.status(413).json({ error: 'Gift configuration exceeds maximum allowed size.' });
        return;
      }

      const record: StoredGiftRecord = {
        id,
        createdAt: now,
        updatedAt: now,
        editTokenHash: hashEditToken(editToken),
        gift: { ...sanitized, id, createdAt: now, updatedAt: now },
      };

      fs.writeFileSync(filePath, JSON.stringify(record, null, 2), 'utf8');
      res.status(201).json({ id, editToken, createdAt: now, path: `/gift/${id}` });
    } catch (error) {
      console.error('Create gift error:', error);
      res.status(500).json({ error: 'Unable to publish gift right now.' });
    }
  });

  // Issue a short-lived signed direct upload URL (mirrors Netlify + Supabase Storage flow)
  app.post('/api/gifts/:id/media/upload-url', (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      const id = String(req.params.id || '');
      const filePath = resolveGiftPath(id);
      if (!filePath || !fs.existsSync(filePath)) {
        res.status(404).json({ error: 'Gift not found.' });
        return;
      }
      const tokenHeader = String(req.headers['x-edit-token'] || '');
      const existing = JSON.parse(fs.readFileSync(filePath, 'utf8')) as StoredGiftRecord;
      if (!verifyEditToken(tokenHeader, existing.editTokenHash)) {
        res.status(403).json({ error: 'Invalid edit token for this gift.' });
        return;
      }
      const body = req.body as { mimeType?: unknown; byteSize?: unknown; mediaKind?: unknown };
      const rawMime = typeof body.mimeType === 'string' ? body.mimeType.trim().toLowerCase() : '';
      const mime = MIME_ALIASES[rawMime] || rawMime;
      const spec = ALLOWED_MEDIA[mime];
      if (!spec) {
        res.status(415).json({ error: `Unsupported file type: ${rawMime || 'unknown'}` });
        return;
      }
      const mediaKind = body.mediaKind === 'audio' || body.mediaKind === 'signature' ? body.mediaKind : 'image';
      if (mediaKind === 'audio' && spec.kind !== 'audio') {
        res.status(415).json({ error: 'Audio slot only accepts audio files.' });
        return;
      }
      if ((mediaKind === 'image' || mediaKind === 'signature') && spec.kind !== 'image') {
        res.status(415).json({ error: 'Image slot only accepts image files.' });
        return;
      }
      const byteSize = typeof body.byteSize === 'number' ? Math.floor(body.byteSize) : 0;
      if (!Number.isFinite(byteSize) || byteSize <= 0 || byteSize > spec.maxBytes) {
        const mb = Math.round(spec.maxBytes / (1024 * 1024));
        res.status(413).json({ error: `File must be between 1 byte and ${mb} MB.` });
        return;
      }
      const mediaDir = resolveGiftMediaDir(id);
      if (!mediaDir) {
        res.status(400).json({ error: 'Invalid gift media path.' });
        return;
      }
      fs.mkdirSync(mediaDir, { recursive: true });
      const existingFiles = fs.readdirSync(mediaDir);
      if (existingFiles.length >= 19) {
        res.status(429).json({ error: 'Maximum file count reached for this gift.' });
        return;
      }
      const usedBytes = existingFiles.reduce((sum, f) => {
        const p = path.join(mediaDir, f);
        return sum + (fs.existsSync(p) ? fs.statSync(p).size : 0);
      }, 0);
      if (usedBytes + byteSize > 30 * 1024 * 1024) {
        res.status(413).json({ error: 'This gift has reached its 30 MB total media limit.' });
        return;
      }
      const filename = `${crypto.randomBytes(16).toString('base64url')}.${spec.ext}`;
      const exp = Date.now() + 5 * 60 * 1000;
      const sig = signDirectUpload(id, filename, mime, spec.maxBytes, exp);
      const uploadUrl = `/api/gifts/${encodeURIComponent(id)}/media/direct/${encodeURIComponent(filename)}?mime=${encodeURIComponent(mime)}&max=${spec.maxBytes}&exp=${exp}&sig=${encodeURIComponent(sig)}`;
      res.status(201).json({
        storagePath: `gifts/${id}/${filename}`,
        uploadUrl,
        mimeType: mime,
        maxBytes: spec.maxBytes,
      });
    } catch (error) {
      console.error('Upload URL error:', error);
      res.status(500).json({ error: 'Could not prepare secure upload URL.' });
    }
  });

  // Accept raw binary PUT for local signed direct upload
  app.put(
    '/api/gifts/:id/media/direct/:filename',
    express.raw({ limit: '10mb', type: '*/*' }),
    (req: Request, res: Response) => {
      res.setHeader('Cache-Control', 'no-store');
      try {
        const id = String(req.params.id || '');
        const filename = String(req.params.filename || '');
        const mime = String(req.query.mime || '');
        const maxBytes = Number(req.query.max || 0);
        const exp = Number(req.query.exp || 0);
        const sig = String(req.query.sig || '');
        if (!SAFE_GIFT_ID_RE.test(id) || !SAFE_FILE_RE.test(filename)) {
          res.status(400).json({ error: 'Invalid upload path.' });
          return;
        }
        if (!verifyDirectUploadSig(id, filename, mime, maxBytes, exp, sig)) {
          res.status(403).json({ error: 'Invalid or expired upload signature.' });
          return;
        }
        const buf = Buffer.isBuffer(req.body) ? req.body : Buffer.alloc(0);
        if (buf.length === 0 || buf.length > maxBytes) {
          res.status(413).json({ error: 'Uploaded file exceeds allowed size limit.' });
          return;
        }
        const mediaDir = resolveGiftMediaDir(id);
        if (!mediaDir) {
          res.status(400).json({ error: 'Invalid destination path.' });
          return;
        }
        fs.mkdirSync(mediaDir, { recursive: true });
        const target = path.resolve(mediaDir, filename);
        if (!target.startsWith(mediaDir + path.sep)) {
          res.status(400).json({ error: 'Invalid destination path.' });
          return;
        }
        fs.writeFileSync(target, buf);
        res.status(200).json({ ok: true });
      } catch (error) {
        console.error('Direct upload PUT error:', error);
        res.status(500).json({ error: 'Direct upload failed.' });
      }
    }
  );

  // Confirm a locally direct-uploaded file (verifies ownership, real size, magic bytes)
  app.post('/api/gifts/:id/media/confirm', (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      const id = String(req.params.id || '');
      const filePath = resolveGiftPath(id);
      if (!filePath || !fs.existsSync(filePath)) {
        res.status(404).json({ error: 'Gift not found.' });
        return;
      }
      const tokenHeader = String(req.headers['x-edit-token'] || '');
      const existing = JSON.parse(fs.readFileSync(filePath, 'utf8')) as StoredGiftRecord;
      if (!verifyEditToken(tokenHeader, existing.editTokenHash)) {
        res.status(403).json({ error: 'Invalid edit token for this gift.' });
        return;
      }
      const body = req.body as { storagePath?: unknown; mediaKind?: unknown };
      const storagePath = typeof body.storagePath === 'string' ? body.storagePath.trim() : '';
      if (!isOwnedLocalPath(storagePath, id)) {
        res.status(400).json({ error: 'Invalid or unauthorized media path.' });
        return;
      }
      const filename = storagePath.slice(`gifts/${id}/`.length);
      const mediaDir = resolveGiftMediaDir(id);
      if (!mediaDir) {
        res.status(400).json({ error: 'Invalid media path.' });
        return;
      }
      const target = path.resolve(mediaDir, filename);
      if (!target.startsWith(mediaDir + path.sep) || !fs.existsSync(target)) {
        res.status(404).json({ error: 'Uploaded file could not be found.' });
        return;
      }
      const ext = filename.split('.').pop()?.toLowerCase() || '';
      const mime = EXT_TO_MIME[ext] || '';
      const spec = ALLOWED_MEDIA[mime];
      const mediaKind = body.mediaKind === 'audio' || body.mediaKind === 'signature' ? body.mediaKind : 'image';
      if (!spec || (mediaKind === 'audio' && spec.kind !== 'audio') || (mediaKind !== 'audio' && spec.kind !== 'image')) {
        fs.unlinkSync(target);
        res.status(415).json({ error: 'Unsupported uploaded file type.' });
        return;
      }
      const buffer = fs.readFileSync(target);
      if (buffer.length === 0 || buffer.length > spec.maxBytes) {
        fs.unlinkSync(target);
        res.status(413).json({ error: 'Uploaded file exceeds allowed size limit.' });
        return;
      }
      if (!matchesMagicBytes(mime, buffer)) {
        fs.unlinkSync(target);
        res.status(415).json({ error: 'Uploaded file contents do not match the declared file type.' });
        return;
      }
      res.status(201).json({
        storagePath,
        signedUrl: `/uploads/${id}/${filename}`,
        mimeType: mime,
        size: buffer.length,
      });
    } catch (error) {
      console.error('Confirm upload error:', error);
      res.status(500).json({ error: 'Could not verify uploaded file.' });
    }
  });

  // Upload media strictly scoped to a verified owning gift
  app.post('/api/gifts/:id/media', (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      const id = String(req.params.id || '');
      const filePath = resolveGiftPath(id);
      if (!filePath || !fs.existsSync(filePath)) {
        res.status(404).json({ error: 'Gift not found.' });
        return;
      }

      const tokenHeader = String(req.headers['x-edit-token'] || '');
      const existing = JSON.parse(fs.readFileSync(filePath, 'utf8')) as StoredGiftRecord;
      if (!verifyEditToken(tokenHeader, existing.editTokenHash)) {
        res.status(403).json({ error: 'Invalid edit token for this gift.' });
        return;
      }

      const body = req.body as { dataUrl?: unknown; mediaKind?: unknown };
      if (!body || typeof body.dataUrl !== 'string') {
        res.status(400).json({ error: 'Missing media payload.' });
        return;
      }

      const match = /^data:([a-zA-Z0-9/+.-]+);base64,([A-Za-z0-9+/=]+)$/.exec(body.dataUrl);
      if (!match) {
        res.status(400).json({ error: 'Invalid media encoding.' });
        return;
      }
      const rawMime = match[1].toLowerCase();
      const mime = MIME_ALIASES[rawMime] || rawMime;
      const spec = ALLOWED_MEDIA[mime];
      if (!spec) {
        res.status(415).json({ error: `Unsupported file type: ${mime}` });
        return;
      }

      const mediaKind =
        body.mediaKind === 'audio' || body.mediaKind === 'signature' ? body.mediaKind : 'image';
      if (mediaKind === 'audio' && spec.kind !== 'audio') {
        res.status(415).json({ error: 'Audio slot only accepts audio files.' });
        return;
      }
      if ((mediaKind === 'image' || mediaKind === 'signature') && spec.kind !== 'image') {
        res.status(415).json({ error: 'Image slot only accepts image files.' });
        return;
      }

      const buffer = Buffer.from(match[2], 'base64');
      if (buffer.length === 0 || buffer.length > spec.maxBytes) {
        const mb = Math.round(spec.maxBytes / (1024 * 1024));
        res.status(413).json({ error: `File exceeds the ${mb} MB upload limit.` });
        return;
      }
      if (!matchesMagicBytes(mime, buffer)) {
        res.status(415).json({ error: 'File contents do not match the declared file type.' });
        return;
      }

      const mediaDir = resolveGiftMediaDir(id);
      if (!mediaDir) {
        res.status(400).json({ error: 'Invalid gift media path.' });
        return;
      }
      fs.mkdirSync(mediaDir, { recursive: true });

      const existingFiles = fs.readdirSync(mediaDir);
      if (existingFiles.length >= 19) {
        res.status(429).json({ error: 'Maximum file count reached for this gift.' });
        return;
      }
      const usedBytes = existingFiles.reduce((sum, f) => {
        const p = path.join(mediaDir, f);
        return sum + (fs.existsSync(p) ? fs.statSync(p).size : 0);
      }, 0);
      if (usedBytes + buffer.length > 30 * 1024 * 1024) {
        res.status(413).json({ error: 'This gift has reached its 30 MB total media limit.' });
        return;
      }

      const filename = `${crypto.randomBytes(16).toString('base64url')}.${spec.ext}`;
      const target = path.resolve(mediaDir, filename);
      if (!target.startsWith(mediaDir + path.sep)) {
        res.status(400).json({ error: 'Invalid destination path.' });
        return;
      }
      fs.writeFileSync(target, buffer);

      res.status(201).json({
        storagePath: `gifts/${id}/${filename}`,
        signedUrl: `/uploads/${id}/${filename}`,
        mimeType: mime,
        size: buffer.length,
      });
    } catch (error) {
      console.error('Upload error:', error);
      res.status(500).json({ error: 'Unable to save media file.' });
    }
  });

  // Creator edit verification route
  app.get('/api/gifts/:id/edit', (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      const id = String(req.params.id || '');
      const filePath = resolveGiftPath(id);
      if (!filePath || !fs.existsSync(filePath)) {
        res.status(404).json({ error: 'Gift not found.' });
        return;
      }
      const tokenHeader = String(req.headers['x-edit-token'] || '');
      const existing = JSON.parse(fs.readFileSync(filePath, 'utf8')) as StoredGiftRecord;
      if (!verifyEditToken(tokenHeader, existing.editTokenHash)) {
        res.status(403).json({ error: 'Invalid edit token for this gift.' });
        return;
      }
      res.json({
        id: existing.id,
        createdAt: existing.createdAt,
        updatedAt: existing.updatedAt,
        gift: existing.gift,
      });
    } catch (error) {
      console.error('Verify edit token error:', error);
      res.status(500).json({ error: 'Unable to verify edit access.' });
    }
  });

  // Public recipient read (never exposes editTokenHash, never lists all gifts)
  app.get('/api/gifts/:id', (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      const id = String(req.params.id || '');
      const filePath = resolveGiftPath(id);
      if (!filePath || !fs.existsSync(filePath)) {
        res.status(404).json({ error: 'This gift link could not be found or has been removed.' });
        return;
      }
      const record = JSON.parse(fs.readFileSync(filePath, 'utf8')) as StoredGiftRecord;
      res.json({
        id: record.id,
        createdAt: record.createdAt,
        updatedAt: record.updatedAt,
        gift: record.gift,
      });
    } catch (error) {
      console.error('Get gift error:', error);
      res.status(500).json({ error: 'Unable to open gift right now.' });
    }
  });

  // Authenticated creator update
  app.put('/api/gifts/:id', (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      const id = String(req.params.id || '');
      const filePath = resolveGiftPath(id);
      if (!filePath || !fs.existsSync(filePath)) {
        res.status(404).json({ error: 'Gift not found.' });
        return;
      }
      const tokenHeader = String(req.headers['x-edit-token'] || '');
      const existing = JSON.parse(fs.readFileSync(filePath, 'utf8')) as StoredGiftRecord;
      if (!verifyEditToken(tokenHeader, existing.editTokenHash)) {
        res.status(403).json({ error: 'Invalid edit token for this gift.' });
        return;
      }
      const body = req.body as { gift?: unknown };
      const rawGift = body?.gift as Record<string, unknown> | undefined;
      if (!rawGift || typeof rawGift !== 'object' || Array.isArray(rawGift)) {
        res.status(400).json({ error: 'Missing gift data.' });
        return;
      }
      const sanitized = sanitizeGiftPayload(rawGift, id);
      if (Buffer.byteLength(JSON.stringify(sanitized), 'utf8') > 1_200_000) {
        res.status(413).json({ error: 'Gift payload exceeds limit.' });
        return;
      }
      const now = new Date().toISOString();
      const updated: StoredGiftRecord = {
        ...existing,
        updatedAt: now,
        gift: { ...sanitized, id, createdAt: existing.createdAt, updatedAt: now },
      };
      fs.writeFileSync(filePath, JSON.stringify(updated, null, 2), 'utf8');
      res.json({ id, updatedAt: now, path: `/gift/${id}` });
    } catch (error) {
      console.error('Update gift error:', error);
      res.status(500).json({ error: 'Unable to update gift.' });
    }
  });

  // Authenticated creator delete
  app.delete('/api/gifts/:id', (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      const id = String(req.params.id || '');
      const filePath = resolveGiftPath(id);
      if (!filePath || !fs.existsSync(filePath)) {
        res.status(404).json({ error: 'Gift not found.' });
        return;
      }
      const tokenHeader = String(req.headers['x-edit-token'] || '');
      const existing = JSON.parse(fs.readFileSync(filePath, 'utf8')) as StoredGiftRecord;
      if (!verifyEditToken(tokenHeader, existing.editTokenHash)) {
        res.status(403).json({ error: 'Not authorized to remove this gift.' });
        return;
      }
      const mediaDir = resolveGiftMediaDir(id);
      if (mediaDir && fs.existsSync(mediaDir)) {
        try {
          fs.rmSync(mediaDir, { recursive: true, force: true });
        } catch (cleanupError) {
          console.error('Failed to remove gift media directory:', id, cleanupError);
          res.status(502).json({
            error: 'Could not remove stored media files. Please try deleting this gift again.',
          });
          return;
        }
      }
      fs.unlinkSync(filePath);
      res.json({ deleted: true });
    } catch (error) {
      console.error('Delete gift error:', error);
      res.status(500).json({ error: 'Unable to delete gift.' });
    }
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (req: Request, res: Response) => {
      if (req.path.startsWith('/api/') || req.path.startsWith('/uploads/')) {
        res.status(404).json({ error: 'Not found' });
        return;
      }
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`The Little Gift Atelier server running at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Fatal server error:', err);
  process.exit(1);
});
