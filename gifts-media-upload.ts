import crypto from 'node:crypto';
import {
  ALLOWED_MEDIA,
  deleteStorageObjects,
  extractGiftId,
  getHeader,
  getSupabaseServerConfig,
  inferMimeFromStoragePath,
  isOwnedStoragePath,
  jsonResponse,
  matchesMagicBytes,
  MAX_AUDIO_PER_GIFT,
  MAX_PHOTOS_PER_GIFT,
  MAX_SIGNATURES_PER_GIFT,
  MAX_TOTAL_BYTES_PER_GIFT,
  MIME_ALIASES,
  parseJsonBody,
  SIGNED_URL_TTL_SECONDS,
  supabaseFetch,
  validateDataUrlMedia,
  verifyGiftOwnership,
} from './_shared/security';
import type { FunctionEvent, FunctionResponse } from './_shared/security';

const MAX_INLINE_BASE64_BYTES = 4 * 1024 * 1024; // Keeps JSON safely under Netlify's ~6 MB limit

type MediaKind = 'image' | 'audio' | 'signature';

function resolveAction(event: FunctionEvent): 'upload-url' | 'confirm' | 'inline' {
  const fromQuery = (event.queryStringParameters?.action || '').trim().toLowerCase();
  if (fromQuery === 'upload-url' || fromQuery === 'confirm') return fromQuery;
  const rawPath = (event.path || '').toLowerCase();
  if (rawPath.endsWith('/upload-url')) return 'upload-url';
  if (rawPath.endsWith('/confirm')) return 'confirm';
  return 'inline';
}

function normalizeMediaKind(raw: unknown): MediaKind {
  return raw === 'audio' || raw === 'signature' ? raw : 'image';
}

async function fetchGiftMediaQuota(giftId: string): Promise<{
  ok: true;
  rows: Array<{ media_kind: MediaKind; byte_size: number; storage_path: string }>;
} | {
  ok: false;
  response: FunctionResponse;
}> {
  const quotaRes = await supabaseFetch(
    `/rest/v1/gift_media?gift_id=eq.${encodeURIComponent(giftId)}&select=media_kind,byte_size,storage_path`
  );
  if (!quotaRes.ok) {
    return { ok: false, response: jsonResponse(500, { error: 'Unable to check upload quota.' }) };
  }
  const rows = (await quotaRes.json()) as Array<{
    media_kind: MediaKind;
    byte_size: number;
    storage_path: string;
  }>;
  return { ok: true, rows };
}

function checkQuota(
  rows: Array<{ media_kind: MediaKind; byte_size: number }>,
  mediaKind: MediaKind,
  incomingBytes: number
): FunctionResponse | null {
  const countOfKind = rows.filter((r) => r.media_kind === mediaKind).length;
  const totalBytes = rows.reduce((sum, r) => sum + Number(r.byte_size || 0), 0);

  if (mediaKind === 'image' && countOfKind >= MAX_PHOTOS_PER_GIFT) {
    return jsonResponse(429, { error: `Maximum of ${MAX_PHOTOS_PER_GIFT} photos per gift reached.` });
  }
  if (mediaKind === 'audio' && countOfKind >= MAX_AUDIO_PER_GIFT) {
    return jsonResponse(429, { error: `Maximum of ${MAX_AUDIO_PER_GIFT} audio uploads per gift reached.` });
  }
  if (mediaKind === 'signature' && countOfKind >= MAX_SIGNATURES_PER_GIFT) {
    return jsonResponse(429, { error: 'Signature upload limit reached for this gift.' });
  }
  if (totalBytes + incomingBytes > MAX_TOTAL_BYTES_PER_GIFT) {
    return jsonResponse(413, { error: 'This gift has reached its 30 MB total media limit.' });
  }
  return null;
}

