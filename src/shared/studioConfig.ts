export type StudioPresetId =
  | 'cozy-winter-night'
  | 'midnight-romance'
  | 'soft-elegance'
  | 'golden-night'
  | 'dreamy-universe';

export type BackgroundSceneMode =
  | 'winter-snow'
  | 'winter-rain'
  | 'starry-night'
  | 'fireplace-glow'
  | 'minimal-velvet';

export type FontMood = 'editorial-serif' | 'handwritten-warm' | 'modern-soft';
export type QuestionLayoutMode = 'single-card' | 'split-editorial' | 'minimal-centered';
export type ShapeStyle = 'soft-rounded' | 'editorial-sharp' | 'pill-warm';
export type MusicMood = 'warm-piano' | 'music-box' | 'winter-pad';
export type HeroVisualMode = 'winter-window' | 'velvet-seal' | 'candlelight-roses' | 'none';
export type TransitionSpeed = 'calm' | 'normal' | 'snappy';

export interface StudioConfig {
  presetId: StudioPresetId;
  colors: {
    canvasBg: string;
    surfaceBg: string;
    accentGold: string;
    accentAmber: string;
    accentRose: string;
    textPrimary: string;
  };
  backgroundScene: BackgroundSceneMode;
  fontMood: FontMood;
  effects: {
    particlesEnabled: boolean;
    fireplaceGlowEnabled: boolean;
    starsEnabled: boolean;
  };
  questionLayout: QuestionLayoutMode;
  shapeStyle: ShapeStyle;
  music: {
    mood: MusicMood;
    defaultVolume: number; // 0.1 - 0.5
  };
  heroVisual: HeroVisualMode;
  customHeroUrl: string;
  transitionSpeed: TransitionSpeed;
}

export interface StudioPresetDefinition {
  id: StudioPresetId;
  name: { ar: string; en: string };
  description: { ar: string; en: string };
  config: StudioConfig;
}

export const STUDIO_PRESETS: StudioPresetDefinition[] = [
  {
    id: 'cozy-winter-night',
    name: { ar: 'ليلة شتوية دافئة', en: 'Cozy Winter Night' },
    description: {
      ar: 'كاكاو دافئ، وهج مدفأة، ثلج خفيف خلف النافذة، وكريمي دافئ',
      en: 'Warm cocoa, fireplace amber, soft snow outside the window, and warm cream',
    },
    config: {
      presetId: 'cozy-winter-night',
      colors: {
        canvasBg: '#1E1110',
        surfaceBg: '#2C1917',
        accentGold: '#DFC07C',
        accentAmber: '#D98A4E',
        accentRose: '#D8A1A8',
        textPrimary: '#FAF3EA',
      },
      backgroundScene: 'winter-snow',
      fontMood: 'editorial-serif',
      effects: {
        particlesEnabled: true,
        fireplaceGlowEnabled: true,
        starsEnabled: true,
      },
      questionLayout: 'single-card',
      shapeStyle: 'soft-rounded',
      music: {
        mood: 'warm-piano',
        defaultVolume: 0.24,
      },
      heroVisual: 'winter-window',
      customHeroUrl: '',
      transitionSpeed: 'calm',
    },
  },
  {
    id: 'midnight-romance',
    name: { ar: 'رومانسية منتصف الليل', en: 'Midnight Romance' },
    description: {
      ar: 'خمري هادئ وعميق مع لمعان الشموع والوردي المغبر',
      en: 'Muted burgundy depths with candlelight gold and soft dusty rose',
    },
    config: {
      presetId: 'midnight-romance',
      colors: {
        canvasBg: '#19080E',
        surfaceBg: '#281018',
        accentGold: '#E2C178',
        accentAmber: '#CE8157',
        accentRose: '#E0AAB4',
        textPrimary: '#FBF5F2',
      },
      backgroundScene: 'winter-rain',
      fontMood: 'editorial-serif',
      effects: {
        particlesEnabled: true,
        fireplaceGlowEnabled: true,
        starsEnabled: false,
      },
      questionLayout: 'split-editorial',
      shapeStyle: 'soft-rounded',
      music: {
        mood: 'winter-pad',
        defaultVolume: 0.24,
      },
      heroVisual: 'velvet-seal',
      customHeroUrl: '',
      transitionSpeed: 'calm',
    },
  },
  {
    id: 'soft-elegance',
    name: { ar: 'أناقة ناعمة', en: 'Soft Elegance' },
    description: {
      ar: 'بني كاكاو ناعم، وردي دافئ، وتفاصيل تحريرية هادئة',
      en: 'Soft cocoa brown, dusty rose warmth, and calm editorial lines',
    },
    config: {
      presetId: 'soft-elegance',
      colors: {
        canvasBg: '#241817',
        surfaceBg: '#332220',
        accentGold: '#E6CC95',
        accentAmber: '#D4956A',
        accentRose: '#DEB0B6',
        textPrimary: '#FAF3EA',
      },
      backgroundScene: 'fireplace-glow',
      fontMood: 'handwritten-warm',
      effects: {
        particlesEnabled: false,
        fireplaceGlowEnabled: true,
        starsEnabled: true,
      },
      questionLayout: 'minimal-centered',
      shapeStyle: 'pill-warm',
      music: {
        mood: 'music-box',
        defaultVolume: 0.22,
      },
      heroVisual: 'candlelight-roses',
      customHeroUrl: '',
      transitionSpeed: 'normal',
    },
  },
  {
    id: 'golden-night',
    name: { ar: 'ليلة ذهبية', en: 'Golden Night' },
    description: {
      ar: 'أضواء عنبرية دافئة ولمعان ذهبي كالمصابيح الشتوية',
      en: 'Warm amber hearth tones and champagne lantern glow',
    },
    config: {
      presetId: 'golden-night',
      colors: {
        canvasBg: '#1D140E',
        surfaceBg: '#2B1E15',
        accentGold: '#E8C574',
        accentAmber: '#E5964C',
        accentRose: '#DBA9A0',
        textPrimary: '#FCF5EB',
      },
      backgroundScene: 'fireplace-glow',
      fontMood: 'editorial-serif',
      effects: {
        particlesEnabled: true,
        fireplaceGlowEnabled: true,
        starsEnabled: true,
      },
      questionLayout: 'single-card',
      shapeStyle: 'editorial-sharp',
      music: {
        mood: 'warm-piano',
        defaultVolume: 0.26,
      },
      heroVisual: 'winter-window',
      customHeroUrl: '',
      transitionSpeed: 'normal',
    },
  },
  {
    id: 'dreamy-universe',
    name: { ar: 'سماء حالمة', en: 'Dreamy Universe' },
    description: {
      ar: 'ليل شتوي هادئ مليء بالنجوم الخافتة وضوء السكون',
      en: 'Quiet winter night sky beneath soft distant stars and velvet calm',
    },
    config: {
      presetId: 'dreamy-universe',
      colors: {
        canvasBg: '#13111C',
        surfaceBg: '#1F1B2C',
        accentGold: '#E3C88B',
        accentAmber: '#D2986B',
        accentRose: '#D7A3B2',
        textPrimary: '#F8F4F2',
      },
      backgroundScene: 'starry-night',
      fontMood: 'modern-soft',
      effects: {
        particlesEnabled: true,
        fireplaceGlowEnabled: false,
        starsEnabled: true,
      },
      questionLayout: 'minimal-centered',
      shapeStyle: 'soft-rounded',
      music: {
        mood: 'winter-pad',
        defaultVolume: 0.22,
      },
      heroVisual: 'winter-window',
      customHeroUrl: '',
      transitionSpeed: 'calm',
    },
  },
];

