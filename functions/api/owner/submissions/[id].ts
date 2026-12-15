import { requireOwnerAuth } from '../../../_lib/auth.ts';
import { deleteSubmissionById } from '../../../_lib/db.ts';
import { jsonResponse } from '../../../_lib/http.ts';
import type { Env } from '../../../_lib/types.ts';

export const onRequestDelete: PagesFunction<Env> = async ({ request, env, params }) => {
  const denied = await requireOwnerAuth(request, env);
  if (denied) return denied;

  const id = typeof params.id === 'string' ? params.id : '';
  if (!/^sub_[a-zA-Z0-9-]{8,64}$/.test(id)) {
    return jsonResponse({ error: 'Invalid submission id' }, 400);
  }

  try {
    const deleted = await deleteSubmissionById(env, id);
    if (!deleted) {
      return jsonResponse({ error: 'Submission not found' }, 404);
    }
    return jsonResponse({ ok: true });
  } catch {
    return jsonResponse({ error: 'Could not delete submission' }, 503);
  }
};
