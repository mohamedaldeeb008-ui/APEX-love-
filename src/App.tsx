import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { MotionConfig } from 'motion/react';
import { Volume2, VolumeX, Sparkles } from 'lucide-react';
import { DEFAULT_STUDIO_CONFIG } from './shared/studioConfig';
import { Language, SECRET_NOTES, UI_COPY } from './shared/betweenUsContent';
import { ambientAudio } from './utils/ambientMusic';
import { CozyWinterBackdrop } from './components/CozyWinterBackdrop';
import { TopNav } from './components/TopNav';
import { OpeningExperience } from './components/OpeningExperience';
import { PersonalLetter } from './components/PersonalLetter';
import { InteractiveJourney } from './components/InteractiveJourney';
import { HeartSpace } from './components/HeartSpace';
import { PhotoGallery } from './components/PhotoGallery';
import { FinalScene } from './components/FinalScene';
import { GiftWelcomeScreen } from './components/GiftWelcomeScreen';

const STORAGE_KEY_SECRETS = 'apex_love_kamee_secrets_v1';

export default function App() {
  const [stage, setStage] = useState<'gift' | 'experience'>(() => {
    try {
      if (window.history.state?.betweenUsStage === 'experience') {
        return 'experience';
      }
    } catch {
      // ignore history errors
    }
    return 'gift';
  });
  const [giftOpened, setGiftOpened] = useState(false);

  const [lang, setLang] = useState<Language>('ar');
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [effectsPausedByUser, setEffectsPausedByUser] = useState(false);

  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});
  const [skippedQuestions, setSkippedQuestions] = useState<string[]>([]);
  const [heartNote, setHeartNote] = useState('');

  const [openSecretId, setOpenSecretId] = useState<string | null>(null);
  const [discoveredSecrets, setDiscoveredSecrets] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_SECRETS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return [];
  });

  const activeConfig = DEFAULT_STUDIO_CONFIG;

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_SECRETS, JSON.stringify(discoveredSecrets));
    } catch {
      // ignore storage errors
    }
  }, [discoveredSecrets]);

  useEffect(() => {
    ambientAudio.configure({
      mood: activeConfig.music.mood,
      volume: activeConfig.music.defaultVolume,
    });
  }, [activeConfig.music.mood, activeConfig.music.defaultVolume]);

  useEffect(() => {
    try {
      if (
        window.history.state?.betweenUsStage !== 'experience' &&
        window.history.state?.betweenUsStage !== 'gift'
      ) {
        window.history.replaceState(
          { ...(window.history.state || {}), betweenUsStage: 'gift' },
          '',
        );
      }
    } catch {
      // ignore history errors
    }

    const handlePopState = (event: PopStateEvent) => {
      if (event.state?.betweenUsStage === 'experience') {
        setStage('experience');
      } else {
        setStage('gift');
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const themeVars = useMemo<CSSProperties>(() => {
    const fontDisplay =
      activeConfig.fontMood === 'handwritten-warm'
        ? "'Caveat', 'Amiri', Georgia, serif"
        : activeConfig.fontMood === 'modern-soft'
          ? "'Plus Jakarta Sans', 'IBM Plex Sans Arabic', sans-serif"
          : "'Cormorant Garamond', 'Amiri', Georgia, serif";

    const fontSans =
      activeConfig.fontMood === 'handwritten-warm'
        ? "'Plus Jakarta Sans', 'Reem Kufi', 'IBM Plex Sans Arabic', sans-serif"
        : "'Plus Jakarta Sans', 'IBM Plex Sans Arabic', system-ui, sans-serif";

    const radiusCard =
      activeConfig.shapeStyle === 'editorial-sharp'
        ? '0.35rem'
        : activeConfig.shapeStyle === 'pill-warm'
          ? '1.5rem'
          : '1rem';

    const radiusBtn =
      activeConfig.shapeStyle === 'editorial-sharp'
        ? '0.25rem'
        : activeConfig.shapeStyle === 'pill-warm'
          ? '9999px'
          : '0.75rem';

    return {
      ['--bu-canvas' as string]: activeConfig.colors.canvasBg,
      ['--bu-surface' as string]: activeConfig.colors.surfaceBg,
      ['--bu-gold' as string]: activeConfig.colors.accentGold,
      ['--bu-amber' as string]: activeConfig.colors.accentAmber,
      ['--bu-rose' as string]: activeConfig.colors.accentRose,
      ['--bu-cream' as string]: activeConfig.colors.textPrimary,
      ['--bu-radius' as string]: radiusCard,
      ['--bu-radius-btn' as string]: radiusBtn,
      ['--font-display' as string]: fontDisplay,
      ['--font-sans' as string]: fontSans,
      backgroundColor: activeConfig.colors.canvasBg,
      color: activeConfig.colors.textPrimary,
    };
  }, [activeConfig]);

  const handleToggleLang = () => {
    setLang((prev) => (prev === 'ar' ? 'en' : 'ar'));
  };

  const handleToggleMusic = async () => {
    const active = await ambientAudio.toggle();
    setIsMusicPlaying(active);
  };

  const handleSelectAnswer = (questionId: string, optionId: string) => {
    setSelectedAnswers((prev) => ({
      ...prev,
      [questionId]: optionId,
    }));
    setSkippedQuestions((prev) => prev.filter((id) => id !== questionId));
  };

  const handleSkipQuestion = (questionId: string) => {
    setSkippedQuestions((prev) => (prev.includes(questionId) ? prev : [...prev, questionId]));
  };

  const handleOpenSecret = (noteId: string) => {
    setOpenSecretId(noteId);
    setDiscoveredSecrets((prev) => (prev.includes(noteId) ? prev : [...prev, noteId]));
  };

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleContinueFromGift = () => {
    setStage('experience');
    try {
      if (window.history.state?.betweenUsStage !== 'experience') {
        window.history.pushState(
          { ...(window.history.state || {}), betweenUsStage: 'experience' },
          '',
        );
      }
    } catch {
      // ignore history errors
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const getSecret = (sectionId: 'opening' | 'journey' | 'letter' | 'gallery' | 'finale') => {
    return SECRET_NOTES.find((n) => n.sectionId === sectionId) ?? SECRET_NOTES[0];
  };

  const openingSecret = getSecret('opening');
  const letterSecret = getSecret('letter');
  const journeySecret = getSecret('journey');
  const gallerySecret = getSecret('gallery');
  const finaleSecret = getSecret('finale');

  return (
    <MotionConfig reducedMotion="user">
      <div
        dir={lang === 'ar' ? 'rtl' : 'ltr'}
        style={themeVars}
        className="relative min-h-screen ambient-grain transition-colors duration-300"
      >
        <CozyWinterBackdrop
          scene={activeConfig.backgroundScene}
          particlesEnabled={activeConfig.effects.particlesEnabled}
          fireplaceGlowEnabled={activeConfig.effects.fireplaceGlowEnabled}
          starsEnabled={activeConfig.effects.starsEnabled}
          effectsPausedByUser={effectsPausedByUser}
        />

        {stage === 'gift' && (
          <GiftWelcomeScreen
            isOpened={giftOpened}
            onOpenGift={() => setGiftOpened(true)}
            onContinue={handleContinueFromGift}
          />
        )}

        <div className={stage === 'experience' ? 'relative z-10' : 'hidden'}>
          <TopNav
            lang={lang}
            onToggleLang={handleToggleLang}
            onNavigate={scrollToSection}
          />

          <main>
            <OpeningExperience
              lang={lang}
              isMusicPlaying={isMusicPlaying}
              onToggleMusic={handleToggleMusic}
              onBegin={() => scrollToSection('letter')}
              heroVisual={activeConfig.heroVisual}
              customHeroUrl={activeConfig.customHeroUrl}
              transitionSpeed={activeConfig.transitionSpeed}
              secretNote={openingSecret}
              isSecretDiscovered={discoveredSecrets.includes(openingSecret.id)}
              isSecretOpen={openSecretId === openingSecret.id}
              onOpenSecret={handleOpenSecret}
              onCloseSecret={() => setOpenSecretId(null)}
            />

            <PersonalLetter
              lang={lang}
              transitionSpeed={activeConfig.transitionSpeed}
              onContinueToQuestions={() => scrollToSection('journey')}
              secretNote={letterSecret}
              isSecretDiscovered={discoveredSecrets.includes(letterSecret.id)}
              isSecretOpen={openSecretId === letterSecret.id}
              onOpenSecret={handleOpenSecret}
              onCloseSecret={() => setOpenSecretId(null)}
            />

            <InteractiveJourney
              lang={lang}
              selectedAnswers={selectedAnswers}
              skippedQuestions={skippedQuestions}
              questionLayout={activeConfig.questionLayout}
              transitionSpeed={activeConfig.transitionSpeed}
              onSelectAnswer={handleSelectAnswer}
              onSkipQuestion={handleSkipQuestion}
              onContinueToHeartSpace={() => scrollToSection('heart-space')}
              secretNote={journeySecret}
              isSecretDiscovered={discoveredSecrets.includes(journeySecret.id)}
              isSecretOpen={openSecretId === journeySecret.id}
              onOpenSecret={handleOpenSecret}
              onCloseSecret={() => setOpenSecretId(null)}
            />

            <HeartSpace
              lang={lang}
              heartNote={heartNote}
              onChangeHeartNote={setHeartNote}
              onContinue={() => scrollToSection('gallery')}
            />

            <PhotoGallery
              lang={lang}
              onContinueToFinale={() => scrollToSection('finale')}
              secretNote={gallerySecret}
              isSecretDiscovered={discoveredSecrets.includes(gallerySecret.id)}
              isSecretOpen={openSecretId === gallerySecret.id}
              onOpenSecret={handleOpenSecret}
              onCloseSecret={() => setOpenSecretId(null)}
            />

            <FinalScene
              lang={lang}
              selectedAnswers={selectedAnswers}
              skippedQuestions={skippedQuestions}
              heartNote={heartNote}
              discoveredSecrets={discoveredSecrets}
              secretNote={finaleSecret}
              isSecretOpen={openSecretId === finaleSecret.id}
              onOpenSecret={handleOpenSecret}
              onCloseSecret={() => setOpenSecretId(null)}
              onScrollToSection={scrollToSection}
            />
          </main>
        </div>

        {/* Compact floating bottom-end media & visual effects controls (44px high, <15% mobile sticky cap) */}
        <div className="fixed bottom-4 end-4 z-30 flex items-center gap-2">
          <button
            type="button"
            onClick={() => setEffectsPausedByUser((p) => !p)}
            aria-label={
              effectsPausedByUser ? UI_COPY.effects.resume[lang] : UI_COPY.effects.pause[lang]
            }
            title={
              effectsPausedByUser ? UI_COPY.effects.resume[lang] : UI_COPY.effects.pause[lang]
            }
            className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--bu-gold)]/40 bg-[var(--bu-surface)]/90 text-[var(--bu-gold)] shadow-xl backdrop-blur-md transition-colors hover:border-[var(--bu-gold)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--bu-gold)]"
          >
            <Sparkles
              className={`h-4 w-4 ${effectsPausedByUser ? 'opacity-40' : 'opacity-100'}`}
              aria-hidden="true"
            />
          </button>

          <button
            type="button"
            onClick={handleToggleMusic}
            aria-label={
              isMusicPlaying ? UI_COPY.music.ariaPause[lang] : UI_COPY.music.ariaPlay[lang]
            }
            title={isMusicPlaying ? UI_COPY.music.pause[lang] : UI_COPY.music.play[lang]}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--bu-gold)]/45 bg-[var(--bu-surface)]/90 text-[var(--bu-gold)] shadow-xl backdrop-blur-md transition-colors hover:border-[var(--bu-gold)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--bu-gold)]"
          >
            {isMusicPlaying ? (
              <Volume2 className="h-4 w-4" aria-hidden="true" />
            ) : (
              <VolumeX className="h-4 w-4 text-[var(--bu-rose)]/75" aria-hidden="true" />
            )}
          </button>
        </div>

      </div>
    </MotionConfig>
  );
}
