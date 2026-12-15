import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import express, { type NextFunction, type Request, type Response } from 'express';
import {
  claimInitialOwnerPasscode,
  createSubmission,
  deleteSubmissionById,
  findSubmissionBySubmissionId,
  getExperienceDeliverySettings,
  getOwnerAuthStatus,
  getPublishedStudioConfig,
  listSubmissions,
  resetPublishedStudioConfig,
  saveExperienceDeliverySettings,
  savePublishedStudioConfig,
  verifyOwnerPasscode,
} from './server/db.ts';
import { buildStructuredAnswers, sendAnswersViaResend } from './server/email.ts';
import { isSupabaseConfigured, saveBackupToSupabase } from './server/supabase.ts';
import { EXPERIENCE_ID, PROJECT_NAME } from './src/shared/experienceMeta.ts';
import { sanitizeStudioConfig } from './src/shared/studioConfig.ts';

dotenv.config({ path: '.env.local' });
dotenv.config();

const PORT = Number(process.env.PORT || 3000);
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const TOKEN_TTL_MS = 12 * 60 * 60 * 1000;

interface TokenPayload {
  role: 'owner';
  iat: number;
  exp: number;
}

// Simple in-memory sliding-window rate limiter per IP + bucket
const rateBuckets = new Map<string, number[]>();

function createRateLimiter(bucket: string, maxRequests: number, windowMs: number) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    const key = `${bucket}:${ip}`;
    const now = Date.now();
    const cutoff = now - windowMs;
    const timestamps = (rateBuckets.get(key) || []).filter((ts) => ts > cutoff);

    if (timestamps.length >= maxRequests) {
      res.status(429).json({
        ok: false,
        code: 'RATE_LIMITED',
        error: 'Too many requests. Please wait a few minutes and try again.',
      });
      return;
    }

    timestamps.push(now);
    rateBuckets.set(key, timestamps);
    next();
  };
}

function signOwnerToken(): string {
  const now = Date.now();
  const payload: TokenPayload = {
    role: 'owner',
    iat: now,
    exp: now + TOKEN_TTL_MS,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signature = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encodedPayload)
    .digest('base64url');
  return `${encodedPayload}.${signature}`;
}

function verifyOwnerToken(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [encodedPayload, providedSig] = parts;
  if (!encodedPayload || !providedSig) return false;

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encodedPayload)
    .digest('base64url');

  const a = Buffer.from(providedSig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return false;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(encodedPayload, 'base64url').toString('utf8')
    ) as TokenPayload;
    return parsed.role === 'owner' && typeof parsed.exp === 'number' && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

function requireOwnerAuth(req: Request, res: Response, next: NextFunction): void {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }
  const token = header.slice('Bearer '.length).trim();
  if (!verifyOwnerToken(token)) {
    res.status(401).json({ error: 'Invalid or expired owner session' });
    return;
  }
  next();
}

