import { EXPERIENCE_ID } from '../../../src/shared/experienceMeta.ts';
import { checkDeliveryReadiness } from '../../_lib/db.ts';
import { jsonResponse } from '../../_lib/http.ts';
import { isSupabaseConfigured } from '../../_lib/supabase.ts';
import type { Env } from '../../_lib/types.ts';

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  try {
    const url = new URL(request.url);
    const rawExp = (url.searchParams.get('experienceId') || '').trim();
    const experienceId = /^[a-zA-Z0-9_-]{3,64}$/.test(rawExp) ? rawExp : EXPERIENCE_ID;

    const readiness = await checkDeliveryReadiness(env, experienceId);
    return jsonResponse({
      experienceId,
      deliveryConfigured: readiness.ready,
      missingParts: readiness.missing,
      supabaseBackupConfigured: isSupabaseConfigured(env),
    });
  } catch {
    return jsonResponse({ error: 'Could not check delivery status' }, 503);
  }
};
