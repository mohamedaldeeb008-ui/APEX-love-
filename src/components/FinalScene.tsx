import React, { useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  RotateCcw,
  BookOpen,
  Lock,
  Send,
  CheckCircle2,
  AlertCircle,
  Heart,
  RefreshCw,
} from 'lucide-react';
import { JOURNEY_QUESTIONS, Language, SECRET_NOTES, SecretNote, UI_COPY } from '../data/content';
import { EXPERIENCE_ID } from '../shared/experienceMeta';
import { SecretNoteTrigger } from './SecretNoteTrigger';

interface FinalSceneProps {
  lang: Language;
  selectedAnswers: Record<string, string>;
  skippedQuestions: string[];
  heartNote: string;
  discoveredSecrets: string[];
  secretNote: SecretNote;
  isSecretOpen: boolean;
  onOpenSecret: (id: string) => void;
  onCloseSecret: () => void;
  onScrollToSection: (sectionId: string) => void;
  onOpenOwnerSpace: () => void;
}

function generateSubmissionId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `sub_${crypto.randomUUID()}`;
  }
  return `sub_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

export const FinalScene: React.FC<FinalSceneProps> = ({
  lang,
  selectedAnswers,
  skippedQuestions,
  heartNote,
  discoveredSecrets,
  secretNote,
  isSecretOpen,
  onOpenSecret,
  onCloseSecret,
  onScrollToSection,
  onOpenOwnerSpace,
}) => {
  const [submitStatus, setSubmitStatus] = useState<
    'idle' | 'submitting' | 'confirmed' | 'declined' | 'error'
  >('idle');
  const [submitErrorMsg, setSubmitErrorMsg] = useState('');
  const [confirmedTimestamp, setConfirmedTimestamp] = useState<string | null>(null);
  const [dodgeCount, setDodgeCount] = useState(0);
  const [dodgeOffset, setDodgeOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const prefersReducedMotion = useReducedMotion();

  // Kept stable across retries so backend deduplication prevents duplicate emails
  const submissionIdRef = useRef<string>(generateSubmissionId());

  const answeredList = JOURNEY_QUESTIONS.map((q) => {
    const optId = selectedAnswers[q.id];
    const opt = q.options.find((o) => o.id === optId);
    return opt ? { id: q.id, question: q.question[lang], answer: opt.text[lang] } : null;
  }).filter((item): item is { id: string; question: string; answer: string } => item !== null);

  const hasContentToSend =
    answeredList.length > 0 || skippedQuestions.length > 0 || heartNote.trim().length > 0;

  const triggerDodge = (): boolean => {
    if (prefersReducedMotion || dodgeCount >= 2) {
      return false;
    }
    const nextCount = dodgeCount + 1;
    setDodgeCount(nextCount);
    if (nextCount === 1) {
      setDodgeOffset({ x: lang === 'ar' ? -44 : 44, y: -12 });
    } else {
      setDodgeOffset({ x: lang === 'ar' ? -16 : 16, y: 16 });
    }
    return true;
  };

  const handleDeclinePointerEnter = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType !== 'mouse' || submitStatus === 'submitting') return;
    triggerDodge();
  };

  const handlePlayfulDeclineClick = () => {
    if (submitStatus === 'submitting') return;
    if (triggerDodge()) {
      return;
    }
    setDodgeOffset({ x: 0, y: 0 });
    handleSteadyDecline();
  };

  const handleSteadyDecline = () => {
    // Refusal strictly sends nothing and stores nothing
    setSubmitErrorMsg('');
    setSubmitStatus('declined');
  };

  const handleSubmit = async () => {
    if (!hasContentToSend || submitStatus === 'submitting' || submitStatus === 'confirmed') return;

    setSubmitStatus('submitting');
    setSubmitErrorMsg('');

    try {
      const response = await fetch('/api/submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          submissionId: submissionIdRef.current,
          experienceId: EXPERIENCE_ID,
          answers: selectedAnswers,
          skippedQuestionIds: skippedQuestions,
          heartNote: heartNote.trim(),
          language: lang,
          consentGiven: true,
        }),
      });

      const data = (await response.json()) as {
        ok?: boolean;
        id?: string;
        createdAt?: string;
        emailDelivered?: boolean;
        error?: string;
      };

      if (!response.ok || !data.ok || !data.id || data.emailDelivered !== true) {
        setSubmitStatus('error');
        setSubmitErrorMsg(data.error || UI_COPY.finale.sentErrorFallback[lang]);
        return;
      }

      setConfirmedTimestamp(data.createdAt || new Date().toISOString());
      setSubmitStatus('confirmed');
    } catch {
      setSubmitStatus('error');
      setSubmitErrorMsg(UI_COPY.finale.sentErrorFallback[lang]);
    }
  };

  return (
    <section id="finale" className="relative overflow-hidden py-16 sm:py-24">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          style={{ borderRadius: 'var(--bu-radius)' }}
          className="border border-[var(--bu-gold)]/35 bg-[var(--bu-surface)]/95 p-6 sm:p-12 lg:p-14 text-center shadow-2xl"
        >
          <div className="mb-8 flex items-center justify-between gap-4">
            <span className="text-xs sm:text-sm tracking-wide text-[var(--bu-gold)]">
              {UI_COPY.finale.kicker[lang]}
            </span>
            <SecretNoteTrigger
              note={secretNote}
              lang={lang}
              isDiscovered={discoveredSecrets.includes(secretNote.id)}
              isOpen={isSecretOpen}
              onOpen={onOpenSecret}
              onClose={onCloseSecret}
            />
          </div>

          <div className="mx-auto max-w-3xl space-y-5">
            <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-medium leading-[1.4] text-[var(--bu-cream)] text-balance">
              {lang === 'ar' ? UI_COPY.finale.quoteAr : UI_COPY.finale.quoteEn}
            </h2>

            <p
              dir={lang === 'ar' ? 'ltr' : 'rtl'}
              className="font-display text-lg sm:text-xl italic text-[var(--bu-rose)]/90 text-balance"
            >
              {lang === 'ar' ? UI_COPY.finale.quoteEn : UI_COPY.finale.quoteAr}
            </p>

            <div className="pt-3 space-y-1.5 border-t border-[var(--bu-gold)]/15">
              <p className="text-base sm:text-lg text-[var(--bu-gold)]">
                {lang === 'ar' ? UI_COPY.finale.smileAr : UI_COPY.finale.smileEn}
              </p>
              <p
                dir={lang === 'ar' ? 'ltr' : 'rtl'}
                className="text-sm text-[var(--bu-rose)]/80"
              >
                {lang === 'ar' ? UI_COPY.finale.smileEn : UI_COPY.finale.smileAr}
              </p>
            </div>
          </div>

          {/* Consent-Gated Email Delivery Screen */}
          <div
            style={{ borderRadius: 'var(--bu-radius-btn)' }}
            className="mx-auto mt-10 max-w-2xl border border-[var(--bu-gold)]/28 bg-[var(--bu-canvas)]/75 p-6 sm:p-8 text-start"
          >
            <div className="flex items-start gap-3">
              <Lock className="mt-1 h-4 w-4 shrink-0 text-[var(--bu-gold)]" aria-hidden="true" />
              <div className="space-y-2">
                <h3 className="font-display text-xl sm:text-2xl font-medium text-[var(--bu-cream)]">
                  {UI_COPY.finale.submitCardTitle[lang]}
                </h3>
                <p className="text-sm sm:text-base leading-relaxed text-[var(--bu-cream)]/95">
                  {UI_COPY.finale.consentQuestion[lang]}
                </p>
                <p className="text-xs leading-relaxed text-[var(--bu-rose)]/80">
                  {UI_COPY.finale.submitNotice[lang]}
                </p>
              </div>
            </div>

            {submitStatus === 'confirmed' ? (
              <div className="mt-6 flex items-start gap-3 rounded-xl border border-[var(--bu-gold)]/40 bg-[var(--bu-surface)]/90 p-5">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[var(--bu-gold)]" aria-hidden="true" />
                <div className="space-y-1">
                  <p className="text-sm sm:text-base font-medium text-[var(--bu-cream)]">
                    {UI_COPY.finale.sentSuccessTitle[lang]}
                  </p>
                  <p className="text-xs leading-relaxed text-[var(--bu-rose)]/85">
                    {UI_COPY.finale.sentSuccessDetail[lang]}
                  </p>
                  {confirmedTimestamp && (
                    <p className="text-xs text-[var(--bu-gold)]/80 tabular-nums">
                      {new Date(confirmedTimestamp).toLocaleString(lang === 'ar' ? 'ar-EG' : 'en-US')}
                    </p>
                  )}
                </div>
              </div>
            ) : submitStatus === 'declined' ? (
              <div className="mt-6 flex items-start gap-3 rounded-xl border border-[var(--bu-rose)]/30 bg-[var(--bu-surface)]/85 p-5">
                <Heart className="mt-0.5 h-5 w-5 shrink-0 text-[var(--bu-rose)]" aria-hidden="true" />
                <div className="space-y-1.5">
                  <p className="text-sm sm:text-base font-medium text-[var(--bu-cream)]">
                    {UI_COPY.finale.declinedTitle[lang]}
                  </p>
                  <p className="text-xs sm:text-sm leading-relaxed text-[var(--bu-rose)]/85">
                    {UI_COPY.finale.declinedDetail[lang]}
                  </p>
                </div>
              </div>
            ) : (
              <div className="mt-6 space-y-4">
                {!hasContentToSend && (
                  <p className="text-xs text-[var(--bu-amber)]">
                    {UI_COPY.finale.nothingSelectedNotice[lang]}
                  </p>
                )}

                {submitStatus === 'error' && (
                  <div className="flex items-start gap-2.5 rounded-lg border border-red-400/35 bg-red-950/35 px-4 py-3 text-xs sm:text-sm text-red-200">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{submitErrorMsg}</span>
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    disabled={!hasContentToSend || submitStatus === 'submitting'}
                    onClick={handleSubmit}
                    style={{ borderRadius: 'var(--bu-radius-btn)' }}
                    className="inline-flex min-h-[46px] flex-1 sm:flex-none items-center justify-center gap-2 bg-[var(--bu-gold)] px-6 py-2.5 text-sm font-semibold text-[#2a1412] transition-all hover:brightness-105 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--bu-cream)]"
                  >
                    {submitStatus === 'error' ? (
                      <RefreshCw className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Send className="h-4 w-4" aria-hidden="true" />
                    )}
                    <span>
                      {submitStatus === 'submitting'
                        ? UI_COPY.finale.sendingBtn[lang]
                        : submitStatus === 'error'
                          ? UI_COPY.finale.retryBtn[lang]
                          : UI_COPY.finale.acceptBtn[lang]}
                    </span>
                  </button>

                  <motion.button
                    type="button"
                    disabled={submitStatus === 'submitting'}
                    onPointerEnter={handleDeclinePointerEnter}
                    onClick={handlePlayfulDeclineClick}
                    animate={{
                      x: dodgeOffset.x,
                      y: dodgeOffset.y,
                    }}
                    transition={{ type: 'spring', stiffness: 360, damping: 22 }}
                    style={{ borderRadius: 'var(--bu-radius-btn)' }}
                    className="relative z-10 inline-flex min-h-[46px] flex-1 sm:flex-none items-center justify-center gap-2 border border-[var(--bu-rose)]/45 bg-[var(--bu-surface)]/85 px-6 py-2.5 text-sm font-medium text-[var(--bu-cream)] transition-colors hover:border-[var(--bu-rose)] hover:bg-[var(--bu-surface)] disabled:opacity-40 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--bu-rose)]"
                  >
                    <span>{UI_COPY.finale.declineBtn[lang]}</span>
                  </motion.button>
                </div>

                {dodgeCount > 0 && (
                  <p className="text-xs text-[var(--bu-gold)]/90 transition-opacity">
                    {dodgeCount === 1
                      ? UI_COPY.finale.dodgeWhisper1[lang]
                      : UI_COPY.finale.dodgeWhisper2[lang]}
                  </p>
                )}

                <div className="pt-1">
                  <button
                    type="button"
                    disabled={submitStatus === 'submitting'}
                    onClick={handleSteadyDecline}
                    className="inline-flex min-h-[40px] items-center text-xs text-[var(--bu-rose)]/85 underline underline-offset-4 hover:text-[var(--bu-cream)] transition-colors cursor-pointer disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--bu-rose)] rounded"
                  >
                    {UI_COPY.finale.steadyDeclineBtn[lang]}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Reflection & Discovered Secret Notes */}
          <div className="mt-12 grid grid-cols-1 gap-8 border-t border-[var(--bu-gold)]/20 pt-10 text-start md:grid-cols-2">
            <div className="space-y-4">
              <h3 className="text-xs tracking-wide text-[var(--bu-gold)]">
                {UI_COPY.finale.reflectionTitle[lang]}
              </h3>
              {answeredList.length > 0 ? (
                <div className="max-h-72 overflow-y-auto divide-y divide-[var(--bu-gold)]/15 border-y border-[var(--bu-gold)]/15 pe-1">
                  {answeredList.map((entry) => (
                    <div key={entry.id} className="py-3 space-y-1">
                      <p className="text-xs text-[var(--bu-rose)]/75">{entry.question}</p>
                      <p className="font-display text-lg text-[var(--bu-cream)]">{entry.answer}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm leading-relaxed text-[var(--bu-rose)]/75">
                  {UI_COPY.finale.noAnswersYet[lang]}
                </p>
              )}
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs tracking-wide text-[var(--bu-gold)]">
                  {UI_COPY.finale.secretsSummaryTitle[lang]}
                </h3>
                <span className="text-xs text-[var(--bu-rose)]/80 tabular-nums">
                  {`${discoveredSecrets.length} / ${SECRET_NOTES.length} ${UI_COPY.secretNotes.discoveredOf[lang]}`}
                </span>
              </div>
              <p className="text-sm leading-relaxed text-[var(--bu-rose)]/75">
                {UI_COPY.finale.secretsHint[lang]}
              </p>

              <div className="divide-y divide-[var(--bu-gold)]/15 border-y border-[var(--bu-gold)]/15">
                {SECRET_NOTES.map((note, idx) => {
                  const found = discoveredSecrets.includes(note.id);
                  return (
                    <div key={note.id} className="flex items-center justify-between gap-3 py-2.5">
                      <span
                        className={`text-sm ${
                          found ? 'text-[var(--bu-cream)]' : 'text-[var(--bu-rose)]/50'
                        }`}
                      >
                        {found
                          ? note.title[lang]
                          : lang === 'ar'
                            ? `همسة مخبأة ${idx + 1} · ابحثي عن الرمز في فصل ${UI_COPY.nav[note.sectionId][lang]}`
                            : `Hidden note ${idx + 1} · Look in ${UI_COPY.nav[note.sectionId][lang]}`}
                      </span>
                      {found && (
                        <button
                          type="button"
                          onClick={() => onOpenSecret(note.id)}
                          className="min-h-[36px] px-3 py-1 text-xs font-medium text-[var(--bu-gold)] hover:text-[var(--bu-cream)] transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--bu-gold)] rounded"
                        >
                          {lang === 'ar' ? 'اقرئيها' : 'Read'}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Navigation Buttons */}
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => onScrollToSection('letter')}
              style={{ borderRadius: 'var(--bu-radius-btn)' }}
              className="inline-flex min-h-[44px] items-center gap-2 border border-[var(--bu-gold)]/35 bg-[var(--bu-canvas)]/70 px-5 py-2.5 text-sm font-medium text-[var(--bu-cream)] transition-colors hover:border-[var(--bu-gold)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--bu-gold)]"
            >
              <BookOpen className="h-4 w-4 text-[var(--bu-gold)]" aria-hidden="true" />
              <span>{UI_COPY.finale.revisitLetterBtn[lang]}</span>
            </button>

            <button
              type="button"
              onClick={() => onScrollToSection('opening')}
              style={{ borderRadius: 'var(--bu-radius-btn)' }}
              className="inline-flex min-h-[44px] items-center gap-2 bg-[var(--bu-gold)] px-5 py-2.5 text-sm font-semibold text-[#2a1412] transition-all hover:brightness-105 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--bu-cream)]"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>{UI_COPY.finale.replayBtn[lang]}</span>
            </button>
          </div>
        </motion.div>

        {/* Quiet APEX Love Attribution Footer + Discreet Owner Access */}
        <footer className="mt-12 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-[var(--bu-gold)]/15 pt-8 text-center">
          <p className="text-xs tracking-wide text-[var(--bu-rose)]/65">
            {UI_COPY.footer.credit[lang]}
          </p>

          <button
            type="button"
            onClick={onOpenOwnerSpace}
            className="inline-flex min-h-[36px] items-center gap-1.5 px-3 py-1 text-xs text-[var(--bu-rose)]/45 hover:text-[var(--bu-gold)] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--bu-gold)] rounded"
          >
            <Lock className="h-3 w-3" aria-hidden="true" />
            <span>{UI_COPY.owner.footerTrigger[lang]}</span>
          </button>
        </footer>
      </div>
    </section>
  );
};
