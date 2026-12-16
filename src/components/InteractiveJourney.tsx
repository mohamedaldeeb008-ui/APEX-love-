import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, ArrowRight, Check, SkipForward } from 'lucide-react';
import type { QuestionLayoutMode, TransitionSpeed } from '../shared/studioConfig';
import { JOURNEY_QUESTIONS, Language, SecretNote, UI_COPY } from '../shared/betweenUsContent';
import { SecretNoteTrigger } from './SecretNoteTrigger';

interface InteractiveJourneyProps {
  lang: Language;
  selectedAnswers: Record<string, string>;
  skippedQuestions: string[];
  questionLayout: QuestionLayoutMode;
  transitionSpeed: TransitionSpeed;
  onSelectAnswer: (questionId: string, optionId: string) => void;
  onSkipQuestion: (questionId: string) => void;
  onContinueToHeartSpace: () => void;
  secretNote: SecretNote;
  isSecretDiscovered: boolean;
  isSecretOpen: boolean;
  onOpenSecret: (id: string) => void;
  onCloseSecret: () => void;
}

export const InteractiveJourney: React.FC<InteractiveJourneyProps> = ({
  lang,
  selectedAnswers,
  skippedQuestions,
  questionLayout,
  transitionSpeed,
  onSelectAnswer,
  onSkipQuestion,
  onContinueToHeartSpace,
  secretNote,
  isSecretDiscovered,
  isSecretOpen,
  onOpenSecret,
  onCloseSecret,
}) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const currentQ = JOURNEY_QUESTIONS[activeIndex];
  const selectedOptionId = selectedAnswers[currentQ.id];
  const selectedOption = currentQ.options.find((opt) => opt.id === selectedOptionId);
  const isSkipped = skippedQuestions.includes(currentQ.id);

  const isRtl = lang === 'ar';
  const ForwardIcon = isRtl ? ArrowLeft : ArrowRight;
  const BackIcon = isRtl ? ArrowRight : ArrowLeft;
  const animDuration = transitionSpeed === 'calm' ? 0.42 : transitionSpeed === 'snappy' ? 0.18 : 0.28;

  const answeredCount = JOURNEY_QUESTIONS.filter((q) => Boolean(selectedAnswers[q.id])).length;
  const progressPercent = Math.round(((activeIndex + 1) / JOURNEY_QUESTIONS.length) * 100);

  const handleNext = () => {
    if (activeIndex < JOURNEY_QUESTIONS.length - 1) {
      setActiveIndex((prev) => prev + 1);
    } else {
      onContinueToHeartSpace();
    }
  };

  const handleSkip = () => {
    onSkipQuestion(currentQ.id);
    if (activeIndex < JOURNEY_QUESTIONS.length - 1) {
      setActiveIndex((prev) => prev + 1);
    } else {
      onContinueToHeartSpace();
    }
  };

  const optionColumnsClass =
    questionLayout === 'split-editorial'
      ? 'grid grid-cols-1 gap-3 sm:grid-cols-2'
      : questionLayout === 'minimal-centered'
        ? 'mx-auto grid max-w-2xl grid-cols-1 gap-3 sm:grid-cols-2'
        : 'grid grid-cols-1 gap-3 sm:grid-cols-2';

  return (
    <section
      id="journey"
      className="relative border-b border-[var(--bu-gold)]/15 py-16 sm:py-24"
    >
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mb-8 sm:mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2.5">
            <p className="text-xs sm:text-sm tracking-wide text-[var(--bu-gold)]">
              {UI_COPY.journey.sectionKicker[lang]}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-medium text-[var(--bu-cream)] text-balance">
              {UI_COPY.journey.sectionTitle[lang]}
            </h2>
            <p className="max-w-2xl text-sm sm:text-base leading-relaxed text-[var(--bu-rose)]/85">
              {UI_COPY.journey.sectionLead[lang]}
            </p>
          </div>

          <div className="flex items-center gap-3 self-start sm:self-end">
            <SecretNoteTrigger
              note={secretNote}
              lang={lang}
              isDiscovered={isSecretDiscovered}
              isOpen={isSecretOpen}
              onOpen={onOpenSecret}
              onClose={onCloseSecret}
            />
          </div>
        </div>

        {/* Compact Progress Indicator & Quick Question Dots */}
        <div className="mb-7 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--bu-rose)]/80 tabular-nums">
            <span>
              {`${UI_COPY.journey.stepWord[lang]} ${activeIndex + 1} / ${JOURNEY_QUESTIONS.length}`}
            </span>
            <span>{UI_COPY.journey.reselectHint[lang]}</span>
          </div>

          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--bu-surface)]">
            <div
              className="h-full rounded-full bg-[var(--bu-gold)] transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          {/* Interactive jump dots for all 11 questions */}
          <div className="flex flex-wrap items-center gap-1.5 pt-1" role="tablist" aria-label={UI_COPY.journey.sectionTitle[lang]}>
            {JOURNEY_QUESTIONS.map((q, idx) => {
              const isActive = idx === activeIndex;
              const isAnswered = Boolean(selectedAnswers[q.id]);
              return (
                <button
                  key={q.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`${UI_COPY.journey.stepWord[lang]} ${idx + 1}`}
                  onClick={() => setActiveIndex(idx)}
                  className={`flex h-9 min-w-[36px] items-center justify-center rounded-lg px-2 text-xs font-medium tabular-nums transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--bu-gold)] ${
                    isActive
                      ? 'bg-[var(--bu-gold)] text-[#2a1412]'
                      : isAnswered
                        ? 'border border-[var(--bu-gold)]/45 bg-[var(--bu-surface)] text-[var(--bu-gold)]'
                        : 'border border-[var(--bu-gold)]/15 bg-[var(--bu-surface)]/45 text-[var(--bu-rose)]/70 hover:text-[var(--bu-cream)]'
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>
        </div>

        {/* Single-Question Card */}
        <AnimatePresence mode="wait">
          <motion.div
            key={`${currentQ.id}-${lang}-${questionLayout}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: animDuration, ease: [0.16, 1, 0.3, 1] }}
            style={{ borderRadius: 'var(--bu-radius)' }}
            className={`border border-[var(--bu-gold)]/25 bg-[var(--bu-surface)]/92 p-6 sm:p-10 shadow-xl ${
              questionLayout === 'minimal-centered' ? 'text-center' : ''
            }`}
          >
            <div className="space-y-3">
              <div className={`flex flex-wrap items-center gap-3 ${questionLayout === 'minimal-centered' ? 'justify-center' : 'justify-between'}`}>
                <p className="text-xs tracking-wide text-[var(--bu-gold)]">
                  {currentQ.chapterLabel[lang]}
                </p>
                {isSkipped && !selectedOption && (
                  <span className="text-xs text-[var(--bu-rose)]/70">
                    {UI_COPY.journey.skippedTag[lang]}
                  </span>
                )}
              </div>

              <h3 className="font-display text-2xl sm:text-3xl lg:text-[2.1rem] font-medium leading-snug text-[var(--bu-cream)] text-balance">
                {currentQ.question[lang]}
              </h3>
              <p className="text-sm sm:text-base text-[var(--bu-rose)]/80">
                {currentQ.subtitle[lang]}
              </p>
            </div>

            {/* Answer Options */}
            <div className={`mt-7 ${optionColumnsClass}`}>
              {currentQ.options.map((option) => {
                const isSelected = selectedOptionId === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => onSelectAnswer(currentQ.id, option.id)}
                    aria-pressed={isSelected}
                    style={{ borderRadius: 'var(--bu-radius-btn)' }}
                    className={`flex min-h-[58px] items-center justify-between gap-3 border px-5 py-3.5 text-start transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--bu-gold)] ${
                      isSelected
                        ? 'border-[var(--bu-gold)] bg-[var(--bu-canvas)]/90 text-[var(--bu-cream)] shadow-md'
                        : 'border-[var(--bu-gold)]/20 bg-[var(--bu-canvas)]/45 text-[var(--bu-cream)]/90 hover:border-[var(--bu-gold)]/55 hover:bg-[var(--bu-canvas)]/70'
                    }`}
                  >
                    <span className="text-sm sm:text-base font-medium leading-snug">
                      {option.text[lang]}
                    </span>
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors ${
                        isSelected
                          ? 'border-[var(--bu-gold)] bg-[var(--bu-gold)] text-[#2a1412]'
                          : 'border-[var(--bu-gold)]/30 text-transparent'
                      }`}
                    >
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Warm, Respectful Response Box */}
            <AnimatePresence mode="wait">
              {selectedOption && (
                <motion.div
                  key={selectedOption.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: animDuration, ease: [0.16, 1, 0.3, 1] }}
                  style={{ borderRadius: 'var(--bu-radius-btn)' }}
                  className="mt-7 border border-[var(--bu-rose)]/25 bg-[var(--bu-canvas)]/70 p-5 sm:p-6 text-start"
                >
                  <p className="mb-1.5 text-xs tracking-wide text-[var(--bu-amber)]">
                    {selectedOption.toneNote[lang]}
                  </p>
                  <p className="font-display text-xl sm:text-2xl leading-relaxed text-[var(--bu-cream)]">
                    {selectedOption.response[lang]}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Navigation + Skip Row */}
            <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--bu-gold)]/15 pt-6">
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  disabled={activeIndex === 0}
                  onClick={() => setActiveIndex((prev) => Math.max(0, prev - 1))}
                  style={{ borderRadius: 'var(--bu-radius-btn)' }}
                  className="inline-flex min-h-[44px] items-center gap-2 border border-[var(--bu-gold)]/25 px-4 py-2 text-sm text-[var(--bu-rose)] transition-colors hover:border-[var(--bu-gold)]/60 hover:text-[var(--bu-cream)] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--bu-gold)]"
                >
                  <BackIcon className="h-4 w-4" aria-hidden="true" />
                  <span>{UI_COPY.journey.prevBtn[lang]}</span>
                </button>

                <button
                  type="button"
                  onClick={handleSkip}
                  style={{ borderRadius: 'var(--bu-radius-btn)' }}
                  className="inline-flex min-h-[44px] items-center gap-1.5 border border-[var(--bu-rose)]/20 px-4 py-2 text-xs sm:text-sm text-[var(--bu-rose)]/85 transition-colors hover:border-[var(--bu-rose)]/50 hover:text-[var(--bu-cream)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--bu-gold)]"
                >
                  <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{UI_COPY.journey.skipBtn[lang]}</span>
                </button>
              </div>

              <div className="flex items-center gap-4">
                <span className="hidden sm:inline text-xs text-[var(--bu-rose)]/65 tabular-nums">
                  {answeredCount} / {JOURNEY_QUESTIONS.length}
                </span>

                <button
                  type="button"
                  onClick={handleNext}
                  style={{ borderRadius: 'var(--bu-radius-btn)' }}
                  className="inline-flex min-h-[44px] items-center gap-2 bg-[var(--bu-gold)] px-5 py-2.5 text-sm font-semibold text-[#2a1412] transition-all hover:brightness-105 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--bu-cream)]"
                >
                  <span>
                    {activeIndex < JOURNEY_QUESTIONS.length - 1
                      ? UI_COPY.journey.continueBtn[lang]
                      : UI_COPY.journey.toHeartBtn[lang]}
                  </span>
                  <ForwardIcon className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
};
