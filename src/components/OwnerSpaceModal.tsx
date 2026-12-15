import React, { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  X,
  Lock,
  Trash2,
  RefreshCw,
  Palette,
  Inbox,
  RotateCcw,
  Save,
  Monitor,
  Smartphone,
  LogOut,
  Eye,
  Mail,
  CheckCircle2,
  AlertTriangle,
  Database,
} from 'lucide-react';
import {
  STUDIO_PRESETS,
  type BackgroundSceneMode,
  type FontMood,
  type HeroVisualMode,
  type MusicMood,
  type QuestionLayoutMode,
  type ShapeStyle,
  type StudioConfig,
  type TransitionSpeed,
} from '../shared/studioConfig';
import { JOURNEY_QUESTIONS, Language } from '../data/content';

interface OwnerSubmissionItem {
  id: string;
  submissionId?: string;
  answers: Record<string, string>;
  heartNote: string;
  language: 'ar' | 'en';
  consentGiven: boolean;
  emailDelivered?: boolean;
  supabaseSaved?: boolean;
  createdAt: string;
}

interface OwnerDeliverySettings {
  experienceId: string;
  recipientEmail: string;
  senderFrom: string;
  updatedAt: string | null;
  envResendKeyConfigured: boolean;
  envFromConfigured: boolean;
  envSupabaseConfigured: boolean;
  deliveryReady: boolean;
  missingParts: string[];
}

interface OwnerSpaceModalProps {
  isOpen: boolean;
  lang: Language;
  publishedConfig: StudioConfig;
  previewConfig: StudioConfig | null;
  onChangePreviewConfig: (config: StudioConfig | null) => void;
  onPublishedUpdate: (config: StudioConfig) => void;
  onClose: () => void;
}

