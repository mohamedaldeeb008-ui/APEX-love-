import type { StructuredQuestionAnswer } from './email.ts';

export interface SupabaseBackupResult {
  configured: boolean;
  saved: boolean;
  errorMessage?: string;
}

export function isSupabaseConfigured(): boolean {
  const url = (process.env.SUPABASE_URL || '').trim();
  const key = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  return /^https:\/\/[a-zA-Z0-9.-]+/.test(url) && key.length > 20;
}

export async function saveBackupToSupabase(options: {
  experienceId: string;
  submissionId: string;
  answers: StructuredQuestionAnswer[];
  writtenMessage: string;
  language: 'ar' | 'en';
  submittedAt: string;
  consentGiven: boolean;
  fetchImpl?: typeof fetch;
}): Promise<SupabaseBackupResult> {
  const supabaseUrl = (process.env.SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const serviceKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  const fetchFn = options.fetchImpl ?? fetch;

  if (!isSupabaseConfigured()) {
    return { configured: false, saved: false };
  }

  if (!options.consentGiven) {
    return { configured: true, saved: false, errorMessage: 'Consent is required' };
  }

  try {
    const endpoint = `${supabaseUrl}/rest/v1/between_us_submissions`;
    const response = await fetchFn(endpoint, {
      method: 'POST',
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
        'Content-Type': 'application/json',
        Prefer: 'resolution=ignore-duplicates,return=minimal',
      },
      body: JSON.stringify({
        experience_id: options.experienceId,
        submission_id: options.submissionId,
        answers: options.answers,
        written_message: options.writtenMessage,
        language: options.language,
        submitted_at: options.submittedAt,
        consent_given: true,
      }),
    });

    if (!response.ok) {
      const errText = await response.text().catch(() => '');
      return {
        configured: true,
        saved: false,
        errorMessage: `Supabase HTTP ${response.status}${errText ? `: ${errText.slice(0, 120)}` : ''}`,
      };
    }

    return { configured: true, saved: true };
  } catch (err) {
    return {
      configured: true,
      saved: false,
      errorMessage: err instanceof Error ? err.message : 'Supabase network failure',
    };
  }
}
