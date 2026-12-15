import { requireOwnerAuth } from '../../../_lib/auth.ts';
import { resetPublishedStudioConfig } from '../../../_lib/db.ts';
import { jsonResponse } from '../../../_lib/http.ts';
import type { Env } from '../../../_lib/types.ts';

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const denied = await requireOwnerAuth(request, env);
  if (denied) return denied;

  try {
    const reset = await resetPublishedStudioConfig(env);
    return jsonResponse(reset);
  } catch {
    return jsonResponse({ error: 'Could not restore original design' }, 503);
  }
};
