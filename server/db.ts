import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import {
  DEFAULT_STUDIO_CONFIG,
  sanitizeStudioConfig,
  type StudioConfig,
} from '../src/shared/studioConfig.ts';
import { EXPERIENCE_ID } from '../src/shared/experienceMeta.ts';

const DATA_DIR = path.resolve(process.cwd(), 'data');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const DB_PATH = path.join(DATA_DIR, 'between_us.db');
const db = new DatabaseSync(DB_PATH);

db.exec(`
  PRAGMA journal_mode = WAL;

  CREATE TABLE IF NOT EXISTS submissions (
    id TEXT PRIMARY KEY,
    experience_id TEXT NOT NULL DEFAULT 'between-us-kamee',
    submission_id TEXT UNIQUE,
    answers_json TEXT NOT NULL,
    heart_note TEXT NOT NULL DEFAULT '',
    language TEXT NOT NULL DEFAULT 'ar',
    consent_given INTEGER NOT NULL DEFAULT 1,
    email_delivered INTEGER NOT NULL DEFAULT 0,
    email_message_id TEXT NOT NULL DEFAULT '',
    supabase_saved INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS experience_settings (
    experience_id TEXT PRIMARY KEY,
    recipient_email TEXT NOT NULL DEFAULT '',
    sender_from TEXT NOT NULL DEFAULT '',
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS studio_config (
    id TEXT PRIMARY KEY,
    config_json TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS owner_auth (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    password_hash TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );
`);

// Safe forward-migration for pre-existing databases
const existingColumns = (
  db.prepare(`PRAGMA table_info(submissions)`).all() as Array<{ name: string }>
).map((c) => c.name);

const migrations: Array<[string, string]> = [
  ['experience_id', `ALTER TABLE submissions ADD COLUMN experience_id TEXT NOT NULL DEFAULT 'between-us-kamee'`],
  ['submission_id', `ALTER TABLE submissions ADD COLUMN submission_id TEXT`],
  ['email_delivered', `ALTER TABLE submissions ADD COLUMN email_delivered INTEGER NOT NULL DEFAULT 0`],
  ['email_message_id', `ALTER TABLE submissions ADD COLUMN email_message_id TEXT NOT NULL DEFAULT ''`],
  ['supabase_saved', `ALTER TABLE submissions ADD COLUMN supabase_saved INTEGER NOT NULL DEFAULT 0`],
];

for (const [col, sql] of migrations) {
  if (!existingColumns.includes(col)) {
    db.exec(sql);
  }
}

db.exec(`
  CREATE UNIQUE INDEX IF NOT EXISTS idx_submissions_submission_id
  ON submissions(submission_id)
  WHERE submission_id IS NOT NULL;
`);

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

export function getExperienceDeliverySettings(
  experienceId: string = EXPERIENCE_ID
): ExperienceDeliverySettings {
  const row = db
    .prepare(
      `SELECT recipient_email, sender_from, updated_at
       FROM experience_settings
       WHERE experience_id = ?`
    )
    .get(experienceId) as
    | { recipient_email: string; sender_from: string; updated_at: string }
    | undefined;

  const envRecipient = (process.env.OWNER_RECIPIENT_EMAIL || '').trim();
  const envFrom = (process.env.RESEND_FROM_EMAIL || '').trim();

  return {
    experienceId,
    recipientEmail: (row?.recipient_email || envRecipient).trim(),
    senderFrom: (row?.sender_from || envFrom).trim(),
    updatedAt: row?.updated_at ?? null,
  };
}

export function saveExperienceDeliverySettings(
  experienceId: string,
  input: { recipientEmail: string; senderFrom: string }
): ExperienceDeliverySettings {
  const updatedAt = new Date().toISOString();
  const cleanRecipient = input.recipientEmail.trim();
  const cleanFrom = input.senderFrom.trim();

  db.prepare(
    `INSERT INTO experience_settings (experience_id, recipient_email, sender_from, updated_at)
     VALUES (?, ?, ?, ?)
     ON CONFLICT(experience_id) DO UPDATE SET
       recipient_email = excluded.recipient_email,
       sender_from = excluded.sender_from,
       updated_at = excluded.updated_at`
  ).run(experienceId, cleanRecipient, cleanFrom, updatedAt);

  return getExperienceDeliverySettings(experienceId);
}

