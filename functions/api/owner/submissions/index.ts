import { EXPERIENCE_ID } from '../../../../src/shared/experienceMeta.ts';
import { requireOwnerAuth } from '../../../_lib/auth.ts';
import { listSubmissions } from '../../../_lib/db.ts';
import { jsonResponse } from '../../../_lib/http.ts';
import type { Env } from '../../../_lib/types.ts';

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const denied = await requireOwnerAuth(request, env);
  if (denied) return denied;

  try {
    const items = await listSubmissions(env, EXPERIENCE_ID);
    return jsonResponse({ submissions: items });
  } catch {
    return jsonResponse({ error: 'Could not load submissions' }, 503);
  }
};
