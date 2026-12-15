import { EXPERIENCE_ID } from '../../../src/shared/experienceMeta.ts';
import { requireOwnerAuth } from '../../_lib/auth.ts';
import { checkDeliveryReadiness, saveExperienceDeliverySettings } from '../../_lib/db.ts';
import {
  isValidEmailAddress,
  isValidSenderString,
  jsonResponse,
  readJsonBody,
} from '../../_lib/http.ts';
import { isSupabaseConfigured } from '../../_lib/supabase.ts';
import type { Env } from '../../_lib/types.ts';

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const denied = await requireOwnerAuth(request, env);
  if (denied) return denied;

  try {
    const readiness = await checkDeliveryReadiness(env, EXPERIENCE_ID);
    return jsonResponse({
      experienceId: EXPERIENCE_ID,
      recipientEmail: readiness.settings.recipientEmail,
      senderFrom: readiness.settings.senderFrom,
      updatedAt: readiness.settings.updatedAt,
      envResendKeyConfigured: Boolean((env.RESEND_API_KEY || '').trim()),
      envFromConfigured: Boolean((env.RESEND_FROM_EMAIL || '').trim()),
      envSupabaseConfigured: isSupabaseConfigured(env),
      deliveryReady: readiness.ready,
      missingParts: readiness.missing,
    });
  } catch {
    return jsonResponse({ error: 'Could not load owner settings' }, 503);
  }
};

export const onRequestPut: PagesFunction<Env> = async ({ request, env }) => {
  const denied = await requireOwnerAuth(request, env);
  if (denied) return denied;

  const parsed = await readJsonBody(request, 16 * 1024);
  if (!parsed.ok) {
    return jsonResponse({ error: parsed.error }, parsed.status);
  }

  const recipientEmail =
    typeof parsed.data.recipientEmail === 'string' ? parsed.data.recipientEmail.trim() : '';
  const senderFrom =
    typeof parsed.data.senderFrom === 'string' ? parsed.data.senderFrom.trim() : '';

  if (!recipientEmail || !isValidEmailAddress(recipientEmail)) {
    return jsonResponse({ error: 'Please provide a valid recipient email address.' }, 400);
  }

  if (senderFrom && !isValidSenderString(senderFrom)) {
    return jsonResponse(
      {
        error: 'Sender address must be a valid email or "Name <email@domain.com>" format.',
      },
      400
    );
  }

  try {
    await saveExperienceDeliverySettings(env, EXPERIENCE_ID, {
      recipientEmail,
      senderFrom,
    });

    const readiness = await checkDeliveryReadiness(env, EXPERIENCE_ID);
    return jsonResponse({
      ok: true,
      experienceId: EXPERIENCE_ID,
      recipientEmail: readiness.settings.recipientEmail,
      senderFrom: readiness.settings.senderFrom,
      updatedAt: readiness.settings.updatedAt,
      deliveryReady: readiness.ready,
      missingParts: readiness.missing,
    });
  } catch {
    return jsonResponse({ error: 'Could not save email settings' }, 503);
  }
};
