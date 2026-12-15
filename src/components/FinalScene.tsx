import React from 'react';
import { motion } from 'motion/react';
import { RotateCcw, BookOpen } from 'lucide-react';
import { JOURNEY_QUESTIONS, Language, SECRET_NOTES, SecretNote, UI_COPY } from '../data/content';
import { SecretNoteTrigger } from './SecretNoteTrigger';

interface FinalSceneProps {
  lang: Language;
  selectedAnswers: Record<string, string>;
  discoveredSecrets: string[];
  secretNote: SecretNote;
  isSecretOpen: boolean;
  onOpenSecret: (id: string) => void;
  onCloseSecret: () => void;
  onScrollToSection: (sectionId: string) => void;
}

export const FinalScene: React.FC<FinalSceneProps> = ({
  lang,
  selectedAnswers,
  discoveredSecrets,
  secretNote,
  isSecretOpen,
  onOpenSecret,
  onCloseSecret,
  onScrollToSection,
}) => {
  const answeredList = JOURNEY_QUESTIONS.map((q) => {
    const optId = selectedAnswers[q.id];
    const opt = q.options.find((o) => o.id === optId);
    return opt ? { question: q.question[lang], answer: opt.text[lang] } : null;
  }).filter((item): item is { question: string; answer: string } => item !== null);

  return (
    <section
      id="finale"
      className="relative overflow-hidden py-20 sm:py-28"
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
          className="rounded-3xl border border-[#e2c178]/35 bg-gradient-to-b from-[#2e0a16]/90 via-[#240711]/95 to-[#19050b] p-8 sm:p-12 lg:p-16 text-center shadow-2xl"
        >
          <div className="mb-8 flex items-center justify-between gap-4">
            <span className="text-xs sm:text-sm tracking-wide text-[#e2c178]">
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

          <div className="mx-auto max-w-3xl space-y-6">
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-medium leading-[1.4] text-[#fbf7f5] text-balance">
              {lang === 'ar' ? UI_COPY.finale.quoteAr : UI_COPY.finale.quoteEn}
            </h2>

            <p
              dir={lang === 'ar' ? 'ltr' : 'rtl'}
              className="font-display text-xl sm:text-2xl italic text-[#f4c7d0]/90 text-balance"
            >
              {lang === 'ar' ? UI_COPY.finale.quoteEn : UI_COPY.finale.quoteAr}
            </p>
          </div>

          {/* Reflection & Discovered Secret Notes */}
          <div className="mt-12 grid grid-cols-1 gap-8 border-t border-[#e2c178]/20 pt-10 text-start md:grid-cols-2">
            {/* Journey Reflection */}
            <div className="space-y-4">
              <h3 className="text-xs tracking-wide text-[#e2c178]">
                {UI_COPY.finale.reflectionTitle[lang]}
              </h3>
              {answeredList.length > 0 ? (
                <div className="divide-y divide-[#e2c178]/15 border-y border-[#e2c178]/15">
                  {answeredList.map((entry, idx) => (
                    <div key={idx} className="py-3 space-y-1">
                      <p className="text-xs text-[#f4c7d0]/70">{entry.question}</p>
                      <p className="font-display text-lg text-[#fbf7f5]">{entry.answer}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm leading-relaxed text-[#f4c7d0]/75">
                  {UI_COPY.finale.noAnswersYet[lang]}
                </p>
              )}
            </div>

            {/* Discovered Secret Notes Tracker */}
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs tracking-wide text-[#e2c178]">
                  {UI_COPY.finale.secretsSummaryTitle[lang]}
                </h3>
                <span className="text-xs text-[#f4c7d0]/80 tabular-nums">
                  {`${discoveredSecrets.length} / ${SECRET_NOTES.length} ${UI_COPY.secretNotes.discoveredOf[lang]}`}
                </span>
              </div>
              <p className="text-sm leading-relaxed text-[#f4c7d0]/75">
                {UI_COPY.finale.secretsHint[lang]}
              </p>

              <div className="divide-y divide-[#e2c178]/15 border-y border-[#e2c178]/15">
                {SECRET_NOTES.map((note, idx) => {
                  const found = discoveredSecrets.includes(note.id);
                  return (
                    <div key={note.id} className="flex items-center justify-between gap-3 py-2.5">
                      <span
                        className={`text-sm ${
                          found ? 'text-[#fbf7f5]' : 'text-[#f4c7d0]/45'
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
                          className="min-h-[36px] px-3 py-1 text-xs font-medium text-[#e2c178] hover:text-[#fbf7f5] transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e2c178] rounded"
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

          {/* Action Buttons */}
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => onScrollToSection('letter')}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#e2c178]/35 bg-[#240711] px-5 py-2.5 text-sm font-medium text-[#fbf7f5] transition-colors hover:border-[#e2c178] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e2c178]"
            >
              <BookOpen className="h-4 w-4 text-[#e2c178]" aria-hidden="true" />
              <span>{UI_COPY.finale.revisitLetterBtn[lang]}</span>
            </button>

            <button
              type="button"
              onClick={() => onScrollToSection('opening')}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#e2c178] px-5 py-2.5 text-sm font-semibold text-[#2a0813] transition-colors hover:bg-[#f0dba8] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#fbf7f5]"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>{UI_COPY.finale.replayBtn[lang]}</span>
            </button>
          </div>
        </motion.div>

        {/* Quiet APEX Love Attribution Footer */}
        <footer className="mt-12 border-t border-[#e2c178]/15 pt-8 text-center">
          <p className="text-xs tracking-wide text-[#f4c7d0]/60">
            {UI_COPY.footer.credit[lang]}
          </p>
        </footer>
      </div>
    </section>
  );
};
