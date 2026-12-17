import React from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { ArrowRight, Sparkles } from 'lucide-react';

interface GiftWelcomeScreenProps {
  isOpened: boolean;
  onOpenGift: () => void;
  onContinue: () => void;
}

export const GiftWelcomeScreen: React.FC<GiftWelcomeScreenProps> = ({
  isOpened,
  onOpenGift,
  onContinue,
}) => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      dir="ltr"
      aria-label="Gift reception"
      className="relative z-10 flex min-h-[100dvh] w-full flex-col items-center justify-center overflow-hidden px-4 py-16 sm:px-6 sm:py-20"
    >
      {/* Subtle quiet winter-night radial hearth aura behind the envelope */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-55 blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(217,138,78,0.22) 0%, rgba(216,161,168,0.1) 42%, transparent 74%)',
        }}
      />

      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: prefersReducedMotion ? 0 : 0.75, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 flex w-full max-w-[460px] flex-col items-center"
      >
        {/* Subtle top monogram whisper — fades softly when the envelope opens so the revealed flap & card have room */}
        <motion.p
          animate={{ opacity: isOpened ? 0 : 0.85, y: isOpened ? -12 : 0 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="mb-8 sm:mb-10 text-[11px] font-medium uppercase tracking-[0.28em] text-[var(--bu-gold)]/85"
        >
          Between Us
        </motion.p>

        {/* Luxury Envelope Stage — shifts gently down when opened so the emerging card stays balanced */}
        <motion.div
          animate={{ y: isOpened ? 48 : 0 }}
          transition={{
            duration: prefersReducedMotion ? 0 : 0.7,
            ease: [0.16, 1, 0.3, 1],
          }}
          style={{ perspective: '1200px' }}
          className="relative w-full"
        >
          <div className="relative h-[304px] w-full sm:h-[320px]">
            {/* 1. Envelope Inner Lining (revealed behind the top flap & emerging card) */}
            <div
              style={{ borderRadius: 'var(--bu-radius)' }}
              className="absolute inset-0 z-0 overflow-hidden border border-[var(--bu-gold)]/35 bg-gradient-to-b from-[#180c0b] via-[#211210] to-[#1a0d0c] shadow-[0_26px_70px_rgba(8,3,3,0.68)]"
            >
              <div
                aria-hidden="true"
                className="absolute inset-2.5 rounded-xl border border-[var(--bu-gold)]/15"
              />
            </div>

            {/* 2. Emerging Ivory Parchment Note ("This was made especially for you.") */}
            <motion.div
              initial={false}
              animate={
                isOpened
                  ? { y: -102, opacity: 1, scale: 1 }
                  : { y: 18, opacity: 0, scale: 0.96 }
              }
              transition={{
                duration: prefersReducedMotion ? 0 : 0.72,
                delay: prefersReducedMotion ? 0 : isOpened ? 0.24 : 0,
                ease: [0.16, 1, 0.3, 1],
              }}
              aria-hidden={!isOpened}
              className={`absolute inset-x-4 top-2 z-20 sm:inset-x-6 ${
                isOpened ? 'pointer-events-auto' : 'pointer-events-none'
              }`}
            >
              <div className="relative overflow-hidden rounded-xl border border-[var(--bu-gold)]/55 bg-[#faf3ea] px-6 pb-20 pt-7 text-center text-[#2a1412] shadow-[0_20px_50px_rgba(12,5,5,0.48)] sm:px-8 sm:pt-8">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-2 rounded-lg border border-[#8b5a3c]/18"
                />

                <div className="relative z-10 flex flex-col items-center">
                  <Sparkles
                    className="mb-2.5 h-4 w-4 text-[#a96b38]"
                    aria-hidden="true"
                  />
                  <p className="font-display text-[1.65rem] font-medium leading-snug text-[#2a1412] text-balance sm:text-[1.9rem]">
                    This was made especially for you.
                  </p>
                  <div
                    aria-hidden="true"
                    className="mt-4 h-px w-14 bg-gradient-to-r from-transparent via-[#a96b38]/45 to-transparent"
                  />
                </div>
              </div>
            </motion.div>

            {/* 3. Envelope Front Pocket & Velvet Facade */}
            <div
              style={{ borderRadius: 'var(--bu-radius)' }}
              className="animate-seal-glow absolute inset-0 z-30 overflow-hidden border border-[var(--bu-gold)]/40 bg-gradient-to-b from-[#311c19] via-[#2c1917] to-[#211110]"
            >
              <svg
                viewBox="0 0 460 320"
                preserveAspectRatio="none"
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full"
              >
                <defs>
                  <linearGradient id="bu-pocket-sheen" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#3a211e" stopOpacity="0.92" />
                    <stop offset="100%" stopColor="#211110" stopOpacity="0.98" />
                  </linearGradient>
                </defs>
                <path
                  d="M 0,14 L 230,122 L 460,14 L 460,320 L 0,320 Z"
                  fill="url(#bu-pocket-sheen)"
                />
                <path
                  d="M 0,14 L 230,122 L 460,14"
                  fill="none"
                  stroke="rgba(223,192,124,0.28)"
                  strokeWidth="1.25"
                />
                <path
                  d="M 0,320 L 184,154 M 460,320 L 276,154"
                  fill="none"
                  stroke="rgba(223,192,124,0.14)"
                  strokeWidth="1"
                />
              </svg>

              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#170b0a]/65 via-transparent to-transparent"
              />

              {/* Closed-state envelope inscription */}
              <motion.div
                animate={{
                  opacity: isOpened ? 0 : 1,
                  y: isOpened ? 10 : 0,
                }}
                transition={{
                  duration: prefersReducedMotion ? 0 : 0.35,
                  ease: [0.16, 1, 0.3, 1],
                }}
                aria-hidden={isOpened}
                className="relative z-10 flex h-full flex-col items-center justify-end px-6 pb-8 text-center sm:px-8 sm:pb-10"
              >
                <h1 className="font-display text-[1.7rem] font-medium leading-tight tracking-wide text-[var(--bu-cream)] text-balance sm:text-[2.05rem]">
                  A Little Surprise For You
                </h1>
                <p className="mt-2.5 max-w-xs text-sm leading-relaxed text-[var(--bu-rose)]/95 sm:text-[15px]">
                  Something special is waiting for you...
                </p>
              </motion.div>
            </div>

            {/* 4. Hinged Top Triangular Envelope Flap */}
            <motion.div
              initial={false}
              animate={{
                rotateX: isOpened ? -175 : 0,
                zIndex: isOpened ? 10 : 40,
              }}
              transition={{
                rotateX: {
                  duration: prefersReducedMotion ? 0 : 0.68,
                  ease: [0.16, 1, 0.3, 1],
                },
                zIndex: {
                  delay: prefersReducedMotion ? 0 : isOpened ? 0.22 : 0.3,
                },
              }}
              style={{
                transformOrigin: '50% 0%',
                transformStyle: 'preserve-3d',
              }}
              className="pointer-events-none absolute inset-x-0 top-0 h-[138px] sm:h-[144px]"
            >
              <svg
                viewBox="0 0 460 144"
                preserveAspectRatio="none"
                aria-hidden="true"
                className="h-full w-full drop-shadow-[0_12px_20px_rgba(8,3,3,0.45)]"
              >
                <defs>
                  <linearGradient id="bu-flap-grad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#3c231f" />
                    <stop offset="100%" stopColor="#2a1715" />
                  </linearGradient>
                </defs>
                <path
                  d="M 10,0 L 450,0 Q 460,0 458,10 L 244,122 Q 230,130 216,122 L 2,10 Q 0,0 10,0 Z"
                  fill="url(#bu-flap-grad)"
                  stroke="rgba(223,192,124,0.42)"
                  strokeWidth="1.25"
                />
              </svg>

              {/* Embossed Wax Seal Button on Flap Tip */}
              <motion.button
                type="button"
                onClick={() => {
                  if (!isOpened) onOpenGift();
                }}
                tabIndex={isOpened ? -1 : 0}
                aria-label="Open Your Gift"
                animate={{
                  opacity: isOpened ? 0 : 1,
                  scale: isOpened ? 0.78 : 1,
                }}
                transition={{ duration: prefersReducedMotion ? 0 : 0.28 }}
                className={`absolute bottom-[4px] left-1/2 flex h-14 w-14 -translate-x-1/2 items-center justify-center rounded-full border border-[var(--bu-gold)]/85 bg-gradient-to-br from-[#682e34] via-[#4a1e22] to-[#2e1214] shadow-[0_8px_22px_rgba(10,4,4,0.65)] transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--bu-gold)] ${
                  isOpened ? 'pointer-events-none' : 'pointer-events-auto cursor-pointer'
                }`}
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--bu-gold)]/45 font-display text-lg font-semibold text-[var(--bu-gold)]">
                  K
                </span>
              </motion.button>
            </motion.div>
          </div>
        </motion.div>

        {/* Primary Action Area ("Open Your Gift" -> "Continue") */}
        <motion.div
          animate={{ y: isOpened ? 48 : 0 }}
          transition={{
            duration: prefersReducedMotion ? 0 : 0.7,
            ease: [0.16, 1, 0.3, 1],
          }}
          className="mt-8 flex min-h-[56px] w-full items-center justify-center"
        >
          <AnimatePresence mode="wait">
            {!isOpened ? (
              <motion.button
                key="open-gift-btn"
                type="button"
                onClick={onOpenGift}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
                transition={{ duration: prefersReducedMotion ? 0 : 0.3, ease: [0.16, 1, 0.3, 1] }}
                style={{ borderRadius: 'var(--bu-radius-btn)' }}
                className="inline-flex min-h-[48px] items-center justify-center gap-2.5 bg-[var(--bu-gold)] px-8 py-3.5 text-sm sm:text-base font-semibold text-[#2a1412] shadow-[0_12px_32px_rgba(223,192,124,0.22)] transition-all duration-200 hover:brightness-105 active:scale-[0.98] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--bu-cream)]"
              >
                <span>Open Your Gift</span>
              </motion.button>
            ) : (
              <motion.button
                key="continue-btn"
                type="button"
                onClick={onContinue}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
                transition={{
                  duration: prefersReducedMotion ? 0 : 0.45,
                  delay: prefersReducedMotion ? 0 : 0.42,
                  ease: [0.16, 1, 0.3, 1],
                }}
                style={{ borderRadius: 'var(--bu-radius-btn)' }}
                className="inline-flex min-h-[48px] items-center justify-center gap-2.5 bg-[var(--bu-gold)] px-9 py-3.5 text-sm sm:text-base font-semibold text-[#2a1412] shadow-[0_12px_32px_rgba(223,192,124,0.25)] transition-all duration-200 hover:brightness-105 active:scale-[0.98] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--bu-cream)]"
              >
                <span>Continue</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </motion.button>
            )}
          </AnimatePresence>
        </motion.div>
      </motion.div>
    </section>
  );
};
