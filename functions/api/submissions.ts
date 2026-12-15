import { EXPERIENCE_ID, PROJECT_NAME } from '../../src/shared/experienceMeta.ts';
import {
  acquireSubmissionLock,
  checkDeliveryReadiness,
  createSubmission,
  findSubmissionBySubmissionId,
  releaseSubmissionLock,
} from '../_lib/db.ts';
import { buildStructuredAnswers, sendAnswersViaResend } from '../_lib/email.ts';
import { jsonResponse, readJsonBody } from '../_lib/http.ts';
import { checkRateLimit } from '../_lib/rateLimit.ts';
import { saveBackupToSupabase } from '../_lib/supabase.ts';
import type { Env } from '../_lib/types.ts';

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const rateBlocked = await checkRateLimit(request, env, 'submissions', 12, 15 * 60 * 1000);
  if (rateBlocked) return rateBlocked;

  const parsed = await readJsonBody(request, 64 * 1024);
  if (!parsed.ok) {
    return jsonResponse({ ok: false, code: 'INVALID_BODY', error: parsed.error }, parsed.status);
  }
  const body = parsed.data;

  // Enforce explicit visitor consent before doing anything
  if (body.consentGiven !== true) {
    return jsonResponse(
      {
        ok: false,
        code: 'CONSENT_REQUIRED',
        error: 'Explicit visitor consent is required before sending.',
      },
      400
    );
  }

  const rawExperienceId = typeof body.experienceId === 'string' ? body.experienceId.trim() : '';
  const experienceId = /^[a-zA-Z0-9_-]{3,64}$/.test(rawExperienceId)
    ? rawExperienceId
    : EXPERIENCE_ID;

  const rawSubId = typeof body.submissionId === 'string' ? body.submissionId.trim() : '';
  const submissionId = /^[a-zA-Z0-9_-]{8,80}$/.test(rawSubId)
    ? rawSubId
    : `sub_${crypto.randomUUID()}`;

  const rawAnswers = body.answers;
  if (!rawAnswers || typeof rawAnswers !== 'object' || Array.isArray(rawAnswers)) {
    return jsonResponse({ ok: false, code: 'INVALID_ANSWERS', error: 'Invalid answers payload' }, 400);
  }

  const entries = Object.entries(rawAnswers as Record<string, unknown>);
  if (entries.length > 25) {
    return jsonResponse({ ok: false, code: 'TOO_MANY_FIELDS', error: 'Too many answer fields' }, 400);
  }

  const sanitizedAnswers: Record<string, string> = {};
  for (const [key, val] of entries) {
    if (
      typeof key === 'string' &&
      /^[a-zA-Z0-9_-]{1,32}$/.test(key) &&
      typeof val === 'string' &&
      val.length <= 160
    ) {
      sanitizedAnswers[key] = val.trim();
    }
  }

  const rawSkipped = Array.isArray(body.skippedQuestionIds) ? body.skippedQuestionIds : [];
  const sanitizedSkipped = rawSkipped
    .filter((id): id is string => typeof id === 'string' && /^[a-zA-Z0-9_-]{1,32}$/.test(id))
    .slice(0, 25);

  const rawHeartNote = typeof body.heartNote === 'string' ? body.heartNote.trim() : '';
  if (rawHeartNote.length > 4000) {
    return jsonResponse(
      { ok: false, code: 'NOTE_TOO_LONG', error: 'Written message exceeds 4000 characters' },
      400
    );
  }

  if (
    Object.keys(sanitizedAnswers).length === 0 &&
    sanitizedSkipped.length === 0 &&
    rawHeartNote.length === 0
  ) {
    return jsonResponse(
      {
        ok: false,
        code: 'EMPTY_SUBMISSION',
        error: 'Please select at least one answer or write a short message before sending.',
      },
      400
    );
  }

  const language = body.language === 'en' ? 'en' : 'ar';

  try {
    // 1. Deduplication check: never send duplicate emails for an already delivered submissionId
    const existing = await findSubmissionBySubmissionId(env, submissionId);
    if (existing && existing.emailDelivered) {
      return jsonResponse(
        {
          ok: true,
          duplicatePrevented: true,
          id: existing.id,
          submissionId: existing.submissionId,
          createdAt: existing.createdAt,
          emailDelivered: true,
          supabaseSaved: existing.supabaseSaved,
        },
        200
      );
    }

    // 2. Check email delivery configuration BEFORE acquiring lock or claiming success
    const readiness = await checkDeliveryReadiness(env, experienceId);
    if (!readiness.ready) {
      return jsonResponse(
        {
          ok: false,
          code: 'EMAIL_NOT_CONFIGURED',
          missingParts: readiness.missing,
          error:
            language === 'ar'
              ? 'خدمة استلام البريد غير مهيأة بعد من قِبل صاحب الموقع. لم يتم إرسال أي شيء.'
              : 'Owner email delivery is not configured yet. Nothing was sent.',
        },
        503
      );
    }

    // 3. Acquire atomic lock so concurrent edge requests with the same submissionId cannot double-send
    const lockAcquired = await acquireSubmissionLock(env, submissionId);
    if (!lockAcquired) {
      const racedExisting = await findSubmissionBySubmissionId(env, submissionId);
      if (racedExisting && racedExisting.emailDelivered) {
        return jsonResponse(
          {
            ok: true,
            duplicatePrevented: true,
            id: racedExisting.id,
            submissionId: racedExisting.submissionId,
            createdAt: racedExisting.createdAt,
            emailDelivered: true,
            supabaseSaved: racedExisting.supabaseSaved,
          },
          200
        );
      }
      return jsonResponse(
        {
          ok: false,
          code: 'SUBMISSION_IN_PROGRESS',
          error:
            language === 'ar'
              ? 'طلب الإرسال قيد المعالجة بالفعل، يرجى الانتظار لحظة.'
              : 'Your submission is already being processed. Please wait a moment.',
        },
        409
      );
    }

    try {
      const submittedAt = new Date().toISOString();
      const structuredAnswers = buildStructuredAnswers(sanitizedAnswers, sanitizedSkipped);

      const emailResult = await sendAnswersViaResend({
        recipientEmail: readiness.settings.recipientEmail,
        fromAddress: readiness.settings.senderFrom,
        apiKey: readiness.apiKey,
        payload: {
          submissionId,
          experienceId,
          projectName: PROJECT_NAME,
          language,
          submittedAt,
          writtenMessage: rawHeartNote,
          structuredAnswers,
        },
      });

      if (!emailResult.delivered) {
        // Log only non-sensitive provider error code — never log personal answers or heart notes
        console.error(`Email delivery failed [${emailResult.errorCode || 'UNKNOWN'}]`);
        return jsonResponse(
          {
            ok: false,
            code: emailResult.errorCode || 'EMAIL_DELIVERY_FAILED',
            error:
              language === 'ar'
                ? 'تعذر إرسال البريد الإلكتروني في هذه اللحظة. يمكنكِ المحاولة مجدداً.'
                : 'Could not deliver the email right now. Please try again.',
          },
          502
        );
      }

      // Optional Supabase backup strictly after consent & email confirmation
      const supabaseResult = await saveBackupToSupabase(env, {
        experienceId,
        submissionId,
        answers: structuredAnswers,
        writtenMessage: rawHeartNote,
        language,
        submittedAt,
        consentGiven: true,
      });

      if (supabaseResult.configured && !supabaseResult.saved) {
        console.error(`Supabase backup warning: ${supabaseResult.errorMessage || 'failed'}`);
      }

      const created = await createSubmission(env, {
        experienceId,
        submissionId,
        answers: sanitizedAnswers,
        heartNote: rawHeartNote,
        language,
        consentGiven: true,
        emailDelivered: true,
        emailMessageId: emailResult.providerMessageId || '',
        supabaseSaved: supabaseResult.saved,
        createdAt: submittedAt,
      });

      return jsonResponse(
        {
          ok: true,
          id: created.id,
          submissionId: created.submissionId,
          createdAt: created.createdAt,
          emailDelivered: true,
          supabaseSaved: created.supabaseSaved,
        },
        201
      );
    } finally {
      await releaseSubmissionLock(env, submissionId).catch(() => {});
    }
  } catch {
    return jsonResponse(
      {
        ok: false,
        code: 'SERVICE_UNAVAILABLE',
        error:
          language === 'ar'
            ? 'الخدمة غير متاحة مؤقتاً. لم يتم إرسال شيء، يمكنكِ المحاولة لاحقاً.'
            : 'Service is temporarily unavailable. Nothing was sent—please try again shortly.',
      },
      503
    );
  }
};
