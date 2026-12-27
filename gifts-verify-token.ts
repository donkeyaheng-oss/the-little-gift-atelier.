import {
  extractGiftId,
  getHeader,
  jsonResponse,
  signGiftMediaPaths,
  verifyGiftOwnership,
} from './_shared/security';
import type { FunctionEvent, FunctionResponse } from './_shared/security';

export async function handler(event: FunctionEvent): Promise<FunctionResponse> {
  if (event.httpMethod !== 'GET') {
    return jsonResponse(405, { error: 'Method not allowed.' }, { Allow: 'GET' });
  }

  try {
    const giftId = extractGiftId(event);
    const token = getHeader(event, 'x-edit-token');
    const auth = await verifyGiftOwnership(giftId, token);
    if (!auth.ok) {
      return jsonResponse(auth.status, { error: auth.error });
    }

    const signedPayload = await signGiftMediaPaths(auth.row.payload, giftId);

    // Explicitly omit edit_token_hash from response
    return jsonResponse(200, {
      id: auth.row.id,
      createdAt: auth.row.created_at,
      updatedAt: auth.row.updated_at,
      gift: {
        ...signedPayload,
        id: auth.row.id,
        createdAt: auth.row.created_at,
        updatedAt: auth.row.updated_at,
      },
    });
  } catch (error) {
    console.error('gifts-verify-token error:', error);
    return jsonResponse(500, { error: 'Unable to verify edit access right now.' });
  }
}
