import { jsonResponse } from './http.ts';
import type { Env } from './types.ts';

const TOKEN_TTL_MS = 12 * 60 * 60 * 1000;
const PBKDF2_ITERATIONS = 100_000;

// Lazily initialized ONLY inside a request handler for local wrangler pages dev on localhost when SESSION_SECRET is unset.
let localDevSecret: string | null = null;

interface TokenPayload {
  role: 'owner';
  iat: number;
  exp: number;
}

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder();

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function hexToBytes(hex: string): Uint8Array | null {
  if (hex.length % 2 !== 0 || !/^[0-9a-fA-F]+$/.test(hex)) return null;
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

function base64UrlEncode(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlDecode(str: string): Uint8Array | null {
  if (!/^[A-Za-z0-9_-]+$/.test(str)) return null;
  const padded = str.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (str.length % 4)) % 4);
  try {
    const binary = atob(padded);
    const out = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      out[i] = binary.charCodeAt(i);
    }
    return out;
  } catch {
    return null;
  }
}

function constantTimeEqualBytes(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}

export async function constantTimeEqualText(a: string, b: string): Promise<boolean> {
  const [digestA, digestB] = await Promise.all([
    crypto.subtle.digest('SHA-256', textEncoder.encode(a)),
    crypto.subtle.digest('SHA-256', textEncoder.encode(b)),
  ]);
  return constantTimeEqualBytes(new Uint8Array(digestA), new Uint8Array(digestB));
}

export async function hashPassword(password: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    textEncoder.encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const derivedBits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt,
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256',
    },
    keyMaterial,
    256
  );
  return `pbkdf2_sha256$${PBKDF2_ITERATIONS}$${bytesToHex(salt)}$${bytesToHex(new Uint8Array(derivedBits))}`;
}

export async function verifyPasswordHash(password: string, stored: string): Promise<boolean> {
  const parts = stored.split('$');
  if (parts.length !== 4 || parts[0] !== 'pbkdf2_sha256') return false;

  const iterations = Number(parts[1]);
  const salt = hexToBytes(parts[2]);
  const expected = hexToBytes(parts[3]);
  if (!Number.isInteger(iterations) || iterations < 10_000 || iterations > 500_000 || !salt || !expected) {
    return false;
  }

  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    textEncoder.encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const actualBits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt,
      iterations,
      hash: 'SHA-256',
    },
    keyMaterial,
    expected.length * 8
  );
  return constantTimeEqualBytes(expected, new Uint8Array(actualBits));
}

function resolveSessionSecret(env: Env, requestUrl: string): string | null {
  const configured = (env.SESSION_SECRET || '').trim();
  if (configured.length >= 16) {
    return configured;
  }
  try {
    const host = new URL(requestUrl).hostname;
    if (host === 'localhost' || host === '127.0.0.1') {
      if (!localDevSecret) {
        localDevSecret = `${crypto.randomUUID()}-${crypto.randomUUID()}`;
      }
      return localDevSecret;
    }
  } catch {
    // ignore URL parse error
  }
  return null;
}

async function importHmacKey(secret: string, usage: 'sign' | 'verify'): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    'raw',
    textEncoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    [usage]
  );
}

export async function signOwnerToken(env: Env, requestUrl: string): Promise<string | null> {
  const secret = resolveSessionSecret(env, requestUrl);
  if (!secret) return null;

  const now = Date.now();
  const payload: TokenPayload = {
    role: 'owner',
    iat: now,
    exp: now + TOKEN_TTL_MS,
  };
  const encodedPayload = base64UrlEncode(textEncoder.encode(JSON.stringify(payload)));
  const key = await importHmacKey(secret, 'sign');
  const signature = await crypto.subtle.sign('HMAC', key, textEncoder.encode(encodedPayload));
  return `${encodedPayload}.${base64UrlEncode(new Uint8Array(signature))}`;
}

export async function verifyOwnerToken(
  token: string,
  env: Env,
  requestUrl: string
): Promise<boolean> {
  const secret = resolveSessionSecret(env, requestUrl);
  if (!secret) return false;

  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [encodedPayload, encodedSig] = parts;
  if (!encodedPayload || !encodedSig) return false;

  const sigBytes = base64UrlDecode(encodedSig);
  const payloadBytes = base64UrlDecode(encodedPayload);
  if (!sigBytes || !payloadBytes) return false;

  const key = await importHmacKey(secret, 'verify');
  const isValidSig = await crypto.subtle.verify(
    'HMAC',
    key,
    sigBytes,
    textEncoder.encode(encodedPayload)
  );
  if (!isValidSig) return false;

  try {
    const parsed = JSON.parse(textDecoder.decode(payloadBytes)) as TokenPayload;
    return parsed.role === 'owner' && typeof parsed.exp === 'number' && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

export async function requireOwnerAuth(request: Request, env: Env): Promise<Response | null> {
  const header = request.headers.get('authorization') || '';
  if (!header.startsWith('Bearer ')) {
    return jsonResponse({ error: 'Authentication required' }, 401);
  }
  const token = header.slice('Bearer '.length).trim();
  if (!token || !(await verifyOwnerToken(token, env, request.url))) {
    return jsonResponse({ error: 'Invalid or expired owner session' }, 401);
  }
  return null;
}
