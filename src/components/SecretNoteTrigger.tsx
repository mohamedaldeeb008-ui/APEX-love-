import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import { Language, SecretNote, UI_COPY } from '../shared/betweenUsContent';

interface SecretNoteTriggerProps {
  note: SecretNote;
  lang: Language;
  isDiscovered: boolean;
  isOpen: boolean;
  onOpen: (noteId: string) => void;
  onClose: () => void;
  className?: string;
}

const SecretIconSvg: React.FC<{ kind: SecretNote['iconKind']; discovered: boolean }> = ({
  kind,
  discovered,
}) => {
  const strokeColor = discovered ? 'var(--bu-gold)' : 'rgba(223, 192, 124, 0.6)';
  const fillColor = discovered ? 'rgba(223, 192, 124, 0.16)' : 'transparent';

  switch (kind) {
    case 'seal':
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="8.5" stroke={strokeColor} strokeWidth="1.3" fill={fillColor} />
          <path
            d="M12 7.5C13.2 9.5 15 10.6 16.5 12C15 13.4 13.2 14.5 12 16.5C10.8 14.5 9 13.4 7.5 12C9 10.6 10.8 9.5 12 7.5Z"
            stroke={strokeColor}
            strokeWidth="1.2"
          />
        </svg>
      );
    case 'crescent':
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M15.5 4.8A7.5 7.5 0 1 0 19.2 15.8A6 6 0 0 1 15.5 4.8Z"
            stroke={strokeColor}
            strokeWidth="1.3"
            fill={fillColor}
            strokeLinejoin="round"
          />
          <circle cx="16.5" cy="7.5" r="1" fill={strokeColor} />
        </svg>
      );
    case 'quill':
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M19.5 4.5C14.5 5.2 10.5 8.5 8 14L6 18.5L10.5 16.5C16 14 19 10 19.5 4.5Z"
            stroke={strokeColor}
            strokeWidth="1.3"
            fill={fillColor}
            strokeLinejoin="round"
          />
          <path d="M5.5 19L12.5 12" stroke={strokeColor} strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      );
    case 'star':
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M12 3.5L14.1 9.9L20.5 12L14.1 14.1L12 20.5L9.9 14.1L3.5 12L9.9 9.9L12 3.5Z"
            stroke={strokeColor}
            strokeWidth="1.3"
            fill={fillColor}
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'spark':
    default:
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M12 4V20M4 12H20M6.8 6.8L17.2 17.2M17.2 6.8L6.8 17.2"
            stroke={strokeColor}
            strokeWidth="1.25"
            strokeLinecap="round"
          />
          <circle cx="12" cy="12" r="2.2" fill={fillColor} stroke={strokeColor} strokeWidth="1.2" />
        </svg>
      );
  }
};

export const SecretNoteTrigger: React.FC<SecretNoteTriggerProps> = ({
  note,
  lang,
  isDiscovered,
  isOpen,
  onOpen,
  onClose,
  className = '',
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  return (
    <>
      <button
        type="button"
        onClick={() => onOpen(note.id)}
        aria-label={note.label[lang]}
        title={note.label[lang]}
        className={`group inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--bu-gold)] ${
          isDiscovered
            ? 'border-[var(--bu-gold)]/55 bg-[var(--bu-surface)]/90 hover:border-[var(--bu-gold)]'
            : 'border-[var(--bu-gold)]/22 bg-[var(--bu-surface)]/50 hover:border-[var(--bu-gold)]/65'
        } ${className}`}
      >
        <span className="transition-transform duration-200 group-hover:scale-110">
          <SecretIconSvg kind={note.iconKind} discovered={isDiscovered} />
        </span>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby={`secret-title-${note.id}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#120908]/80 px-4 py-6 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.98 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              style={{ borderRadius: 'var(--bu-radius)' }}
              className="relative w-full max-w-lg border border-[var(--bu-gold)]/35 bg-[var(--bu-surface)] p-6 sm:p-8 shadow-2xl"
            >
              <div className="flex items-start justify-between gap-4 border-b border-[var(--bu-gold)]/15 pb-4">
                <div className="space-y-1">
                  <p className="text-xs tracking-wide text-[var(--bu-gold)]">
                    {UI_COPY.secretNotes.forKamee[lang]}
                  </p>
                  <h3
                    id={`secret-title-${note.id}`}
                    className="font-display text-2xl sm:text-3xl font-medium text-[var(--bu-cream)] text-balance"
                  >
                    {note.title[lang]}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label={UI_COPY.secretNotes.close[lang]}
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-[var(--bu-gold)]/20 text-[var(--bu-rose)]/85 hover:border-[var(--bu-gold)]/50 hover:text-[var(--bu-cream)] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--bu-gold)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="py-6">
                <p className="font-display text-xl sm:text-2xl leading-relaxed text-[var(--bu-cream)]">
                  {note.message[lang]}
                </p>
              </div>

              <div className="flex items-center justify-between border-t border-[var(--bu-gold)]/15 pt-4 text-xs text-[var(--bu-rose)]/75">
                <span>{note.whisper[lang]}</span>
                <button
                  type="button"
                  onClick={onClose}
                  className="min-h-[44px] px-4 py-2 text-xs font-medium text-[var(--bu-gold)] hover:text-[var(--bu-cream)] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--bu-gold)] rounded-md"
                >
                  {UI_COPY.secretNotes.close[lang]}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
