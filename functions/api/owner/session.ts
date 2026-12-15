import { requireOwnerAuth } from '../../_lib/auth.ts';
import { jsonResponse } from '../../_lib/http.ts';
import type { Env } from '../../_lib/types.ts';

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const denied = await requireOwnerAuth(request, env);
  if (denied) return denied;
  return jsonResponse({ authenticated: true });
};
