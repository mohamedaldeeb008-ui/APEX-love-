import { sanitizeStudioConfig } from '../../../../src/shared/studioConfig.ts';
import { requireOwnerAuth } from '../../../_lib/auth.ts';
import { savePublishedStudioConfig } from '../../../_lib/db.ts';
import { jsonResponse, readJsonBody } from '../../../_lib/http.ts';
import type { Env } from '../../../_lib/types.ts';

export const onRequestPut: PagesFunction<Env> = async ({ request, env }) => {
  const denied = await requireOwnerAuth(request, env);
  if (denied) return denied;

  const parsed = await readJsonBody(request, 64 * 1024);
  if (!parsed.ok) {
    return jsonResponse({ error: parsed.error }, parsed.status);
  }

  try {
    const sanitized = sanitizeStudioConfig(parsed.data.config);
    const saved = await savePublishedStudioConfig(env, sanitized);
    return jsonResponse(saved);
  } catch {
    return jsonResponse({ error: 'Could not save studio design' }, 503);
  }
};
