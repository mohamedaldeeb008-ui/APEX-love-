import React from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, ArrowRight, Feather } from 'lucide-react';
import { Language, UI_COPY } from '../shared/betweenUsContent';

interface HeartSpaceProps {
  lang: Language;
  heartNote: string;
  onChangeHeartNote: (value: string) => void;
  onContinue: () => void;
}

export const HeartSpace: React.FC<HeartSpaceProps> = ({
  lang,
  heartNote,
  onChangeHeartNote,
  onContinue,
}) => {
  const ForwardIcon = lang === 'ar' ? ArrowLeft : ArrowRight;

  return (
    <section
      id="heart-space"
      className="relative border-b border-[var(--bu-gold)]/15 py-16 sm:py-22"
    >
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          style={{ borderRadius: 'var(--bu-radius)' }}
          className="border border-[var(--bu-gold)]/30 bg-[var(--bu-surface)]/90 p-6 sm:p-10 shadow-xl"
        >
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs sm:text-sm tracking-wide text-[var(--bu-gold)]">
              <Feather className="h-4 w-4" aria-hidden="true" />
              <span>{UI_COPY.heartSpace.kicker[lang]}</span>
            </div>

            <h2 className="font-display text-3xl sm:text-4xl font-medium text-[var(--bu-cream)] text-balance">
              {UI_COPY.heartSpace.title[lang]}
            </h2>

            {lang === 'ar' && (
              <p dir="ltr" className="font-display italic text-lg text-[var(--bu-rose)]/85">
                A little space for your heart
              </p>
            )}

            <p className="pt-1 text-sm sm:text-base leading-relaxed text-[var(--bu-cream)]/85">
              {UI_COPY.heartSpace.subtitle[lang]}
            </p>
          </div>

          <div className="mt-7 space-y-3">
            <label htmlFor="heart-space-textarea" className="sr-only">
              {UI_COPY.heartSpace.placeholder[lang]}
            </label>
            <textarea
              id="heart-space-textarea"
              rows={6}
              maxLength={4000}
              value={heartNote}
              onChange={(e) => onChangeHeartNote(e.target.value)}
              placeholder={UI_COPY.heartSpace.placeholder[lang]}
              style={{ borderRadius: 'var(--bu-radius-btn)' }}
              className="w-full border border-[var(--bu-gold)]/25 bg-[var(--bu-canvas)]/75 p-5 font-display text-lg sm:text-xl leading-relaxed text-[var(--bu-cream)] placeholder:text-[var(--bu-rose)]/45 focus:border-[var(--bu-gold)]/75 focus:outline-none focus:ring-2 focus:ring-[var(--bu-gold)]/20"
            />

            <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--bu-rose)]/70">
              <span>{UI_COPY.heartSpace.optionalHint[lang]}</span>
              <span className="tabular-nums">{heartNote.length} / 4000</span>
            </div>
          </div>

          <div className="mt-8 flex justify-end border-t border-[var(--bu-gold)]/15 pt-6">
            <button
              type="button"
              onClick={onContinue}
              style={{ borderRadius: 'var(--bu-radius-btn)' }}
              className="inline-flex min-h-[44px] items-center gap-2 bg-[var(--bu-gold)] px-6 py-2.5 text-sm font-semibold text-[#2a1412] transition-all hover:brightness-105 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--bu-cream)]"
            >
              <span>{UI_COPY.heartSpace.continueBtn[lang]}</span>
              <ForwardIcon className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
