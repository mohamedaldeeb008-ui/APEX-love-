import React from 'react';
import { Language, UI_COPY } from '../data/content';

interface TopNavProps {
  lang: Language;
  onToggleLang: () => void;
  onNavigate: (sectionId: string) => void;
}

export const TopNav: React.FC<TopNavProps> = ({ lang, onToggleLang, onNavigate }) => {
  const navItems = [
    { id: 'opening', label: UI_COPY.nav.opening[lang] },
    { id: 'journey', label: UI_COPY.nav.journey[lang] },
    { id: 'letter', label: UI_COPY.nav.letter[lang] },
    { id: 'gallery', label: UI_COPY.nav.gallery[lang] },
    { id: 'finale', label: UI_COPY.nav.finale[lang] },
  ];

  return (
    <header className="sticky top-0 z-40 h-14 border-b border-[#e2c178]/15 bg-[#19050b]/85 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line brand wordmark */}
        <a
          href="#opening"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('opening');
          }}
          className="font-display text-lg sm:text-xl font-semibold tracking-tight text-[#fbf7f5] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e2c178] rounded-sm px-1"
        >
          {UI_COPY.brandTitle[lang]}
        </a>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label={lang === 'ar' ? 'التنقل في الفصول' : 'Chapter navigation'}
          className="hidden md:flex items-center gap-6 text-sm text-[#f4c7d0]/80"
        >
          {navItems.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(item.id);
              }}
              className="whitespace-nowrap shrink-0 py-1.5 border-b border-transparent hover:border-[#e2c178]/60 hover:text-[#fbf7f5] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e2c178] rounded-sm"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Primary action — Language switch */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onToggleLang}
            aria-label={lang === 'ar' ? 'Switch language to English' : 'تبديل اللغة إلى العربية'}
            className="min-h-[44px] min-w-[44px] px-4 py-2 text-xs sm:text-sm font-medium text-[#e2c178] border border-[#e2c178]/35 bg-[#2e0a16]/60 hover:bg-[#3a0d1c] hover:border-[#e2c178]/70 rounded-lg transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e2c178]"
          >
            {UI_COPY.langToggle[lang]}
          </button>
        </div>
      </div>
    </header>
  );
};