export function findSubmissionBySubmissionId(submissionId: string): StoredSubmission | null {
  const row = db
    .prepare(
      `SELECT id, experience_id, submission_id, answers_json, heart_note, language,
              consent_given, email_delivered, email_message_id, supabase_saved, created_at
       FROM submissions
       WHERE submission_id = ?`
    )
    .get(submissionId) as
    | {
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
      }
    | undefined;

  if (!row) return null;

  let parsedAnswers: Record<string, string> = {};
  try {
    const obj = JSON.parse(row.answers_json);
    if (obj && typeof obj === 'object') {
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

export function createSubmission(input: {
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
}): StoredSubmission {
  const id = `sub_${crypto.randomUUID()}`;
  const createdAt = input.createdAt ?? new Date().toISOString();

  const stmt = db.prepare(`
    INSERT INTO submissions (
      id, experience_id, submission_id, answers_json, heart_note,
      language, consent_given, email_delivered, email_message_id, supabase_saved, created_at
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  stmt.run(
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
  );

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

export function listSubmissions(experienceId: string = EXPERIENCE_ID): StoredSubmission[] {
  const rows = db
    .prepare(
      `SELECT id, experience_id, submission_id, answers_json, heart_note, language,
              consent_given, email_delivered, email_message_id, supabase_saved, created_at
       FROM submissions
       WHERE experience_id = ?
       ORDER BY created_at DESC
       LIMIT 200`
    )
    .all(experienceId) as Array<{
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
  }>;

  return rows.map((r) => {
    let parsedAnswers: Record<string, string> = {};
    try {
      const obj = JSON.parse(r.answers_json);
      if (obj && typeof obj === 'object') {
        parsedAnswers = obj as Record<string, string>;
      }
    } catch {
      parsedAnswers = {};
    }
    return {
      id: r.id,
      experienceId: r.experience_id || EXPERIENCE_ID,
      submissionId: r.submission_id || r.id,
      answers: parsedAnswers,
      heartNote: r.heart_note,
      language: r.language === 'en' ? 'en' : 'ar',
      consentGiven: Boolean(r.consent_given),
      emailDelivered: Boolean(r.email_delivered),
      emailMessageId: r.email_message_id || '',
      supabaseSaved: Boolean(r.supabase_saved),
      createdAt: r.created_at,
    };
  });
}

export function deleteSubmissionById(id: string): boolean {
  const result = db.prepare(`DELETE FROM submissions WHERE id = ?`).run(id);
  return Number(result.changes) > 0;
}

export function getPublishedStudioConfig(): { config: StudioConfig; updatedAt: string | null } {
  const row = db
    .prepare(`SELECT config_json, updated_at FROM studio_config WHERE id = 'published'`)
    .get() as { config_json: string; updated_at: string } | undefined;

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

export function savePublishedStudioConfig(config: StudioConfig): {
  config: StudioConfig;
  updatedAt: string;
} {
  const sanitized = sanitizeStudioConfig(config);
  const updatedAt = new Date().toISOString();

  db.prepare(
    `INSERT INTO studio_config (id, config_json, updated_at)
     VALUES ('published', ?, ?)
     ON CONFLICT(id) DO UPDATE SET config_json = excluded.config_json, updated_at = excluded.updated_at`
  ).run(JSON.stringify(sanitized), updatedAt);

  return { config: sanitized, updatedAt };
}

export function resetPublishedStudioConfig(): { config: StudioConfig; updatedAt: string } {
  return savePublishedStudioConfig(DEFAULT_STUDIO_CONFIG);
}

// --- Owner Authentication Storage (scrypt salted hashes) ---

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPasswordHash(password: string, stored: string): boolean {
  const parts = stored.split(':');
  if (parts.length !== 2) return false;
  const [salt, hexHash] = parts;
  if (!salt || !hexHash) return false;
  const expected = Buffer.from(hexHash, 'hex');
  const actual = crypto.scryptSync(password, salt, 64);
  if (expected.length !== actual.length) return false;
  return crypto.timingSafeEqual(expected, actual);
}

export function getOwnerAuthStatus(): {
  hasEnvPasscode: boolean;
  hasClaimedPasscode: boolean;
  requiresFirstRunSetup: boolean;
} {
  const envCode = (process.env.OWNER_PASSCODE || '').trim();
  const hasEnvPasscode = envCode.length > 0;
  const row = db.prepare(`SELECT password_hash FROM owner_auth WHERE id = 1`).get() as
    | { password_hash: string }
    | undefined;
  const hasClaimedPasscode = Boolean(row?.password_hash);
  return {
    hasEnvPasscode,
    hasClaimedPasscode,
    requiresFirstRunSetup: !hasEnvPasscode && !hasClaimedPasscode,
  };
}

export function claimInitialOwnerPasscode(passcode: string): boolean {
  const status = getOwnerAuthStatus();
  if (!status.requiresFirstRunSetup) {
    return false;
  }
  const hashed = hashPassword(passcode);
  const updatedAt = new Date().toISOString();
  db.prepare(
    `INSERT INTO owner_auth (id, password_hash, updated_at)
     VALUES (1, ?, ?)`
  ).run(hashed, updatedAt);
  return true;
}

export function verifyOwnerPasscode(passcode: string): boolean {
  const envCode = (process.env.OWNER_PASSCODE || '').trim();
  if (envCode.length > 0) {
    const a = Buffer.from(passcode);
    const b = Buffer.from(envCode);
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
  }
  const row = db.prepare(`SELECT password_hash FROM owner_auth WHERE id = 1`).get() as
    | { password_hash: string }
    | undefined;
  if (!row?.password_hash) return false;
  return verifyPasswordHash(passcode, row.password_hash);
}
