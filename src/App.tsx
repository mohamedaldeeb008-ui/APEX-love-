import { useEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { Volume2, VolumeX } from 'lucide-react';
import { Language, SECRET_NOTES, UI_COPY } from './data/content';
import { ambientAudio } from './utils/ambientMusic';
import { TopNav } from './components/TopNav';
import { OpeningExperience } from './components/OpeningExperience';
import { InteractiveJourney } from './components/InteractiveJourney';
import { PersonalLetter } from './components/PersonalLetter';
import { PhotoGallery } from './components/PhotoGallery';
import { FinalScene } from './components/FinalScene';

const STORAGE_KEY_SECRETS = 'apex_love_kamee_secrets_v1';

export default function App() {
  const [lang, setLang] = useState<Language>('ar');
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});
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

  const getSecret = (sectionId: 'opening' | 'journey' | 'letter' | 'gallery' | 'finale') => {
    return SECRET_NOTES.find((n) => n.sectionId === sectionId) ?? SECRET_NOTES[0];
  };

  const openingSecret = getSecret('opening');
  const journeySecret = getSecret('journey');
  const letterSecret = getSecret('letter');
  const gallerySecret = getSecret('gallery');
  const finaleSecret = getSecret('finale');

  return (
    <MotionConfig reducedMotion="user">
      <div
        dir={lang === 'ar' ? 'rtl' : 'ltr'}
        className="min-h-screen bg-[#19050b] text-[#fbf7f5] ambient-grain selection:bg-[#e2c178]/30"
      >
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
            onDiscoverSurprise={() => scrollToSection('journey')}
            secretNote={openingSecret}
            isSecretDiscovered={discoveredSecrets.includes(openingSecret.id)}
            isSecretOpen={openSecretId === openingSecret.id}
            onOpenSecret={handleOpenSecret}
            onCloseSecret={() => setOpenSecretId(null)}
          />

          <InteractiveJourney
            lang={lang}
            selectedAnswers={selectedAnswers}
            onSelectAnswer={handleSelectAnswer}
            onContinueToLetter={() => scrollToSection('letter')}
            secretNote={journeySecret}
            isSecretDiscovered={discoveredSecrets.includes(journeySecret.id)}
            isSecretOpen={openSecretId === journeySecret.id}
            onOpenSecret={handleOpenSecret}
            onCloseSecret={() => setOpenSecretId(null)}
          />

          <PersonalLetter
            lang={lang}
            onContinueToGallery={() => scrollToSection('gallery')}
            secretNote={letterSecret}
            isSecretDiscovered={discoveredSecrets.includes(letterSecret.id)}
            isSecretOpen={openSecretId === letterSecret.id}
            onOpenSecret={handleOpenSecret}
            onCloseSecret={() => setOpenSecretId(null)}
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
            discoveredSecrets={discoveredSecrets}
            secretNote={finaleSecret}
            isSecretOpen={openSecretId === finaleSecret.id}
            onOpenSecret={handleOpenSecret}
            onCloseSecret={() => setOpenSecretId(null)}
            onScrollToSection={scrollToSection}
          />
        </main>

        {/* Compact floating audio toggle (strictly <= 44px height to preserve mobile sticky cap) */}
        <button
          type="button"
          onClick={handleToggleMusic}
          aria-label={
            isMusicPlaying ? UI_COPY.music.ariaPause[lang] : UI_COPY.music.ariaPlay[lang]
          }
          title={isMusicPlaying ? UI_COPY.music.pause[lang] : UI_COPY.music.play[lang]}
          className="fixed bottom-4 end-4 z-30 flex h-11 w-11 items-center justify-center rounded-full border border-[#e2c178]/45 bg-[#2e0a16]/90 text-[#e2c178] shadow-xl backdrop-blur-md transition-colors hover:border-[#e2c178] hover:bg-[#3a0d1c] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e2c178]"
        >
          {isMusicPlaying ? (
            <Volume2 className="h-4 w-4" aria-hidden="true" />
          ) : (
            <VolumeX className="h-4 w-4 text-[#f4c7d0]/75" aria-hidden="true" />
          )}
        </button>
      </div>
    </MotionConfig>
  );
}
