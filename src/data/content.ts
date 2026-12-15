export type Language = 'ar' | 'en';

export interface JourneyOption {
  id: string;
  text: Record<Language, string>;
  response: Record<Language, string>;
  toneNote: Record<Language, string>;
}

export interface JourneyQuestion {
  id: string;
  chapterLabel: Record<Language, string>;
  question: Record<Language, string>;
  subtitle: Record<Language, string>;
  options: JourneyOption[];
}

export interface SecretNote {
  id: string;
  sectionId: 'opening' | 'journey' | 'letter' | 'gallery' | 'finale';
  iconKind: 'crescent' | 'star' | 'seal' | 'quill' | 'spark';
  label: Record<Language, string>;
  title: Record<Language, string>;
  message: Record<Language, string>;
  whisper: Record<Language, string>;
}

export interface GallerySlot {
  id: string;
  isMain?: boolean;
  defaultCaption: Record<Language, string>;
  placeholderTitle: Record<Language, string>;
  placeholderSubtitle: Record<Language, string>;
}

export const SITE_ASSETS = {
  velvetSeal: '/src/assets/images/velvet_wax_seal_invitation_1797289586680.jpg',
  candlelightRoses: '/src/assets/images/candlelight_blush_still_life_1797289587466.jpg',
} as const;