export const OwnerSpaceModal: React.FC<OwnerSpaceModalProps> = ({
  isOpen,
  lang,
  publishedConfig,
  previewConfig,
  onChangePreviewConfig,
  onPublishedUpdate,
  onClose,
}) => {
  // Bearer token kept strictly in React memory (never persisted in localStorage)
  const [ownerToken, setOwnerToken] = useState<string | null>(null);
  const [requiresSetup, setRequiresSetup] = useState<boolean>(false);
  const [statusLoading, setStatusLoading] = useState<boolean>(false);
  const [passcodeInput, setPasscodeInput] = useState('');
  const [authError, setAuthError] = useState('');

  const [activeTab, setActiveTab] = useState<'submissions' | 'email' | 'studio'>('submissions');
  const [submissions, setSubmissions] = useState<OwnerSubmissionItem[]>([]);
  const [submissionsLoading, setSubmissionsLoading] = useState(false);

  const [deliverySettings, setDeliverySettings] = useState<OwnerDeliverySettings | null>(null);
  const [recipientEmailInput, setRecipientEmailInput] = useState('');
  const [senderFromInput, setSenderFromInput] = useState('');
  const [settingsLoading, setSettingsLoading] = useState(false);
  const [settingsBusy, setSettingsBusy] = useState(false);
  const [settingsNotice, setSettingsNotice] = useState('');
  const [settingsError, setSettingsError] = useState('');

  const [draftConfig, setDraftConfig] = useState<StudioConfig>(publishedConfig);
  const [studioNotice, setStudioNotice] = useState('');
  const [previewViewport, setPreviewViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [studioBusy, setStudioBusy] = useState(false);

  useEffect(() => {
    setDraftConfig(publishedConfig);
  }, [publishedConfig]);

  const checkAuthStatus = useCallback(async () => {
    setStatusLoading(true);
    setAuthError('');
    try {
      const res = await fetch('/api/owner/status');
      const data = (await res.json()) as { requiresFirstRunSetup?: boolean };
      setRequiresSetup(Boolean(data.requiresFirstRunSetup));
    } catch {
      setAuthError(lang === 'ar' ? 'تعذر الاتصال بالخادم.' : 'Could not reach server.');
    } finally {
      setStatusLoading(false);
    }
  }, [lang]);

  const loadSubmissions = useCallback(async (token: string) => {
    setSubmissionsLoading(true);
    try {
      const res = await fetch('/api/owner/submissions', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        setOwnerToken(null);
        return;
      }
      const data = (await res.json()) as { submissions?: OwnerSubmissionItem[] };
      setSubmissions(Array.isArray(data.submissions) ? data.submissions : []);
    } catch {
      // keep existing state
    } finally {
      setSubmissionsLoading(false);
    }
  }, []);

  const loadDeliverySettings = useCallback(async (token: string) => {
    setSettingsLoading(true);
    try {
      const res = await fetch('/api/owner/settings', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        setOwnerToken(null);
        return;
      }
      if (res.ok) {
        const data = (await res.json()) as OwnerDeliverySettings;
        setDeliverySettings(data);
        setRecipientEmailInput(data.recipientEmail || '');
        setSenderFromInput(data.senderFrom || '');
      }
    } catch {
      // ignore transient network error
    } finally {
      setSettingsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    if (!ownerToken) {
      void checkAuthStatus();
    } else {
      void loadSubmissions(ownerToken);
      void loadDeliverySettings(ownerToken);
    }
  }, [isOpen, ownerToken, checkAuthStatus, loadSubmissions, loadDeliverySettings]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    const trimmed = passcodeInput.trim();
    if (trimmed.length < 6) {
      setAuthError(
        lang === 'ar'
          ? 'يرجى إدخال رمز مرور لا يقل عن 6 أحرف.'
          : 'Please enter a passcode of at least 6 characters.'
      );
      return;
    }

    const endpoint = requiresSetup ? '/api/owner/setup' : '/api/owner/login';
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: trimmed }),
      });
      const data = (await res.json()) as { ok?: boolean; token?: string; error?: string };
      if (!res.ok || !data.token) {
        setAuthError(
          data.error || (lang === 'ar' ? 'رمز المرور غير صحيح.' : 'Invalid passcode.')
        );
        return;
      }
      setOwnerToken(data.token);
      setRequiresSetup(false);
      setPasscodeInput('');
      void loadSubmissions(data.token);
      void loadDeliverySettings(data.token);
    } catch {
      setAuthError(lang === 'ar' ? 'حدث خطأ أثناء التحقق.' : 'Authentication error.');
    }
  };

  const handleSaveDeliverySettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ownerToken || settingsBusy) return;
    setSettingsBusy(true);
    setSettingsNotice('');
    setSettingsError('');
    try {
      const res = await fetch('/api/owner/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${ownerToken}`,
        },
        body: JSON.stringify({
          recipientEmail: recipientEmailInput.trim(),
          senderFrom: senderFromInput.trim(),
        }),
      });
      const data = (await res.json()) as Partial<OwnerDeliverySettings> & {
        ok?: boolean;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        setSettingsError(
          data.error ||
            (lang === 'ar' ? 'تعذر حفظ إعدادات البريد.' : 'Failed to save email settings.')
        );
        return;
      }
      await loadDeliverySettings(ownerToken);
      setSettingsNotice(
        lang === 'ar'
          ? 'تم حفظ عنوان البريد الإلكتروني بنجاح.'
          : 'Recipient email settings saved.'
      );
    } catch {
      setSettingsError(lang === 'ar' ? 'تعذر الاتصال بالخادم.' : 'Network error.');
    } finally {
      setSettingsBusy(false);
    }
  };

  const handleDeleteSubmission = async (id: string) => {
    if (!ownerToken) return;
    try {
      const res = await fetch(`/api/owner/submissions/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${ownerToken}` },
      });
      if (res.ok) {
        setSubmissions((prev) => prev.filter((item) => item.id !== id));
      }
    } catch {
      // ignore network failure
    }
  };

  const updateDraft = (updater: (prev: StudioConfig) => StudioConfig) => {
    setDraftConfig((prev) => {
      const next = updater(prev);
      onChangePreviewConfig(next);
      return next;
    });
    setStudioNotice('');
  };

  const handleSaveStudio = async () => {
    if (!ownerToken) return;
    setStudioBusy(true);
    setStudioNotice('');
    try {
      const res = await fetch('/api/owner/studio', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${ownerToken}`,
        },
        body: JSON.stringify({ config: draftConfig }),
      });
      const data = (await res.json()) as { config?: StudioConfig };
      if (res.ok && data.config) {
        onPublishedUpdate(data.config);
        onChangePreviewConfig(null);
        setStudioNotice(
          lang === 'ar' ? 'تم حفظ ونشر التصميم بنجاح.' : 'Design saved & published.'
        );
      } else {
        setStudioNotice(lang === 'ar' ? 'فشل حفظ التصميم.' : 'Failed to save design.');
      }
    } catch {
      setStudioNotice(lang === 'ar' ? 'تعذر الاتصال بالخادم.' : 'Network error.');
    } finally {
      setStudioBusy(false);
    }
  };

  const handleRestoreOriginal = async () => {
    if (!ownerToken) return;
    setStudioBusy(true);
    setStudioNotice('');
    try {
      const res = await fetch('/api/owner/studio/reset', {
        method: 'POST',
        headers: { Authorization: `Bearer ${ownerToken}` },
      });
      const data = (await res.json()) as { config?: StudioConfig };
      if (res.ok && data.config) {
        setDraftConfig(data.config);
        onPublishedUpdate(data.config);
        onChangePreviewConfig(null);
        setStudioNotice(
          lang === 'ar'
            ? 'تمت استعادة التصميم الأصلي (Cozy Winter Night).'
            : 'Restored original Cozy Winter Night design.'
        );
      }
    } catch {
      setStudioNotice(lang === 'ar' ? 'تعذر استعادة التصميم.' : 'Failed to restore.');
    } finally {
      setStudioBusy(false);
    }
  };

  const handleLogout = () => {
    setOwnerToken(null);
    onChangePreviewConfig(null);
    setSubmissions([]);
    setDeliverySettings(null);
  };

  const resolveAnswerLabel = (questionId: string, optionId: string, subLang: 'ar' | 'en') => {
    const q = JOURNEY_QUESTIONS.find((item) => item.id === questionId);
    if (!q) return { qText: questionId, aText: optionId };
    const opt = q.options.find((o) => o.id === optionId);
    return {
      qText: q.question[subLang],
      aText: opt ? opt.text[subLang] : optionId,
    };
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-6 backdrop-blur-md"
        >
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-[#dfc07c]/35 bg-[#1b100f] text-[#faf3ea] shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#dfc07c]/15 px-5 py-4">
              <div className="flex items-center gap-2.5">
                <Lock className="h-4 w-4 text-[#dfc07c]" aria-hidden="true" />
                <h2 className="font-display text-xl sm:text-2xl font-medium">
                  {lang === 'ar' ? 'مساحة صاحب الموقع · Between Us' : 'Owner Dashboard & Visual Studio'}
                </h2>
              </div>

              <div className="flex items-center gap-2">
                {ownerToken && (
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#d8a1a8]/25 px-3 py-1.5 text-xs text-[#d8a1a8] hover:text-[#faf3ea] cursor-pointer"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>{lang === 'ar' ? 'خروج' : 'Sign out'}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close"
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-[#faf3ea]/80 hover:bg-[#2c1917] cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-5 sm:p-7">
              {!ownerToken ? (
                <form onSubmit={handleAuthSubmit} className="mx-auto max-w-md space-y-5 py-6">
                  <div className="space-y-2">
                    <h3 className="font-display text-2xl font-medium text-[#faf3ea]">
                      {requiresSetup
                        ? lang === 'ar'
                          ? 'إعداد رمز المرور الخاص بالمالك لأول مرة'
                          : 'Set Up Your Owner Passcode'
                        : lang === 'ar'
                          ? 'تسجيل دخول صاحب الموقع'
                          : 'Owner Sign In'}
                    </h3>
                    <p className="text-xs sm:text-sm leading-relaxed text-[#d8a1a8]/85">
                      {requiresSetup
                        ? lang === 'ar'
                          ? 'اختر رمز مرور آمناً لحماية لوحة الإجابات وVisual Experience Studio (يمكنك لاحقاً تغييره عبر OWNER_PASSCODE في الإعدادات).'
                          : 'Choose a secure passcode (min 6 chars) to protect the submissions inbox and Visual Experience Studio.'
                        : lang === 'ar'
                          ? 'أدخل رمز المرور الخاص بك للوصول إلى الإجابات الواردة واستوديو التخصيص.'
                          : 'Enter your owner passcode to access private submissions and the Visual Experience Studio.'}
                    </p>
                  </div>

                  <div>
                    <label htmlFor="owner-passcode" className="mb-2 block text-xs text-[#dfc07c]">
                      {lang === 'ar' ? 'رمز المرور' : 'Owner Passcode'}
                    </label>
                    <input
                      id="owner-passcode"
                      type="password"
                      autoComplete={requiresSetup ? 'new-password' : 'current-password'}
                      value={passcodeInput}
                      onChange={(e) => setPasscodeInput(e.target.value)}
                      placeholder="••••••••"
                      className="w-full rounded-xl border border-[#dfc07c]/30 bg-[#2c1917] px-4 py-3 text-sm text-[#faf3ea] focus:border-[#dfc07c] focus:outline-none"
                    />
                  </div>

                  {authError && <p className="text-xs text-red-300">{authError}</p>}

                  <button
                    type="submit"
                    disabled={statusLoading}
                    className="min-h-[46px] w-full rounded-xl bg-[#dfc07c] px-5 py-2.5 text-sm font-semibold text-[#2a1412] transition-all hover:brightness-105 cursor-pointer"
                  >
                    {requiresSetup
                      ? lang === 'ar'
                        ? 'حفظ رمز المرور والدخول'
                        : 'Save Passcode & Enter'
                      : lang === 'ar'
                        ? 'دخول'
                        : 'Sign In'}
                  </button>
                </form>
              ) : (
                <div className="space-y-6">
                  {/* Dashboard Tabs */}
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#dfc07c]/15 pb-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setActiveTab('submissions')}
                        className={`inline-flex min-h-[44px] items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors cursor-pointer ${
                          activeTab === 'submissions'
                            ? 'bg-[#dfc07c] text-[#2a1412]'
                            : 'border border-[#dfc07c]/25 bg-[#2c1917] text-[#faf3ea]'
                        }`}
                      >
                        <Inbox className="h-4 w-4" />
                        <span>
                          {lang === 'ar'
                            ? `سجل الإجابات (${submissions.length})`
                            : `Delivery Log (${submissions.length})`}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setActiveTab('email')}
                        className={`inline-flex min-h-[44px] items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors cursor-pointer ${
                          activeTab === 'email'
                            ? 'bg-[#dfc07c] text-[#2a1412]'
                            : 'border border-[#dfc07c]/25 bg-[#2c1917] text-[#faf3ea]'
                        }`}
                      >
                        <Mail className="h-4 w-4" />
                        <span>
                          {lang === 'ar' ? 'البريد والتسليم' : 'Email & Delivery'}
                        </span>
                        {deliverySettings && !deliverySettings.deliveryReady && (
                          <span
                            className="h-2 w-2 rounded-full bg-[#d98a4e]"
                            aria-label="Setup needed"
                          />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => setActiveTab('studio')}
                        className={`inline-flex min-h-[44px] items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors cursor-pointer ${
                          activeTab === 'studio'
                            ? 'bg-[#dfc07c] text-[#2a1412]'
                            : 'border border-[#dfc07c]/25 bg-[#2c1917] text-[#faf3ea]'
                        }`}
                      >
                        <Palette className="h-4 w-4" />
                        <span>Visual Experience Studio</span>
                      </button>
                    </div>

                    {previewConfig && (
                      <span className="inline-flex items-center gap-1.5 text-xs text-[#d98a4e]">
                        <Eye className="h-3.5 w-3.5" />
                        {lang === 'ar'
                          ? 'معاينة حية نشطة على الموقع (لم تُحفظ بعد)'
                          : 'Live preview active (unsaved)'}
                      </span>
                    )}
                  </div>

                  {/* TAB 1: Submissions Inbox */}
                  {activeTab === 'submissions' && (
                    <div className="space-y-4">
                      {deliverySettings && !deliverySettings.deliveryReady && (
                        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#d98a4e]/40 bg-[#d98a4e]/10 p-4 text-xs sm:text-sm text-[#faf3ea]">
                          <div className="flex items-start gap-2.5">
                            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#d98a4e]" />
                            <span>
                              {lang === 'ar'
                                ? 'إرسال البريد الإلكتروني غير مكتمل الإعداد بعد. انتقل إلى تبويب «البريد والتسليم» لإدخال بريد Gmail والتحقق من Resend.'
                                : 'Email delivery is not fully configured yet. Open the "Email & Delivery" tab to set your Gmail destination and check Resend status.'}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => setActiveTab('email')}
                            className="min-h-[36px] rounded-lg border border-[#dfc07c]/40 px-3 py-1 text-xs font-medium text-[#dfc07c] hover:bg-[#dfc07c]/10 cursor-pointer"
                          >
                            {lang === 'ar' ? 'إعداد البريد الآن' : 'Configure Email'}
                          </button>
                        </div>
                      )}

                      <div className="flex items-center justify-between">
                        <p className="text-xs sm:text-sm text-[#d8a1a8]/85">
                          {lang === 'ar'
                            ? 'الإجابات المرسلة بموافقة كامي عبر البريد الإلكتروني. لا يمكن لأي زائر آخر الاطلاع عليها.'
                            : 'Only responses explicitly consented and submitted by Kamee appear here.'}
                        </p>
                        <button
                          type="button"
                          onClick={() => ownerToken && void loadSubmissions(ownerToken)}
                          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#dfc07c]/25 px-3 py-1.5 text-xs text-[#dfc07c] hover:border-[#dfc07c] cursor-pointer"
                        >
                          <RefreshCw className={`h-3.5 w-3.5 ${submissionsLoading ? 'animate-spin' : ''}`} />
                          <span>{lang === 'ar' ? 'تحديث' : 'Refresh'}</span>
                        </button>
                      </div>

                      {submissions.length === 0 ? (
                        <div className="rounded-xl border border-[#dfc07c]/15 bg-[#2c1917]/60 p-8 text-center text-sm text-[#d8a1a8]/75">
                          {lang === 'ar'
                            ? 'لا توجد إجابات مرسلة بعد.'
                            : 'No submissions have been sent yet.'}
                        </div>
                      ) : (
                        <div className="space-y-4">
                          {submissions.map((sub) => (
                            <div
                              key={sub.id}
                              className="rounded-xl border border-[#dfc07c]/25 bg-[#2c1917]/80 p-5 space-y-4"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#dfc07c]/15 pb-3">
                                <div className="space-y-0.5">
                                  <p className="text-xs font-medium text-[#dfc07c] tabular-nums">
                                    {new Date(sub.createdAt).toLocaleString(
                                      lang === 'ar' ? 'ar-EG' : 'en-US'
                                    )}
                                  </p>
                                  <p className="text-xs text-[#d8a1a8]/75">
                                    {`${sub.language.toUpperCase()} · ${Object.keys(sub.answers).length} ${
                                      lang === 'ar' ? 'إجابات' : 'answers'
                                    }${
                                      sub.emailDelivered
                                        ? lang === 'ar'
                                          ? ' · أُرسل بالبريد ✓'
                                          : ' · Email delivered ✓'
                                        : ''
                                    }${
                                      sub.supabaseSaved
                                        ? lang === 'ar'
                                          ? ' · محفوظ في Supabase ✓'
                                          : ' · Supabase backup ✓'
                                        : ''
                                    }`}
                                  </p>
                                </div>

                                <button
                                  type="button"
                                  onClick={() => void handleDeleteSubmission(sub.id)}
                                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-red-400/30 px-3 py-1.5 text-xs text-red-200 hover:bg-red-950/50 cursor-pointer"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                  <span>{lang === 'ar' ? 'حذف' : 'Delete'}</span>
                                </button>
                              </div>

                              {sub.heartNote && (
                                <div className="rounded-lg border border-[#dfc07c]/20 bg-[#1b100f] p-4">
                                  <p className="mb-1 text-xs text-[#d98a4e]">
                                    {lang === 'ar' ? 'رسالة من القلب:' : 'Heart Space Note:'}
                                  </p>
                                  <p className="font-display text-lg text-[#faf3ea] whitespace-pre-wrap">
                                    {sub.heartNote}
                                  </p>
                                </div>
                              )}

                              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                {Object.entries(sub.answers).map(([qId, optId]) => {
                                  const { qText, aText } = resolveAnswerLabel(
                                    qId,
                                    optId,
                                    sub.language
                                  );
                                  return (
                                    <div
                                      key={qId}
                                      className="rounded-lg border border-[#dfc07c]/12 bg-[#1b100f]/60 p-3"
                                    >
                                      <p className="text-xs text-[#d8a1a8]/75">{qText}</p>
                                      <p className="mt-1 text-sm font-medium text-[#faf3ea]">
                                        {aText}
                                      </p>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* TAB 2: Owner Gmail & Resend Delivery Settings */}
                  {activeTab === 'email' && (
                    <div className="space-y-6">
                      {/* Readiness Banner */}
                      {settingsLoading && !deliverySettings ? (
                        <p className="text-sm text-[#d8a1a8]/80">
                          {lang === 'ar' ? 'جاري التحقق من حالة البريد...' : 'Checking email readiness...'}
                        </p>
                      ) : deliverySettings?.deliveryReady ? (
                        <div className="flex items-start gap-3 rounded-xl border border-[#dfc07c]/40 bg-[#2c1917]/80 p-4">
                          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#dfc07c]" />
                          <div className="space-y-1">
                            <p className="text-sm font-medium text-[#faf3ea]">
                              {lang === 'ar'
                                ? 'نظام إرسال الإجابات عبر البريد جاهز ويعمل.'
                                : 'Email delivery via Resend is configured and ready.'}
                            </p>
                            <p className="text-xs text-[#d8a1a8]/80">
                              {lang === 'ar'
                                ? 'ستصل إجابات كامي فور موافقتها مباشرة إلى بريدك المحدد أدناه.'
                                : 'Once Kamee consents, her complete answers will be emailed directly to your inbox below.'}
                            </p>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-start gap-3 rounded-xl border border-[#d98a4e]/45 bg-[#d98a4e]/10 p-4">
                          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#d98a4e]" />
                          <div className="space-y-1">
                            <p className="text-sm font-medium text-[#faf3ea]">
                              {lang === 'ar'
                                ? 'التسليم عبر البريد غير مكتمل الإعداد بعد'
                                : 'Email delivery setup is incomplete'}
                            </p>
                            <p className="text-xs text-[#d8a1a8]/90">
                              {lang === 'ar'
                                ? 'لن يتمكن الزائر من إرسال إجاباته بالبريد حتى تكتمل العناصر الناقصة: '
                                : 'Submissions cannot be emailed until the missing items are configured: '}
                              <span className="text-[#dfc07c]">
                                {deliverySettings?.missingParts.join(', ') || 'configuration'}
                              </span>
                            </p>
                          </div>
                        </div>
                      )}

                      {/* Service Checklist */}
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div className="rounded-xl border border-[#dfc07c]/20 bg-[#2c1917]/50 p-4 space-y-1.5">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-medium text-[#faf3ea]">
                              {lang === 'ar' ? '١. بريد Gmail المستلم' : '1. Recipient Gmail'}
                            </span>
                            <span
                              className={
                                deliverySettings?.recipientEmail
                                  ? 'text-[#dfc07c]'
                                  : 'text-[#d98a4e]'
                              }
                            >
                              {deliverySettings?.recipientEmail
                                ? lang === 'ar'
                                  ? 'مضبوط ✓'
                                  : 'Configured ✓'
                                : lang === 'ar'
                                  ? 'مطلوب'
                                  : 'Missing'}
                            </span>
                          </div>
                          <p className="text-xs text-[#d8a1a8]/75">
                            {deliverySettings?.recipientEmail
                              ? deliverySettings.recipientEmail
                              : lang === 'ar'
                                ? 'أدخله في النموذج أدناه أو عبر OWNER_RECIPIENT_EMAIL.'
                                : 'Set it below or via OWNER_RECIPIENT_EMAIL.'}
                          </p>
                        </div>

                        <div className="rounded-xl border border-[#dfc07c]/20 bg-[#2c1917]/50 p-4 space-y-1.5">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-medium text-[#faf3ea]">
                              {lang === 'ar' ? '٢. مفتاح RESEND_API_KEY' : '2. RESEND_API_KEY (Server)'}
                            </span>
                            <span
                              className={
                                deliverySettings?.envResendKeyConfigured
                                  ? 'text-[#dfc07c]'
                                  : 'text-[#d98a4e]'
                              }
                            >
                              {deliverySettings?.envResendKeyConfigured
                                ? lang === 'ar'
                                  ? 'مضبوط ✓'
                                  : 'Configured ✓'
                                : lang === 'ar'
                                  ? 'مطلوب في البيئة'
                                  : 'Missing in env'}
                            </span>
                          </div>
                          <p className="text-xs text-[#d8a1a8]/75">
                            {lang === 'ar'
                              ? 'يُضاف سراً في متغيرات الخادم فقط (RESEND_API_KEY).'
                              : 'Stored strictly in server environment secrets (RESEND_API_KEY).'}
                          </p>
                        </div>

                        <div className="rounded-xl border border-[#dfc07c]/20 bg-[#2c1917]/50 p-4 space-y-1.5">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-medium text-[#faf3ea]">
                              {lang === 'ar' ? '٣. عنوان المرسل الموثّق' : '3. Verified Sender (From)'}
                            </span>
                            <span
                              className={
                                deliverySettings?.senderFrom
                                  ? 'text-[#dfc07c]'
                                  : 'text-[#d98a4e]'
                              }
                            >
                              {deliverySettings?.senderFrom
                                ? lang === 'ar'
                                  ? 'مضبوط ✓'
                                  : 'Configured ✓'
                                : lang === 'ar'
                                  ? 'مطلوب'
                                  : 'Missing'}
                            </span>
                          </div>
                          <p className="text-xs text-[#d8a1a8]/75">
                            {deliverySettings?.senderFrom
                              ? deliverySettings.senderFrom
                              : lang === 'ar'
                                ? 'يُضبط عبر RESEND_FROM_EMAIL أو الحقل أدناه.'
                                : 'Set via RESEND_FROM_EMAIL or the optional field below.'}
                          </p>
                        </div>

                        <div className="rounded-xl border border-[#dfc07c]/20 bg-[#2c1917]/50 p-4 space-y-1.5">
                          <div className="flex items-center justify-between text-xs">
                            <span className="inline-flex items-center gap-1.5 font-medium text-[#faf3ea]">
                              <Database className="h-3.5 w-3.5 text-[#dfc07c]" />
                              {lang === 'ar'
                                ? '٤. نسخة Supabase (اختيارية)'
                                : '4. Supabase Backup (Optional)'}
                            </span>
                            <span
                              className={
                                deliverySettings?.envSupabaseConfigured
                                  ? 'text-[#dfc07c]'
                                  : 'text-[#d8a1a8]/70'
                              }
                            >
                              {deliverySettings?.envSupabaseConfigured
                                ? lang === 'ar'
                                  ? 'مفعّل ✓'
                                  : 'Enabled ✓'
                                : lang === 'ar'
                                  ? 'غير مهيأ (اختياري)'
                                  : 'Not set (optional)'}
                            </span>
                          </div>
                          <p className="text-xs text-[#d8a1a8]/75">
                            {lang === 'ar'
                              ? 'يحفظ نسخة إضافية فقط بعد موافقة كامي وإرسال البريد.'
                              : 'Saves an optional backup strictly after consent & email confirmation.'}
                          </p>
                        </div>
                      </div>

                      {/* Destination Email Form */}
                      <form
                        onSubmit={handleSaveDeliverySettings}
                        className="rounded-xl border border-[#dfc07c]/25 bg-[#2c1917]/60 p-5 space-y-4"
                      >
                        <h3 className="text-sm font-semibold text-[#dfc07c]">
                          {lang === 'ar'
                            ? 'تعيين بريد الاستلام (Gmail)'
                            : 'Configure Destination Gmail'}
                        </h3>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                          <label className="block space-y-1.5 text-xs">
                            <span className="text-[#faf3ea]">
                              {lang === 'ar'
                                ? 'بريدك الإلكتروني لاستلام الإجابات *'
                                : 'Owner Recipient Email (Gmail) *'}
                            </span>
                            <input
                              type="email"
                              required
                              dir="ltr"
                              value={recipientEmailInput}
                              onChange={(e) => {
                                setRecipientEmailInput(e.target.value);
                                setSettingsNotice('');
                                setSettingsError('');
                              }}
                              placeholder="yourname@gmail.com"
                              className="w-full rounded-lg border border-[#dfc07c]/30 bg-[#1b100f] px-3.5 py-2.5 text-sm text-[#faf3ea] focus:border-[#dfc07c] focus:outline-none"
                            />
                          </label>

                          <label className="block space-y-1.5 text-xs">
                            <span className="text-[#faf3ea]">
                              {lang === 'ar'
                                ? 'عنوان المرسل في Resend (اختياري إذا كان في .env)'
                                : 'Verified Resend Sender (optional if set in env)'}
                            </span>
                            <input
                              type="text"
                              dir="ltr"
                              value={senderFromInput}
                              onChange={(e) => {
                                setSenderFromInput(e.target.value);
                                setSettingsNotice('');
                                setSettingsError('');
                              }}
                              placeholder="Between Us <hello@yourdomain.com>"
                              className="w-full rounded-lg border border-[#dfc07c]/30 bg-[#1b100f] px-3.5 py-2.5 text-sm text-[#faf3ea] focus:border-[#dfc07c] focus:outline-none"
                            />
                          </label>
                        </div>

                        {settingsError && <p className="text-xs text-red-300">{settingsError}</p>}
                        {settingsNotice && <p className="text-xs text-[#dfc07c]">{settingsNotice}</p>}

                        <div className="flex items-center justify-end">
                          <button
                            type="submit"
                            disabled={settingsBusy}
                            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#dfc07c] px-5 py-2.5 text-sm font-semibold text-[#2a1412] hover:brightness-105 cursor-pointer disabled:opacity-50"
                          >
                            <Save className="h-4 w-4" />
                            <span>
                              {lang === 'ar' ? 'حفظ إعدادات البريد' : 'Save Email Settings'}
                            </span>
                          </button>
                        </div>
                      </form>
                    </div>
                  )}

                  {/* TAB 3: Visual Experience Studio */}
                  {activeTab === 'studio' && (
                    <div className="space-y-7">
                      {/* 1. Ready Presets */}
                      <div className="space-y-3">
                        <h3 className="text-sm font-semibold text-[#dfc07c]">
                          {lang === 'ar' ? 'أنماط جاهزة' : 'Theme Presets'}
                        </h3>
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                          {STUDIO_PRESETS.map((preset) => {
                            const active = draftConfig.presetId === preset.id;
                            return (
                              <button
                                key={preset.id}
                                type="button"
                                onClick={() => updateDraft(() => preset.config)}
                                className={`flex flex-col items-start gap-2 rounded-xl border p-3.5 text-start transition-colors cursor-pointer ${
                                  active
                                    ? 'border-[#dfc07c] bg-[#2c1917]'
                                    : 'border-[#dfc07c]/20 bg-[#2c1917]/40 hover:border-[#dfc07c]/50'
                                }`}
                              >
                                <div className="flex items-center gap-1.5">
                                  <span
                                    className="h-3.5 w-3.5 rounded-full border border-white/20"
                                    style={{ backgroundColor: preset.config.colors.canvasBg }}
                                  />
                                  <span
                                    className="h-3.5 w-3.5 rounded-full border border-white/20"
                                    style={{ backgroundColor: preset.config.colors.accentGold }}
                                  />
                                  <span
                                    className="h-3.5 w-3.5 rounded-full border border-white/20"
                                    style={{ backgroundColor: preset.config.colors.accentRose }}
                                  />
                                </div>
                                <span className="text-xs font-semibold text-[#faf3ea]">
                                  {preset.name[lang]}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Live Mini Preview (Desktop / Mobile toggle) */}
                      <div className="rounded-xl border border-[#dfc07c]/25 bg-[#140b0a] p-4 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <span className="text-xs font-medium text-[#dfc07c]">
                            {lang === 'ar'
                              ? 'معاينة فورية (الهاتف / الحاسوب)'
                              : 'Instant Viewport Preview (Desktop / Mobile)'}
                          </span>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setPreviewViewport('desktop')}
                              className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-3 py-1 text-xs cursor-pointer ${
                                previewViewport === 'desktop'
                                  ? 'bg-[#dfc07c] text-[#2a1412] font-semibold'
                                  : 'border border-[#dfc07c]/25 text-[#faf3ea]'
                              }`}
                            >
                              <Monitor className="h-3.5 w-3.5" />
                              <span>{lang === 'ar' ? 'حاسوب' : 'Desktop'}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setPreviewViewport('mobile')}
                              className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-3 py-1 text-xs cursor-pointer ${
                                previewViewport === 'mobile'
                                  ? 'bg-[#dfc07c] text-[#2a1412] font-semibold'
                                  : 'border border-[#dfc07c]/25 text-[#faf3ea]'
                              }`}
                            >
                              <Smartphone className="h-3.5 w-3.5" />
                              <span>{lang === 'ar' ? 'هاتف' : 'Mobile'}</span>
                            </button>
                          </div>
                        </div>

                        <div className="flex justify-center overflow-x-auto py-2">
                          <div
                            style={{
                              width: previewViewport === 'mobile' ? '340px' : '100%',
                              backgroundColor: draftConfig.colors.canvasBg,
                              color: draftConfig.colors.textPrimary,
                              borderRadius:
                                draftConfig.shapeStyle === 'editorial-sharp'
                                  ? '0.35rem'
                                  : draftConfig.shapeStyle === 'pill-warm'
                                    ? '1.5rem'
                                    : '1rem',
                              fontFamily:
                                draftConfig.fontMood === 'handwritten-warm'
                                  ? "'Caveat', 'Amiri', cursive"
                                  : draftConfig.fontMood === 'modern-soft'
                                    ? "'Plus Jakarta Sans', 'IBM Plex Sans Arabic', sans-serif"
                                    : "'Cormorant Garamond', 'Amiri', serif",
                            }}
                            className="border border-[#dfc07c]/30 p-5 transition-all duration-300"
                          >
                            <p
                              className="text-xs mb-1"
                              style={{ color: draftConfig.colors.accentGold }}
                            >
                              Between Us · {draftConfig.backgroundScene}
                            </p>
                            <p className="text-lg font-medium mb-3">
                              {lang === 'ar'
                                ? 'كامي، قليل من الدفء في ليلة باردة...'
                                : 'Kamee, a little warmth on a cold night...'}
                            </p>
                            <div
                              style={{
                                backgroundColor: draftConfig.colors.surfaceBg,
                                borderRadius:
                                  draftConfig.shapeStyle === 'editorial-sharp' ? '0.25rem' : '0.75rem',
                              }}
                              className="p-3.5 flex items-center justify-between gap-3 border border-white/10"
                            >
                              <span
                                className="text-xs"
                                style={{ color: draftConfig.colors.accentRose }}
                              >
                                {lang === 'ar' ? 'بطاقة السؤال التجريبية' : 'Sample Question Card'}
                              </span>
                              <span
                                style={{
                                  backgroundColor: draftConfig.colors.accentGold,
                                  borderRadius:
                                    draftConfig.shapeStyle === 'pill-warm' ? '9999px' : '0.5rem',
                                }}
                                className="px-3 py-1 text-xs font-semibold text-[#2a1412]"
                              >
                                {lang === 'ar' ? 'لنبدأ؟' : 'Shall we?'}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Customization Controls Grid */}
                      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        {/* Colors */}
                        <div className="space-y-3 rounded-xl border border-[#dfc07c]/20 bg-[#2c1917]/50 p-4">
                          <h4 className="text-xs font-semibold text-[#dfc07c]">
                            {lang === 'ar' ? '1. الألوان' : '1. Colors'}
                          </h4>
                          {(
                            [
                              ['canvasBg', lang === 'ar' ? 'لون الخلفية' : 'Canvas'],
                              ['surfaceBg', lang === 'ar' ? 'لون البطاقات' : 'Surface'],
                              ['accentGold', lang === 'ar' ? 'الذهبي' : 'Champagne Gold'],
                              ['accentAmber', lang === 'ar' ? 'العنبري الدافئ' : 'Warm Amber'],
                              ['accentRose', lang === 'ar' ? 'الوردي الهادئ' : 'Dusty Rose'],
                              ['textPrimary', lang === 'ar' ? 'لون النص' : 'Warm Cream Text'],
                            ] as const
                          ).map(([key, label]) => (
                            <label key={key} className="flex items-center justify-between text-xs">
                              <span>{label}</span>
                              <input
                                type="color"
                                value={draftConfig.colors[key]}
                                onChange={(e) =>
                                  updateDraft((prev) => ({
                                    ...prev,
                                    colors: { ...prev.colors, [key]: e.target.value },
                                  }))
                                }
                                className="h-7 w-10 cursor-pointer rounded border border-white/20 bg-transparent"
                              />
                            </label>
                          ))}
                        </div>

                        {/* Background & Effects */}
                        <div className="space-y-3 rounded-xl border border-[#dfc07c]/20 bg-[#2c1917]/50 p-4">
                          <h4 className="text-xs font-semibold text-[#dfc07c]">
                            {lang === 'ar' ? '2. الخلفيات والمؤثرات' : '2. Backgrounds & Effects'}
                          </h4>
                          <label className="block space-y-1 text-xs">
                            <span>{lang === 'ar' ? 'مشهد النافذة' : 'Background Scene'}</span>
                            <select
                              value={draftConfig.backgroundScene}
                              onChange={(e) =>
                                updateDraft((prev) => ({
                                  ...prev,
                                  backgroundScene: e.target.value as BackgroundSceneMode,
                                }))
                              }
                              className="w-full rounded-lg border border-[#dfc07c]/25 bg-[#1b100f] px-3 py-2 text-xs text-[#faf3ea]"
                            >
                              <option value="winter-snow">Winter Snow</option>
                              <option value="winter-rain">Winter Rain</option>
                              <option value="starry-night">Starry Night</option>
                              <option value="fireplace-glow">Fireplace Glow</option>
                              <option value="minimal-velvet">Minimal Velvet</option>
                            </select>
                          </label>

                          <label className="flex items-center justify-between text-xs pt-1 cursor-pointer">
                            <span>{lang === 'ar' ? 'حركة الثلج / المطر' : 'Snow / Rain Particles'}</span>
                            <input
                              type="checkbox"
                              checked={draftConfig.effects.particlesEnabled}
                              onChange={(e) =>
                                updateDraft((prev) => ({
                                  ...prev,
                                  effects: { ...prev.effects, particlesEnabled: e.target.checked },
                                }))
                              }
                              className="accent-[#dfc07c]"
                            />
                          </label>

                          <label className="flex items-center justify-between text-xs cursor-pointer">
                            <span>{lang === 'ar' ? 'وهج المدفأة' : 'Fireplace Amber Glow'}</span>
                            <input
                              type="checkbox"
                              checked={draftConfig.effects.fireplaceGlowEnabled}
                              onChange={(e) =>
                                updateDraft((prev) => ({
                                  ...prev,
                                  effects: {
                                    ...prev.effects,
                                    fireplaceGlowEnabled: e.target.checked,
                                  },
                                }))
                              }
                              className="accent-[#dfc07c]"
                            />
                          </label>

                          <label className="flex items-center justify-between text-xs cursor-pointer">
                            <span>{lang === 'ar' ? 'النجوم الخافتة' : 'Subtle Night Stars'}</span>
                            <input
                              type="checkbox"
                              checked={draftConfig.effects.starsEnabled}
                              onChange={(e) =>
                                updateDraft((prev) => ({
                                  ...prev,
                                  effects: { ...prev.effects, starsEnabled: e.target.checked },
                                }))
                              }
                              className="accent-[#dfc07c]"
                            />
                          </label>
                        </div>

                        {/* Fonts, Layouts, Shapes */}
                        <div className="space-y-3 rounded-xl border border-[#dfc07c]/20 bg-[#2c1917]/50 p-4">
                          <h4 className="text-xs font-semibold text-[#dfc07c]">
                            {lang === 'ar' ? '3. الخطوط والبطاقات' : '3. Fonts, Layouts & Shapes'}
                          </h4>

                          <label className="block space-y-1 text-xs">
                            <span>{lang === 'ar' ? 'نوع الخط' : 'Font Style'}</span>
                            <select
                              value={draftConfig.fontMood}
                              onChange={(e) =>
                                updateDraft((prev) => ({
                                  ...prev,
                                  fontMood: e.target.value as FontMood,
                                }))
                              }
                              className="w-full rounded-lg border border-[#dfc07c]/25 bg-[#1b100f] px-3 py-2 text-xs text-[#faf3ea]"
                            >
                              <option value="editorial-serif">Editorial Serif (Cormorant + Amiri)</option>
                              <option value="handwritten-warm">Warm Handwritten (Caveat + Amiri)</option>
                              <option value="modern-soft">Modern Soft Sans</option>
                            </select>
                          </label>

                          <label className="block space-y-1 text-xs">
                            <span>{lang === 'ar' ? 'طريقة عرض الأسئلة' : 'Question Layout'}</span>
                            <select
                              value={draftConfig.questionLayout}
                              onChange={(e) =>
                                updateDraft((prev) => ({
                                  ...prev,
                                  questionLayout: e.target.value as QuestionLayoutMode,
                                }))
                              }
                              className="w-full rounded-lg border border-[#dfc07c]/25 bg-[#1b100f] px-3 py-2 text-xs text-[#faf3ea]"
                            >
                              <option value="single-card">Cozy Single Card</option>
                              <option value="split-editorial">Split Editorial Grid</option>
                              <option value="minimal-centered">Minimal Centered</option>
                            </select>
                          </label>

                          <label className="block space-y-1 text-xs">
                            <span>{lang === 'ar' ? 'أشكال البطاقات والأزرار' : 'Card & Button Shape'}</span>
                            <select
                              value={draftConfig.shapeStyle}
                              onChange={(e) =>
                                updateDraft((prev) => ({
                                  ...prev,
                                  shapeStyle: e.target.value as ShapeStyle,
                                }))
                              }
                              className="w-full rounded-lg border border-[#dfc07c]/25 bg-[#1b100f] px-3 py-2 text-xs text-[#faf3ea]"
                            >
                              <option value="soft-rounded">Soft Rounded</option>
                              <option value="editorial-sharp">Editorial Crisp</option>
                              <option value="pill-warm">Warm Pill Buttons</option>
                            </select>
                          </label>
                        </div>

                        {/* Music, Images & Transitions */}
                        <div className="space-y-3 rounded-xl border border-[#dfc07c]/20 bg-[#2c1917]/50 p-4 sm:col-span-2 lg:col-span-3">
                          <h4 className="text-xs font-semibold text-[#dfc07c]">
                            {lang === 'ar'
                              ? '4. الموسيقى، الصورة الافتتاحية، وسرعة الانتقالات'
                              : '4. Music, Hero Imagery & Transition Speed'}
                          </h4>
                          <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
                            <label className="block space-y-1 text-xs">
                              <span>{lang === 'ar' ? 'نمط الموسيقى' : 'Music Mood'}</span>
                              <select
                                value={draftConfig.music.mood}
                                onChange={(e) =>
                                  updateDraft((prev) => ({
                                    ...prev,
                                    music: { ...prev.music, mood: e.target.value as MusicMood },
                                  }))
                                }
                                className="w-full rounded-lg border border-[#dfc07c]/25 bg-[#1b100f] px-3 py-2 text-xs text-[#faf3ea]"
                              >
                                <option value="warm-piano">Warm Felt Piano</option>
                                <option value="music-box">Winter Music Box</option>
                                <option value="winter-pad">Soft Ambient Pad</option>
                              </select>
                            </label>

                            <label className="block space-y-1 text-xs">
                              <span>
                                {lang === 'ar' ? 'مستوى الصوت' : 'Music Volume'} (
                                {Math.round(draftConfig.music.defaultVolume * 100)}%)
                              </span>
                              <input
                                type="range"
                                min={0.08}
                                max={0.5}
                                step={0.02}
                                value={draftConfig.music.defaultVolume}
                                onChange={(e) =>
                                  updateDraft((prev) => ({
                                    ...prev,
                                    music: {
                                      ...prev.music,
                                      defaultVolume: Number(e.target.value),
                                    },
                                  }))
                                }
                                className="w-full accent-[#dfc07c]"
                              />
                            </label>

                            <label className="block space-y-1 text-xs">
                              <span>{lang === 'ar' ? 'صورة البداية' : 'Opening Scene Image'}</span>
                              <select
                                value={draftConfig.heroVisual}
                                onChange={(e) =>
                                  updateDraft((prev) => ({
                                    ...prev,
                                    heroVisual: e.target.value as HeroVisualMode,
                                  }))
                                }
                                className="w-full rounded-lg border border-[#dfc07c]/25 bg-[#1b100f] px-3 py-2 text-xs text-[#faf3ea]"
                              >
                                <option value="winter-window">Cozy Winter Window</option>
                                <option value="velvet-seal">Velvet Wax Seal</option>
                                <option value="candlelight-roses">Candlelight Still Life</option>
                                <option value="none">Minimal Gradient Only</option>
                              </select>
                            </label>

                            <label className="block space-y-1 text-xs">
                              <span>{lang === 'ar' ? 'سرعة الانتقالات' : 'Transition Speed'}</span>
                              <select
                                value={draftConfig.transitionSpeed}
                                onChange={(e) =>
                                  updateDraft((prev) => ({
                                    ...prev,
                                    transitionSpeed: e.target.value as TransitionSpeed,
                                  }))
                                }
                                className="w-full rounded-lg border border-[#dfc07c]/25 bg-[#1b100f] px-3 py-2 text-xs text-[#faf3ea]"
                              >
                                <option value="calm">Calm & Gentle</option>
                                <option value="normal">Balanced</option>
                                <option value="snappy">Snappy</option>
                              </select>
                            </label>
                          </div>

                          <label className="block space-y-1 text-xs pt-1">
                            <span>
                              {lang === 'ar'
                                ? 'رابط صورة مخصصة اختياري (HTTPS)'
                                : 'Optional Custom Hero Image URL (HTTPS)'}
                            </span>
                            <input
                              type="url"
                              value={draftConfig.customHeroUrl}
                              onChange={(e) =>
                                updateDraft((prev) => ({
                                  ...prev,
                                  customHeroUrl: e.target.value,
                                }))
                              }
                              placeholder="https://..."
                              className="w-full rounded-lg border border-[#dfc07c]/25 bg-[#1b100f] px-3 py-2 text-xs text-[#faf3ea]"
                            />
                          </label>
                        </div>
                      </div>

                      {/* Studio Footer Actions */}
                      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#dfc07c]/15 pt-4">
                        <button
                          type="button"
                          disabled={studioBusy}
                          onClick={handleRestoreOriginal}
                          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#d8a1a8]/35 px-4 py-2 text-xs sm:text-sm font-medium text-[#d8a1a8] hover:text-[#faf3ea] cursor-pointer"
                        >
                          <RotateCcw className="h-4 w-4" />
                          <span>Restore Original Design</span>
                        </button>

                        <div className="flex flex-wrap items-center gap-3">
                          {studioNotice && (
                            <span className="text-xs text-[#dfc07c]">{studioNotice}</span>
                          )}
                          <button
                            type="button"
                            disabled={studioBusy}
                            onClick={handleSaveStudio}
                            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#dfc07c] px-5 py-2.5 text-sm font-semibold text-[#2a1412] hover:brightness-105 cursor-pointer"
                          >
                            <Save className="h-4 w-4" />
                            <span>
                              {lang === 'ar' ? 'حفظ ونشر للزوار' : 'Save & Publish Design'}
                            </span>
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
