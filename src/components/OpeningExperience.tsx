import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Volume2, VolumeX, MailOpen } from 'lucide-react';
import { Language, SecretNote, SITE_ASSETS, UI_COPY } from '../data/content';
import { SecretNoteTrigger } from './SecretNoteTrigger';

interface OpeningExperienceProps {
  lang: Language;
  isMusicPlaying: boolean;
  onToggleMusic: () => void;
  onDiscoverSurprise: () => void;
  secretNote: SecretNote;
  isSecretDiscovered: boolean;
  isSecretOpen: boolean;
  onOpenSecret: (id: string) => void;
  onCloseSecret: () => void;
}

export const OpeningExperience: React.FC<OpeningExperienceProps> = ({
  lang,
  isMusicPlaying,
  onToggleMusic,
  onDiscoverSurprise,
  secretNote,
  isSecretDiscovered,
  isSecretOpen,
  onOpenSecret,
  onCloseSecret,
}) => {
  const [envelopeOpened, setEnvelopeOpened] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);

  const handleOpenInvitation = () => {
    setEnvelopeOpened(true);
    window.setTimeout(() => {
      onDiscoverSurprise();
    }, 450);
  };

  return (
    <section
      id="opening"
      className="relative overflow-hidden border-b border-[#e2c178]/15 py-14 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left / Primary Editorial Typographic Column */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col justify-between gap-8 lg:col-span-6"
          >
            <div className="space-y-6">
              <div className="flex items-center justify-between gap-4">
                <p className="text-xs sm:text-sm tracking-wide text-[#e2c178]">
                  {UI_COPY.opening.kicker[lang]}
                </p>
                <SecretNoteTrigger
                  note={secretNote}
                  lang={lang}
                  isDiscovered={isSecretDiscovered}
                  isOpen={isSecretOpen}
                  onOpen={onOpenSecret}
                  onClose={onCloseSecret}
                />
              </div>

              <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-medium leading-[1.3] text-[#fbf7f5] text-balance">
                {lang === 'ar' ? UI_COPY.opening.headlineAr : UI_COPY.opening.headlineEn}
              </h1>

              {/* Companion bilingual line so both exact phrases shine */}
              <div className="space-y-2 border-t border-[#e2c178]/15 pt-5">
                <p
                  dir="ltr"
                  className="font-display italic text-xl sm:text-2xl text-[#f4c7d0]"
                >
                  {UI_COPY.opening.sublineEn}
                </p>
                {lang === 'ar' && (
                  <p className="text-sm sm:text-base text-[#f4c7d0]/75">
                    {UI_COPY.opening.sublineAr}
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={handleOpenInvitation}
                className="inline-flex min-h-[48px] items-center justify-center gap-3 rounded-xl bg-[#e2c178] px-6 py-3 text-sm sm:text-base font-semibold text-[#2a0813] shadow-lg transition-all duration-200 hover:bg-[#f0dba8] active:scale-[0.98] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#fbf7f5]"
              >
                <MailOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{UI_COPY.opening.ctaBilingual}</span>
              </button>

              <button
                type="button"
                onClick={onToggleMusic}
                aria-label={isMusicPlaying ? UI_COPY.music.ariaPause[lang] : UI_COPY.music.ariaPlay[lang]}
                className="inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-xl border border-[#e2c178]/35 bg-[#2e0a16]/70 px-5 py-3 text-sm font-medium text-[#fbf7f5] transition-colors duration-200 hover:border-[#e2c178]/70 hover:bg-[#3a0d1c] cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e2c178]"
              >
                {isMusicPlaying ? (
                  <Volume2 className="h-4 w-4 text-[#e2c178]" aria-hidden="true" />
                ) : (
                  <VolumeX className="h-4 w-4 text-[#f4c7d0]/70" aria-hidden="true" />
                )}
                <span>{isMusicPlaying ? UI_COPY.music.pause[lang] : UI_COPY.music.play[lang]}</span>
              </button>
            </div>
          </motion.div>

          {/* Right / Animated Glowing Envelope & Invitation Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col lg:col-span-6"
          >
            <div
              onClick={handleOpenInvitation}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleOpenInvitation();
                }
              }}
              aria-label={UI_COPY.opening.ctaBilingual}
              className="group relative flex h-full min-h-[340px] sm:min-h-[400px] flex-col justify-between overflow-hidden rounded-2xl border border-[#e2c178]/35 bg-[#240711] p-5 sm:p-7 animate-seal-glow cursor-pointer transition-transform duration-300 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e2c178]"
            >
              {/* Atmospheric Still Life Backdrop */}
              {!imageFailed ? (
                <img
                  src={SITE_ASSETS.velvetSeal}
                  alt={lang === 'ar' ? 'ظرف دعوة عنابي مختوم بالشمع الذهبي' : 'Deep burgundy cotton envelope sealed in champagne gold wax'}
                  referrerPolicy="no-referrer"
                  onError={() => setImageFailed(true)}
                  className="absolute inset-0 h-full w-full object-cover opacity-55 transition-transform duration-700 group-hover:scale-[1.03]"
                />
              ) : (
                <div className="absolute inset-0 bg-gradient-to-br from-[#3a0d1c] via-[#240711] to-[#19050b]" />
              )}

              {/* Contrast Scrim */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#19050b]/90 via-[#19050b]/45 to-[#19050b]/60" />

              {/* Top Card Metadata */}
              <div className="relative z-10 flex items-center justify-between gap-4">
                <span className="text-xs tracking-wide text-[#f0dba8]">
                  {UI_COPY.opening.cardLabel[lang]}
                </span>
                <span className="font-display text-sm italic text-[#f4c7d0]">
                  {lang === 'ar' ? 'إلى كامي' : 'For Kamee'}
                </span>
              </div>

              {/* Center Interactive Wax Seal Emblem */}
              <div className="relative z-10 my-auto flex flex-col items-center justify-center py-6 text-center">
                <motion.div
                  animate={envelopeOpened ? { scale: 1.08, opacity: 0.9 } : { scale: 1, opacity: 1 }}
                  transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                  className="flex h-20 w-20 sm:h-24 sm:w-24 items-center justify-center rounded-full border border-[#e2c178]/70 bg-[#2e0a16]/90 shadow-xl backdrop-blur-sm transition-colors duration-300 group-hover:border-[#f0dba8]"
                >
                  <div className="flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-full border border-[#e2c178]/45">
                    <span className="font-display text-2xl sm:text-3xl font-semibold text-[#e2c178]">
                      K
                    </span>
                  </div>
                </motion.div>

                <p className="mt-4 text-xs sm:text-sm text-[#fbf7f5]/90">
                  {envelopeOpened
                    ? UI_COPY.opening.openedNote[lang]
                    : lang === 'ar'
                      ? 'اضغطي لفتح الدعوة'
                      : 'Tap to unseal the invitation'}
                </p>
              </div>

              {/* Bottom Invitation Line */}
              <div className="relative z-10 flex items-center justify-between border-t border-[#e2c178]/20 pt-4 text-xs text-[#f4c7d0]/80">
                <span>Between Us · بيننا شيء جميل</span>
                <span>{UI_COPY.apexBrand}</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
