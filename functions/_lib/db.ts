import { EXPERIENCE_ID } from '../../src/shared/experienceMeta.ts';
import {
  DEFAULT_STUDIO_CONFIG,
  sanitizeStudioConfig,
  type StudioConfig,
} from '../../src/shared/studioConfig.ts';
import { constantTimeEqualText, hashPassword, verifyPasswordHash } from './auth.ts';
import { isValidEmailAddress, isValidSenderString } from './http.ts';
import type { Env } from './types.ts';

export interface StoredSubmission {
  id: string;
  experienceId: string;
  submissionId: string;
  answers: Record<string, string>;
  heartNote: string;
  language: 'ar' | 'en';
  consentGiven: boolean;
  emailDelivered: boolean;
  emailMessageId: string;
  supabaseSaved: boolean;
  createdAt: string;
}

export interface ExperienceDeliverySettings {
  experienceId: string;
  recipientEmail: string;
  senderFrom: string;
  updatedAt: string | null;
}

export async function getExperienceDeliverySettings(
  env: Env,
  experienceId: string = EXPERIENCE_ID
): Promise<ExperienceDeliverySettings> {
  const row = await env.DB.prepare(
    `SELECT recipient_email, sender_from, updated_at
     FROM experience_settings
     WHERE experience_id = ?`
  )
    .bind(experienceId)
    .first<{ recipient_email: string; sender_from: string; updated_at: string }>();

  const envRecipient = (env.OWNER_RECIPIENT_EMAIL || '').trim();
  const envFrom = (env.RESEND_FROM_EMAIL || '').trim();

  return {
    experienceId,
    recipientEmail: (row?.recipient_email || envRecipient).trim(),
    senderFrom: (row?.sender_from || envFrom).trim(),
    updatedAt: row?.updated_at ?? null,
  };
}

export async function checkDeliveryReadiness(env: Env, experienceId: string = EXPERIENCE_ID) {
  const settings = await getExperienceDeliverySettings(env, experienceId);
  const apiKey = (env.RESEND_API_KEY || '').trim();
  const missing: string[] = [];

  if (!settings.recipientEmail || !isValidEmailAddress(settings.recipientEmail)) {
    missing.push('recipient_email');
  }
  if (!apiKey) {
    missing.push('resend_api_key');
  }
  if (!settings.senderFrom || !isValidSenderString(settings.senderFrom)) {
    missing.push('resend_from_email');
  }

  return {
    ready: missing.length === 0,
    missing,
    settings,
    apiKey,
  };
}

export async function saveExperienceDeliverySettings(
  env: Env,
  experienceId: string,
  input: { recipientEmail: string; senderFrom: string }
): Promise<ExperienceDeliverySettings> {
  const updatedAt = new Date().toISOString();
  const cleanRecipient = input.recipientEmail.trim();
  const cleanFrom = input.senderFrom.trim();

  await env.DB.prepare(
    `INSERT INTO experience_settings (experience_id, recipient_email, sender_from, updated_at)
     VALUES (?, ?, ?, ?)
     ON CONFLICT(experience_id) DO UPDATE SET
       recipient_email = excluded.recipient_email,
       sender_from = excluded.sender_from,
       updated_at = excluded.updated_at`
  )
    .bind(experienceId, cleanRecipient, cleanFrom, updatedAt)
    .run();

  return getExperienceDeliverySettings(env, experienceId);
}

function mapSubmissionRow(row: {
  id: string;
  experience_id: string;
  submission_id: string | null;
  answers_json: string;
  heart_note: string;
  language: string;
  consent_given: number;
  email_delivered: number;
  email_message_id: string;
  supabase_saved: number;
  created_at: string;
}): StoredSubmission {
  let parsedAnswers: Record<string, string> = {};
  try {
    const obj = JSON.parse(row.answers_json);
    if (obj && typeof obj === 'object' && !Array.isArray(obj)) {
      parsedAnswers = obj as Record<string, string>;
    }
  } catch {
    parsedAnswers = {};
  }

  return {
    id: row.id,
    experienceId: row.experience_id || EXPERIENCE_ID,
    submissionId: row.submission_id || row.id,
    answers: parsedAnswers,
    heartNote: row.heart_note,
    language: row.language === 'en' ? 'en' : 'ar',
    consentGiven: Boolean(row.consent_given),
    emailDelivered: Boolean(row.email_delivered),
    emailMessageId: row.email_message_id || '',
    supabaseSaved: Boolean(row.supabase_saved),
    createdAt: row.created_at,
  };
}

