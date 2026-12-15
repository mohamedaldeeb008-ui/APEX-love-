import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { JOURNEY_QUESTIONS, Language, SecretNote, UI_COPY } from '../data/content';
import { SecretNoteTrigger } from './SecretNoteTrigger';

interface InteractiveJourneyProps {
  lang: Language;
  selectedAnswers: Record<string, string>;
  onSelectAnswer: (questionId: string, optionId: string) => void;
  onContinueToLetter: () => void;
  secretNote: SecretNote;
  isSecretDiscovered: boolean;
  isSecretOpen: boolean;
  onOpenSecret: (id: string) => void;
  onCloseSecret: () => void;
}

export const InteractiveJourney: React.FC<InteractiveJourneyProps> = ({
  lang,
  selectedAnswers,
  onSelectAnswer,
  onContinueToLetter,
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

  const isRtl = lang === 'ar';
  const ForwardIcon = isRtl ? ArrowLeft : ArrowRight;
  const BackIcon = isRtl ? ArrowRight : ArrowLeft;

  const handleNext = () => {
    if (activeIndex < JOURNEY_QUESTIONS.length - 1) {
      setActiveIndex((prev) => prev + 1);
    } else {
      onContinueToLetter();
    }
  };

  return (
    <section
      id="journey"
      className="relative border-b border-[#e2c178]/15 py-16 sm:py-24"
    >
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mb-10 sm:mb-12 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-3">
            <p className="text-xs sm:text-sm tracking-wide text-[#e2c178]">
              {UI_COPY.journey.sectionKicker[lang]}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#fbf7f5] text-balance">
              {UI_COPY.journey.sectionTitle[lang]}
            </h2>
            <p className="max-w-2xl text-sm sm:text-base leading-relaxed text-[#f4c7d0]/80">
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

        {/* Interactive Question Stepper Tabs */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-[#e2c178]/15 pb-4">
          <div className="flex items-center gap-2" role="tablist" aria-label={UI_COPY.journey.sectionTitle[lang]}>
            {JOURNEY_QUESTIONS.map((q, idx) => {
              const isActive = idx === activeIndex;
              const isAnswered = Boolean(selectedAnswers[q.id]);
              return (
                <button
                  key={q.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveIndex(idx)}
                  className={`min-h-[44px] px-4 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors duration-200 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e2c178] ${
                    isActive
                      ? 'bg-[#e2c178] text-[#2a0813]'
                      : isAnswered
                        ? 'bg-[#2e0a16] text-[#f0dba8] border border-[#e2c178]/35 hover:border-[#e2c178]/70'
                        : 'bg-[#240711]/70 text-[#f4c7d0]/70 border border-[#e2c178]/15 hover:text-[#fbf7f5]'
                  }`}
                >
                  {`${UI_COPY.journey.stepWord[lang]} ${idx + 1}`}
                </button>
              );
            })}
          </div>

          <span className="text-xs text-[#f4c7d0]/65 tabular-nums">
            {`${activeIndex + 1} / ${JOURNEY_QUESTIONS.length} · ${UI_COPY.journey.reselectHint[lang]}`}
          </span>
        </div>

        {/* Question Card */}
        <AnimatePresence mode="wait">
          <motion.div
            key={`${currentQ.id}-${lang}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="rounded-2xl border border-[#e2c178]/25 bg-[#240711]/90 p-6 sm:p-10 shadow-xl"
          >
            <div className="space-y-3">
              <p className="text-xs tracking-wide text-[#e2c178]">
                {currentQ.chapterLabel[lang]}
              </p>
              <h3 className="font-display text-2xl sm:text-3xl lg:text-4xl font-medium leading-snug text-[#fbf7f5] text-balance">
                {currentQ.question[lang]}
              </h3>
              <p className="text-sm sm:text-base text-[#f4c7d0]/75">
                {currentQ.subtitle[lang]}
              </p>
            </div>

            {/* Answer Options */}
            <div className="mt-8 grid grid-cols-1 gap-3.5 sm:grid-cols-3">
              {currentQ.options.map((option) => {
                const isSelected = selectedOptionId === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => onSelectAnswer(currentQ.id, option.id)}
                    aria-pressed={isSelected}
                    className={`flex min-h-[60px] items-center justify-between gap-3 rounded-xl border px-5 py-4 text-start transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e2c178] ${
                      isSelected
                        ? 'border-[#e2c178] bg-[#3a0d1c] text-[#fbf7f5] shadow-md'
                        : 'border-[#e2c178]/20 bg-[#2e0a16]/55 text-[#fbf7f5]/85 hover:border-[#e2c178]/50 hover:bg-[#2e0a16]'
                    }`}
                  >
                    <span className="text-sm sm:text-base font-medium leading-snug">
                      {option.text[lang]}
                    </span>
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors ${
                        isSelected
                          ? 'border-[#e2c178] bg-[#e2c178] text-[#2a0813]'
                          : 'border-[#e2c178]/30 text-transparent'
                      }`}
                    >
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Thoughtful, Respectful Response Reveal */}
            <AnimatePresence mode="wait">
              {selectedOption && (
                <motion.div
                  key={selectedOption.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                  className="mt-8 rounded-xl border border-[#f4c7d0]/25 bg-[#19050b]/75 p-5 sm:p-7"
                >
                  <p className="mb-2 text-xs tracking-wide text-[#e2c178]">
                    {selectedOption.toneNote[lang]}
                  </p>
                  <p className="font-display text-xl sm:text-2xl leading-relaxed text-[#fbf7f5]">
                    {selectedOption.response[lang]}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Step Navigation Footer */}
            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#e2c178]/15 pt-6">
              <button
                type="button"
                disabled={activeIndex === 0}
                onClick={() => setActiveIndex((prev) => Math.max(0, prev - 1))}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#e2c178]/25 px-4 py-2 text-sm text-[#f4c7d0]/85 transition-colors hover:border-[#e2c178]/60 hover:text-[#fbf7f5] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e2c178]"
              >
                <BackIcon className="h-4 w-4" aria-hidden="true" />
                <span>{UI_COPY.journey.prevBtn[lang]}</span>
              </button>

              <button
                type="button"
                onClick={handleNext}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#e2c178] px-5 py-2.5 text-sm font-semibold text-[#2a0813] transition-colors hover:bg-[#f0dba8] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#fbf7f5]"
              >
                <span>
                  {activeIndex < JOURNEY_QUESTIONS.length - 1
                    ? UI_COPY.journey.continueBtn[lang]
                    : UI_COPY.journey.toLetterBtn[lang]}
                </span>
                <ForwardIcon className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
};
