import React from 'react';
import { Language, UI_COPY } from '../shared/betweenUsContent';

interface TopNavProps {
  lang: Language;
  onToggleLang: () => void;
  onNavigate: (sectionId: string) => void;
}

export const TopNav: React.FC<TopNavProps> = ({ lang, onToggleLang, onNavigate }) => {
  const navItems = [
    { id: 'opening', label: UI_COPY.nav.opening[lang] },
    { id: 'letter', label: UI_COPY.nav.letter[lang] },
    { id: 'journey', label: UI_COPY.nav.journey[lang] },
    { id: 'heart-space', label: UI_COPY.nav.heart[lang] },
    { id: 'finale', label: UI_COPY.nav.finale[lang] },
  ];

  return (
    <header className="sticky top-0 z-40 h-14 border-b border-[var(--bu-gold)]/15 bg-[var(--bu-canvas)]/85 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line brand wordmark */}
        <a
          href="#opening"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('opening');
          }}
          className="font-display text-lg sm:text-xl font-semibold tracking-tight text-[var(--bu-cream)] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--bu-gold)] rounded-sm px-1"
        >
          {UI_COPY.brandTitle[lang]}
        </a>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label={lang === 'ar' ? 'التنقل في الفصول' : 'Chapter navigation'}
          className="hidden md:flex items-center gap-6 text-sm text-[var(--bu-rose)]/85"
        >
          {navItems.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(item.id);
              }}
              className="whitespace-nowrap shrink-0 py-1.5 border-b border-transparent hover:border-[var(--bu-gold)]/60 hover:text-[var(--bu-cream)] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--bu-gold)] rounded-sm"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Language toggle */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onToggleLang}
            aria-label={lang === 'ar' ? 'Switch language to English' : 'تبديل اللغة إلى العربية'}
            className="min-h-[44px] min-w-[44px] px-4 py-2 text-xs sm:text-sm font-medium text-[var(--bu-gold)] border border-[var(--bu-gold)]/35 bg-[var(--bu-surface)]/75 hover:border-[var(--bu-gold)]/70 rounded-lg transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--bu-gold)]"
          >
            {UI_COPY.langToggle[lang]}
          </button>
        </div>
      </div>
    </header>
  );
};
