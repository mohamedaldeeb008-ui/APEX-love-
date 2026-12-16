import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Upload, Trash2, Plus, Maximize2, X, ChevronLeft, ChevronRight, ArrowLeft, ArrowRight } from 'lucide-react';
import { INITIAL_GALLERY_SLOTS, Language, SecretNote, UI_COPY } from '../shared/betweenUsContent';
import { SecretNoteTrigger } from './SecretNoteTrigger';

interface PhotoItem {
  id: string;
  isMain?: boolean;
  imageUrl?: string;
  captionAr: string;
  captionEn: string;
  placeholderTitleAr: string;
  placeholderTitleEn: string;
  placeholderSubtitleAr: string;
  placeholderSubtitleEn: string;
}

interface PhotoGalleryProps {
  lang: Language;
  onContinueToFinale: () => void;
  secretNote: SecretNote;
  isSecretDiscovered: boolean;
  isSecretOpen: boolean;
  onOpenSecret: (id: string) => void;
  onCloseSecret: () => void;
}

const STORAGE_KEY_GALLERY = 'apex_love_kamee_gallery_v1';
const MAX_GALLERY_FRAMES = 6;

function buildDefaultItems(): PhotoItem[] {
  return INITIAL_GALLERY_SLOTS.map((slot) => ({
    id: slot.id,
    isMain: slot.isMain,
    captionAr: slot.defaultCaption.ar,
    captionEn: slot.defaultCaption.en,
    placeholderTitleAr: slot.placeholderTitle.ar,
    placeholderTitleEn: slot.placeholderTitle.en,
    placeholderSubtitleAr: slot.placeholderSubtitle.ar,
    placeholderSubtitleEn: slot.placeholderSubtitle.en,
  }));
}

async function compressImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 1280;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.84));
      };
      img.onerror = () => reject(new Error('Image load failed'));
      img.src = reader.result as string;
    };
    reader.onerror = () => reject(new Error('File read failed'));
    reader.readAsDataURL(file);
  });
}

const ArchivalPlaceholderArt: React.FC<{ isMain?: boolean; indexLabel: string }> = ({
  isMain,
  indexLabel,
}) => (
  <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[var(--bu-surface)] to-[var(--bu-canvas)] p-6 text-center">
    <svg
      className="pointer-events-none absolute inset-4 h-[calc(100%-2rem)] w-[calc(100%-2rem)] text-[var(--bu-gold)]/25"
      viewBox="0 0 200 150"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <rect x="0.5" y="0.5" width="199" height="149" fill="none" stroke="currentColor" strokeWidth="0.7" />
    </svg>
    <div className="relative z-10 flex flex-col items-center gap-3">
      <div
        className={`flex items-center justify-center rounded-full border border-[var(--bu-gold)]/35 bg-[var(--bu-canvas)]/60 ${
          isMain ? 'h-16 w-16' : 'h-12 w-12'
        }`}
      >
        <span className="font-display text-lg text-[var(--bu-gold)]">{indexLabel}</span>
      </div>
    </div>
  </div>
);

