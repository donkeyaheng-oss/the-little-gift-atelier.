import {
  deleteStorageObjects,
  extractGiftId,
  fetchPublicGiftRow,
  getHeader,
  isValidGiftId,
  jsonResponse,
  parseJsonBody,
  sanitizeGiftPayload,
  signGiftMediaPaths,
  supabaseFetch,
  verifyGiftOwnership,
} from './_shared/security';
import type { FunctionEvent, FunctionResponse } from './_shared/security';

async function fetchOwnedMediaPaths(giftId: string): Promise<Set<string>> {
  const res = await supabaseFetch(
    `/rest/v1/gift_media?gift_id=eq.${encodeURIComponent(giftId)}&select=storage_path`
  );
  if (!res.ok) throw new Error('Could not verify media ownership.');
  const rows = (await res.json()) as Array<{ storage_path: string }>;
  return new Set(rows.map((r) => r.storage_path));
}

export async function handler(event: FunctionEvent): Promise<FunctionResponse> {
  const giftId = extractGiftId(event);
  if (!isValidGiftId(giftId)) {
    return jsonResponse(400, { error: 'Invalid gift ID format.' });
  }

  try {
    // Public recipient read: NEVER returns edit_token_hash, never lists other gifts
    if (event.httpMethod === 'GET') {
      const row = await fetchPublicGiftRow(giftId);
      if (!row) {
        return jsonResponse(404, {
          error: 'This gift link could not be found or has been removed.',
        });
      }
      const signedPayload = await signGiftMediaPaths(row.payload, giftId);
      return jsonResponse(200, {
        id: row.id,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
        gift: {
          ...signedPayload,
          id: row.id,
          createdAt: row.created_at,
          updatedAt: row.updated_at,
        },
      });
    }

    // Authenticated creator update: requires matching private x-edit-token
    if (event.httpMethod === 'PUT') {
      const token = getHeader(event, 'x-edit-token');
      const auth = await verifyGiftOwnership(giftId, token);
      if (!auth.ok) {
        return jsonResponse(auth.status, { error: auth.error });
      }

      const body = parseJsonBody(event);
      const rawGift = body?.gift as Record<string, unknown> | undefined;
      if (!rawGift || typeof rawGift !== 'object' || Array.isArray(rawGift)) {
        return jsonResponse(400, { error: 'Missing gift data.' });
      }

      const ownedPaths = await fetchOwnedMediaPaths(giftId);
      const { payload, title, occasion, recipientName, senderName } = sanitizeGiftPayload(
        rawGift,
        giftId,
        ownedPaths
      );

      const res = await supabaseFetch(`/rest/v1/gifts?id=eq.${encodeURIComponent(giftId)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Prefer: 'return=representation',
        },
        body: JSON.stringify({
          occasion,
          title,
          recipient_name: recipientName,
          sender_name: senderName,
          payload,
        }),
      });

      if (!res.ok) {
        return jsonResponse(500, { error: 'Unable to update gift right now.' });
      }

      const updatedRows = (await res.json()) as Array<{ updated_at: string }>;
      return jsonResponse(200, {
        id: giftId,
        updatedAt: updatedRows[0]?.updated_at || new Date().toISOString(),
        path: `/gift/${giftId}`,
      });
    }

    // Authenticated creator delete: removes owned storage objects then cascades DB rows
    if (event.httpMethod === 'DELETE') {
      const token = getHeader(event, 'x-edit-token');
      const auth = await verifyGiftOwnership(giftId, token);
      if (!auth.ok) {
        return jsonResponse(auth.status, { error: auth.error });
      }

      const ownedPaths = await fetchOwnedMediaPaths(giftId);
      if (ownedPaths.size > 0) {
        const storageDel = await deleteStorageObjects([...ownedPaths]);
        if (!storageDel.ok) {
          console.error('Storage delete failed before DB row removal:', giftId, storageDel.status);
          return jsonResponse(502, {
            error: 'Could not remove stored media files. Please try deleting this gift again.',
          });
        }
      }

      const delRes = await supabaseFetch(`/rest/v1/gifts?id=eq.${encodeURIComponent(giftId)}`, {
        method: 'DELETE',
      });
      if (!delRes.ok) {
        return jsonResponse(500, { error: 'Unable to delete gift right now.' });
      }

      return jsonResponse(200, { deleted: true });
    }

    return jsonResponse(
      405,
      { error: 'Method not allowed.' },
      { Allow: 'GET, PUT, DELETE' }
    );
  } catch (error) {
    console.error('gifts-by-id error:', error);
    const isSizeError = error instanceof Error && error.message.includes('size');
    return jsonResponse(isSizeError ? 413 : 500, {
      error: isSizeError ? error.message : 'Unable to process gift request right now.',
    });
  }
}
