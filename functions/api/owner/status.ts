import { getOwnerAuthStatus } from '../../_lib/db.ts';
import { jsonResponse } from '../../_lib/http.ts';
import type { Env } from '../../_lib/types.ts';

export const onRequestGet: PagesFunction<Env> = async ({ env }) => {
  try {
    const status = await getOwnerAuthStatus(env);
    return jsonResponse({ requiresFirstRunSetup: status.requiresFirstRunSetup });
  } catch {
    return jsonResponse({ error: 'Could not read owner auth status' }, 503);
  }
};