async function mintSignedReadUrl(storagePath: string): Promise<string> {
  const { bucket, url: supabaseUrl } = getSupabaseServerConfig();
  const signRes = await supabaseFetch(
    `/storage/v1/object/sign/${encodeURIComponent(bucket)}/${storagePath}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ expiresIn: SIGNED_URL_TTL_SECONDS }),
    }
  );
  if (!signRes.ok) return '';
  const signData = (await signRes.json()) as { signedURL?: string; signedUrl?: string };
  const rawSigned = signData.signedURL || signData.signedUrl || '';
  if (!rawSigned) return '';
  return rawSigned.startsWith('http')
    ? rawSigned
    : `${supabaseUrl}/storage/v1${rawSigned.startsWith('/') ? '' : '/'}${rawSigned}`;
}

async function registerMediaOrRollback(params: {
  giftId: string;
  storagePath: string;
  mediaKind: MediaKind;
  mimeType: string;
  byteSize: number;
}): Promise<FunctionResponse | null> {
  const insertRes = await supabaseFetch('/rest/v1/gift_media', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      gift_id: params.giftId,
      storage_path: params.storagePath,
      media_kind: params.mediaKind,
      mime_type: params.mimeType,
      byte_size: params.byteSize,
    }),
  });
  if (!insertRes.ok) {
    const rollback = await deleteStorageObjects([params.storagePath]);
    if (!rollback.ok) {
      console.error('Rollback delete failed for orphaned object:', params.storagePath, rollback.status);
    }
    return jsonResponse(500, { error: 'Unable to register uploaded media.' });
  }
  return null;
}

async function handleCreateUploadUrl(giftId: string, body: Record<string, unknown>): Promise<FunctionResponse> {
  const mediaKind = normalizeMediaKind(body.mediaKind);
  const rawMime = typeof body.mimeType === 'string' ? body.mimeType.trim().toLowerCase() : '';
  const mime = MIME_ALIASES[rawMime] || rawMime;
  const spec = ALLOWED_MEDIA[mime];
  if (!spec) {
    return jsonResponse(415, { error: `Unsupported file type: ${rawMime || 'unknown'}` });
  }
  if (mediaKind === 'audio' && spec.kind !== 'audio') {
    return jsonResponse(415, { error: 'Audio slot only accepts audio files.' });
  }
  if ((mediaKind === 'image' || mediaKind === 'signature') && spec.kind !== 'image') {
    return jsonResponse(415, { error: 'Image slot only accepts image files.' });
  }

  const byteSize = typeof body.byteSize === 'number' ? Math.floor(body.byteSize) : 0;
  if (!Number.isFinite(byteSize) || byteSize <= 0 || byteSize > spec.maxBytes) {
    const mb = Math.round(spec.maxBytes / (1024 * 1024));
    return jsonResponse(413, { error: `File must be between 1 byte and ${mb} MB.` });
  }

  const quota = await fetchGiftMediaQuota(giftId);
  if (!quota.ok) return quota.response;
  const quotaErr = checkQuota(quota.rows, mediaKind, byteSize);
  if (quotaErr) return quotaErr;

  const { bucket, url: supabaseUrl } = getSupabaseServerConfig();
  const randomFileId = crypto.randomBytes(16).toString('base64url');
  const storagePath = `gifts/${giftId}/${randomFileId}.${spec.ext}`;

  // Request a single-path signed upload URL from private Supabase Storage.
  // Uploading binary directly avoids Netlify's ~6 MB base64 JSON payload limit.
  const signRes = await supabaseFetch(
    `/storage/v1/object/upload/sign/${encodeURIComponent(bucket)}/${storagePath}`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-upsert': 'false',
      },
      body: JSON.stringify({}),
    }
  );

  if (!signRes.ok) {
    return jsonResponse(500, { error: 'Could not prepare secure upload URL.' });
  }

  const signData = (await signRes.json()) as { url?: string; signedURL?: string; token?: string };
  const rawUploadUrl = signData.url || signData.signedURL || '';
  if (!rawUploadUrl) {
    return jsonResponse(500, { error: 'Could not prepare secure upload URL.' });
  }

  const uploadUrl = rawUploadUrl.startsWith('http')
    ? rawUploadUrl
    : `${supabaseUrl}/storage/v1${rawUploadUrl.startsWith('/') ? '' : '/'}${rawUploadUrl}`;

  return jsonResponse(201, {
    storagePath,
    uploadUrl,
    mimeType: mime,
    maxBytes: spec.maxBytes,
  });
}

async function handleConfirmDirectUpload(giftId: string, body: Record<string, unknown>): Promise<FunctionResponse> {
  const storagePath = typeof body.storagePath === 'string' ? body.storagePath.trim() : '';
  const mediaKind = normalizeMediaKind(body.mediaKind);

  if (!isOwnedStoragePath(storagePath, giftId)) {
    return jsonResponse(400, { error: 'Invalid or unauthorized media path.' });
  }

  const expectedMime = inferMimeFromStoragePath(storagePath);
  const spec = ALLOWED_MEDIA[expectedMime];
  if (!spec) {
    await deleteStorageObjects([storagePath]);
    return jsonResponse(415, { error: 'Unsupported uploaded file type.' });
  }
  if (mediaKind === 'audio' && spec.kind !== 'audio') {
    await deleteStorageObjects([storagePath]);
    return jsonResponse(415, { error: 'Audio slot only accepts audio files.' });
  }
  if ((mediaKind === 'image' || mediaKind === 'signature') && spec.kind !== 'image') {
    await deleteStorageObjects([storagePath]);
    return jsonResponse(415, { error: 'Image slot only accepts image files.' });
  }

  const quota = await fetchGiftMediaQuota(giftId);
  if (!quota.ok) return quota.response;
  if (quota.rows.some((r) => r.storage_path === storagePath)) {
    return jsonResponse(409, { error: 'This upload has already been registered.' });
  }

  // Inspect actual object header & total byte size directly from private Storage.
  const { bucket } = getSupabaseServerConfig();
  const objRes = await supabaseFetch(
    `/storage/v1/object/${encodeURIComponent(bucket)}/${storagePath}`,
    {
      method: 'GET',
      headers: { Range: 'bytes=0-63' },
    }
  );

  if (!objRes.ok) {
    return jsonResponse(404, { error: 'Uploaded file could not be found.' });
  }

  const headBuffer = Buffer.from(await objRes.arrayBuffer());
  const contentRange = objRes.headers.get('content-range') || '';
  const rangeTotalMatch = /\/(\d+)$/.exec(contentRange);
  const realSize = rangeTotalMatch
    ? Number(rangeTotalMatch[1])
    : Number(objRes.headers.get('content-length') || headBuffer.length);

  if (!Number.isFinite(realSize) || realSize <= 0 || realSize > spec.maxBytes) {
    await deleteStorageObjects([storagePath]);
    const mb = Math.round(spec.maxBytes / (1024 * 1024));
    return jsonResponse(413, { error: `Uploaded file exceeds the ${mb} MB limit.` });
  }

  if (!matchesMagicBytes(expectedMime, headBuffer)) {
    await deleteStorageObjects([storagePath]);
    return jsonResponse(415, { error: 'Uploaded file contents do not match the declared file type.' });
  }

  const quotaErr = checkQuota(quota.rows, mediaKind, realSize);
  if (quotaErr) {
    await deleteStorageObjects([storagePath]);
    return quotaErr;
  }

  const regErr = await registerMediaOrRollback({
    giftId,
    storagePath,
    mediaKind,
    mimeType: expectedMime,
    byteSize: realSize,
  });
  if (regErr) return regErr;

  const signedUrl = await mintSignedReadUrl(storagePath);
  return jsonResponse(201, {
    storagePath,
    signedUrl,
    mimeType: expectedMime,
    size: realSize,
  });
}

async function handleInlineUpload(giftId: string, body: Record<string, unknown>): Promise<FunctionResponse> {
  if (typeof body.dataUrl !== 'string') {
    return jsonResponse(400, { error: 'Missing media payload.' });
  }

  const mediaKind = normalizeMediaKind(body.mediaKind);
  const validated = validateDataUrlMedia(body.dataUrl);
  if (!validated.ok) {
    return jsonResponse(validated.status, { error: validated.error });
  }

  if (validated.buffer.length > MAX_INLINE_BASE64_BYTES) {
    return jsonResponse(413, {
      error: 'Files larger than 4 MB must use the direct signed upload endpoint.',
    });
  }

  if (mediaKind === 'audio' && validated.kind !== 'audio') {
    return jsonResponse(415, { error: 'Audio slot only accepts audio files.' });
  }
  if ((mediaKind === 'image' || mediaKind === 'signature') && validated.kind !== 'image') {
    return jsonResponse(415, { error: 'Image slot only accepts image files.' });
  }

  const quota = await fetchGiftMediaQuota(giftId);
  if (!quota.ok) return quota.response;
  const quotaErr = checkQuota(quota.rows, mediaKind, validated.buffer.length);
  if (quotaErr) return quotaErr;

  const { bucket } = getSupabaseServerConfig();
  const randomFileId = crypto.randomBytes(16).toString('base64url');
  const storagePath = `gifts/${giftId}/${randomFileId}.${validated.ext}`;

  const uploadRes = await supabaseFetch(
    `/storage/v1/object/${encodeURIComponent(bucket)}/${storagePath}`,
    {
      method: 'POST',
      headers: {
        'Content-Type': validated.mime,
        'x-upsert': 'false',
      },
      body: new Uint8Array(validated.buffer),
    }
  );

  if (!uploadRes.ok) {
    return jsonResponse(500, { error: 'Unable to store uploaded media.' });
  }

  const regErr = await registerMediaOrRollback({
    giftId,
    storagePath,
    mediaKind,
    mimeType: validated.mime,
    byteSize: validated.buffer.length,
  });
  if (regErr) return regErr;

  const signedUrl = await mintSignedReadUrl(storagePath);
  return jsonResponse(201, {
    storagePath,
    signedUrl,
    mimeType: validated.mime,
    size: validated.buffer.length,
  });
}

export async function handler(event: FunctionEvent): Promise<FunctionResponse> {
  if (event.httpMethod !== 'POST') {
    return jsonResponse(405, { error: 'Method not allowed.' }, { Allow: 'POST' });
  }

  try {
    const giftId = extractGiftId(event);
    const token = getHeader(event, 'x-edit-token');

    // Enforce gift ownership before issuing upload URLs or accepting any upload bytes
    const auth = await verifyGiftOwnership(giftId, token);
    if (!auth.ok) {
      return jsonResponse(auth.status, { error: auth.error });
    }

    const body = parseJsonBody(event);
    if (!body) {
      return jsonResponse(400, { error: 'Invalid request body.' });
    }

    const action = resolveAction(event);
    if (action === 'upload-url') return await handleCreateUploadUrl(giftId, body);
    if (action === 'confirm') return await handleConfirmDirectUpload(giftId, body);
    return await handleInlineUpload(giftId, body);
  } catch (error) {
    console.error('gifts-media-upload error:', error);
    return jsonResponse(500, { error: 'Unable to upload media file right now.' });
  }
}
