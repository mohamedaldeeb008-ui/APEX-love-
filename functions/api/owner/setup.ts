import { signOwnerToken } from '../../_lib/auth.ts';
import { claimInitialOwnerPasscode, getOwnerAuthStatus } from '../../_lib/db.ts';
import { jsonResponse, readJsonBody } from '../../_lib/http.ts';
import { checkRateLimit } from '../../_lib/rateLimit.ts';
import type { Env } from '../../_lib/types.ts';

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const rateBlocked = await checkRateLimit(request, env, 'owner_auth', 15, 15 * 60 * 1000);
  if (rateBlocked) return rateBlocked;

  const parsed = await readJsonBody(request, 16 * 1024);
  if (!parsed.ok) {
    return jsonResponse({ error: parsed.error }, parsed.status);
  }

  try {
    const status = await getOwnerAuthStatus(env);
    if (!status.requiresFirstRunSetup) {
      return jsonResponse({ error: 'Owner passcode is already configured' }, 409);
    }

    const passcode = typeof parsed.data.passcode === 'string' ? parsed.data.passcode.trim() : '';
    if (passcode.length < 6 || passcode.length > 128) {
      return jsonResponse({ error: 'Passcode must be between 6 and 128 characters' }, 400);
    }

    const claimed = await claimInitialOwnerPasscode(env, passcode);
    if (!claimed) {
      return jsonResponse({ error: 'Owner passcode already claimed' }, 409);
    }

    const token = await signOwnerToken(env, request.url);
    if (!token) {
      return jsonResponse(
        { error: 'SESSION_SECRET is not configured on the server.' },
        503
      );
    }

    return jsonResponse({ ok: true, token }, 201);
  } catch {
    return jsonResponse({ error: 'Failed to initialize owner passcode' }, 503);
  }
};