export async function findSubmissionBySubmissionId(
  env: Env,
  submissionId: string
): Promise<StoredSubmission | null> {
  const row = await env.DB.prepare(
    `SELECT id, experience_id, submission_id, answers_json, heart_note, language,
            consent_given, email_delivered, email_message_id, supabase_saved, created_at
     FROM submissions
     WHERE submission_id = ?`
  )
    .bind(submissionId)
    .first<{
      id: string;
      experience_id: string;
      submission_id: string | null;
      answers_json: string;
      heart_note: string;
      language: string;
      consent_given: number;
      email_delivered: number;
      email_message_id: string;
      supabase_saved: number;
      created_at: string;
    }>();

  return row ? mapSubmissionRow(row) : null;
}

// Atomic distributed lock prevents duplicate Resend calls if concurrent requests arrive for the same submissionId.
// Stores ZERO personal answers or written messages.
export async function acquireSubmissionLock(
  env: Env,
  submissionId: string,
  staleMs: number = 30_000
): Promise<boolean> {
  const now = Date.now();
  const staleCutoff = now - staleMs;

  // Clear stale abandoned locks (e.g., if a previous edge worker timed out)
  await env.DB.prepare(
    `DELETE FROM submission_locks WHERE submission_id = ? AND locked_at < ?`
  )
    .bind(submissionId, staleCutoff)
    .run();

  const res = await env.DB.prepare(
    `INSERT INTO submission_locks (submission_id, locked_at)
     VALUES (?, ?)
     ON CONFLICT(submission_id) DO NOTHING`
  )
    .bind(submissionId, now)
    .run();

  return Number(res.meta.changes ?? 0) > 0;
}

export async function releaseSubmissionLock(env: Env, submissionId: string): Promise<void> {
  await env.DB.prepare(`DELETE FROM submission_locks WHERE submission_id = ?`)
    .bind(submissionId)
    .run();
}

export async function createSubmission(
  env: Env,
  input: {
    experienceId: string;
    submissionId: string;
    answers: Record<string, string>;
    heartNote: string;
    language: 'ar' | 'en';
    consentGiven: boolean;
    emailDelivered: boolean;
    emailMessageId: string;
    supabaseSaved: boolean;
    createdAt?: string;
  }
): Promise<StoredSubmission> {
  const id = `sub_${crypto.randomUUID()}`;
  const createdAt = input.createdAt ?? new Date().toISOString();

  await env.DB.prepare(
    `INSERT INTO submissions (
       id, experience_id, submission_id, answers_json, heart_note,
       language, consent_given, email_delivered, email_message_id, supabase_saved, created_at
     )
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(submission_id) DO NOTHING`
  )
    .bind(
      id,
      input.experienceId,
      input.submissionId,
      JSON.stringify(input.answers),
      input.heartNote,
      input.language,
      input.consentGiven ? 1 : 0,
      input.emailDelivered ? 1 : 0,
      input.emailMessageId,
      input.supabaseSaved ? 1 : 0,
      createdAt
    )
    .run();

  const stored = await findSubmissionBySubmissionId(env, input.submissionId);
  if (stored) return stored;

  return {
    id,
    experienceId: input.experienceId,
    submissionId: input.submissionId,
    answers: input.answers,
    heartNote: input.heartNote,
    language: input.language,
    consentGiven: input.consentGiven,
    emailDelivered: input.emailDelivered,
    emailMessageId: input.emailMessageId,
    supabaseSaved: input.supabaseSaved,
    createdAt,
  };
}

