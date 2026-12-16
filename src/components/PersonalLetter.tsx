import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Pencil, Check, RotateCcw, X, ArrowLeft, ArrowRight, Sparkles } from 'lucide-react';
import type { TransitionSpeed } from '../shared/studioConfig';
import { Language, SecretNote, SITE_ASSETS, UI_COPY } from '../shared/betweenUsContent';
import { SecretNoteTrigger } from './SecretNoteTrigger';

interface PersonalLetterProps {
  lang: Language;
  transitionSpeed: TransitionSpeed;
  onContinueToQuestions: () => void;
  secretNote: SecretNote;
  isSecretDiscovered: boolean;
  isSecretOpen: boolean;
  onOpenSecret: (id: string) => void;
  onCloseSecret: () => void;
}

const STORAGE_KEY_LETTER = 'apex_love_kamee_letter_v1';

interface StoredLetter {
  ar: string;
  en: string;
  sigAr: string;
  sigEn: string;
}

export const PersonalLetter: React.FC<PersonalLetterProps> = ({
  lang,
  transitionSpeed,
  onContinueToQuestions,
  secretNote,
  isSecretDiscovered,
  isSecretOpen,
  onOpenSecret,
  onCloseSecret,
}) => {
  const [letterState, setLetterState] = useState<StoredLetter>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_LETTER);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<StoredLetter>;
        return {
          ar: parsed.ar ?? UI_COPY.letter.defaultText.ar,
          en: parsed.en ?? UI_COPY.letter.defaultText.en,
          sigAr: parsed.sigAr ?? UI_COPY.letter.defaultSignature.ar,
          sigEn: parsed.sigEn ?? UI_COPY.letter.defaultSignature.en,
        };
      }
    } catch {
      // ignore storage errors
    }
    return {
      ar: UI_COPY.letter.defaultText.ar,
      en: UI_COPY.letter.defaultText.en,
      sigAr: UI_COPY.letter.defaultSignature.ar,
      sigEn: UI_COPY.letter.defaultSignature.en,
    };
  });

  const [isEditing, setIsEditing] = useState(false);
  const [draftBody, setDraftBody] = useState('');
  const [draftSig, setDraftSig] = useState('');
  const [justSaved, setJustSaved] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const [revealSeed, setRevealSeed] = useState(0);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_LETTER, JSON.stringify(letterState));
    } catch {
      // ignore storage errors
    }
  }, [letterState]);

  const activeText = lang === 'ar' ? letterState.ar : letterState.en;
  const activeSig = lang === 'ar' ? letterState.sigAr : letterState.sigEn;

  const words = useMemo(() => activeText.split(/\s+/).filter(Boolean), [activeText]);
  const staggerDelay = transitionSpeed === 'calm' ? 0.055 : transitionSpeed === 'snappy' ? 0.025 : 0.04;

  const startEditing = () => {
    setDraftBody(activeText);
    setDraftSig(activeSig);
    setIsEditing(true);
    setJustSaved(false);
  };

  const handleSave = () => {
    const trimmedBody = draftBody.trim();
    const trimmedSig = draftSig.trim();
    setLetterState((prev) => ({
      ...prev,
      [lang]: trimmedBody || UI_COPY.letter.defaultText[lang],
      [lang === 'ar' ? 'sigAr' : 'sigEn']: trimmedSig || UI_COPY.letter.defaultSignature[lang],
    }));
    setIsEditing(false);
    setJustSaved(true);
    window.setTimeout(() => setJustSaved(false), 2600);
  };

  const handleReset = () => {
    const defaultBody = UI_COPY.letter.defaultText[lang];
    const defaultSig = UI_COPY.letter.defaultSignature[lang];
    setLetterState((prev) => ({
      ...prev,
      [lang]: defaultBody,
      [lang === 'ar' ? 'sigAr' : 'sigEn']: defaultSig,
    }));
    setDraftBody(defaultBody);
    setDraftSig(defaultSig);
    setIsEditing(false);
  };

  const ForwardIcon = lang === 'ar' ? ArrowLeft : ArrowRight;

  return (
    <section
      id="letter"
      className="relative border-b border-[var(--bu-gold)]/15 py-16 sm:py-22"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 sm:mb-12 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-3">
            <p className="text-xs sm:text-sm tracking-wide text-[var(--bu-gold)]">
              {UI_COPY.letter.sectionKicker[lang]}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-medium text-[var(--bu-cream)] text-balance">
              {UI_COPY.letter.sectionTitle[lang]}
            </h2>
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

        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Cozy Winter Candlelight Companion */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5"
          >
            <div
              style={{ borderRadius: 'var(--bu-radius)' }}
              className="relative h-68 sm:h-88 lg:h-full overflow-hidden border border-[var(--bu-gold)]/25 bg-[var(--bu-surface)]"
            >
              {!imageFailed ? (
                <img
                  src={SITE_ASSETS.candlelightRoses}
                  alt={
                    lang === 'ar'
                      ? 'شمعة دافئة وورود ناعمة في إضاءة مسائية هادئة'
                      : 'Warm beeswax candle and soft blush roses in quiet evening light'
                  }
                  referrerPolicy="no-referrer"
                  onError={() => setImageFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#3d2520] to-[#1e1110] p-8 text-center">
                  <p className="font-display text-2xl italic text-[var(--bu-rose)]">
                    {UI_COPY.tagline[lang]}
                  </p>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#1a0d0c]/88 via-transparent to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6">
                <p className="font-display text-lg italic text-[#f0dba8]">
                  {lang === 'ar'
                    ? '«رسالة صغيرة، بلا أي استعجال.»'
                    : '“A quiet note, written without rush.”'}
                </p>
              </div>
            </div>
          </motion.div>

          {/* Warm Cream Handwritten-Feel Stationery */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.65, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7"
          >
            <article
              style={{ borderRadius: 'var(--bu-radius)' }}
              className="flex h-full flex-col justify-between border border-[var(--bu-gold)]/45 bg-[#faf3ea] p-6 sm:p-10 text-[#2a1412] shadow-2xl"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#2a1412]/12 pb-5">
                  <p className="font-display text-2xl sm:text-3xl font-semibold text-[#2a1412]">
                    {UI_COPY.letter.toKamee[lang]}
                  </p>

                  {!isEditing && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setRevealSeed((s) => s + 1)}
                        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#2a1412]/15 bg-white/50 px-3 py-2 text-xs font-medium text-[#5a3a31] transition-colors hover:bg-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2a1412]"
                      >
                        <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{UI_COPY.letter.replayReveal[lang]}</span>
                      </button>

                      <button
                        type="button"
                        onClick={startEditing}
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#2a1412]/20 bg-white/75 px-3.5 py-2 text-xs sm:text-sm font-medium text-[#2a1412] transition-colors hover:border-[#2a1412]/45 hover:bg-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2a1412]"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{UI_COPY.letter.editBtn[lang]}</span>
                      </button>
                    </div>
                  )}
                </div>

                {isEditing ? (
                  <div className="mt-6 space-y-5">
                    <div>
                      <label
                        htmlFor="letter-body-editor"
                        className="mb-2 block text-xs font-medium text-[#2a1412]/70"
                      >
                        {lang === 'ar' ? 'نص الرسالة' : 'Letter message'}
                      </label>
                      <textarea
                        id="letter-body-editor"
                        rows={6}
                        value={draftBody}
                        onChange={(e) => setDraftBody(e.target.value)}
                        className="w-full rounded-xl border border-[#2a1412]/25 bg-white p-4 font-display text-lg sm:text-xl leading-relaxed text-[#2a1412] focus:border-[#5a3a31] focus:outline-none focus:ring-2 focus:ring-[#5a3a31]/25"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="letter-signature-editor"
                        className="mb-2 block text-xs font-medium text-[#2a1412]/70"
                      >
                        {lang === 'ar' ? 'التوقيع' : 'Signature'}
                      </label>
                      <input
                        id="letter-signature-editor"
                        type="text"
                        value={draftSig}
                        onChange={(e) => setDraftSig(e.target.value)}
                        className="w-full rounded-xl border border-[#2a1412]/25 bg-white px-4 py-3 font-display text-lg text-[#2a1412] focus:border-[#5a3a31] focus:outline-none focus:ring-2 focus:ring-[#5a3a31]/25"
                      />
                    </div>

                    <div className="flex flex-wrap items-center gap-3 pt-2">
                      <button
                        type="button"
                        onClick={handleSave}
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#2a1412] px-5 py-2.5 text-sm font-medium text-[#faf3ea] transition-colors hover:bg-[#3d2520] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2a1412]"
                      >
                        <Check className="h-4 w-4" aria-hidden="true" />
                        <span>{UI_COPY.letter.saveBtn[lang]}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setIsEditing(false)}
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#2a1412]/25 px-4 py-2.5 text-sm font-medium text-[#2a1412] transition-colors hover:bg-[#2a1412]/5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2a1412]"
                      >
                        <X className="h-4 w-4" aria-hidden="true" />
                        <span>{UI_COPY.letter.cancelBtn[lang]}</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleReset}
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-lg px-3 py-2.5 text-xs sm:text-sm font-medium text-[#2a1412]/70 hover:text-[#2a1412] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2a1412]"
                      >
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{UI_COPY.letter.resetBtn[lang]}</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="py-8">
                    {/* Calm gradual word-by-word reveal */}
                    <p
                      key={`${lang}-${revealSeed}`}
                      className="font-display text-xl sm:text-2xl lg:text-[26px] leading-[1.95] text-[#2a1412]"
                    >
                      {words.map((word, index) => (
                        <motion.span
                          key={`${index}-${word}`}
                          initial={{ opacity: 0, y: 4 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={{ once: true, amount: 0.2 }}
                          transition={{
                            duration: 0.45,
                            delay: Math.min(index * staggerDelay, 2.2),
                            ease: [0.16, 1, 0.3, 1],
                          }}
                          className="inline-block me-[0.28em]"
                        >
                          {word}
                        </motion.span>
                      ))}
                    </p>
                  </div>
                )}
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#2a1412]/12 pt-6">
                <div>
                  <p
                    style={{
                      fontFamily:
                        lang === 'en'
                          ? "'Caveat', 'Cormorant Garamond', cursive"
                          : "var(--font-display)",
                    }}
                    className="text-2xl italic font-medium text-[#5a3a31]"
                  >
                    {activeSig}
                  </p>
                  {justSaved && (
                    <p className="mt-1 text-xs font-medium text-[#5a3a31]/80">
                      {UI_COPY.letter.savedNotice[lang]}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={onContinueToQuestions}
                  style={{ borderRadius: 'var(--bu-radius-btn)' }}
                  className="inline-flex min-h-[44px] items-center gap-2 bg-[#2a1412] px-5 py-2.5 text-sm font-medium text-[#faf3ea] transition-colors hover:bg-[#3d2520] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2a1412]"
                >
                  <span>{UI_COPY.letter.nextSectionBtn[lang]}</span>
                  <ForwardIcon className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </article>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
