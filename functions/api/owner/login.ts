import { signOwnerToken } from '../../_lib/auth.ts';
import { getOwnerAuthStatus, verifyOwnerPasscode } from '../../_lib/db.ts';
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
    if (status.requiresFirstRunSetup) {
      return jsonResponse({ error: 'Owner passcode has not been set up yet' }, 400);
    }

    const passcode = typeof parsed.data.passcode === 'string' ? parsed.data.passcode.trim() : '';
    if (!passcode || !(await verifyOwnerPasscode(env, passcode))) {
      return jsonResponse({ error: 'Invalid passcode' }, 401);
    }

    const token = await signOwnerToken(env, request.url);
    if (!token) {
      return jsonResponse(
        { error: 'SESSION_SECRET is not configured on the server.' },
        503
      );
    }

    return jsonResponse({ ok: true, token }, 200);
  } catch {
    return jsonResponse({ error: 'Authentication service unavailable' }, 503);
  }
};
