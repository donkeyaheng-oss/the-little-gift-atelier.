import crypto from 'node:crypto';

export interface FunctionEvent {
  httpMethod: string;
  path?: string;
  headers: Record<string, string | undefined>;
  queryStringParameters?: Record<string, string | undefined> | null;
  body?: string | null;
  isBase64Encoded?: boolean;
}

export interface FunctionResponse {
  statusCode: number;
  headers?: Record<string, string>;
  body: string;
}

export const SAFE_GIFT_ID_RE = /^[A-Za-z0-9_-]{12,32}$/;
export const SAFE_EDIT_TOKEN_RE = /^[A-Za-z0-9_-]{32,128}$/;

export const ALLOWED_MEDIA: Record<
  string,
  { ext: string; kind: 'image' | 'audio'; maxBytes: number }
> = {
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

export const MIME_ALIASES: Record<string, string> = {
  'image/jpg': 'image/jpeg',
  'audio/mp3': 'audio/mpeg',
  'audio/x-wav': 'audio/wav',
};

export const EXT_TO_MIME: Record<string, string> = {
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

export const MAX_PHOTOS_PER_GIFT = 15;
export const MAX_AUDIO_PER_GIFT = 2;
export const MAX_SIGNATURES_PER_GIFT = 2;
export const MAX_TOTAL_BYTES_PER_GIFT = 30 * 1024 * 1024;
export const MAX_GIFT_PAYLOAD_BYTES = 1_200_000;
export const SIGNED_URL_TTL_SECONDS = 3600; // 1 hour

const FORBIDDEN_KEYS = new Set([
  'edit_token_hash',
  'editTokenHash',
  'editToken',
  'edit_token',
  '__proto__',
  'constructor',
  'prototype',
]);

export function jsonResponse(
  statusCode: number,
  data: Record<string, unknown>,
  extraHeaders?: Record<string, string>
): FunctionResponse {
  return {
    statusCode,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      ...extraHeaders,
    },
    body: JSON.stringify(data),
  };
}

export function getSupabaseServerConfig() {
  const url = (process.env.SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const serviceRoleKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  const bucket = (process.env.SUPABASE_STORAGE_BUCKET || 'gift-media').trim();
  if (!url || !serviceRoleKey) {
    throw new Error('Server storage environment variables are not configured.');
  }
  return { url, serviceRoleKey, bucket };
}

export function getHeader(event: FunctionEvent, name: string): string {
  const target = name.toLowerCase();
  for (const [k, v] of Object.entries(event.headers || {})) {
    if (k.toLowerCase() === target && typeof v === 'string') {
      return v.trim();
    }
  }
  return '';
}

export function extractGiftId(event: FunctionEvent): string {
  const fromQuery = (event.queryStringParameters?.id || '').trim();
  if (fromQuery) return fromQuery;
  const rawPath = event.path || '';
  const match =
    /\/gifts\/([A-Za-z0-9_-]{1,64})(?:\/(?:media(?:\/(?:upload-url|confirm))?|edit))?\/?$/.exec(
      rawPath
    );
  return match ? match[1] : '';
}

export function isValidGiftId(id: string): boolean {
  return SAFE_GIFT_ID_RE.test(id);
}

export function isValidEditToken(token: string): boolean {
  return SAFE_EDIT_TOKEN_RE.test(token);
}

export function generateGiftId(): string {
  // 12 random bytes => 16 URL-safe chars (96 bits entropy)
  return crypto.randomBytes(12).toString('base64url');
}

export function generateEditToken(): string {
  // 32 random bytes => 43 URL-safe chars (256 bits entropy)
  return crypto.randomBytes(32).toString('base64url');
}

export function hashEditToken(token: string): string {
  const pepper = process.env.TOKEN_PEPPER || '';
  if (pepper) {
    return crypto.createHmac('sha256', pepper).update(token).digest('hex');
  }
  return crypto.createHash('sha256').update(`atelier-edit-v1:${token}`).digest('hex');
}

export function verifyEditToken(provided: string, storedHashHex: string): boolean {
  if (!isValidEditToken(provided) || !/^[a-f0-9]{64}$/.test(storedHashHex)) {
    return false;
  }
  const computedHex = hashEditToken(provided);
  const a = Buffer.from(computedHex, 'hex');
  const b = Buffer.from(storedHashHex, 'hex');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function parseJsonBody(event: FunctionEvent): Record<string, unknown> | null {
  if (!event.body) return null;
  try {
    const raw = event.isBase64Encoded
      ? Buffer.from(event.body, 'base64').toString('utf8')
      : event.body;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
    return parsed as Record<string, unknown>;
  } catch {
    return null;
  }
}

export async function supabaseFetch(
  path: string,
  init: RequestInit = {}
): Promise<Response> {
  const { url, serviceRoleKey } = getSupabaseServerConfig();
  const headers = new Headers(init.headers);
  headers.set('apikey', serviceRoleKey);
  headers.set('Authorization', `Bearer ${serviceRoleKey}`);
  return fetch(`${url}${path}`, { ...init, headers });
}

export interface GiftDbRow {
  id: string;
  occasion: string;
  title: string;
  recipient_name: string;
  sender_name: string;
  payload: Record<string, unknown>;
  edit_token_hash?: string;
  created_at: string;
  updated_at: string;
}

export async function fetchGiftRowWithHash(giftId: string): Promise<GiftDbRow | null> {
  const res = await supabaseFetch(
    `/rest/v1/gifts?id=eq.${encodeURIComponent(giftId)}&select=id,occasion,title,recipient_name,sender_name,payload,edit_token_hash,created_at,updated_at&limit=1`
  );
  if (!res.ok) throw new Error('Database lookup failed.');
  const rows = (await res.json()) as GiftDbRow[];
  return rows[0] || null;
}

export async function fetchPublicGiftRow(giftId: string): Promise<GiftDbRow | null> {
  // Never select edit_token_hash in public read queries
  const res = await supabaseFetch(
    `/rest/v1/gifts?id=eq.${encodeURIComponent(giftId)}&select=id,occasion,title,recipient_name,sender_name,payload,created_at,updated_at&limit=1`
  );
  if (!res.ok) throw new Error('Database lookup failed.');
  const rows = (await res.json()) as GiftDbRow[];
  return rows[0] || null;
}

export async function verifyGiftOwnership(
  giftId: string,
  editToken: string
): Promise<{ ok: true; row: GiftDbRow } | { ok: false; status: number; error: string }> {
  if (!isValidGiftId(giftId)) {
    return { ok: false, status: 400, error: 'Invalid gift ID format.' };
  }
  if (!isValidEditToken(editToken)) {
    return { ok: false, status: 401, error: 'A valid private edit token is required.' };
  }
  const row = await fetchGiftRowWithHash(giftId);
  if (!row) {
    return { ok: false, status: 404, error: 'Gift not found.' };
  }
  if (!row.edit_token_hash || !verifyEditToken(editToken, row.edit_token_hash)) {
    return { ok: false, status: 403, error: 'Invalid edit token for this gift.' };
  }
  return { ok: true, row };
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

export function isOwnedStoragePath(storagePath: string, giftId: string): boolean {
  const prefix = `gifts/${giftId}/`;
  if (!storagePath.startsWith(prefix)) return false;
  if (storagePath.includes('..') || storagePath.includes('\\')) return false;
  return /^gifts\/[A-Za-z0-9_-]{12,32}\/[A-Za-z0-9_-]{16,48}\.(jpg|png|webp|gif|mp3|wav|ogg|m4a|webm)$/.test(
    storagePath
  );
}

function isSafeStaticOrRemoteUrl(url: string): boolean {
  if (url.startsWith('/assets/aistudio/')) return true;
  if (url.startsWith('https://')) return true;
  return false;
}

export function extractReferencedStoragePaths(payload: Record<string, unknown>, giftId: string): string[] {
  const paths = new Set<string>();
  const gallery = payload.gallery as { photos?: Array<Record<string, unknown>> } | undefined;
  if (Array.isArray(gallery?.photos)) {
    for (const photo of gallery.photos) {
      if (typeof photo?.storagePath === 'string' && isOwnedStoragePath(photo.storagePath, giftId)) {
        paths.add(photo.storagePath);
      }
    }
  }
  const music = payload.music as Record<string, unknown> | undefined;
  if (typeof music?.storagePath === 'string' && isOwnedStoragePath(music.storagePath, giftId)) {
    paths.add(music.storagePath);
  }
  const letter = payload.letter as Record<string, unknown> | undefined;
  if (typeof letter?.signatureStoragePath === 'string' && isOwnedStoragePath(letter.signatureStoragePath, giftId)) {
    paths.add(letter.signatureStoragePath);
  }
  return [...paths];
}

export function sanitizeGiftPayload(
  rawGift: Record<string, unknown>,
  giftId: string,
  ownedPaths?: Set<string>
): { payload: Record<string, unknown>; title: string; occasion: string; recipientName: string; senderName: string } {
  const cleaned = stripForbiddenDeep(rawGift) as Record<string, unknown>;

  const occasion =
    typeof cleaned.occasion === 'string' && /^[a-z-]{2,32}$/.test(cleaned.occasion)
      ? cleaned.occasion
      : 'valentine';
  const letter = (cleaned.letter && typeof cleaned.letter === 'object'
    ? cleaned.letter
    : {}) as Record<string, unknown>;

  const rawTitle =
    typeof cleaned.title === 'string' && cleaned.title.trim()
      ? cleaned.title.trim()
      : typeof letter.title === 'string' && letter.title.trim()
      ? letter.title.trim()
      : 'A Little Gift';
  const title = rawTitle.slice(0, 120);
  const recipientName = (typeof letter.recipientName === 'string' ? letter.recipientName.trim() : '').slice(0, 100);
  const senderName = (typeof letter.senderName === 'string' ? letter.senderName.trim() : '').slice(0, 100);

  // Enforce strict media ownership on photos, audio, and signatures
  const gallery = (cleaned.gallery && typeof cleaned.gallery === 'object'
    ? cleaned.gallery
    : { heading: 'Moments', layout: 'polaroid-collage', photos: [] }) as Record<string, unknown>;

  const photos = Array.isArray(gallery.photos)
    ? gallery.photos.slice(0, MAX_PHOTOS_PER_GIFT).map((item) => {
        const photo = (item && typeof item === 'object' ? item : {}) as Record<string, unknown>;
        const sp = typeof photo.storagePath === 'string' ? photo.storagePath : '';
        if (sp && isOwnedStoragePath(sp, giftId) && (!ownedPaths || ownedPaths.has(sp))) {
          return { ...photo, storagePath: sp, url: '' };
        }
        const safeUrl =
          typeof photo.url === 'string' && isSafeStaticOrRemoteUrl(photo.url) ? photo.url : '';
        return { ...photo, storagePath: undefined, url: safeUrl };
      })
    : [];

  const music = (cleaned.music && typeof cleaned.music === 'object'
    ? cleaned.music
    : { sourceType: 'builtin', builtinTrack: 'lullaby', title: 'Music Box Lullaby', artist: 'Atelier Celesta', volume: 0.6, autoplay: false, playerDesign: 'vinyl', showVisualizer: true }) as Record<string, unknown>;

  const musicSp = typeof music.storagePath === 'string' ? music.storagePath : '';
  const sanitizedMusic =
    musicSp && isOwnedStoragePath(musicSp, giftId) && (!ownedPaths || ownedPaths.has(musicSp))
      ? { ...music, storagePath: musicSp, audioUrl: null }
      : {
          ...music,
          storagePath: undefined,
          audioUrl:
            typeof music.audioUrl === 'string' && isSafeStaticOrRemoteUrl(music.audioUrl)
              ? music.audioUrl
              : null,
        };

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
    sigSp && isOwnedStoragePath(sigSp, giftId) && (!ownedPaths || ownedPaths.has(sigSp))
      ? { ...baseLetter, signatureStoragePath: sigSp, signatureDataUrl: null }
      : { ...baseLetter, signatureStoragePath: undefined, signatureDataUrl: sigInline };

  const payload: Record<string, unknown> = {
    ...cleaned,
    id: giftId,
    title,
    occasion,
    letter: sanitizedLetter,
    gallery: { ...gallery, photos },
    music: sanitizedMusic,
  };

  if (Buffer.byteLength(JSON.stringify(payload), 'utf8') > MAX_GIFT_PAYLOAD_BYTES) {
    throw new Error('Gift configuration exceeds maximum allowed size.');
  }

  return { payload, title, occasion, recipientName, senderName };
}

export async function signGiftMediaPaths(
  payload: Record<string, unknown>,
  giftId: string
): Promise<Record<string, unknown>> {
  const paths = extractReferencedStoragePaths(payload, giftId);
  if (!paths.length) return payload;

  const { bucket } = getSupabaseServerConfig();
  const res = await supabaseFetch(`/storage/v1/object/sign/${encodeURIComponent(bucket)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ paths, expiresIn: SIGNED_URL_TTL_SECONDS }),
  });

  if (!res.ok) return payload;
  const signedList = (await res.json()) as Array<{ path?: string; signedURL?: string; signedUrl?: string }>;
  const { url: supabaseUrl } = getSupabaseServerConfig();
  const map = new Map<string, string>();
  for (const item of signedList) {
    const rawSigned = item.signedURL || item.signedUrl;
    if (item.path && rawSigned) {
      const absolute = rawSigned.startsWith('http')
        ? rawSigned
        : `${supabaseUrl}/storage/v1${rawSigned.startsWith('/') ? '' : '/'}${rawSigned}`;
      map.set(item.path, absolute);
    }
  }

  const gallery = payload.gallery as { photos?: Array<Record<string, unknown>> } | undefined;
  const nextGallery = gallery && Array.isArray(gallery.photos)
    ? {
        ...gallery,
        photos: gallery.photos.map((photo) => {
          const sp = typeof photo.storagePath === 'string' ? photo.storagePath : '';
          return sp && map.has(sp) ? { ...photo, url: map.get(sp) } : photo;
        }),
      }
    : gallery;

  const music = payload.music as Record<string, unknown> | undefined;
  const musicSp = typeof music?.storagePath === 'string' ? music.storagePath : '';
  const nextMusic = music && musicSp && map.has(musicSp) ? { ...music, audioUrl: map.get(musicSp) } : music;

  const letter = payload.letter as Record<string, unknown> | undefined;
  const sigSp = typeof letter?.signatureStoragePath === 'string' ? letter.signatureStoragePath : '';
  const nextLetter =
    letter && sigSp && map.has(sigSp) ? { ...letter, signatureDataUrl: map.get(sigSp) } : letter;

  return {
    ...payload,
    gallery: nextGallery,
    music: nextMusic,
    letter: nextLetter,
  };
}

export function inferMimeFromStoragePath(storagePath: string): string {
  const ext = storagePath.split('.').pop()?.toLowerCase() || '';
  return EXT_TO_MIME[ext] || '';
}

export async function deleteStorageObjects(paths: string[]): Promise<{ ok: boolean; status?: number }> {
  if (!paths.length) return { ok: true };
  try {
    const { bucket } = getSupabaseServerConfig();
    const res = await supabaseFetch(`/storage/v1/object/${encodeURIComponent(bucket)}`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prefixes: paths }),
    });
    if (!res.ok) {
      return { ok: false, status: res.status };
    }
    return { ok: true };
  } catch (error) {
    console.error('deleteStorageObjects error:', error);
    return { ok: false };
  }
}

export function matchesMagicBytes(mime: string, buf: Buffer): boolean {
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
      return (
        buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
        buf.subarray(8, 12).toString('ascii') === 'WEBP'
      );
    case 'audio/wav':
      return (
        buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
        buf.subarray(8, 12).toString('ascii') === 'WAVE'
      );
    case 'audio/ogg':
      return buf.subarray(0, 4).toString('ascii') === 'OggS';
    case 'audio/mpeg': {
      const isId3 = buf.subarray(0, 3).toString('ascii') === 'ID3';
      const isFrameSync = buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0;
      return isId3 || isFrameSync;
    }
    case 'audio/mp4':
    case 'audio/x-m4a':
      return buf.subarray(4, 8).toString('ascii') === 'ftyp';
    case 'audio/webm':
      return buf[0] === 0x1a && buf[1] === 0x45 && buf[2] === 0xdf && buf[3] === 0xa3;
    default:
      return false;
  }
}

export function validateDataUrlMedia(dataUrl: string): {
  ok: true;
  mime: string;
  ext: string;
  kind: 'image' | 'audio';
  buffer: Buffer;
} | {
  ok: false;
  status: number;
  error: string;
} {
  const match = /^data:([a-zA-Z0-9/+.-]+);base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
  if (!match) {
    return { ok: false, status: 400, error: 'Invalid media data encoding.' };
  }
  const rawMime = match[1].toLowerCase();
  const mime = MIME_ALIASES[rawMime] || rawMime;
  const spec = ALLOWED_MEDIA[mime];
  if (!spec) {
    return { ok: false, status: 415, error: `Unsupported file type: ${mime}` };
  }
  const buffer = Buffer.from(match[2], 'base64');
  if (buffer.length === 0 || buffer.length > spec.maxBytes) {
    const mb = Math.round(spec.maxBytes / (1024 * 1024));
    return { ok: false, status: 413, error: `File exceeds the ${mb} MB upload limit.` };
  }
  if (!matchesMagicBytes(mime, buffer)) {
    return { ok: false, status: 415, error: 'File contents do not match the declared file type.' };
  }
  return { ok: true, mime, ext: spec.ext, kind: spec.kind, buffer };
}