export const PhotoGallery: React.FC<PhotoGalleryProps> = ({
  lang,
  onContinueToFinale,
  secretNote,
  isSecretDiscovered,
  isSecretOpen,
  onOpenSecret,
  onCloseSecret,
}) => {
  const [items, setItems] = useState<PhotoItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_GALLERY);
      if (saved) {
        const parsed = JSON.parse(saved) as PhotoItem[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // ignore storage errors
    }
    return buildDefaultItems();
  });

  const [lightboxId, setLightboxId] = useState<string | null>(null);
  const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_GALLERY, JSON.stringify(items));
    } catch {
      // ignore storage quota overflow
    }
  }, [items]);

  const uploadedPhotos = items.filter((item) => Boolean(item.imageUrl));
  const lightboxIndex = uploadedPhotos.findIndex((p) => p.id === lightboxId);
  const lightboxItem = lightboxIndex >= 0 ? uploadedPhotos[lightboxIndex] : null;

  useEffect(() => {
    if (!lightboxItem) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxId(null);
      if (e.key === 'ArrowRight' && uploadedPhotos.length > 1) {
        const nextIdx = (lightboxIndex + 1) % uploadedPhotos.length;
        setLightboxId(uploadedPhotos[nextIdx].id);
      }
      if (e.key === 'ArrowLeft' && uploadedPhotos.length > 1) {
        const prevIdx = (lightboxIndex - 1 + uploadedPhotos.length) % uploadedPhotos.length;
        setLightboxId(uploadedPhotos[prevIdx].id);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [lightboxItem, lightboxIndex, uploadedPhotos]);

  const handleFileSelected = async (id: string, file?: File) => {
    if (!file) return;
    try {
      const compressedUrl = await compressImageFile(file);
      setItems((prev) =>
        prev.map((item) => (item.id === id ? { ...item, imageUrl: compressedUrl } : item))
      );
    } catch {
      const fallbackUrl = URL.createObjectURL(file);
      setItems((prev) =>
        prev.map((item) => (item.id === id ? { ...item, imageUrl: fallbackUrl } : item))
      );
    }
  };

  const handleRemoveImage = (id: string) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, imageUrl: undefined } : item))
    );
  };

  const handleCaptionChange = (id: string, value: string) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              [lang === 'ar' ? 'captionAr' : 'captionEn']: value,
            }
          : item
      )
    );
  };

  const handleAddExtraFrame = () => {
    if (items.length >= MAX_GALLERY_FRAMES) return;
    const nextNum = items.length;
    const newItem: PhotoItem = {
      id: `gallery-extra-${Date.now()}`,
      captionAr: `الإطار ${nextNum} · لحظة خاصة`,
      captionEn: `Frame ${nextNum} · A quiet memory`,
      placeholderTitleAr: `الذكرى ${nextNum}`,
      placeholderTitleEn: `Moment ${nextNum}`,
      placeholderSubtitleAr: 'أضيفي صورة اختيارية مع تعليق خاص',
      placeholderSubtitleEn: 'Add an optional photograph with your own caption',
    };
    setItems((prev) => [...prev, newItem]);
  };

  const mainItem = items.find((i) => i.isMain) ?? items[0];
  const galleryItems = items.filter((i) => i.id !== mainItem.id);
  const romanNumerals = ['I', 'II', 'III', 'IV', 'V'];
  const ForwardIcon = lang === 'ar' ? ArrowLeft : ArrowRight;

  return (
    <section
      id="gallery"
      className="relative border-b border-[var(--bu-gold)]/15 py-16 sm:py-22"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 sm:mb-12 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-3">
            <p className="text-xs sm:text-sm tracking-wide text-[var(--bu-gold)]">
              {UI_COPY.gallery.sectionKicker[lang]}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-medium text-[var(--bu-cream)] text-balance">
              {UI_COPY.gallery.sectionTitle[lang]}
            </h2>
            <p className="max-w-2xl text-sm sm:text-base leading-relaxed text-[var(--bu-rose)]/85">
              {UI_COPY.gallery.sectionLead[lang]}
            </p>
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

        {/* Optional Main Photograph Frame */}
        <div
          style={{ borderRadius: 'var(--bu-radius)' }}
          className="mb-10 overflow-hidden border border-[var(--bu-gold)]/28 bg-[var(--bu-surface)]/90 shadow-xl"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
            <div className="relative min-h-[250px] sm:min-h-[330px] lg:col-span-7 overflow-hidden bg-[var(--bu-canvas)]">
              {mainItem.imageUrl ? (
                <motion.div
                  key={mainItem.imageUrl}
                  initial={{ opacity: 0.4, scale: 1.02 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.5 }}
                  className="relative h-full w-full"
                >
                  <img
                    src={mainItem.imageUrl}
                    alt={lang === 'ar' ? mainItem.captionAr : mainItem.captionEn}
                    referrerPolicy="no-referrer"
                    className="h-full w-full max-h-[440px] object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => setLightboxId(mainItem.id)}
                    aria-label={lang === 'ar' ? 'تكبير الصورة' : 'Expand photograph'}
                    className="absolute bottom-3 end-3 inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-[var(--bu-gold)]/40 bg-[var(--bu-canvas)]/80 text-[var(--bu-cream)] backdrop-blur-sm hover:border-[var(--bu-gold)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--bu-gold)]"
                  >
                    <Maximize2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </motion.div>
              ) : (
                <ArchivalPlaceholderArt isMain indexLabel="K" />
              )}
            </div>

            <div className="flex flex-col justify-between gap-6 p-6 sm:p-8 lg:col-span-5">
              <div className="space-y-3">
                <p className="text-xs tracking-wide text-[var(--bu-gold)]">
                  {UI_COPY.gallery.optionalTag[lang]}
                </p>
                <h3 className="font-display text-2xl sm:text-3xl font-medium text-[var(--bu-cream)]">
                  {lang === 'ar' ? mainItem.placeholderTitleAr : mainItem.placeholderTitleEn}
                </h3>
                <p className="text-sm leading-relaxed text-[var(--bu-rose)]/80">
                  {lang === 'ar' ? mainItem.placeholderSubtitleAr : mainItem.placeholderSubtitleEn}
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <label htmlFor={`caption-${mainItem.id}`} className="sr-only">
                    {UI_COPY.gallery.captionPlaceholder[lang]}
                  </label>
                  <input
                    id={`caption-${mainItem.id}`}
                    type="text"
                    value={lang === 'ar' ? mainItem.captionAr : mainItem.captionEn}
                    onChange={(e) => handleCaptionChange(mainItem.id, e.target.value)}
                    placeholder={UI_COPY.gallery.captionPlaceholder[lang]}
                    className="w-full rounded-xl border border-[var(--bu-gold)]/20 bg-[var(--bu-canvas)]/70 px-4 py-3 text-sm text-[var(--bu-cream)] placeholder:text-[var(--bu-rose)]/40 focus:border-[var(--bu-gold)]/70 focus:outline-none"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <input
                    ref={(el) => {
                      fileInputRefs.current[mainItem.id] = el;
                    }}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      handleFileSelected(mainItem.id, e.target.files?.[0]);
                      e.target.value = '';
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRefs.current[mainItem.id]?.click()}
                    style={{ borderRadius: 'var(--bu-radius-btn)' }}
                    className="inline-flex min-h-[44px] items-center gap-2 bg-[var(--bu-gold)] px-4 py-2 text-sm font-semibold text-[#2a1412] transition-all hover:brightness-105 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--bu-cream)]"
                  >
                    <Upload className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {mainItem.imageUrl
                        ? UI_COPY.gallery.replacePhoto[lang]
                        : UI_COPY.gallery.uploadMain[lang]}
                    </span>
                  </button>

                  {mainItem.imageUrl && (
                    <button
                      type="button"
                      onClick={() => handleRemoveImage(mainItem.id)}
                      style={{ borderRadius: 'var(--bu-radius-btn)' }}
                      className="inline-flex min-h-[44px] items-center gap-2 border border-[var(--bu-rose)]/25 px-4 py-2 text-sm text-[var(--bu-rose)]/90 transition-colors hover:border-[var(--bu-rose)]/60 hover:text-[var(--bu-cream)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--bu-gold)]"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                      <span>{UI_COPY.gallery.removePhoto[lang]}</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Gallery Frames Grid */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {galleryItems.map((item, idx) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.5, delay: idx * 0.06, ease: [0.16, 1, 0.3, 1] }}
              style={{ borderRadius: 'var(--bu-radius)' }}
              className="flex flex-col justify-between overflow-hidden border border-[var(--bu-gold)]/25 bg-[var(--bu-surface)]/90"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[var(--bu-canvas)]">
                {item.imageUrl ? (
                  <motion.div
                    key={item.imageUrl}
                    initial={{ opacity: 0.3 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.45 }}
                    className="relative h-full w-full"
                  >
                    <img
                      src={item.imageUrl}
                      alt={lang === 'ar' ? item.captionAr : item.captionEn}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover transition-transform duration-500 hover:scale-[1.03]"
                    />
                    <button
                      type="button"
                      onClick={() => setLightboxId(item.id)}
                      aria-label={lang === 'ar' ? 'تكبير الصورة' : 'Expand photograph'}
                      className="absolute bottom-3 end-3 inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-[var(--bu-gold)]/40 bg-[var(--bu-canvas)]/80 text-[var(--bu-cream)] backdrop-blur-sm hover:border-[var(--bu-gold)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--bu-gold)]"
                    >
                      <Maximize2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </motion.div>
                ) : (
                  <ArchivalPlaceholderArt indexLabel={romanNumerals[idx] ?? `${idx + 1}`} />
                )}
              </div>

              <div className="flex flex-1 flex-col justify-between gap-4 p-5">
                <div className="space-y-1.5">
                  <p className="font-display text-lg font-medium text-[var(--bu-cream)]">
                    {lang === 'ar' ? item.placeholderTitleAr : item.placeholderTitleEn}
                  </p>
                  {!item.imageUrl && (
                    <p className="text-xs text-[var(--bu-rose)]/75">
                      {lang === 'ar' ? item.placeholderSubtitleAr : item.placeholderSubtitleEn}
                    </p>
                  )}
                </div>

                <div className="space-y-3">
                  <input
                    type="text"
                    aria-label={UI_COPY.gallery.captionPlaceholder[lang]}
                    value={lang === 'ar' ? item.captionAr : item.captionEn}
                    onChange={(e) => handleCaptionChange(item.id, e.target.value)}
                    placeholder={UI_COPY.gallery.captionPlaceholder[lang]}
                    className="w-full rounded-lg border border-[var(--bu-gold)]/20 bg-[var(--bu-canvas)]/70 px-3 py-2 text-xs sm:text-sm text-[var(--bu-cream)] placeholder:text-[var(--bu-rose)]/40 focus:border-[var(--bu-gold)]/70 focus:outline-none"
                  />

                  <div className="flex items-center gap-2">
                    <input
                      ref={(el) => {
                        fileInputRefs.current[item.id] = el;
                      }}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        handleFileSelected(item.id, e.target.files?.[0]);
                        e.target.value = '';
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRefs.current[item.id]?.click()}
                      style={{ borderRadius: 'var(--bu-radius-btn)' }}
                      className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 border border-[var(--bu-gold)]/35 bg-[var(--bu-canvas)]/55 px-3 py-2 text-xs font-medium text-[var(--bu-gold)] transition-colors hover:border-[var(--bu-gold)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--bu-gold)]"
                    >
                      <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>
                        {item.imageUrl
                          ? UI_COPY.gallery.replacePhoto[lang]
                          : UI_COPY.gallery.uploadFrame[lang]}
                      </span>
                    </button>

                    {item.imageUrl && (
                      <button
                        type="button"
                        onClick={() => handleRemoveImage(item.id)}
                        aria-label={UI_COPY.gallery.removePhoto[lang]}
                        className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-[var(--bu-rose)]/20 text-[var(--bu-rose)]/75 hover:border-[var(--bu-rose)]/50 hover:text-[var(--bu-cream)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--bu-gold)]"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          {items.length < MAX_GALLERY_FRAMES ? (
            <button
              type="button"
              onClick={handleAddExtraFrame}
              style={{ borderRadius: 'var(--bu-radius-btn)' }}
              className="inline-flex min-h-[44px] items-center gap-2 border border-[var(--bu-gold)]/30 bg-[var(--bu-surface)] px-4 py-2.5 text-sm font-medium text-[var(--bu-gold)] transition-colors hover:border-[var(--bu-gold)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--bu-gold)]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>{UI_COPY.gallery.addFrameBtn[lang]}</span>
            </button>
          ) : (
            <div />
          )}

          <button
            type="button"
            onClick={onContinueToFinale}
            style={{ borderRadius: 'var(--bu-radius-btn)' }}
            className="inline-flex min-h-[44px] items-center gap-2 bg-[var(--bu-gold)] px-5 py-2.5 text-sm font-semibold text-[#2a1412] transition-all hover:brightness-105 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--bu-cream)]"
          >
            <span>{UI_COPY.gallery.nextBtn[lang]}</span>
            <ForwardIcon className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {lightboxItem && lightboxItem.imageUrl && (
          <motion.div
            role="dialog"
            aria-modal="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxId(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f0605]/92 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              onClick={(e) => e.stopPropagation()}
              className="relative flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[var(--bu-gold)]/30 bg-[var(--bu-canvas)]"
            >
              <div className="flex items-center justify-between border-b border-[var(--bu-gold)]/15 px-5 py-3">
                <p className="text-sm text-[var(--bu-rose)] truncate">
                  {lang === 'ar' ? lightboxItem.captionAr : lightboxItem.captionEn}
                </p>
                <button
                  type="button"
                  onClick={() => setLightboxId(null)}
                  aria-label={UI_COPY.gallery.lightboxClose[lang]}
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-[var(--bu-cream)] hover:bg-[var(--bu-surface)] cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="relative flex flex-1 items-center justify-center bg-black/40 p-4">
                <img
                  src={lightboxItem.imageUrl}
                  alt={lang === 'ar' ? lightboxItem.captionAr : lightboxItem.captionEn}
                  referrerPolicy="no-referrer"
                  className="max-h-[72vh] w-auto rounded-lg object-contain"
                />
                {uploadedPhotos.length > 1 && (
                  <>
                    <button
                      type="button"
                      aria-label="Previous photograph"
                      onClick={() => {
                        const prevIdx =
                          (lightboxIndex - 1 + uploadedPhotos.length) % uploadedPhotos.length;
                        setLightboxId(uploadedPhotos[prevIdx].id);
                      }}
                      className="absolute start-3 top-1/2 -translate-y-1/2 inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-[var(--bu-gold)]/35 bg-[var(--bu-canvas)]/80 text-[var(--bu-cream)] hover:border-[var(--bu-gold)] cursor-pointer"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      aria-label="Next photograph"
                      onClick={() => {
                        const nextIdx = (lightboxIndex + 1) % uploadedPhotos.length;
                        setLightboxId(uploadedPhotos[nextIdx].id);
                      }}
                      className="absolute end-3 top-1/2 -translate-y-1/2 inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-[var(--bu-gold)]/35 bg-[var(--bu-canvas)]/80 text-[var(--bu-cream)] hover:border-[var(--bu-gold)] cursor-pointer"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  </>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
