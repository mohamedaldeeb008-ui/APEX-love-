import {
  EXPERIENCE_ID,
  PROJECT_NAME,
  QUESTION_CATALOG,
  RECIPIENT_NAME,
} from '../shared/experienceMeta';
import type { Language } from '../shared/betweenUsContent';

export interface StructuredQuestionAnswer {
  questionId: string;
  order: number;
  questionAr: string;
  questionEn: string;
  optionId: string | null;
  answerAr: string;
  answerEn: string;
  status: 'answered' | 'skipped' | 'unanswered';
}

export interface ConsentedSubmissionInput {
  submissionId: string;
  answers: Record<string, string>;
  skippedQuestionIds: string[];
  heartNote: string;
  language: Language;
  consentGiven: boolean;
}

export interface EmailSubmissionResult {
  ok: boolean;
  createdAt?: string;
  errorCode?: string;
  error?: string;
}

export function buildStructuredAnswers(
  selectedAnswers: Record<string, string>,
  skippedQuestionIds: string[]
): StructuredQuestionAnswer[] {
  const skippedSet = new Set(skippedQuestionIds);

  return QUESTION_CATALOG.map((q) => {
    const selectedOptId = selectedAnswers[q.id];
    const matchedOpt = selectedOptId ? q.options[selectedOptId] : undefined;

    if (matchedOpt) {
      return {
        questionId: q.id,
        order: q.order,
        questionAr: q.questionAr,
        questionEn: q.questionEn,
        optionId: selectedOptId,
        answerAr: matchedOpt.ar,
        answerEn: matchedOpt.en,
        status: 'answered',
      };
    }

    if (skippedSet.has(q.id)) {
      return {
        questionId: q.id,
        order: q.order,
        questionAr: q.questionAr,
        questionEn: q.questionEn,
        optionId: null,
        answerAr: 'تم تخطي هذا السؤال',
        answerEn: 'Skipped by visitor',
        status: 'skipped',
      };
    }

    return {
      questionId: q.id,
      order: q.order,
      questionAr: q.questionAr,
      questionEn: q.questionEn,
      optionId: null,
      answerAr: 'لم تتم الإجابة عليه',
      answerEn: 'Unanswered',
      status: 'unanswered',
    };
  });
}

function formatReadableEmailBody(
  structuredAnswers: StructuredQuestionAnswer[],
  input: ConsentedSubmissionInput,
  submittedAt: string
): { subject: string; message: string } {
  const subject = `${PROJECT_NAME} — ${RECIPIENT_NAME}'s Answers`;
  const isArabic = input.language === 'ar';
  const formattedDate = new Date(submittedAt).toLocaleString(
    isArabic ? 'ar-EG' : 'en-US',
    { dateStyle: 'full', timeStyle: 'short' }
  );

  const qaLines = structuredAnswers.map((item) => {
    const questionLine = `${item.order}. ${item.questionAr}\n   (${item.questionEn})`;
    const answerLine =
      item.status === 'answered'
        ? `   → ${item.answerAr} | ${item.answerEn}`
        : `   → [${item.answerAr} / ${item.answerEn}]`;
    return `${questionLine}\n${answerLine}`;
  });

  const message = [
    `APEX Love · ${PROJECT_NAME} (${EXPERIENCE_ID})`,
    isArabic
      ? 'تم إرسال هذه الإجابات بموافقة صريحة من كامي.'
      : 'Submitted with explicit consent from Kamee.',
    `Submission ID: ${input.submissionId}`,
    `Language: ${isArabic ? 'العربية (Arabic)' : 'English'}`,
    `Time: ${formattedDate}`,
    '',
    '────────────────────────────────────',
    isArabic ? 'إجابات الأسئلة الأحد عشر:' : 'Answers to the 11 Questions:',
    '────────────────────────────────────',
    '',
    ...qaLines,
    '',
    '────────────────────────────────────',
    isArabic ? 'المساحة المكتوبة من القلب:' : 'Written Message from Her Heart:',
    '────────────────────────────────────',
    input.heartNote.trim() || (isArabic ? '(لم تكتب رسالة إضافية)' : '(No additional message written)'),
  ].join('\n');

  return { subject, message };
}

