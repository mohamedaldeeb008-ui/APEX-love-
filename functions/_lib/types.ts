export interface Env {
  DB: D1Database;
  SESSION_SECRET?: string;
  OWNER_PASSCODE?: string;
  OWNER_RECIPIENT_EMAIL?: string;
  RESEND_API_KEY?: string;
  RESEND_FROM_EMAIL?: string;
  SUPABASE_URL?: string;
  SUPABASE_SERVICE_ROLE_KEY?: string;
}
