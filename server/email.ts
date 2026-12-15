import {
  EXPERIENCE_ID,
  PROJECT_NAME,
  QUESTION_CATALOG,
  RECIPIENT_NAME,
} from '../src/shared/experienceMeta.ts';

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

export interface EmailSubmissionPayload {
  submissionId: string;
  experienceId: string;
  projectName: string;
  language: 'ar' | 'en';
  submittedAt: string;
  writtenMessage: string;
  structuredAnswers: StructuredQuestionAnswer[];
}

export interface EmailSendResult {
  delivered: boolean;
  providerMessageId?: string;
  errorCode?: string;
  errorMessage?: string;
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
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

export function formatAnswersEmail(payload: EmailSubmissionPayload): {
  subject: string;
  html: string;
  text: string;
} {
  const subject = `${PROJECT_NAME} — ${RECIPIENT_NAME}'s Answers`;
  const isArabic = payload.language === 'ar';

  const formattedDate = new Date(payload.submittedAt).toLocaleString(
    isArabic ? 'ar-EG' : 'en-US',
    {
      dateStyle: 'full',
      timeStyle: 'short',
      timeZone: 'UTC',
    }
  );

  const rowsHtml = payload.structuredAnswers
    .map((item) => {
      const qLabel = isArabic ? item.questionAr : item.questionEn;
      const aLabel = isArabic ? item.answerAr : item.answerEn;
      const secondaryQ = isArabic ? item.questionEn : item.questionAr;
      const isAnswered = item.status === 'answered';

      return `
        <tr>
          <td style="padding:14px 16px;border-bottom:1px solid #eadfd4;vertical-align:top;">
            <div style="font-size:12px;color:#8c6b5d;margin-bottom:4px;">
              ${item.order}. ${escapeHtml(secondaryQ)}
            </div>
            <div style="font-size:15px;font-weight:600;color:#2a1412;margin-bottom:6px;direction:${isArabic ? 'rtl' : 'ltr'};">
              ${escapeHtml(qLabel)}
            </div>
            <div style="font-size:15px;color:${isAnswered ? '#5c2330' : '#7b6b66'};font-style:${isAnswered ? 'normal' : 'italic'};direction:${isArabic ? 'rtl' : 'ltr'};">
              ${escapeHtml(aLabel)}
            </div>
          </td>
        </tr>`;
    })
    .join('');

  const writtenHtml = payload.writtenMessage
    ? `<div style="white-space:pre-wrap;font-size:16px;line-height:1.8;color:#2a1412;direction:${isArabic ? 'rtl' : 'ltr'};">${escapeHtml(payload.writtenMessage)}</div>`
    : `<div style="font-size:14px;color:#7b6b66;font-style:italic;direction:${isArabic ? 'rtl' : 'ltr'};">${
        isArabic ? 'لم تكتب رسالة إضافية.' : 'No additional written message was provided.'
      }</div>`;

  const html = `<!doctype html>
<html lang="${isArabic ? 'ar' : 'en'}" dir="${isArabic ? 'rtl' : 'ltr'}">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtml(subject)}</title>
</head>
<body style="margin:0;padding:24px;background-color:#f6efe8;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Tahoma,Arial,sans-serif;color:#2a1412;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:660px;margin:0 auto;background-color:#fffcf9;border:1px solid #dfc07c;border-radius:14px;overflow:hidden;">
    <tr>
      <td style="background-color:#1e1110;padding:24px 28px;color:#faf3ea;">
        <div style="font-size:12px;letter-spacing:0.06em;color:#dfc07c;margin-bottom:6px;">
          APEX LOVE · ${escapeHtml(PROJECT_NAME.toUpperCase())}
        </div>
        <h1 style="margin:0;font-size:22px;font-weight:600;color:#faf3ea;">
          ${escapeHtml(subject)}
        </h1>
        <p style="margin:8px 0 0;font-size:13px;color:#d8a1a8;">
          ${isArabic ? 'وصلت هذه الإجابات بموافقة صريحة من كامي.' : 'Submitted with explicit visitor consent.'}
        </p>
      </td>
    </tr>

    <tr>
      <td style="padding:18px 28px;background-color:#faf3ea;border-bottom:1px solid #eadfd4;font-size:13px;color:#5a3a31;">
        <div><strong>Project:</strong> ${escapeHtml(payload.projectName)}</div>
        <div><strong>Experience ID:</strong> ${escapeHtml(payload.experienceId || EXPERIENCE_ID)}</div>
        <div><strong>Submission ID:</strong> ${escapeHtml(payload.submissionId)}</div>
        <div><strong>Submitted At (UTC):</strong> ${escapeHtml(formattedDate)}</div>
        <div><strong>Selected Language:</strong> ${payload.language === 'ar' ? 'العربية (Arabic)' : 'English'}</div>
      </td>
    </tr>

    <tr>
      <td style="padding:20px 28px 8px;">
        <h2 style="margin:0 0 10px;font-size:16px;color:#2a1412;">
          ${isArabic ? 'الإجابات على الأسئلة الأحد عشر' : 'Answers to the 11 Questions'}
        </h2>
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border:1px solid #eadfd4;border-radius:10px;">
          ${rowsHtml}
        </table>
      </td>
    </tr>

    <tr>
      <td style="padding:20px 28px 28px;">
        <h2 style="margin:0 0 10px;font-size:16px;color:#2a1412;">
          ${isArabic ? 'المساحة المكتوبة من القلب' : 'Written Message from Her Heart'}
        </h2>
        <div style="padding:16px 18px;background-color:#faf3ea;border:1px solid #dfc07c;border-radius:10px;">
          ${writtenHtml}
        </div>
      </td>
    </tr>
  </table>
</body>
</html>`;

  const textLines = [
    subject,
    '='.repeat(subject.length),
    `Project: ${payload.projectName}`,
    `Experience ID: ${payload.experienceId || EXPERIENCE_ID}`,
    `Submission ID: ${payload.submissionId}`,
    `Submitted At (UTC): ${formattedDate}`,
    `Language: ${payload.language}`,
    '',
    'Questions & Answers:',
    ...payload.structuredAnswers.map(
      (item) => `${item.order}. ${item.questionAr} (${item.questionEn})\n   -> ${item.answerAr} / ${item.answerEn}`
    ),
    '',
    'Written Message:',
    payload.writtenMessage || '(None)',
  ];

  return {
    subject,
    html,
    text: textLines.join('\n'),
  };
}

export async function sendAnswersViaResend(options: {
  recipientEmail: string;
  fromAddress: string;
  apiKey: string;
  payload: EmailSubmissionPayload;
  fetchImpl?: typeof fetch;
}): Promise<EmailSendResult> {
  const { recipientEmail, fromAddress, apiKey, payload } = options;
  const fetchFn = options.fetchImpl ?? fetch;

  if (!apiKey.trim()) {
    return {
      delivered: false,
      errorCode: 'RESEND_KEY_MISSING',
      errorMessage: 'Resend API key is not configured on the server.',
    };
  }

  if (!recipientEmail.trim()) {
    return {
      delivered: false,
      errorCode: 'RECIPIENT_MISSING',
      errorMessage: 'Owner recipient email is not configured.',
    };
  }

  if (!fromAddress.trim()) {
    return {
      delivered: false,
      errorCode: 'SENDER_MISSING',
      errorMessage: 'Verified Resend sender address (RESEND_FROM_EMAIL) is not configured.',
    };
  }

  const { subject, html, text } = formatAnswersEmail(payload);

  try {
    const response = await fetchFn('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey.trim()}`,
        'Content-Type': 'application/json',
        'Idempotency-Key': payload.submissionId,
      },
      body: JSON.stringify({
        from: fromAddress.trim(),
        to: [recipientEmail.trim()],
        subject,
        html,
        text,
      }),
    });

    const data = (await response.json().catch(() => ({}))) as {
      id?: string;
      message?: string;
      name?: string;
    };

    if (!response.ok || !data.id) {
      return {
        delivered: false,
        errorCode: data.name || `RESEND_HTTP_${response.status}`,
        errorMessage: data.message || `Resend returned status ${response.status}`,
      };
    }

    return {
      delivered: true,
      providerMessageId: data.id,
    };
  } catch (err) {
    return {
      delivered: false,
      errorCode: 'RESEND_NETWORK_ERROR',
      errorMessage: err instanceof Error ? err.message : 'Network error calling Resend',
    };
  }
}
