import { get, set, del } from 'idb-keyval';
import type { GiftData, PublishedGiftMeta } from '../types/gift';

const DRAFT_KEY = 'atelier_active_draft_v1';
const SAVED_META_KEY = 'atelier_published_history_v1';

// Zero Supabase keys or service credentials exist in the browser.
// All publishing, editing, retrieval, deletion, and media uploads go through
// the secure same-origin /api/* backend (Netlify Functions in production,
// Express server.ts in local preview).

export async function saveDraftLocally(draft: GiftData): Promise<void> {
  try {
    await set(DRAFT_KEY, { ...draft, updatedAt: new Date().toISOString() });
  } catch (error) {
    console.warn('Could not autosave draft to IndexedDB:', error);
  }
}

export async function loadDraftLocally(): Promise<GiftData | null> {
  try {
    const saved = await get<GiftData>(DRAFT_KEY);
    return saved ?? null;
  } catch {
    return null;
  }
}

export async function clearDraftLocally(): Promise<void> {
  try {
    await del(DRAFT_KEY);
  } catch {
    // ignore
  }
}

export async function getPublishedHistory(): Promise<PublishedGiftMeta[]> {
  try {
    const items = await get<PublishedGiftMeta[]>(SAVED_META_KEY);
    return Array.isArray(items) ? items : [];
  } catch {
    return [];
  }
}

async function rememberPublishedGiftPublicMeta(meta: PublishedGiftMeta): Promise<void> {
  // Never persist private editToken or editUrl in browser storage (IndexedDB/localStorage).
  const publicOnly: PublishedGiftMeta = {
    id: meta.id,
    url: meta.url,
    createdAt: meta.createdAt,
    updatedAt: meta.updatedAt,
  };
  const existing = await getPublishedHistory();
  const next = [publicOnly, ...existing.filter((item) => item.id !== meta.id)].slice(0, 20);
  await set(SAVED_META_KEY, next);
}

export async function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Failed to read selected file.'));
    reader.readAsDataURL(file);
  });
}

export async function compressImageFile(file: File, maxDimension = 1600, quality = 0.86): Promise<string> {
  const raw = await fileToDataUrl(file);
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      let { width, height } = img;
      if (width > maxDimension || height > maxDimension) {
        const ratio = Math.min(maxDimension / width, maxDimension / height);
        width = Math.round(width * ratio);
        height = Math.round(height * ratio);
      }
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(raw);
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL('image/jpeg', quality));
    };
    img.onerror = () => resolve(raw);
    img.src = raw;
  });
}

export function buildGiftPublicUrl(id: string): string {
  return `${window.location.origin}/gift/${encodeURIComponent(id)}`;
}

export function buildPrivateEditUrl(id: string, editToken: string): string {
  // Using URL hash fragment (#edit=...) keeps the secret token off server access logs and Referer headers.
  return `${window.location.origin}/create#edit=${encodeURIComponent(id)}.${encodeURIComponent(editToken)}`;
}

const DIRECT_UPLOAD_THRESHOLD_BYTES = 3_500_000;

function dataUrlToBlob(dataUrl: string): { blob: Blob; mimeType: string; byteSize: number } {
  const match = /^data:([a-zA-Z0-9/+.-]+);base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
  if (!match) {
    throw new Error('Invalid media data encoding.');
  }
  const mimeType = match[1].toLowerCase();
  const binary = atob(match[2]);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return {
    blob: new Blob([bytes], { type: mimeType }),
    mimeType,
    byteSize: bytes.byteLength,
  };
}

