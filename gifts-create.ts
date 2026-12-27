import {
  generateEditToken,
  generateGiftId,
  hashEditToken,
  jsonResponse,
  parseJsonBody,
  sanitizeGiftPayload,
  supabaseFetch,
} from './_shared/security';
import type { FunctionEvent, FunctionResponse } from './_shared/security';

export async function handler(event: FunctionEvent): Promise<FunctionResponse> {
  if (event.httpMethod !== 'POST') {
    return jsonResponse(405, { error: 'Method not allowed.' }, { Allow: 'POST' });
  }

  try {
    const body = parseJsonBody(event);
    const rawGift = body?.gift as Record<string, unknown> | undefined;
    if (!rawGift || typeof rawGift !== 'object' || Array.isArray(rawGift)) {
      return jsonResponse(400, { error: 'Missing gift configuration.' });
    }

    const giftId = generateGiftId();
    const editToken = generateEditToken();
    const editTokenHash = hashEditToken(editToken);

    const { payload, title, occasion, recipientName, senderName } = sanitizeGiftPayload(
      rawGift,
      giftId,
      new Set() // New gift owns no uploaded storage objects yet
    );

    const res = await supabaseFetch('/rest/v1/gifts', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Prefer: 'return=representation',
      },
      body: JSON.stringify({
        id: giftId,
        occasion,
        title,
        recipient_name: recipientName,
        sender_name: senderName,
        payload,
        edit_token_hash: editTokenHash,
      }),
    });

    if (!res.ok) {
      return jsonResponse(500, { error: 'Unable to publish gift right now.' });
    }

    const inserted = (await res.json()) as Array<{ id: string; created_at: string }>;
    const row = inserted[0];

    // Return the private edit token ONCE to the creator; only its hash is stored.
    return jsonResponse(201, {
      id: row?.id || giftId,
      editToken,
      createdAt: row?.created_at || new Date().toISOString(),
      path: `/gift/${giftId}`,
    });
  } catch (error) {
    console.error('gifts-create error:', error);
    const message =
      error instanceof Error && error.message.includes('size')
        ? error.message
        : 'Unable to publish gift right now.';
    return jsonResponse(error instanceof Error && error.message.includes('size') ? 413 : 500, {
      error: message,
    });
  }
}
