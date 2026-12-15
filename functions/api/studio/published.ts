import { getPublishedStudioConfig } from '../../_lib/db.ts';
import { jsonResponse } from '../../_lib/http.ts';
import type { Env } from '../../_lib/types.ts';

export const onRequestGet: PagesFunction<Env> = async ({ env }) => {
  try {
    const result = await getPublishedStudioConfig(env);
    return jsonResponse(result, 200);
  } catch {
    return jsonResponse({ error: 'Could not load studio configuration' }, 500);
  }
};