function isValidEmailAddress(email: string): boolean {
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isValidSenderString(sender: string): boolean {
  if (!sender || sender.length > 254) return false;
  const angleMatch = sender.match(/<([^>]+)>/);
  const addr = angleMatch ? angleMatch[1].trim() : sender.trim();
  return isValidEmailAddress(addr);
}

function checkDeliveryReadiness(experienceId: string) {
  const settings = getExperienceDeliverySettings(experienceId);
  const apiKey = (process.env.RESEND_API_KEY || '').trim();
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

export async function createApp() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '64kb' }));

  const submissionLimiter = createRateLimiter('submissions', 12, 15 * 60 * 1000);
  const authLimiter = createRateLimiter('owner_auth', 15, 15 * 60 * 1000);

  // Public: Non-sensitive Studio theme configuration
  app.get('/api/studio/published', (_req: Request, res: Response) => {
    const result = getPublishedStudioConfig();
    res.json(result);
  });

  // Public: Non-sensitive delivery readiness check (never leaks recipient email or API keys)
  app.get('/api/delivery/status', (req: Request, res: Response) => {
    const rawExp = typeof req.query.experienceId === 'string' ? req.query.experienceId.trim() : '';
    const experienceId = /^[a-zA-Z0-9_-]{3,64}$/.test(rawExp) ? rawExp : EXPERIENCE_ID;
    const readiness = checkDeliveryReadiness(experienceId);
    res.json({
      experienceId,
      deliveryConfigured: readiness.ready,
      missingParts: readiness.missing,
      supabaseBackupConfigured: isSupabaseConfigured(),
    });
  });

  // Public: Consent-gated submission -> Resend Gmail delivery -> Optional Supabase backup
  app.post('/api/submissions', submissionLimiter, async (req: Request, res: Response) => {
    const body = req.body as Record<string, unknown> | undefined;
    if (!body || typeof body !== 'object') {
      res.status(400).json({ ok: false, code: 'INVALID_BODY', error: 'Invalid request body' });
      return;
    }

    if (body.consentGiven !== true) {
      res.status(400).json({
        ok: false,
        code: 'CONSENT_REQUIRED',
        error: 'Explicit visitor consent is required before sending.',
      });
      return;
    }

    const rawExperienceId = typeof body.experienceId === 'string' ? body.experienceId.trim() : '';
    const experienceId = /^[a-zA-Z0-9_-]{3,64}$/.test(rawExperienceId)
      ? rawExperienceId
      : EXPERIENCE_ID;

    const rawSubId = typeof body.submissionId === 'string' ? body.submissionId.trim() : '';
    const submissionId = /^[a-zA-Z0-9_-]{8,80}$/.test(rawSubId)
      ? rawSubId
      : `sub_${crypto.randomUUID()}`;

    // Deduplication check: never send duplicate emails for the same submissionId
    const existing = findSubmissionBySubmissionId(submissionId);
    if (existing && existing.emailDelivered) {
      res.status(200).json({
        ok: true,
        duplicatePrevented: true,
        id: existing.id,
        submissionId: existing.submissionId,
        createdAt: existing.createdAt,
        emailDelivered: true,
        supabaseSaved: existing.supabaseSaved,
      });
      return;
    }

    const rawAnswers = body.answers;
    if (!rawAnswers || typeof rawAnswers !== 'object' || Array.isArray(rawAnswers)) {
      res.status(400).json({ ok: false, code: 'INVALID_ANSWERS', error: 'Invalid answers payload' });
      return;
    }

    const sanitizedAnswers: Record<string, string> = {};
    const entries = Object.entries(rawAnswers as Record<string, unknown>);
    if (entries.length > 25) {
      res.status(400).json({ ok: false, code: 'TOO_MANY_FIELDS', error: 'Too many answer fields' });
      return;
    }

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
      res.status(400).json({
        ok: false,
        code: 'NOTE_TOO_LONG',
        error: 'Written message exceeds 4000 characters',
      });
      return;
    }

    if (
      Object.keys(sanitizedAnswers).length === 0 &&
      sanitizedSkipped.length === 0 &&
      rawHeartNote.length === 0
    ) {
      res.status(400).json({
        ok: false,
        code: 'EMPTY_SUBMISSION',
        error: 'Please select at least one answer or write a short message before sending.',
      });
      return;
    }

    const language = body.language === 'en' ? 'en' : 'ar';

    // Check email delivery configuration BEFORE claiming success
    const readiness = checkDeliveryReadiness(experienceId);
    if (!readiness.ready) {
      res.status(503).json({
        ok: false,
        code: 'EMAIL_NOT_CONFIGURED',
        missingParts: readiness.missing,
        error:
          language === 'ar'
            ? 'خدمة استلام البريد غير مهيأة بعد من قِبل صاحب الموقع. لم يتم إرسال أي شيء.'
            : 'Owner email delivery is not configured yet. Nothing was sent.',
      });
      return;
    }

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
      console.error(`Email delivery failed [${emailResult.errorCode || 'UNKNOWN'}]`);
      res.status(502).json({
        ok: false,
        code: emailResult.errorCode || 'EMAIL_DELIVERY_FAILED',
        error:
          language === 'ar'
            ? 'تعذر إرسال البريد الإلكتروني في هذه اللحظة. يمكنكِ المحاولة مجدداً.'
            : 'Could not deliver the email right now. Please try again.',
      });
      return;
    }

    // Optional Supabase backup strictly after consent & email confirmation
    const supabaseResult = await saveBackupToSupabase({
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

    const created = createSubmission({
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

    res.status(201).json({
      ok: true,
      id: created.id,
      submissionId: created.submissionId,
      createdAt: created.createdAt,
      emailDelivered: true,
      supabaseSaved: created.supabaseSaved,
    });
  });

  // Owner Auth: Status check (never leaks secret values)
  app.get('/api/owner/status', (_req: Request, res: Response) => {
    const status = getOwnerAuthStatus();
    res.json({ requiresFirstRunSetup: status.requiresFirstRunSetup });
  });

  // Owner Auth: First-run passcode claim
  app.post('/api/owner/setup', authLimiter, (req: Request, res: Response) => {
    const status = getOwnerAuthStatus();
    if (!status.requiresFirstRunSetup) {
      res.status(409).json({ error: 'Owner passcode is already configured' });
      return;
    }

    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (passcode.length < 6 || passcode.length > 128) {
      res.status(400).json({ error: 'Passcode must be between 6 and 128 characters' });
      return;
    }

    const claimed = claimInitialOwnerPasscode(passcode);
    if (!claimed) {
      res.status(409).json({ error: 'Owner passcode already claimed' });
      return;
    }

    const token = signOwnerToken();
    res.status(201).json({ ok: true, token });
  });

  // Owner Auth: Login with passcode
  app.post('/api/owner/login', authLimiter, (req: Request, res: Response) => {
    const status = getOwnerAuthStatus();
    if (status.requiresFirstRunSetup) {
      res.status(400).json({ error: 'Owner passcode has not been set up yet' });
      return;
    }

    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (!passcode || !verifyOwnerPasscode(passcode)) {
      res.status(401).json({ error: 'Invalid passcode' });
      return;
    }

    const token = signOwnerToken();
    res.json({ ok: true, token });
  });

  // Owner Auth: Verify active session
  app.get('/api/owner/session', requireOwnerAuth, (_req: Request, res: Response) => {
    res.json({ authenticated: true });
  });

  // Owner Protected: Get private email destination & service configuration status
  app.get('/api/owner/settings', requireOwnerAuth, (_req: Request, res: Response) => {
    const readiness = checkDeliveryReadiness(EXPERIENCE_ID);
    res.json({
      experienceId: EXPERIENCE_ID,
      recipientEmail: readiness.settings.recipientEmail,
      senderFrom: readiness.settings.senderFrom,
      updatedAt: readiness.settings.updatedAt,
      envResendKeyConfigured: Boolean((process.env.RESEND_API_KEY || '').trim()),
      envFromConfigured: Boolean((process.env.RESEND_FROM_EMAIL || '').trim()),
      envSupabaseConfigured: isSupabaseConfigured(),
      deliveryReady: readiness.ready,
      missingParts: readiness.missing,
    });
  });

  // Owner Protected: Save destination email (Gmail) and optional verified sender override
  app.put('/api/owner/settings', requireOwnerAuth, (req: Request, res: Response) => {
    const recipientEmail =
      typeof req.body?.recipientEmail === 'string' ? req.body.recipientEmail.trim() : '';
    const senderFrom =
      typeof req.body?.senderFrom === 'string' ? req.body.senderFrom.trim() : '';

    if (!recipientEmail || !isValidEmailAddress(recipientEmail)) {
      res.status(400).json({ error: 'Please provide a valid recipient email address.' });
      return;
    }

    if (senderFrom && !isValidSenderString(senderFrom)) {
      res.status(400).json({
        error: 'Sender address must be a valid email or "Name <email@domain.com>" format.',
      });
      return;
    }

    saveExperienceDeliverySettings(EXPERIENCE_ID, {
      recipientEmail,
      senderFrom,
    });

    const readiness = checkDeliveryReadiness(EXPERIENCE_ID);
    res.json({
      ok: true,
      experienceId: EXPERIENCE_ID,
      recipientEmail: readiness.settings.recipientEmail,
      senderFrom: readiness.settings.senderFrom,
      updatedAt: readiness.settings.updatedAt,
      deliveryReady: readiness.ready,
      missingParts: readiness.missing,
    });
  });

  // Owner Protected: Read stored delivery logs/submissions
  app.get('/api/owner/submissions', requireOwnerAuth, (_req: Request, res: Response) => {
    const items = listSubmissions(EXPERIENCE_ID);
    res.json({ submissions: items });
  });

  // Owner Protected: Delete a submission
  app.delete('/api/owner/submissions/:id', requireOwnerAuth, (req: Request, res: Response) => {
    const id = typeof req.params.id === 'string' ? req.params.id : '';
    if (!/^sub_[a-zA-Z0-9-]{8,64}$/.test(id)) {
      res.status(400).json({ error: 'Invalid submission id' });
      return;
    }
    const deleted = deleteSubmissionById(id);
    if (!deleted) {
      res.status(404).json({ error: 'Submission not found' });
      return;
    }
    res.json({ ok: true });
  });

  // Owner Protected: Save & publish Visual Experience Studio configuration
  app.put('/api/owner/studio', requireOwnerAuth, (req: Request, res: Response) => {
    const sanitized = sanitizeStudioConfig(req.body?.config);
    const saved = savePublishedStudioConfig(sanitized);
    res.json(saved);
  });

  // Owner Protected: Restore Original Design
  app.post('/api/owner/studio/reset', requireOwnerAuth, (_req: Request, res: Response) => {
    const reset = resetPublishedStudioConfig();
    res.json(reset);
  });

  return app;
}

async function startServer() {
  const app = await createApp();

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Between Us server listening on http://0.0.0.0:${PORT}`);
  });
}

const isDirectRun =
  typeof process.argv[1] === 'string' &&
  path.resolve(process.argv[1]) === path.resolve(import.meta.filename);

if (isDirectRun) {
  startServer().catch((err) => {
    console.error('Failed to start server:', err);
    process.exit(1);
  });
}