export const UI_COPY = {
  brandTitle: {
    ar: 'بيننا شيء جميل',
    en: 'Between Us',
  },
  apexBrand: 'APEX Love',
  nav: {
    opening: { ar: 'البداية', en: 'Opening' },
    journey: { ar: 'الرحلة', en: 'Journey' },
    letter: { ar: 'الرسالة', en: 'Letter' },
    gallery: { ar: 'الصور', en: 'Gallery' },
    finale: { ar: 'النهاية', en: 'Finale' },
  },
  langToggle: {
    ar: 'English',
    en: 'العربية',
  },
  music: {
    play: { ar: 'موسيقى هادئة', en: 'Play Music' },
    pause: { ar: 'إيقاف الموسيقى', en: 'Pause Music' },
    ariaPlay: { ar: 'تشغيل الموسيقى الهادئة', en: 'Play ambient music' },
    ariaPause: { ar: 'إيقاف الموسيقى الهادئة', en: 'Pause ambient music' },
  },
  opening: {
    kicker: {
      ar: 'دعوة خاصة · إلى كامي',
      en: 'A Private Invitation · For Kamee',
    },
    headlineAr: 'كامي، أعتقد أنك تعرفين لماذا أرسلت لك هذا الرابط...',
    headlineEn: 'Kamee, I think you know why I sent you this link...',
    sublineEn: 'Some feelings are too beautiful to stay unspoken.',
    sublineAr: 'بعض المشاعر أجمل من أن تبقى صامتة.',
    ctaBilingual: 'اكتشفي المفاجأة / Discover the surprise',
    openedNote: {
      ar: 'تم فتح الظرف — خذي وقتك في كل خطوة',
      en: 'Sealed opened — take your time with every step',
    },
    cardLabel: {
      ar: 'مختوم بالشمع الذهبي · بيننا',
      en: 'Wax-Sealed Invitation · Between Us',
    },
  },
  journey: {
    sectionKicker: {
      ar: 'الفصل الأول · ثلاثة أسئلة بيننا',
      en: 'Chapter One · Three Quiet Questions',
    },
    sectionTitle: {
      ar: 'لحظة صدق، بلا أي ضغط',
      en: 'A moment of honesty, with no pressure',
    },
    sectionLead: {
      ar: 'اختاري ما تشعرين به بحرية تامة؛ كل إجابة لها مساحتها واحترامها هنا.',
      en: 'Choose whatever feels true to you. Every answer is met with warmth and respect.',
    },
    continueBtn: { ar: 'السؤال التالي', en: 'Continue' },
    toLetterBtn: { ar: 'انتقلي إلى الرسالة', en: 'Open the Letter' },
    prevBtn: { ar: 'السابق', en: 'Previous' },
    stepWord: { ar: 'سؤال', en: 'Question' },
    ofWord: { ar: 'من', en: 'of' },
    reselectHint: {
      ar: 'يمكنكِ تغيير اختياركِ في أي وقت',
      en: 'You may revisit or change your answer anytime',
    },
  },
  letter: {
    sectionKicker: {
      ar: 'الفصل الثاني · رسالة شخصية',
      en: 'Chapter Two · Personal Letter',
    },
    sectionTitle: {
      ar: 'كلمات لم تُكتب على عجل',
      en: 'Words Written Without Rush',
    },
    toKamee: {
      ar: 'عزيزتي كامي،',
      en: 'Dear Kamee,',
    },
    defaultText: {
      ar: 'ربما لم أقل لك كل ما أشعر به، وربما تركت بعض الأشياء بين السطور. لكن هناك شيئاً أريدك أن تعرفيه: وجودك يجعل بعض الأيام أجمل. لا أريد أن أستعجل شيئاً، فقط أردت أن أكون صريحاً معك.',
      en: 'Maybe I have not told you everything I feel, and maybe I left some things between the lines. Yet there is one truth I want you to know: your presence makes certain days brighter. I have no wish to rush anything—I only wanted to be honest with you.',
    },
    defaultSignature: {
      ar: 'بكل صدق ودفء',
      en: 'With quiet honesty',
    },
    editBtn: { ar: 'تعديل نص الرسالة', en: 'Edit Letter' },
    saveBtn: { ar: 'حفظ التعديلات', en: 'Save Changes' },
    cancelBtn: { ar: 'إلغاء', en: 'Cancel' },
    resetBtn: { ar: 'استعادة النص الأصلي', en: 'Restore Original' },
    savedNotice: { ar: 'تم حفظ كلماتكِ محلياً', en: 'Saved on this device' },
    nextSectionBtn: { ar: 'إلى معرض اللحظات', en: 'Continue to Gallery' },
  },
  gallery: {
    sectionKicker: {
      ar: 'الفصل الثالث · مساحات للصور والذكريات',
      en: 'Chapter Three · Moments & Frames',
    },
    sectionTitle: {
      ar: 'إطارات تنتظر لحظاتنا الحقيقية',
      en: 'Frames Held Open for Real Moments',
    },
    sectionLead: {
      ar: 'أضيفي صورة رئيسية اختيارية أو ما يصل إلى أربع صور أخرى مع تعليقات خاصة. لا نضع أي صور مصطنعة هنا.',
      en: 'Add an optional centerpiece photograph or up to four gallery frames with personal captions. No artificial couple images are used here.',
    },
    uploadMain: { ar: 'اختاري الصورة الرئيسية', en: 'Choose Main Photo' },
    uploadFrame: { ar: 'أضيفي صورة', en: 'Add Photograph' },
    replacePhoto: { ar: 'تغيير الصورة', en: 'Replace' },
    removePhoto: { ar: 'إزالة', en: 'Remove' },
    addFrameBtn: { ar: 'إضافة إطار جديد', en: 'Add Another Frame' },
    captionPlaceholder: { ar: 'اكتبي تعليقاً قصيراً لهذه اللحظة...', en: 'Write a quiet caption for this moment...' },
    optionalTag: { ar: 'اختيارية · يمكن الرفع من جهازك', en: 'Optional · Upload from your device' },
    lightboxClose: { ar: 'إغلاق', en: 'Close' },
    nextBtn: { ar: 'إلى المشهد الختامي', en: 'Continue to Finale' },
  },
  finale: {
    kicker: {
      ar: 'المشهد الأخير · بيننا',
      en: 'The Final Scene · Between Us',
    },
    quoteAr: 'لا أعرف ماذا تخبئ لنا الأيام، لكنني أحب فكرة أن نكتشف ذلك معاً.',
    quoteEn: "I don't know what the future holds, but I like the idea of discovering it together.",
    reflectionTitle: {
      ar: 'ما اخترتِه في هذه الرحلة',
      en: 'Your Path Through These Pages',
    },
    noAnswersYet: {
      ar: 'ما زالت الأسئلة الثلاثة مفتوحة متى أردتِ العودة إليها.',
      en: 'The three questions remain open whenever you wish to answer them.',
    },
    secretsSummaryTitle: {
      ar: 'الرسائل المخبأة',
      en: 'Secret Notes Discovered',
    },
    secretsHint: {
      ar: 'ابحثي عن الرموز الذهبية الصغيرة المخبأة في أرجاء الصفحات لتظهر لكِ رسائل خاصة.',
      en: 'Look for the quiet champagne-gold emblems tucked into each chapter to reveal private notes.',
    },
    replayBtn: { ar: 'العودة إلى البداية', en: 'Return to Opening' },
    revisitLetterBtn: { ar: 'قراءة الرسالة مجدداً', en: 'Revisit the Letter' },
  },
  secretNotes: {
    discoveredOf: { ar: 'رسائل مخبأة اكتُشفت', en: 'secret notes discovered' },
    close: { ar: 'إغلاق الرسالة', en: 'Close note' },
    forKamee: { ar: 'رسالة مخبأة · إلى كامي', en: 'Hidden Note · For Kamee' },
  },
  footer: {
    credit: {
      ar: 'APEX Love · تجربة خاصة باسم كامي · بيننا شيء جميل',
      en: 'APEX Love · Crafted privately for Kamee · Between Us',
    },
  },
} as const;

