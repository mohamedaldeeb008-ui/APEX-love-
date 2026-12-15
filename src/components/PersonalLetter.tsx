import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Pencil, Check, RotateCcw, X, ArrowLeft, ArrowRight } from 'lucide-react';
import { Language, SecretNote, SITE_ASSETS, UI_COPY } from '../data/content';
import { SecretNoteTrigger } from './SecretNoteTrigger';

interface PersonalLetterProps {
  lang: Language;
  onContinueToGallery: () => void;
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
  onContinueToGallery,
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

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_LETTER, JSON.stringify(letterState));
    } catch {
      // ignore storage errors
    }
  }, [letterState]);

  const activeText = lang === 'ar' ? letterState.ar : letterState.en;
  const activeSig = lang === 'ar' ? letterState.sigAr : letterState.sigEn;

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
      className="relative border-b border-[#e2c178]/15 py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mb-10 sm:mb-12 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-3">
            <p className="text-xs sm:text-sm tracking-wide text-[#e2c178]">
              {UI_COPY.letter.sectionKicker[lang]}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#fbf7f5] text-balance">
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

        {/* 2-Column Editorial Split: Candlelight Still Life + Warm Ivory Paper Letter */}
        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Still-Life Companion Frame */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5"
          >
            <div className="relative h-72 sm:h-96 lg:h-full overflow-hidden rounded-2xl border border-[#e2c178]/25 bg-[#240711]">
              {!imageFailed ? (
                <img
                  src={SITE_ASSETS.candlelightRoses}
                  alt={
                    lang === 'ar'
                      ? 'ورود وردية وشمعة دافئة على خلفية عنابية'
                      : 'Blush garden roses beside a warm beeswax candle against a burgundy wall'
                  }
                  referrerPolicy="no-referrer"
                  onError={() => setImageFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#3a0d1c] to-[#19050b] p-8 text-center">
                  <p className="font-display text-2xl italic text-[#f4c7d0]">
                    {UI_COPY.brandTitle[lang]}
                  </p>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#19050b]/85 via-transparent to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6">
                <p className="font-display text-lg italic text-[#f0dba8]">
                  {lang === 'ar'
                    ? '«بعض الكلمات تستحق أن تُقرأ على ضوءٍ هادئ.»'
                    : '“Some words deserve to be read in quiet candlelight.”'}
                </p>
              </div>
            </div>
          </motion.div>

          {/* Animated Ivory Letter Paper */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.65, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7"
          >
            <article className="flex h-full flex-col justify-between rounded-2xl border border-[#e2c178]/45 bg-[#fbf7f5] p-6 sm:p-10 text-[#2a0813] shadow-2xl">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#2a0813]/12 pb-5">
                  <p className="font-display text-2xl sm:text-3xl font-semibold text-[#2a0813]">
                    {UI_COPY.letter.toKamee[lang]}
                  </p>

                  {!isEditing && (
                    <button
                      type="button"
                      onClick={startEditing}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#2a0813]/20 bg-white/70 px-4 py-2 text-xs sm:text-sm font-medium text-[#2a0813] transition-colors hover:border-[#2a0813]/45 hover:bg-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2a0813]"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{UI_COPY.letter.editBtn[lang]}</span>
                    </button>
                  )}
                </div>

                {isEditing ? (
                  <div className="mt-6 space-y-5">
                    <div>
                      <label
                        htmlFor="letter-body-editor"
                        className="mb-2 block text-xs font-medium text-[#2a0813]/70"
                      >
                        {lang === 'ar' ? 'نص الرسالة' : 'Letter message'}
                      </label>
                      <textarea
                        id="letter-body-editor"
                        rows={6}
                        value={draftBody}
                        onChange={(e) => setDraftBody(e.target.value)}
                        className="w-full rounded-xl border border-[#2a0813]/25 bg-white p-4 font-display text-lg sm:text-xl leading-relaxed text-[#2a0813] focus:border-[#581429] focus:outline-none focus:ring-2 focus:ring-[#581429]/25"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="letter-signature-editor"
                        className="mb-2 block text-xs font-medium text-[#2a0813]/70"
                      >
                        {lang === 'ar' ? 'التوقيع' : 'Signature'}
                      </label>
                      <input
                        id="letter-signature-editor"
                        type="text"
                        value={draftSig}
                        onChange={(e) => setDraftSig(e.target.value)}
                        className="w-full rounded-xl border border-[#2a0813]/25 bg-white px-4 py-3 font-display text-lg text-[#2a0813] focus:border-[#581429] focus:outline-none focus:ring-2 focus:ring-[#581429]/25"
                      />
                    </div>

                    <div className="flex flex-wrap items-center gap-3 pt-2">
                      <button
                        type="button"
                        onClick={handleSave}
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#2a0813] px-5 py-2.5 text-sm font-medium text-[#fbf7f5] transition-colors hover:bg-[#420d1f] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2a0813]"
                      >
                        <Check className="h-4 w-4" aria-hidden="true" />
                        <span>{UI_COPY.letter.saveBtn[lang]}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setIsEditing(false)}
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#2a0813]/25 px-4 py-2.5 text-sm font-medium text-[#2a0813] transition-colors hover:bg-[#2a0813]/5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2a0813]"
                      >
                        <X className="h-4 w-4" aria-hidden="true" />
                        <span>{UI_COPY.letter.cancelBtn[lang]}</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleReset}
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-lg px-3 py-2.5 text-xs sm:text-sm font-medium text-[#2a0813]/70 hover:text-[#2a0813] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2a0813]"
                      >
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{UI_COPY.letter.resetBtn[lang]}</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="py-8">
                    <p className="font-display text-xl sm:text-2xl lg:text-[26px] leading-[1.85] text-[#2a0813] whitespace-pre-line">
                      {activeText}
                    </p>
                  </div>
                )}
              </div>

              {/* Signature & Continue Footer */}
              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#2a0813]/12 pt-6">
                <div>
                  <p className="font-display text-xl italic font-medium text-[#581429]">
                    {activeSig}
                  </p>
                  {justSaved && (
                    <p className="mt-1 text-xs font-medium text-[#581429]/80">
                      {UI_COPY.letter.savedNotice[lang]}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={onContinueToGallery}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#2a0813] px-5 py-2.5 text-sm font-medium text-[#fbf7f5] transition-colors hover:bg-[#420d1f] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2a0813]"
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
