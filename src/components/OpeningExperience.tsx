import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Volume2, VolumeX, Coffee } from 'lucide-react';
import type { HeroVisualMode, TransitionSpeed } from '../shared/studioConfig';
import { Language, SecretNote, SITE_ASSETS, UI_COPY } from '../shared/betweenUsContent';
import { SecretNoteTrigger } from './SecretNoteTrigger';

interface OpeningExperienceProps {
  lang: Language;
  isMusicPlaying: boolean;
  onToggleMusic: () => void;
  onBegin: () => void;
  heroVisual: HeroVisualMode;
  customHeroUrl: string;
  transitionSpeed: TransitionSpeed;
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
  onBegin,
  heroVisual,
  customHeroUrl,
  transitionSpeed,
  secretNote,
  isSecretDiscovered,
  isSecretOpen,
  onOpenSecret,
  onCloseSecret,
}) => {
  const [opened, setOpened] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);

  const duration = transitionSpeed === 'calm' ? 0.8 : transitionSpeed === 'snappy' ? 0.35 : 0.55;

  const resolvedImageSrc =
    customHeroUrl.trim() !== ''
      ? customHeroUrl
      : heroVisual === 'velvet-seal'
        ? SITE_ASSETS.velvetSeal
        : heroVisual === 'candlelight-roses'
          ? SITE_ASSETS.candlelightRoses
          : SITE_ASSETS.winterWindow;

  const handleOpenInvitation = () => {
    setOpened(true);
    window.setTimeout(() => {
      onBegin();
    }, 380);
  };

  return (
    <section
      id="opening"
      className="relative overflow-hidden border-b border-[var(--bu-gold)]/15 py-12 sm:py-18 lg:py-22"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Editorial Copy Column */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col justify-between gap-7 lg:col-span-6"
          >
            <div className="space-y-5">
              <div className="flex items-center justify-between gap-4">
                <p className="text-xs sm:text-sm tracking-wide text-[var(--bu-gold)]">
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

              <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-medium leading-[1.35] text-[var(--bu-cream)] text-balance">
                {lang === 'ar' ? UI_COPY.opening.headlineAr : UI_COPY.opening.headlineEn}
              </h1>

              {/* Companion language whisper + reassuring warm note */}
              <div className="space-y-3 border-t border-[var(--bu-gold)]/15 pt-5">
                <p
                  dir={lang === 'ar' ? 'ltr' : 'rtl'}
                  className="font-display italic text-lg sm:text-xl text-[var(--bu-rose)]"
                >
                  {lang === 'ar' ? UI_COPY.opening.headlineEn : UI_COPY.opening.headlineAr}
                </p>
                <p className="text-sm sm:text-base leading-relaxed text-[var(--bu-cream)]/85">
                  {UI_COPY.opening.gentleNote[lang]}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <button
                type="button"
                onClick={handleOpenInvitation}
                style={{ borderRadius: 'var(--bu-radius-btn)' }}
                className="inline-flex min-h-[48px] items-center justify-center gap-2.5 bg-[var(--bu-gold)] px-7 py-3 text-sm sm:text-base font-semibold text-[#2a1412] shadow-lg transition-all duration-200 hover:brightness-105 active:scale-[0.98] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--bu-cream)]"
              >
                <Coffee className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{UI_COPY.opening.cta[lang]}</span>
              </button>

              <button
                type="button"
                onClick={onToggleMusic}
                style={{ borderRadius: 'var(--bu-radius-btn)' }}
                aria-label={isMusicPlaying ? UI_COPY.music.ariaPause[lang] : UI_COPY.music.ariaPlay[lang]}
                className="inline-flex min-h-[48px] items-center justify-center gap-2.5 border border-[var(--bu-gold)]/35 bg-[var(--bu-surface)]/80 px-5 py-3 text-sm font-medium text-[var(--bu-cream)] transition-colors duration-200 hover:border-[var(--bu-gold)]/70 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--bu-gold)]"
              >
                {isMusicPlaying ? (
                  <Volume2 className="h-4 w-4 text-[var(--bu-gold)]" aria-hidden="true" />
                ) : (
                  <VolumeX className="h-4 w-4 text-[var(--bu-rose)]/75" aria-hidden="true" />
                )}
                <span>{isMusicPlaying ? UI_COPY.music.pause[lang] : UI_COPY.music.play[lang]}</span>
              </button>
            </div>
          </motion.div>

          {/* Cozy Winter Night Window Scene Card */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: duration + 0.12, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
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
              style={{ borderRadius: 'var(--bu-radius)' }}
              aria-label={UI_COPY.opening.cta[lang]}
              className="group relative flex h-full min-h-[330px] sm:min-h-[390px] flex-col justify-between overflow-hidden border border-[var(--bu-gold)]/30 bg-[var(--bu-surface)] p-5 sm:p-7 animate-seal-glow cursor-pointer transition-transform duration-300 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--bu-gold)]"
            >
              {heroVisual !== 'none' && !imageFailed ? (
                <img
                  src={resolvedImageSrc}
                  alt={
                    lang === 'ar'
                      ? 'نافذة شتوية دافئة مع كوب كاكاو ساخن وثلج خفيف في الخارج'
                      : 'Cozy winter night window with gentle snow outside and a steaming mug of hot cocoa inside'
                  }
                  referrerPolicy="no-referrer"
                  onError={() => setImageFailed(true)}
                  className="absolute inset-0 h-full w-full object-cover opacity-75 transition-transform duration-700 group-hover:scale-[1.03]"
                />
              ) : (
                <div className="absolute inset-0 bg-gradient-to-br from-[#3d2520] via-[#2c1917] to-[#1e1110]" />
              )}

              {/* Warm hearth contrast scrim */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#1a0d0c]/92 via-[#1a0d0c]/30 to-[#1a0d0c]/55" />

              {/* Top Card Metadata */}
              <div className="relative z-10 flex items-center justify-between gap-4">
                <span className="text-xs tracking-wide text-[var(--bu-gold)]">
                  {UI_COPY.opening.cardLabel[lang]}
                </span>
                <span className="font-display text-sm italic text-[var(--bu-rose)]">
                  {lang === 'ar' ? 'إلى كامي' : 'For Kamee'}
                </span>
              </div>

              {/* Center Cozy Invitation Seal */}
              <div className="relative z-10 my-auto flex flex-col items-center justify-center py-6 text-center">
                <motion.div
                  animate={opened ? { scale: 1.06, opacity: 0.92 } : { scale: 1, opacity: 1 }}
                  transition={{ duration: 0.35 }}
                  className="flex h-18 w-18 sm:h-20 sm:w-20 items-center justify-center rounded-full border border-[var(--bu-gold)]/70 bg-[var(--bu-surface)]/85 shadow-xl backdrop-blur-sm"
                >
                  <span className="font-display text-2xl sm:text-3xl font-semibold text-[var(--bu-gold)]">
                    K
                  </span>
                </motion.div>

                <p className="mt-4 max-w-xs text-xs sm:text-sm text-[var(--bu-cream)]/95">
                  {opened
                    ? UI_COPY.opening.openedNote[lang]
                    : UI_COPY.tagline[lang]}
                </p>
              </div>

              {/* Bottom Invitation Line */}
              <div className="relative z-10 flex items-center justify-between border-t border-[var(--bu-gold)]/20 pt-3.5 text-xs text-[var(--bu-rose)]/85">
                <span>Between Us</span>
                <span>{UI_COPY.apexBrand}</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