export const JOURNEY_QUESTIONS: JourneyQuestion[] = [
  {
    id: 'q1',
    chapterLabel: {
      ar: '٠١ · البدايات الصامتة',
      en: '01 · Quiet Beginnings',
    },
    question: {
      ar: 'هل كنتِ تلاحظين تلك التلميحات الصغيرة؟',
      en: 'Have you been noticing those little hints?',
    },
    subtitle: {
      ar: 'تلك التفاصيل العابرة التي لم تكن مصادفة تماماً.',
      en: 'Those passing details that were never quite accidental.',
    },
    options: [
      {
        id: 'q1-maybe',
        text: { ar: 'ربما كنت ألاحظها.', en: 'Maybe I was noticing them.' },
        toneNote: { ar: 'ملاحظة هادئة', en: 'A quiet awareness' },
        response: {
          ar: 'يكفيني أنك شعرتِ بوجودها ولو من بعيد؛ بعض الأشياء الجميلة تبدأ كإشارة خفيفة قبل أن تجد كلماتها.',
          en: 'Knowing you caught even a glimpse of them means more than you realize. Some of the finest things begin as a quiet signal before they find their words.',
        },
      },
      {
        id: 'q1-definitely',
        text: { ar: 'بالتأكيد.', en: 'Definitely.' },
        toneNote: { ar: 'وضوح جميل', en: 'Clear recognition' },
        response: {
          ar: 'ابتسمتُ وأنا أقرأ اختياركِ. يبدو أن ما بين السطور كان أوضح مما كنت أظن، وهذا ما يجعل هذه اللحظة أكثر دفئاً.',
          en: 'Reading your answer brings an honest smile. It seems what lived between the lines was clearer than I thought—and that makes this moment even warmer.',
        },
      },
      {
        id: 'q1-unsure',
        text: { ar: 'لست متأكدة.', en: "I'm not sure." },
        toneNote: { ar: 'براءة وهدوء', en: 'Gentle clarity' },
        response: {
          ar: 'لا بأس إطلاقاً؛ أحياناً تكون التلميحات أهدأ من ضجيج الأيام. ولهذا أردت اليوم أن أضعها أمامكِ بوضوح ولطف.',
          en: 'That is completely okay. Sometimes hints are softer than the pace of ordinary days—which is why I wanted to share this clearly and gently today.',
        },
      },
    ],
  },
  {
    id: 'q2',
    chapterLabel: {
      ar: '٠٢ · المساحة التي بيننا',
      en: '02 · What Lives Between Us',
    },
    question: {
      ar: 'هل شعرتِ يوماً أن بيننا شيئاً جميلاً لم نتحدث عنه؟',
      en: 'Have you ever felt there was something beautiful between us left unspoken?',
    },
    subtitle: {
      ar: 'ذاك الانسجام الذي يُفهم من نبرة أو وقفة قصيرة.',
      en: 'That unspoken understanding felt in a pause or a glance.',
    },
    options: [
      {
        id: 'q2-yes',
        text: { ar: 'نعم، شعرت بذلك.', en: 'Yes, I felt that.' },
        toneNote: { ar: 'شعور متبادل', en: 'A shared feeling' },
        response: {
          ar: 'أن يكون الشعور متبادلاً ولو بصمت هو أجمل ما يمكن أن يُقال الآن. لا نحتاج لإثبات شيء، يكفي أننا شعرنا به معاً.',
          en: 'Realizing that a quiet feeling was shared is perhaps the gentlest truth of all. Nothing needs to be forced—knowing we both felt it is enough.',
        },
      },
      {
        id: 'q2-maybe',
        text: { ar: 'ربما.', en: 'Maybe.' },
        toneNote: { ar: 'تأمل رقيق', en: 'Thoughtful pause' },
        response: {
          ar: 'الجميل في كلمة «ربما» أنها تترك الباب مفتوحاً دون عجلة. أقدّر صراحتكِ الهادئة، وأحب أن نسمح للوضوح أن يأتي على مهل.',
          en: 'What is lovely about “maybe” is that it leaves space without pressure. I deeply appreciate your quiet honesty and welcome clarity at its own pace.',
        },
      },
      {
        id: 'q2-more',
        text: { ar: 'أريد أن أعرف أكثر.', en: 'I want to know more.' },
        toneNote: { ar: 'فضول دافئ', en: 'Warm curiosity' },
        response: {
          ar: 'ويسعدني أن أشارككِ كل ما لم أقله بتأنٍ وصدق. في السطور التالية رسالة صغيرة كتبتها لكِ دون أقنعة أو تجميل.',
          en: 'And I would genuinely love to share everything left unsaid, calmly and sincerely. Just ahead is a letter written for you without hesitation.',
        },
      },
    ],
  },
  {
    id: 'q3',
    chapterLabel: {
      ar: '٠٣ · الخطوة القادمة',
      en: '03 · Beyond the Hints',
    },
    question: {
      ar: 'ماذا لو قررنا ألا نترك هذه الحكاية مجرد تلميحات؟',
      en: 'What if we decided not to leave this story as just hints?',
    },
    subtitle: {
      ar: 'خطوتكِ هي التي ترسم إيقاع هذه الحكاية.',
      en: 'Your comfort sets the pace of whatever comes next.',
    },
    options: [
      {
        id: 'q3-see',
        text: { ar: 'لنرَ إلى أين تأخذنا.', en: "Let's see where it takes us." },
        toneNote: { ar: 'بداية متفائلة', en: 'An open horizon' },
        response: {
          ar: 'هذه أجمل إجابة يمكن أن تبدأ بها أي حكاية حقيقية: بلا وعود ثقيلة، فقط خطوة صادقة معاً لنرى أين يزهر الطريق.',
          en: 'That is the most graceful way any real story can begin: no heavy expectations, just an honest willingness to see where the path unfolds.',
        },
      },
      {
        id: 'q3-time',
        text: { ar: 'أعطني بعض الوقت.', en: 'Give me some time.' },
        toneNote: { ar: 'احترام تام لمساحتك', en: 'Full respect for your pace' },
        response: {
          ar: 'ولكِ كل الوقت الذي تحتاجينه، دون أي استعجال. وجودكِ ومشاعركِ أهم عندي من أي إجابة سريعة، وسأظل أحترم مساحتكِ دائماً.',
          en: 'Take all the time you need, with zero rush. Your comfort matters far more to me than a quick answer, and your space will always be respected.',
        },
      },
      {
        id: 'q3-talk',
        text: { ar: 'أريد أن نتحدث أولاً.', en: 'I want us to talk first.' },
        toneNote: { ar: 'حوار صادق', en: 'Open conversation' },
        response: {
          ar: 'فكرة رائعة؛ الحوار الهادئ الصادق هو أجمل بداية لكل شيء جميل. سأكون سعيداً بالاستماع إليكِ متى كنتِ مستعدة.',
          en: 'A thoughtful, unhurried conversation is the finest place to start. Whenever you feel ready, I will be glad to listen and talk openly with you.',
        },
      },
    ],
  },
];

