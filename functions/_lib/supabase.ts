import type { StructuredQuestionAnswer } from './email.ts';
import type { Env } from './types.ts';

export interface SupabaseBackupResult {
  configured: boolean;
  saved: boolean;
  errorMessage?: string;
}

export function isSupabaseConfigured(env: Env): boolean {
  const url = (env.SUPABASE_URL || '').trim();
  const key = (env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  return /^https:\/\/[a-zA-Z0-9.-]+/.test(url) && key.length > 20;
}

export async function saveBackupToSupabase(
  env: Env,
  options: {
    experienceId: string;
    submissionId: string;
    answers: StructuredQuestionAnswer[];
    writtenMessage: string;
    language: 'ar' | 'en';
    submittedAt: string;
    consentGiven: boolean;
  }
): Promise<SupabaseBackupResult> {
  if (!isSupabaseConfigured(env)) {
    return { configured: false, saved: false };
  }

  if (!options.consentGiven) {
    return { configured: true, saved: false, errorMessage: 'Consent is required' };
  }

  const supabaseUrl = (env.SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const serviceKey = (env.SUPABASE_SERVICE_ROLE_KEY || '').trim();

  try {
    const endpoint = `${supabaseUrl}/rest/v1/between_us_submissions`;
    const response = await fetch(endpoint, {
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