export async function submitConsentedAnswers(
  input: ConsentedSubmissionInput
): Promise<EmailSubmissionResult> {
  if (input.consentGiven !== true) {
    return {
      ok: false,
      errorCode: 'CONSENT_REQUIRED',
      error:
        input.language === 'ar'
          ? 'تُطلب الموافقة الصريحة قبل إرسال الإجابات.'
          : 'Explicit consent is required before sending.',
    };
  }

  const trimmedNote = input.heartNote.trim();
  const hasAnswers = Object.keys(input.answers).length > 0;
  const hasSkipped = input.skippedQuestionIds.length > 0;

  if (!hasAnswers && !hasSkipped && trimmedNote.length === 0) {
    return {
      ok: false,
      errorCode: 'EMPTY_SUBMISSION',
      error:
        input.language === 'ar'
          ? 'اختاري إجابة واحدة على الأقل أو اكتبي كلمة قبل الإرسال.'
          : 'Please select at least one answer or write a short note before sending.',
    };
  }

  const web3formsKey = (import.meta.env.VITE_WEB3FORMS_ACCESS_KEY ?? '').trim();
  const formspreeEndpoint = (import.meta.env.VITE_FORMSPREE_ENDPOINT ?? '').trim();

  if (!web3formsKey && !formspreeEndpoint) {
    return {
      ok: false,
      errorCode: 'EMAIL_NOT_CONFIGURED',
      error:
        input.language === 'ar'
          ? 'لم يتم ربط خدمة استلام البريد بعد (VITE_WEB3FORMS_ACCESS_KEY). لم يتم إرسال أي شيء.'
          : 'Email delivery is not configured yet (VITE_WEB3FORMS_ACCESS_KEY). Nothing was sent.',
    };
  }

  const submittedAt = new Date().toISOString();
  const structuredAnswers = buildStructuredAnswers(input.answers, input.skippedQuestionIds);
  const { subject, message } = formatReadableEmailBody(structuredAnswers, input, submittedAt);

  try {
    if (web3formsKey) {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          access_key: web3formsKey,
          subject,
          from_name: `APEX Love · ${PROJECT_NAME}`,
          submission_id: input.submissionId,
          language: input.language,
          message,
        }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        success?: boolean;
        message?: string;
      };

      if (!response.ok || data.success !== true) {
        return {
          ok: false,
          errorCode: `WEB3FORMS_HTTP_${response.status}`,
          error:
            input.language === 'ar'
              ? 'تعذر إرسال البريد الإلكتروني في هذه اللحظة. يمكنكِ المحاولة مجدداً.'
              : 'Could not deliver the email right now. Please try again.',
        };
      }

      return {
        ok: true,
        createdAt: submittedAt,
      };
    }

    // Optional Formspree static fallback if VITE_FORMSPREE_ENDPOINT is configured
    const response = await fetch(formspreeEndpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        _subject: subject,
        submissionId: input.submissionId,
        language: input.language,
        submittedAt,
        message,
        heartNote: trimmedNote,
        answers: structuredAnswers.map((item) => ({
          order: item.order,
          question: input.language === 'ar' ? item.questionAr : item.questionEn,
          answer: input.language === 'ar' ? item.answerAr : item.answerEn,
        })),
      }),
    });

    if (!response.ok) {
      return {
        ok: false,
        errorCode: `FORMSPREE_HTTP_${response.status}`,
        error:
          input.language === 'ar'
            ? 'تعذر إرسال البريد الإلكتروني في هذه اللحظة. يمكنكِ المحاولة مجدداً.'
            : 'Could not deliver the email right now. Please try again.',
      };
    }

    return {
      ok: true,
      createdAt: submittedAt,
    };
  } catch {
    return {
      ok: false,
      errorCode: 'NETWORK_ERROR',
      error:
        input.language === 'ar'
          ? 'تعذر الاتصال بخدمة البريد حالياً. يمكنكِ المحاولة مجدداً.'
          : 'Could not reach the email service right now. Please try again.',
    };
  }
}