export const SECRET_NOTES: SecretNote[] = [
  {
    id: 'secret-opening',
    sectionId: 'opening',
    iconKind: 'seal',
    label: { ar: 'همسة مخبأة عند الظرف', en: 'Hidden note near invitation' },
    title: { ar: 'قبل أن تفتحي الظرف', en: 'Before You Break the Seal' },
    message: {
      ar: 'كامي، حتى قبل أن تقرئي كلمة واحدة هنا، أردت أن تعلمي أن التفكير فيكِ كان أجمل جزء في صناعة هذه الصفحة.',
      en: 'Kamee, even before a single word was read here, thinking of you was the quietest joy in creating this space.',
    },
    whisper: { ar: 'الرسالة السرية ١ من ٥', en: 'Secret Note 1 of 5' },
  },
  {
    id: 'secret-journey',
    sectionId: 'journey',
    iconKind: 'crescent',
    label: { ar: 'همسة مخبأة عند الأسئلة', en: 'Hidden note in journey' },
    title: { ar: 'بين السؤال والجواب', en: 'Between Question and Answer' },
    message: {
      ar: 'أياً كانت إجاباتكِ اليوم، الشيء الذي لا يتغير هو تقديري لطريقة حضوركِ الهادئة التي تلفت القلب دون أن تحاول.',
      en: 'Whatever your answers are today, what remains unchanged is how effortlessly your quiet presence brightens a room.',
    },
    whisper: { ar: 'الرسالة السرية ٢ من ٥', en: 'Secret Note 2 of 5' },
  },
  {
    id: 'secret-letter',
    sectionId: 'letter',
    iconKind: 'quill',
    label: { ar: 'همسة مخبأة في حاشية الرسالة', en: 'Hidden note in letter margin' },
    title: { ar: 'ملاحظة على الهامش', en: 'A Note in the Margin' },
    message: {
      ar: 'بعض الجمل تُكتب وتُمحى عشر مرات قبل أن تصل، لأننا نخاف أن تبدو أقل جمالاً مما نشعر به فعلاً تجاهكِ.',
      en: 'Some sentences are written and rewritten ten times simply because words rarely feel worthy of how deeply you are appreciated.',
    },
    whisper: { ar: 'الرسالة السرية ٣ من ٥', en: 'Secret Note 3 of 5' },
  },
  {
    id: 'secret-gallery',
    sectionId: 'gallery',
    iconKind: 'star',
    label: { ar: 'همسة مخبأة بين الإطارات', en: 'Hidden note among frames' },
    title: { ar: 'ذاكرة تنتظر صورتها', en: 'A Memory Waiting for Its Frame' },
    message: {
      ar: 'أجمل ما في هذه الإطارات الفارغة أنها لم تمتلئ بالماضي بعد؛ بل تترك مكاناً دافئاً لما قد نعيشه غداً.',
      en: 'The loveliest thing about open frames is that they leave room for real mornings, shared coffee, and unscripted laughter ahead.',
    },
    whisper: { ar: 'الرسالة السرية ٤ من ٥', en: 'Secret Note 4 of 5' },
  },
  {
    id: 'secret-finale',
    sectionId: 'finale',
    iconKind: 'spark',
    label: { ar: 'همسة مخبأة في الختام', en: 'Hidden note in finale' },
    title: { ar: 'خاتمة لا تُغلق الباب', en: 'An Ending That Leaves the Door Open' },
    message: {
      ar: 'شكراً لأنكِ قرأتِ حتى النهاية يا كامي. يكفي أن تعرفي الآن أن هناك من يتمنى لكِ أياماً تشبه لطفكِ دائماً.',
      en: 'Thank you for reading all the way here, Kamee. Simply knowing you smiled—even once—makes every detail worth it.',
    },
    whisper: { ar: 'الرسالة السرية ٥ من ٥', en: 'Secret Note 5 of 5' },
  },
];