async function uploadGiftOwnedMediaViaSignedUrl(
  giftId: string,
  editToken: string,
  dataUrl: string,
  mediaKind: 'image' | 'audio' | 'signature'
): Promise<{ storagePath: string; signedUrl: string }> {
  const { blob, mimeType, byteSize } = dataUrlToBlob(dataUrl);

  // Step A: Ask our server for a single-path, short-lived signed upload URL
  const signRes = await fetch(`/api/gifts/${encodeURIComponent(giftId)}/media/upload-url`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-edit-token': editToken,
    },
    body: JSON.stringify({ mimeType, byteSize, mediaKind }),
  });

  if (!signRes.ok) {
    const err = (await signRes.json().catch(() => ({}))) as { error?: string };
    throw new Error(err.error || 'Could not prepare secure upload.');
  }

  const signed = (await signRes.json()) as {
    storagePath: string;
    uploadUrl: string;
    mimeType: string;
  };

  // Step B: Upload raw binary directly to private Storage (no base64 JSON limit)
  const putRes = await fetch(signed.uploadUrl, {
    method: 'PUT',
    headers: { 'Content-Type': signed.mimeType || mimeType },
    body: blob,
  });

  if (!putRes.ok) {
    throw new Error('Direct file upload failed. Please try again.');
  }

  // Step C: Ask our server to inspect magic bytes & real size and register ownership
  const confirmRes = await fetch(`/api/gifts/${encodeURIComponent(giftId)}/media/confirm`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-edit-token': editToken,
    },
    body: JSON.stringify({ storagePath: signed.storagePath, mediaKind }),
  });

  if (!confirmRes.ok) {
    const err = (await confirmRes.json().catch(() => ({}))) as { error?: string };
    throw new Error(err.error || 'Uploaded file failed verification.');
  }

  return (await confirmRes.json()) as { storagePath: string; signedUrl: string };
}

async function uploadGiftOwnedMedia(
  giftId: string,
  editToken: string,
  dataUrl: string,
  mediaKind: 'image' | 'audio' | 'signature'
): Promise<{ storagePath: string; signedUrl: string }> {
  const approxDecodedBytes = Math.floor((dataUrl.length * 3) / 4);
  if (mediaKind === 'audio' || approxDecodedBytes > DIRECT_UPLOAD_THRESHOLD_BYTES) {
    return uploadGiftOwnedMediaViaSignedUrl(giftId, editToken, dataUrl, mediaKind);
  }

  const response = await fetch(`/api/gifts/${encodeURIComponent(giftId)}/media`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-edit-token': editToken,
    },
    body: JSON.stringify({ dataUrl, mediaKind }),
  });

  if (!response.ok) {
    const err = (await response.json().catch(() => ({}))) as { error?: string };
    throw new Error(err.error || 'Media upload failed.');
  }

  return (await response.json()) as { storagePath: string; signedUrl: string };
}

function stripInlineMediaForInitialCreate(gift: GiftData): GiftData {
  return {
    ...gift,
    gallery: {
      ...gift.gallery,
      photos: gift.gallery.photos.map((photo) => ({
        ...photo,
        url: photo.url.startsWith('data:') ? '' : photo.url,
      })),
    },
    music: {
      ...gift.music,
      audioUrl: gift.music.audioUrl?.startsWith('data:') ? null : gift.music.audioUrl,
    },
    letter: {
      ...gift.letter,
      signatureDataUrl:
        gift.letter.signatureDataUrl && gift.letter.signatureDataUrl.length <= 120_000
          ? gift.letter.signatureDataUrl
          : null,
    },
  };
}

async function uploadPendingMedia(
  gift: GiftData,
  giftId: string,
  editToken: string
): Promise<GiftData> {
  const photos = await Promise.all(
    gift.gallery.photos.map(async (photo) => {
      if (photo.url.startsWith('data:')) {
        const uploaded = await uploadGiftOwnedMedia(giftId, editToken, photo.url, 'image');
        return {
          ...photo,
          storagePath: uploaded.storagePath,
          url: uploaded.signedUrl,
        };
      }
      return photo;
    })
  );

  let audioUrl = gift.music.audioUrl;
  let audioStoragePath = gift.music.storagePath;
  if (audioUrl && audioUrl.startsWith('data:')) {
    const uploaded = await uploadGiftOwnedMedia(giftId, editToken, audioUrl, 'audio');
    audioStoragePath = uploaded.storagePath;
    audioUrl = uploaded.signedUrl;
  }

  let signatureDataUrl = gift.letter.signatureDataUrl;
  let signatureStoragePath = gift.letter.signatureStoragePath;
  if (signatureDataUrl && signatureDataUrl.startsWith('data:') && signatureDataUrl.length > 90_000) {
    const uploaded = await uploadGiftOwnedMedia(giftId, editToken, signatureDataUrl, 'signature');
    signatureStoragePath = uploaded.storagePath;
    signatureDataUrl = uploaded.signedUrl;
  }

  return {
    ...gift,
    gallery: { ...gift.gallery, photos },
    music: { ...gift.music, audioUrl, storagePath: audioStoragePath },
    letter: { ...gift.letter, signatureDataUrl, signatureStoragePath },
  };
}