export const DEFAULT_STUDIO_CONFIG: StudioConfig = STUDIO_PRESETS[0].config;

export function sanitizeStudioConfig(input: unknown): StudioConfig {
  const base = DEFAULT_STUDIO_CONFIG;
  if (!input || typeof input !== 'object') return base;
  const raw = input as Partial<StudioConfig>;

  const isHex = (v: unknown, fallback: string): string =>
    typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v) ? v : fallback;

  const pickEnum = <T extends string>(v: unknown, allowed: readonly T[], fallback: T): T =>
    typeof v === 'string' && (allowed as readonly string[]).includes(v) ? (v as T) : fallback;

  const customHeroUrl =
    typeof raw.customHeroUrl === 'string' &&
    (raw.customHeroUrl === '' || /^https?:\/\/[^\s"'<>]+$/.test(raw.customHeroUrl))
      ? raw.customHeroUrl.slice(0, 500)
      : '';

  return {
    presetId: pickEnum(
      raw.presetId,
      ['cozy-winter-night', 'midnight-romance', 'soft-elegance', 'golden-night', 'dreamy-universe'],
      base.presetId
    ),
    colors: {
      canvasBg: isHex(raw.colors?.canvasBg, base.colors.canvasBg),
      surfaceBg: isHex(raw.colors?.surfaceBg, base.colors.surfaceBg),
      accentGold: isHex(raw.colors?.accentGold, base.colors.accentGold),
      accentAmber: isHex(raw.colors?.accentAmber, base.colors.accentAmber),
      accentRose: isHex(raw.colors?.accentRose, base.colors.accentRose),
      textPrimary: isHex(raw.colors?.textPrimary, base.colors.textPrimary),
    },
    backgroundScene: pickEnum(
      raw.backgroundScene,
      ['winter-snow', 'winter-rain', 'starry-night', 'fireplace-glow', 'minimal-velvet'],
      base.backgroundScene
    ),
    fontMood: pickEnum(raw.fontMood, ['editorial-serif', 'handwritten-warm', 'modern-soft'], base.fontMood),
    effects: {
      particlesEnabled:
        typeof raw.effects?.particlesEnabled === 'boolean'
          ? raw.effects.particlesEnabled
          : base.effects.particlesEnabled,
      fireplaceGlowEnabled:
        typeof raw.effects?.fireplaceGlowEnabled === 'boolean'
          ? raw.effects.fireplaceGlowEnabled
          : base.effects.fireplaceGlowEnabled,
      starsEnabled:
        typeof raw.effects?.starsEnabled === 'boolean'
          ? raw.effects.starsEnabled
          : base.effects.starsEnabled,
    },
    questionLayout: pickEnum(
      raw.questionLayout,
      ['single-card', 'split-editorial', 'minimal-centered'],
      base.questionLayout
    ),
    shapeStyle: pickEnum(
      raw.shapeStyle,
      ['soft-rounded', 'editorial-sharp', 'pill-warm'],
      base.shapeStyle
    ),
    music: {
      mood: pickEnum(raw.music?.mood, ['warm-piano', 'music-box', 'winter-pad'], base.music.mood),
      defaultVolume:
        typeof raw.music?.defaultVolume === 'number' &&
        raw.music.defaultVolume >= 0.05 &&
        raw.music.defaultVolume <= 0.6
          ? raw.music.defaultVolume
          : base.music.defaultVolume,
    },
    heroVisual: pickEnum(
      raw.heroVisual,
      ['winter-window', 'velvet-seal', 'candlelight-roses', 'none'],
      base.heroVisual
    ),
    customHeroUrl,
    transitionSpeed: pickEnum(raw.transitionSpeed, ['calm', 'normal', 'snappy'], base.transitionSpeed),
  };
}