export const INITIAL_GALLERY_SLOTS: GallerySlot[] = [
  {
    id: 'main-frame',
    isMain: true,
    defaultCaption: {
      ar: 'الصورة الرئيسية — مساحة للحظة تروي البداية',
      en: 'Centerpiece Photograph — A moment to anchor the story',
    },
    placeholderTitle: {
      ar: 'إطار الصورة الرئيسية',
      en: 'Main Photograph Frame',
    },
    placeholderSubtitle: {
      ar: 'اختيارية · يمكن إضافة صورة خاصة تعبّر عنكما',
      en: 'Optional · Upload a meaningful photograph of your choice',
    },
  },
  {
    id: 'gallery-1',
    defaultCaption: {
      ar: 'الإطار الأول · تفاصيل صغيرة لا تُنسى',
      en: 'Frame I · Small details worth keeping',
    },
    placeholderTitle: {
      ar: 'الذكرى الأولى',
      en: 'First Moment',
    },
    placeholderSubtitle: {
      ar: 'مكان هادئ لصورة دافئة',
      en: 'Reserved for an unscripted memory',
    },
  },
  {
    id: 'gallery-2',
    defaultCaption: {
      ar: 'الإطار الثاني · ضوء مساء جميل',
      en: 'Frame II · Evening light and quiet company',
    },
    placeholderTitle: {
      ar: 'الذكرى الثانية',
      en: 'Second Moment',
    },
    placeholderSubtitle: {
      ar: 'ارفعي صورة أو اتركيها مفتوحة للقادم',
      en: 'Upload an image or hold open for tomorrow',
    },
  },
  {
    id: 'gallery-3',
    defaultCaption: {
      ar: 'الإطار الثالث · حكاية تضحك بين السطور',
      en: 'Frame III · A shared laugh between the lines',
    },
    placeholderTitle: {
      ar: 'الذكرى الثالثة',
      en: 'Third Moment',
    },
    placeholderSubtitle: {
      ar: 'تفاصيل تصنع الفارق',
      en: 'Details that quietly stay with you',
    },
  },
];
