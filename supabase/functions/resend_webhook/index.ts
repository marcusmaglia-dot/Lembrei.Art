import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';

function timingSafeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}

function base64ToBytes(b64: string): Uint8Array {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    bytes[i] = bin.charCodeAt(i);
  }
  return bytes;
}

function bytesToBase64(bytes: Uint8Array): string {
  let bin = '';
  for (let i = 0; i < bytes.length; i++) {
    bin += String.fromCharCode(bytes[i]);
  }
  return btoa(bin);
}

async function verifySvixSignature(
  payload: string,
  headers: Headers,
  secret: string
): Promise<boolean> {
  const svixId = headers.get('svix-id');
  const svixTimestamp = headers.get('svix-timestamp');
  const svixSignature = headers.get('svix-signature');

  if (!svixId || !svixTimestamp || !svixSignature) {
    return false;
  }

  // Tolerância de 5 minutos para evitar replay attacks
  const timestampSec = Number(svixTimestamp);
  if (!Number.isFinite(timestampSec) || Math.abs(Math.floor(Date.now() / 1000) - timestampSec) > 300) {
    return false;
  }

  const rawSecret = secret.startsWith('whsec_') ? secret.slice(6) : secret;
  const keyBytes = base64ToBytes(rawSecret);

  const cryptoKey = await crypto.subtle.importKey(
    'raw',
    keyBytes,
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );

  const signedContent = new TextEncoder().encode(`${svixId}.${svixTimestamp}.${payload}`);
  const signatureBuffer = await crypto.subtle.sign('HMAC', cryptoKey, signedContent);
  const expectedSig = bytesToBase64(new Uint8Array(signatureBuffer));
  const expectedBytes = new TextEncoder().encode(expectedSig);

  const signatures = svixSignature.split(' ');
  for (const sigEntry of signatures) {
    const [version, sigValue] = sigEntry.split(',');
    if (version === 'v1' && sigValue) {
      const actualBytes = new TextEncoder().encode(sigValue);
      if (timingSafeEqual(expectedBytes, actualBytes)) {
        return true;
      }
    }
  }

  return false;
}

serve(async (req) => {
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ success: false, error: 'Method not allowed' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const webhookSecret = Deno.env.get('RESEND_WEBHOOK_SECRET');
  if (!webhookSecret) {
    return new Response(
      JSON.stringify({ success: false, error: 'RESEND_WEBHOOK_SECRET não configurada.' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }

  const rawBody = await req.text();
  const isValid = await verifySvixSignature(rawBody, req.headers, webhookSecret);
  if (!isValid) {
    return new Response(JSON.stringify({ success: false, error: 'Assinatura inválida.' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    const event = JSON.parse(rawBody) as { type?: string; data?: Record<string, unknown> };
    console.log('[resend_webhook] Evento recebido:', event.type);

    return new Response(JSON.stringify({ received: true, type: event.type ?? null }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch {
    return new Response(JSON.stringify({ success: false, error: 'Payload JSON inválido.' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }
});