export async function listSubmissions(
  env: Env,
  experienceId: string = EXPERIENCE_ID
): Promise<StoredSubmission[]> {
  const result = await env.DB.prepare(
    `SELECT id, experience_id, submission_id, answers_json, heart_note, language,
            consent_given, email_delivered, email_message_id, supabase_saved, created_at
     FROM submissions
     WHERE experience_id = ?
     ORDER BY created_at DESC
     LIMIT 200`
  )
    .bind(experienceId)
    .all<{
      id: string;
      experience_id: string;
      submission_id: string | null;
      answers_json: string;
      heart_note: string;
      language: string;
      consent_given: number;
      email_delivered: number;
      email_message_id: string;
      supabase_saved: number;
      created_at: string;
    }>();

  return (result.results || []).map(mapSubmissionRow);
}

export async function deleteSubmissionById(env: Env, id: string): Promise<boolean> {
  const result = await env.DB.prepare(`DELETE FROM submissions WHERE id = ?`).bind(id).run();
  return Number(result.meta.changes ?? 0) > 0;
}

export async function getPublishedStudioConfig(
  env: Env
): Promise<{ config: StudioConfig; updatedAt: string | null }> {
  const row = await env.DB.prepare(
    `SELECT config_json, updated_at FROM studio_config WHERE id = 'published'`
  ).first<{ config_json: string; updated_at: string }>();

  if (!row) {
    return { config: DEFAULT_STUDIO_CONFIG, updatedAt: null };
  }

  try {
    const parsed = JSON.parse(row.config_json);
    return { config: sanitizeStudioConfig(parsed), updatedAt: row.updated_at };
  } catch {
    return { config: DEFAULT_STUDIO_CONFIG, updatedAt: row.updated_at };
  }
}

export async function savePublishedStudioConfig(
  env: Env,
  config: StudioConfig
): Promise<{ config: StudioConfig; updatedAt: string }> {
  const sanitized = sanitizeStudioConfig(config);
  const updatedAt = new Date().toISOString();

  await env.DB.prepare(
    `INSERT INTO studio_config (id, config_json, updated_at)
     VALUES ('published', ?, ?)
     ON CONFLICT(id) DO UPDATE SET config_json = excluded.config_json, updated_at = excluded.updated_at`
  )
    .bind(JSON.stringify(sanitized), updatedAt)
    .run();

  return { config: sanitized, updatedAt };
}

export async function resetPublishedStudioConfig(
  env: Env
): Promise<{ config: StudioConfig; updatedAt: string }> {
  return savePublishedStudioConfig(env, DEFAULT_STUDIO_CONFIG);
}

export async function getOwnerAuthStatus(env: Env): Promise<{
  hasEnvPasscode: boolean;
  hasClaimedPasscode: boolean;
  requiresFirstRunSetup: boolean;
}> {
  const envCode = (env.OWNER_PASSCODE || '').trim();
  const hasEnvPasscode = envCode.length > 0;
  const row = await env.DB.prepare(`SELECT password_hash FROM owner_auth WHERE id = 1`).first<{
    password_hash: string;
  }>();
  const hasClaimedPasscode = Boolean(row?.password_hash);
  return {
    hasEnvPasscode,
    hasClaimedPasscode,
    requiresFirstRunSetup: !hasEnvPasscode && !hasClaimedPasscode,
  };
}

export async function claimInitialOwnerPasscode(env: Env, passcode: string): Promise<boolean> {
  const status = await getOwnerAuthStatus(env);
  if (!status.requiresFirstRunSetup) {
    return false;
  }
  const hashed = await hashPassword(passcode);
  const updatedAt = new Date().toISOString();
  const res = await env.DB.prepare(
    `INSERT INTO owner_auth (id, password_hash, updated_at)
     VALUES (1, ?, ?)
     ON CONFLICT(id) DO NOTHING`
  )
    .bind(hashed, updatedAt)
    .run();
  return Number(res.meta.changes ?? 0) > 0;
}

export async function verifyOwnerPasscode(env: Env, passcode: string): Promise<boolean> {
  const envCode = (env.OWNER_PASSCODE || '').trim();
  if (envCode.length > 0) {
    return constantTimeEqualText(passcode, envCode);
  }
  const row = await env.DB.prepare(`SELECT password_hash FROM owner_auth WHERE id = 1`).first<{
    password_hash: string;
  }>();
  if (!row?.password_hash) return false;
  return verifyPasswordHash(passcode, row.password_hash);
}