function hasPendingInlineMedia(gift: GiftData): boolean {
  if (gift.gallery.photos.some((p) => p.url.startsWith('data:'))) return true;
  if (gift.music.audioUrl?.startsWith('data:')) return true;
  if (gift.letter.signatureDataUrl?.startsWith('data:') && gift.letter.signatureDataUrl.length > 90_000) {
    return true;
  }
  return false;
}

export async function publishGift(gift: GiftData): Promise<{ meta: PublishedGiftMeta; gift: GiftData }> {
  // Step 1: Allocate a CSPRNG gift ID + private edit token on the server.
  const initialPayload = stripInlineMediaForInitialCreate(gift);
  const createRes = await fetch('/api/gifts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ gift: initialPayload }),
  });

  if (!createRes.ok) {
    const err = (await createRes.json().catch(() => ({}))) as { error?: string };
    throw new Error(err.error || 'Could not publish your gift. Please try again.');
  }

  const created = (await createRes.json()) as {
    id: string;
    editToken: string;
    createdAt: string;
  };

  let finalGift: GiftData = { ...gift, id: created.id, createdAt: created.createdAt };

  // Step 2: Upload any photos, audio, or large signatures strictly under this owning gift ID.
  // If anything fails here, clean up the newly created partial gift row + uploaded files.
  if (hasPendingInlineMedia(gift)) {
    try {
      finalGift = await uploadPendingMedia(finalGift, created.id, created.editToken);
      const updateRes = await fetch(`/api/gifts/${encodeURIComponent(created.id)}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-edit-token': created.editToken,
        },
        body: JSON.stringify({ gift: finalGift }),
      });
      if (!updateRes.ok) {
        const err = (await updateRes.json().catch(() => ({}))) as { error?: string };
        throw new Error(err.error || 'Gift was created, but media links could not be saved.');
      }
    } catch (error) {
      await fetch(`/api/gifts/${encodeURIComponent(created.id)}`, {
        method: 'DELETE',
        headers: { 'x-edit-token': created.editToken },
      }).catch(() => undefined);
      throw error;
    }
  }

  const meta: PublishedGiftMeta = {
    id: created.id,
    editToken: created.editToken,
    url: buildGiftPublicUrl(created.id),
    editUrl: buildPrivateEditUrl(created.id, created.editToken),
    createdAt: created.createdAt,
  };

  await rememberPublishedGiftPublicMeta(meta);
  return { meta, gift: finalGift };
}

export async function updatePublishedGift(
  giftId: string,
  editToken: string,
  gift: GiftData
): Promise<{ meta: PublishedGiftMeta; gift: GiftData }> {
  const finalGift = await uploadPendingMedia(gift, giftId, editToken);
  const res = await fetch(`/api/gifts/${encodeURIComponent(giftId)}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'x-edit-token': editToken,
    },
    body: JSON.stringify({ gift: finalGift }),
  });

  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(err.error || 'Could not update your gift.');
  }

  const updated = (await res.json()) as { id: string; updatedAt: string };
  const meta: PublishedGiftMeta = {
    id: updated.id,
    editToken,
    url: buildGiftPublicUrl(updated.id),
    editUrl: buildPrivateEditUrl(updated.id, editToken),
    createdAt: gift.createdAt || updated.updatedAt,
    updatedAt: updated.updatedAt,
  };
  await rememberPublishedGiftPublicMeta(meta);
  return { meta, gift: { ...finalGift, updatedAt: updated.updatedAt } };
}

export async function deletePublishedGift(giftId: string, editToken: string): Promise<void> {
  const res = await fetch(`/api/gifts/${encodeURIComponent(giftId)}`, {
    method: 'DELETE',
    headers: { 'x-edit-token': editToken },
  });
  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(err.error || 'Could not delete this gift.');
  }
}

export async function fetchGiftForEditing(giftId: string, editToken: string): Promise<GiftData> {
  const res = await fetch(`/api/gifts/${encodeURIComponent(giftId)}/edit`, {
    headers: { 'x-edit-token': editToken },
  });
  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(err.error || 'Invalid or expired private edit link.');
  }
  const data = (await res.json()) as { gift: GiftData };
  return data.gift;
}

export async function fetchPublishedGift(id: string): Promise<GiftData> {
  const response = await fetch(`/api/gifts/${encodeURIComponent(id)}`);
  if (!response.ok) {
    const err = (await response.json().catch(() => ({}))) as { error?: string };
    throw new Error(err.error || 'This gift link could not be found.');
  }
  const data = (await response.json()) as { gift: GiftData };
  return data.gift;
}
