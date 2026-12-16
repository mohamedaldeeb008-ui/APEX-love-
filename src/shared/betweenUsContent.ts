import winterWindowImg from '../assets/images/cozy_winter_night_window_1797337078481.jpg';
import velvetSealImg from '../assets/images/velvet_wax_seal_invitation_1797289586680.jpg';
import candlelightRosesImg from '../assets/images/candlelight_blush_still_life_1797289587466.jpg';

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
  winterWindow: winterWindowImg,
  velvetSeal: velvetSealImg,
  candlelightRoses: candlelightRosesImg,
} as const;

export const UI_COPY = {
  brandTitle: {
    ar: 'بيننا',
    en: 'Between Us',
  },
  tagline: {
    ar: 'قليل من الدفء في ليلة باردة.',
    en: 'A little warmth on a cold night.',
  },
  apexBrand: 'APEX Love',
  nav: {
    opening: { ar: 'البداية', en: 'Opening' },
    letter: { ar: 'الرسالة', en: 'Letter' },
    journey: { ar: 'الأسئلة', en: 'Questions' },
    heart: { ar: 'مساحتكِ', en: 'Your Space' },
    gallery: { ar: 'الذكريات', en: 'Moments' },
    finale: { ar: 'النهاية', en: 'Finale' },
  },
  langToggle: {
    ar: 'English',
    en: 'العربية',
  },
  effects: {
    pause: { ar: 'تهدئة المؤثرات', en: 'Pause Effects' },
    resume: { ar: 'تشغيل المؤثرات', en: 'Enable Effects' },
  },
  music: {
    play: { ar: 'موسيقى هادئة', en: 'Play Music' },
    pause: { ar: 'إيقاف الموسيقى', en: 'Pause Music' },
    ariaPlay: { ar: 'تشغيل الموسيقى الهادئة', en: 'Play ambient music' },
    ariaPause: { ar: 'إيقاف الموسيقى الهادئة', en: 'Pause ambient music' },
  },
  opening: {
    kicker: {
      ar: 'قليل من الدفء في ليلة باردة · إلى كامي',
      en: 'A little warmth on a cold night · For Kamee',
    },
    headlineAr: 'كامي، أعتقد أنك تعرفين لماذا أرسلت لك هذا الرابط...',
    headlineEn: 'Kamee, I think you already know why I sent you this link...',
    gentleNote: {
      ar: 'لا تقلقي، ليس اختباراً... فقط شيء صغير أردت مشاركته معك.',
      en: "Don't worry, it's not a test... just a little something I wanted to share with you.",
    },
    cta: {
      ar: 'لنبدأ؟',
      en: 'Shall we?',
    },
    openedNote: {
      ar: 'خذي راحتك في كل خطوة… كوب شوكولاتة دافئ في الجو.',
      en: 'Take your time with every step… cozy winter pace.',
    },
    cardLabel: {
      ar: 'ليلة شتوية دافئة · بيننا',
      en: 'Cozy Winter Night · Between Us',
    },
  },
  letter: {
    sectionKicker: {
      ar: 'رسالة هادئة · بخط قريب من القلب',
      en: 'A Quiet Note · Handwritten Pace',
    },
    sectionTitle: {
      ar: 'بضع كلمات في هذه الليلة',
      en: 'A Few Honest Words Tonight',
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
    replayReveal: { ar: 'إعادة عرض الكلمات بهدوء', en: 'Replay calm reveal' },
    editBtn: { ar: 'تعديل نص الرسالة', en: 'Edit Letter' },
    saveBtn: { ar: 'حفظ التعديلات', en: 'Save Changes' },
    cancelBtn: { ar: 'إلغاء', en: 'Cancel' },
    resetBtn: { ar: 'استعادة النص الأصلي', en: 'Restore Original' },
    savedNotice: { ar: 'تم حفظ كلماتكِ محلياً', en: 'Saved on this device' },
    nextSectionBtn: { ar: 'لننتقل إلى الأسئلة', en: 'Continue to Questions' },
  },
  journey: {
    sectionKicker: {
      ar: 'أحد عشر سؤالاً عفوياً',
      en: 'Eleven Lighthearted Questions',
    },
    sectionTitle: {
      ar: 'قليل من الفضول، والضحك، والدفء',
      en: 'A Little Curiosity, Laughter, and Warmth',
    },
    sectionLead: {
      ar: 'اختاري ما يضحكك أو يعبّر عنك، أو تخطّي أي سؤال بكل أريحية — لا توجد إجابة صحيحة أو خاطئة هنا.',
      en: 'Pick whatever makes you smile or feels true, or skip any question freely—there are no wrong answers here.',
    },
    continueBtn: { ar: 'السؤال التالي', en: 'Next Question' },
    skipBtn: { ar: 'تخطي السؤال', en: 'Skip Question' },
    toHeartBtn: { ar: 'إلى مساحة قلبك', en: 'Continue to Your Space' },
    prevBtn: { ar: 'السابق', en: 'Previous' },
    stepWord: { ar: 'سؤال', en: 'Question' },
    skippedTag: { ar: 'تم التخطي بلطف', en: 'Gently skipped' },
    reselectHint: {
      ar: 'يمكنكِ التغيير أو التخطي في أي وقت',
      en: 'Feel free to change or skip anytime',
    },
  },
  heartSpace: {
    kicker: {
      ar: 'مساحة اختيارية من القلب',
      en: 'A little space for your heart',
    },
    title: {
      ar: 'والآن، أريد أن أسمع منكِ أنتِ...',
      en: 'A little space for your heart',
    },
    subtitle: {
      ar: 'اكتبي لي شيئاً من قلبك، حتى لو كان مجرد كلمة أو فكرة لم تقوليها من قبل.',
      en: "Write something from your heart, even if it's just a single word or a thought you haven't shared before.",
    },
    placeholder: {
      ar: 'اكتبي ما تريدين قوله هنا...',
      en: 'Write whatever you want to say here...',
    },
    optionalHint: {
      ar: 'الكتابة هنا اختيارية تماماً — لا يوجد مؤقت أو حد زمني أو أي ضغط.',
      en: 'Writing here is completely optional — no timer, no deadline, no pressure.',
    },
    continueBtn: { ar: 'إلى اللحظات والختام', en: 'Continue to Moments & Finale' },
  },
  gallery: {
    sectionKicker: {
      ar: 'مساحات للذكريات الاختيارية',
      en: 'Optional Memory Frames',
    },
    sectionTitle: {
      ar: 'إطارات تنتظر لحظاتنا الحقيقية',
      en: 'Frames Held Open for Real Moments',
    },
    sectionLead: {
      ar: 'أضيفي صورة رئيسية اختيارية أو صوراً خاصة بتعليقاتكِ؛ هذه المساحة مفتوحة لذكريات حقيقية فقط.',
      en: 'Add an optional centerpiece photograph or personal frames with captions—kept clean for real memories only.',
    },
    uploadMain: { ar: 'اختاري الصورة الرئيسية', en: 'Choose Main Photo' },
    uploadFrame: { ar: 'أضيفي صورة', en: 'Add Photograph' },
    replacePhoto: { ar: 'تغيير الصورة', en: 'Replace' },
    removePhoto: { ar: 'إزالة', en: 'Remove' },
    addFrameBtn: { ar: 'إضافة إطار جديد', en: 'Add Another Frame' },
    captionPlaceholder: { ar: 'اكتبي تعليقاً قصيراً لهذه اللحظة...', en: 'Write a quiet caption for this moment...' },
    optionalTag: { ar: 'اختيارية · من جهازك', en: 'Optional · From your device' },
    lightboxClose: { ar: 'إغلاق', en: 'Close' },
    nextBtn: { ar: 'إلى ختام الليلة', en: 'Continue to Finale' },
  },
  finale: {
    kicker: {
      ar: 'ختام هادئ · بيننا',
      en: 'A Calm Closing · Between Us',
    },
    quoteAr: 'لا أعرف ماذا تخبئ لنا الأيام، لكنني أحب فكرة أن نكتشف ذلك معاً.',
    quoteEn: "I don't know what the future holds, but I like the idea of discovering it together.",
    smileAr: 'أتمنى أن تكون هذه الليلة قد جعلتك تبتسمين قليلاً.',
    smileEn: 'Hope this little moment made you smile.',
    submitCardTitle: {
      ar: 'مشاركة إجاباتكِ مع صاحب الموقع',
      en: 'Share Your Answers',
    },
    consentQuestion: {
      ar: 'هل توافقين على إرسال إجاباتك إلى صاحب هذا الموقع؟ ستتم مشاركة اختياراتك ورسالتك المكتوبة معه عبر البريد الإلكتروني.',
      en: 'Do you agree to share your answers with the owner of this website? Your selected answers and written message will be sent to them by email.',
    },
    submitNotice: {
      ar: 'لن يتم إرسال أو حفظ أي شيء تلقائياً. القرار لكِ بالكامل في هذه اللحظة.',
      en: 'Nothing is sent or saved automatically. The choice is completely yours.',
    },
    declineBtn: { ar: 'لا، شكراً', en: 'No, thank you' },
    steadyDeclineBtn: {
      ar: 'رفض مباشر وثابت (لن يُرسل أو يُحفظ أي شيء)',
      en: 'Decline directly without moving (nothing will be sent)',
    },
    dodgeWhisper1: {
      ar: 'تحاولين الرفض بهذه السرعة؟ 😊',
      en: 'Leaving so soon? 😊',
    },
    dodgeWhisper2: {
      ar: 'محاولة لطيفة… اضغطي مرة أخرى وسأبقى ثابتاً وأحترم قراركِ فوراً.',
      en: "Okay, one more try and I'll stay right here—promise.",
    },
    acceptBtn: { ar: 'نعم، أرسلي', en: 'Yes, send' },
    sendingBtn: { ar: 'جاري الإرسال عبر البريد...', en: 'Sending email...' },
    retryBtn: { ar: 'إعادة المحاولة', en: 'Try again' },
    sentSuccessTitle: {
      ar: 'تم إرسال إجاباتكِ بنجاح عبر البريد الإلكتروني.',
      en: 'Your answers have been sent by email.',
    },
    sentSuccessDetail: {
      ar: 'وصلت اختياراتكِ ورسالتكِ المكتوبة بأمان إلى صاحب الموقع. شكراً لصراحتكِ ووقتكِ الدافئ.',
      en: 'Your selected answers and written message were safely delivered to the website owner. Thank you for sharing tonight.',
    },
    declinedTitle: {
      ar: 'كل الاحترام لاختياركِ يا كامي.',
      en: 'Your choice is completely respected, Kamee.',
    },
    declinedDetail: {
      ar: 'لم يتم إرسال أي إجابة ولم يتم حفظ أي شيء. أتمنى فقط أن تكون هذه الدقائق الهادئة قد رسمت ابتسامة دافئة على وجهكِ.',
      en: 'Nothing was sent or saved anywhere. I simply hope this quiet little evening brought a warm smile to your face.',
    },
    sentErrorFallback: {
      ar: 'تعذر إرسال البريد حالياً. لم يتم حفظ أي إرسال—يمكنكِ المحاولة مجدداً.',
      en: 'Could not send your answers right now. Nothing was lost—please try again.',
    },
    nothingSelectedNotice: {
      ar: 'اختاري إجابة واحدة على الأقل أو اكتبي كلمة في مساحتكِ لتفعيل الإرسال.',
      en: 'Select at least one answer or write a short note in your space before sending.',
    },
    reflectionTitle: {
      ar: 'ملخص رحلتكِ حتى الآن',
      en: 'Your Choices So Far',
    },
    noAnswersYet: {
      ar: 'ما زالت الأسئلة مفتوحة متى أردتِ العودة إليها.',
      en: 'The questions remain open whenever you wish to revisit them.',
    },
    secretsSummaryTitle: {
      ar: 'الرسائل المخبأة',
      en: 'Secret Notes Discovered',
    },
    secretsHint: {
      ar: 'ابحثي عن الرموز الذهبية الصغيرة في زوايا الفصول لتظهر لكِ همسات خاصة.',
      en: 'Look for the quiet champagne-gold emblems tucked into the chapters to reveal hidden notes.',
    },
    replayBtn: { ar: 'العودة إلى البداية', en: 'Return to Opening' },
    revisitLetterBtn: { ar: 'قراءة الرسالة مجدداً', en: 'Revisit the Letter' },
  },
  secretNotes: {
    discoveredOf: { ar: 'رسائل مخبأة اكتُشفت', en: 'secret notes discovered' },
    close: { ar: 'إغلاق الرسالة', en: 'Close note' },
    forKamee: { ar: 'همسة مخبأة · إلى كامي', en: 'Hidden Note · For Kamee' },
  },
  owner: {
    footerTrigger: { ar: 'مساحة المالك', en: 'Owner Space' },
  },
  footer: {
    credit: {
      ar: 'APEX Love · Between Us · قليل من الدفء في ليلة باردة',
      en: 'APEX Love · Between Us · A little warmth on a cold night',
    },
  },
} as const;

export const JOURNEY_QUESTIONS: JourneyQuestion[] = [
  // Q1 - Preserved verbatim
  {
    id: 'q1',
    chapterLabel: {
      ar: '٠١ · فضول هادئ',
      en: '01 · Gentle Curiosity',
    },
    question: {
      ar: 'هل كنتِ تلاحظين تلك التلميحات الصغيرة؟',
      en: 'Have you been noticing those little hints?',
    },
    subtitle: {
      ar: 'تلك التفاصيل الخفيفة التي لم تكن مصادفة تماماً.',
      en: 'Those subtle little details that were never quite accidental.',
    },
    options: [
      {
        id: 'q1-maybe',
        text: { ar: 'ربما كنت ألاحظها.', en: 'Maybe I was noticing them.' },
        toneNote: { ar: 'ابتسامة هادئة', en: 'A quiet smile' },
        response: {
          ar: 'يكفيني أنك شعرتِ بوجودها ولو من بعيد؛ بعض الأشياء الجميلة تبدأ كإشارة خفيفة قبل أن تجد كلماتها.',
          en: 'Knowing you noticed even a glimpse of them is enough—some warm things start as a quiet signal before finding words.',
        },
      },
      {
        id: 'q1-definitely',
        text: { ar: 'بالتأكيد.', en: 'Definitely.' },
        toneNote: { ar: 'نظرة ذكية', en: 'Sharp eyes' },
        response: {
          ar: 'ابتسمتُ وأنا أقرأ اختياركِ. يبدو أنكِ كنتِ منتبهة أكثر مما تظاهرتِ به!',
          en: 'That made me smile. It looks like you caught on even more than you let on!',
        },
      },
      {
        id: 'q1-unsure',
        text: { ar: 'لست متأكدة.', en: "I'm not sure." },
        toneNote: { ar: 'لا بأس أبداً', en: 'Totally okay' },
        response: {
          ar: 'لا بأس إطلاقاً؛ أحياناً تكون التلميحات أهدأ من ضجيج الأيام. ولهذا أحببت أن أضعها هنا بلطف.',
          en: 'Not a problem at all—sometimes hints get quiet beneath busy days, which is why sharing this softly felt nice.',
        },
      },
    ],
  },
  // Q2 - Preserved verbatim
  {
    id: 'q2',
    chapterLabel: {
      ar: '٠٢ · ما بين السطور',
      en: '02 · Between the Lines',
    },
    question: {
      ar: 'هل شعرتِ يوماً أن بيننا شيئاً جميلاً لم نتحدث عنه؟',
      en: 'Have you ever felt there was something beautiful between us left unspoken?',
    },
    subtitle: {
      ar: 'ذاك الانسجام الخفيف الذي نلمحه في الحديث.',
      en: 'That easy warmth that sometimes shows up in small pauses.',
    },
    options: [
      {
        id: 'q2-yes',
        text: { ar: 'نعم، شعرت بذلك.', en: 'Yes, I felt that.' },
        toneNote: { ar: 'شعور متبادل', en: 'A shared warmth' },
        response: {
          ar: 'أن يكون الشعور متبادلاً ولو بصمت هو أجمل ما يمكن أن يُقال الآن. لا نحتاج لإثبات شيء، يكفي هذا الدفء.',
          en: 'Realizing that quiet feeling was shared is honestly lovely. Nothing needs rushing—this warmth is enough.',
        },
      },
      {
        id: 'q2-maybe',
        text: { ar: 'ربما.', en: 'Maybe.' },
        toneNote: { ar: 'فضول لطيف', en: 'Gentle curiosity' },
        response: {
          ar: 'الجميل في كلمة «ربما» أنها تترك الباب مفتوحاً دون عجلة. أقدّر صراحتكِ الهادئة جداً.',
          en: 'What is sweet about “maybe” is that it leaves space with zero rush. I really appreciate your calm honesty.',
        },
      },
      {
        id: 'q2-more',
        text: { ar: 'أريد أن أعرف أكثر.', en: 'I want to know more.' },
        toneNote: { ar: 'باب مفتوح', en: 'An open door' },
        response: {
          ar: 'ويسعدني أن أشارككِ كل ما لدي بهدوء وعفوية—وهذه الليلة الصغيرة ما هي إلا البداية.',
          en: 'And I would genuinely enjoy sharing more with you calmly and naturally—starting with this cozy little evening.',
        },
      },
    ],
  },
  // Q3 - Preserved verbatim
  {
    id: 'q3',
    chapterLabel: {
      ar: '٠٣ · الخطوة الهادئة',
      en: '03 · Beyond Hints',
    },
    question: {
      ar: 'ماذا لو قررنا ألا نترك هذه الحكاية مجرد تلميحات؟',
      en: 'What if we decided not to leave this story as just hints?',
    },
    subtitle: {
      ar: 'إيقاعكِ وراحتكِ هما الأهم دائماً.',
      en: 'Your comfort always sets the pace.',
    },
    options: [
      {
        id: 'q3-see',
        text: { ar: 'لنرَ إلى أين تأخذنا.', en: "Let's see where it takes us." },
        toneNote: { ar: 'بداية لطيفة', en: 'An open horizon' },
        response: {
          ar: 'أجمل إجابة ممكنة: بلا وعود ثقيلة، فقط خطوة بسيطة نرى معها إلى أين يبتسم لنا الطريق.',
          en: 'The best kind of answer: no heavy expectations, just an easy willingness to see where things naturally go.',
        },
      },
      {
        id: 'q3-time',
        text: { ar: 'أعطني بعض الوقت.', en: 'Give me some time.' },
        toneNote: { ar: 'كل المساحة لكِ', en: 'All the space you want' },
        response: {
          ar: 'ولكِ كل الوقت الذي تحبينه، دون أي استعجال. راحتكِ عندي أهم من أي شيء آخر.',
          en: 'Take all the time you want, with zero rush. Your comfort matters far more to me than anything else.',
        },
      },
      {
        id: 'q3-talk',
        text: { ar: 'أريد أن نتحدث أولاً.', en: 'I want us to talk first.' },
        toneNote: { ar: 'حديث صادق', en: 'An honest chat' },
        response: {
          ar: 'فكرة جميلة جداً؛ فالكلام البسيط الصادق مع كوب قهوة دافئ هو أفضل بداية لأي شيء.',
          en: 'A wonderful idea—a relaxed, honest conversation over something warm to drink is the best place to start.',
        },
      },
    ],
  },
  // Q4
  {
    id: 'q4',
    chapterLabel: {
      ar: '٠٤ · رسائل الصباح',
      en: '04 · Morning Messages',
    },
    question: {
      ar: 'لو وجدتِ رسالة مني في هاتفك عند الاستيقاظ، ماذا تتمنين أن تكون؟',
      en: 'If you woke up to a text from me on your phone, what would you hope it says?',
    },
    subtitle: {
      ar: 'شيء بسيط يغيّر مزاج الصباح كله.',
      en: 'Just a small message to set the tone for the day.',
    },
    options: [
      {
        id: 'q4-morning',
        text: { ar: 'صباح الخير يا أجمل صدفة.', en: 'Good morning, sweetest coincidence.' },
        toneNote: { ar: 'صباح لطيف', en: 'A soft morning' },
        response: {
          ar: 'اختيار دافئ جداً! سأتذكر هذه الجملة جيداً في المرة القادمة التي أسبقكِ فيها للاستيقاظ.',
          en: 'Warm choice! I will definitely remember that line the next time I wake up before you.',
        },
      },
      {
        id: 'q4-thinking',
        text: { ar: 'كنت أفكر فيك.', en: 'I was thinking of you.' },
        toneNote: { ar: 'بسيطة وصادقة', en: 'Simple and sincere' },
        response: {
          ar: 'أحياناً أربع كلمات صادقة تختصر يوماً كاملاً وتترك ابتسامة لا تُنسى.',
          en: 'Sometimes four honest words say everything and linger as a quiet smile all morning.',
        },
      },
      {
        id: 'q4-brighter',
        text: { ar: 'هل تعرفين أنك تجعلين يومي أجمل؟', en: 'Do you know you make my day brighter?' },
        toneNote: { ar: 'جرعة دفء', en: 'A dose of warmth' },
        response: {
          ar: 'والحقيقة أنها ليست مجاملة أصلاً… بعض الأشخاص حضورهم وحده يكفي ليعدّل مزاج اليوم.',
          en: 'And honestly, it would not even be an exaggeration—some people brighten a day just by being around.',
        },
      },
      {
        id: 'q4-see-today',
        text: { ar: 'أريد أن أراك اليوم.', en: 'I want to see you today.' },
        toneNote: { ar: 'مباشرة ولطيفة', en: 'Direct and sweet' },
        response: {
          ar: 'جريئة ومباشرة! تعجبني الفكرة… متى ما كان جدولكِ يسمح بموعد قهوة سريع.',
          en: 'Clear and direct! I love that energy whenever your schedule has room for a warm coffee.',
        },
      },
    ],
  },
  // Q5
  {
    id: 'q5',
    chapterLabel: {
      ar: '٠٥ · خروج عفوي',
      en: '05 · A Spontaneous Outing',
    },
    question: {
      ar: 'لو خرجنا في موعد عفوي، ماذا تختارين؟',
      en: 'If we went out spontaneously, what would you pick?',
    },
    subtitle: {
      ar: 'بلا خطط معقدة ولا رسميات.',
      en: 'No rigid plans and zero formality.',
    },
    options: [
      {
        id: 'q5-coffee',
        text: { ar: 'قهوة وحديث طويل.', en: 'Coffee and a long conversation.' },
        toneNote: { ar: 'كلاسيكية دافئة', en: 'Cozy classic' },
        response: {
          ar: 'الشتاء، كوب ساخن، وحديث يمتد دون أن ننتبه للوقت… لا يوجد أجمل من هذه البساطة.',
          en: 'Winter air, warm mugs, and a conversation where neither of us checks the clock—nothing beats that.',
        },
      },
      {
        id: 'q5-walk',
        text: { ar: 'نتمشى ونضيع في الشوارع.', en: 'Walk around and get lost in the streets.' },
        toneNote: { ar: 'روح عفوية', en: 'Wandering spirit' },
        response: {
          ar: 'المشي بلا وجهة محددة هو أفضل طريقة لاكتشاف الشوارع الجديدة… والضحك على أبسط الأشياء.',
          en: 'Walking with no destination is the easiest way to discover new corners—and laugh over the smallest things.',
        },
      },
      {
        id: 'q5-adventure',
        text: { ar: 'مغامرة غير مخطط لها.', en: 'An unplanned adventure.' },
        toneNote: { ar: 'مفاجأة ممتعة', en: 'Playful spark' },
        response: {
          ar: 'إذاً لنأخذ المفاتيح، نختار طريقاً عشوائياً، ونترك الصدفة ترتّب لنا بقية المساء!',
          en: 'Then let us pick a random turn and let coincidence plan the rest of the evening!',
        },
      },
      {
        id: 'q5-company',
        text: { ar: 'أي مكان، المهم الرفقة.', en: 'Anywhere—the company is what matters.' },
        toneNote: { ar: 'إجابة تسرق الابتسامة', en: 'Heartwarming answer' },
        response: {
          ar: 'هذا أصدق ما يمكن أن يُقال… حين تكون الرفقة مريحة، أي مكان عادي يصبح ذكرى جميلة.',
          en: 'That might be the sweetest answer of all—with good company, even an ordinary spot feels special.',
        },
      },
    ],
  },
  // Q6
  {
    id: 'q6',
    chapterLabel: {
      ar: '٠٦ · لحظة ضحك',
      en: '06 · A Shared Laugh',
    },
    question: {
      ar: 'من تتوقعين أن يضحك أولاً عندما نحاول أن نكون جادّين؟',
      en: 'Who do you think would laugh first if we tried to keep a serious face?',
    },
    subtitle: {
      ar: 'اعترفي بصراحة!',
      en: 'Be completely honest!',
    },
    options: [
      {
        id: 'q6-me',
        text: { ar: 'أنا طبعاً.', en: 'Me, obviously.' },
        toneNote: { ar: 'اعتراف مرح', en: 'Playful confession' },
        response: {
          ar: 'كنت أشك في ذلك! وصدقيني ضحكتكِ هي أسرع عدوى جميلة يمكن أن تخرب أي لحظة جدية.',
          en: 'I suspected as much! Honestly, once you start laughing, keeping a straight face is impossible.',
        },
      },
      {
        id: 'q6-you',
        text: { ar: 'أنت بالتأكيد.', en: 'You, definitely.' },
        toneNote: { ar: 'اتهام لطيف', en: 'Fair accusation' },
        response: {
          ar: 'حسناً، أعترف… يكفي أن تنظري إليّ بنظرة «لا تضحك» وسأفشل في نفس الثانية!',
          en: 'Guilty as charged—all it takes is one “don’t laugh” glance from you and I would lose immediately!',
        },
      },
      {
        id: 'q6-both',
        text: { ar: 'سنضحك معاً.', en: "We'll laugh at the exact same time." },
        toneNote: { ar: 'توقيت مثالي', en: 'Perfect timing' },
        response: {
          ar: 'أفضل سيناريو ممكن! ثلاث ثوانٍ من التحديق الجاد ثم انفجار ضحك مشترك.',
          en: 'Best-case scenario: three seconds of serious eye contact, then breaking into laughter together.',
        },
      },
      {
        id: 'q6-never',
        text: { ar: 'لن نصل أصلاً إلى مرحلة الجدية!', en: "We'll never even make it to being serious!" },
        toneNote: { ar: 'خفة دم حقيقية', en: 'Pure joy' },
        response: {
          ar: 'وهذه ميزة وليست عيباً أبداً—الأجمل دائماً أن نكون على طبيعتنا ونضحك بسهولة.',
          en: 'And honestly that is a superpower—the best moments are where we do not even have to try to be serious.',
        },
      },
    ],
  },
  // Q7
  {
    id: 'q7',
    chapterLabel: {
      ar: '٠٧ · اختبار الصبر',
      en: '07 · The Patience Test',
    },
    question: {
      ar: 'لو أخبرتك أن لدي مفاجأة لك، هل ستصبرين؟',
      en: 'If I told you I had a surprise for you, could you actually be patient?',
    },
    subtitle: {
      ar: 'تخيّلي أنني أبتسم الآن وأقول «انتظري للغد».',
      en: 'Imagine me smiling and saying “you have to wait until tomorrow.”',
    },
    options: [
      {
        id: 'q7-impossible',
        text: { ar: 'مستحيل، أريد أن أعرف الآن!', en: 'Impossible, I want to know right now!' },
        toneNote: { ar: 'فضول لطيف لا يُقاوم', en: 'Zero patience, maximum charm' },
        response: {
          ar: 'هاها، كنت متأكداً! في المرة القادمة لن أخبركِ أن هناك مفاجأة إلا وأنا أمامكِ مباشرة.',
          en: 'Haha, I knew it! Next time I will only mention a surprise when it is right in front of you.',
        },
      },
      {
        id: 'q7-try',
        text: { ar: 'سأحاول… لكن لا أعدك.', en: "I'll try… though no promises." },
        toneNote: { ar: 'صراحة ذكية', en: 'Honest negotiator' },
        response: {
          ar: 'هذه تعني أنني سأتلقى ثلاثة أسئلة وتلميحين خلال عشر دقائق، أليس كذلك؟',
          en: 'Translation: I should expect three follow-up questions and two guesses within ten minutes, right?',
        },
      },
      {
        id: 'q7-love',
        text: { ar: 'أحب المفاجآت.', en: 'I love surprises.' },
        toneNote: { ar: 'حماس دافئ', en: 'Warm excitement' },
        response: {
          ar: 'معلومة مهمة تم تسجيلها بنجاح! يبدو أن المفاجآت الصغيرة القادمة ستكون ممتعة جداً.',
          en: 'Noted with enthusiasm! That makes planning little surprises ahead even more fun.',
        },
      },
      {
        id: 'q7-depends',
        text: { ar: 'يعتمد على من يقدمها.', en: "Depends on who's giving it." },
        toneNote: { ar: 'إجابة دبلوماسية مشاكسة', en: 'Clever teasing' },
        response: {
          ar: 'رد دبلوماسي جميل… يبدو أنني سأحتاج إلى إثبات أن مفاجآتي تستحق الانتظار!',
          en: 'Ooh, a clever answer… looks like I will have to prove my surprises are worth the wait!',
        },
      },
    ],
  },
  // Q8
  {
    id: 'q8',
    chapterLabel: {
      ar: '٠٨ · لعبة الألقاب',
      en: '08 · The Nickname Game',
    },
    question: {
      ar: 'لو كان بإمكانك اختيار لقب لي، ماذا تختارين؟',
      en: 'If you could pick a nickname for me, which one would it be?',
    },
    subtitle: {
      ar: 'اختاري بحرية—أعدك ألا أعترض.',
      en: 'Choose freely—I promise not to object.',
    },
    options: [
      {
        id: 'q8-smile',
        text: { ar: 'صاحب الابتسامة.', en: 'The one with the smile.' },
        toneNote: { ar: 'لقب دافئ', en: 'A warm title' },
        response: {
          ar: 'أجمل لقب يمكن أن يحصل عليه أحد… خصوصاً إذا كنتِ أنتِ سبب الابتسامة.',
          en: 'Probably the kindest nickname anyone could get—especially when you are often the reason behind it.',
        },
      },
      {
        id: 'q8-troublemaker',
        text: { ar: 'المشاغب.', en: 'The troublemaker.' },
        toneNote: { ar: 'مشاكسة خفيفة', en: 'Light teasing' },
        response: {
          ar: 'سأعتبرها مجاملة! المشاكسة الخفيفة هي الملح الذي يجعل الحوار ممتعاً دائماً.',
          en: 'I will take that as a compliment! A little playful mischief always keeps conversations lively.',
        },
      },
      {
        id: 'q8-mysterious',
        text: { ar: 'الشخص الغامض.', en: 'The mysterious one.' },
        toneNote: { ar: 'لمسة غموض', en: 'Touch of mystery' },
        response: {
          ar: 'قليل من الغموض جميل… لكن أمامكِ يبدو أن أوراقي تنكشف بسهولة!',
          en: 'A touch of mystery is nice—though around you I seem to give myself away pretty quickly!',
        },
      },
      {
        id: 'q8-invent',
        text: { ar: 'سأخترع لك لقباً خاصاً.', en: "I'll invent a secret nickname just for you." },
        toneNote: { ar: 'إبداع خاص بكِ', en: 'One of a kind' },
        response: {
          ar: 'متشوق جداً لسماعه! يمكنكِ كتابته في مساحة قلبكِ بعد قليل إن أحببتِ.',
          en: 'Now I am genuinely curious! Feel free to write it in your space in a moment if you want.',
        },
      },
    ],
  },
  // Q9
  {
    id: 'q9',
    chapterLabel: {
      ar: '٠٩ · لحظة الشاشة',
      en: '09 · Across the Screen',
    },
    question: {
      ar: 'هل حدث أن ابتسمتِ عندما رأيتِ اسمي على شاشة هاتفك؟',
      en: 'Have you ever caught yourself smiling when my name popped up on your phone?',
    },
    subtitle: {
      ar: 'ابتسامة صغيرة لا يراها أحد غيرك.',
      en: 'Just that quick little smile nobody else sees.',
    },
    options: [
      {
        id: 'q9-yes',
        text: { ar: 'نعم، أكثر من مرة.', en: 'Yes, more than once.' },
        toneNote: { ar: 'دفء حقيقي', en: 'Quiet joy' },
        response: {
          ar: 'معرفة ذلك وحدها تجعل هذا المساء أدفأ بكثير… ليتني كنت أرى تلك الابتسامة.',
          en: 'Knowing that makes this evening feel a whole lot warmer… I only wish I could have seen those smiles.',
        },
      },
      {
        id: 'q9-secret',
        text: { ar: 'ربما… لن أخبرك.', en: "Maybe… I'm not telling you." },
        toneNote: { ar: 'غموض لطيف', en: 'Playful secret' },
        response: {
          ar: 'الرد بـ«لن أخبرك» هو تقريباً «نعم» بابتسامة خجولة… وسأحترم سركِ الصغير!',
          en: 'Saying “I’m not telling you” feels suspiciously close to a smiling yes—and I will let you keep the secret!',
        },
      },
      {
        id: 'q9-unnoticed',
        text: { ar: 'لم أنتبه لذلك من قبل.', en: "I hadn't noticed before." },
        toneNote: { ar: 'بداية ملاحظة جديدة', en: 'A fresh glance' },
        response: {
          ar: 'ربما من الآن فصاعداً ستلاحظين إن كان يحدث ذلك في المرة القادمة.',
          en: 'Maybe next time a message pops up, you will catch whether a tiny smile sneaks in.',
        },
      },
      {
        id: 'q9-guessing',
        text: { ar: 'سأتركك تخمّن.', en: "I'll leave you guessing." },
        toneNote: { ar: 'تشويق مرح', en: 'Playful suspense' },
        response: {
          ar: 'موافِق على اللعبة… لكن تذكّري أنني أجيد التخمين المتفائل!',
          en: 'Challenge accepted—just remember I tend to be an optimistic guesser!',
        },
      },
    ],
  },
  // Q10
  {
    id: 'q10',
    chapterLabel: {
      ar: '١٠ · تحت نجوم الشتاء',
      en: '10 · Beneath Winter Stars',
    },
    question: {
      ar: 'لو جلسنا معاً تحت النجوم، ما أول شيء قد تحبين الحديث عنه؟',
      en: 'If we sat together under the night stars, what would you want to talk about first?',
    },
    subtitle: {
      ar: 'ليلة باردة، بطانية دافئة، وهدوء يجمعنا.',
      en: 'Crisp night air, a warm blanket, and nowhere to rush.',
    },
    options: [
      {
        id: 'q10-unsaid',
        text: { ar: 'الأشياء التي لا نقولها عادة.', en: 'The things we usually leave unsaid.' },
        toneNote: { ar: 'عمق وصدق', en: 'Quiet depth' },
        response: {
          ar: 'تحت سماء الليل تصبح الكلمات الصادقة أسهل وأخف… وأنا هنا لأسمعكِ دائماً.',
          en: 'Under a quiet night sky, honest words always feel easier—and I am always glad to listen.',
        },
      },
      {
        id: 'q10-dreams',
        text: { ar: 'أحلامنا والمستقبل.', en: 'Our dreams and the future.' },
        toneNote: { ar: 'أفق دافئ', en: 'Warm horizon' },
        response: {
          ar: 'أحب الاستماع للأحلام التي تجعل عيون الناس تلمع… وأود أن أعرف كل ما تتمنينه لنفسكِ.',
          en: 'I love hearing about the dreams that make someone’s eyes light up—especially yours.',
        },
      },
      {
        id: 'q10-moments',
        text: { ar: 'اللحظات التي جمعتنا.', en: 'The moments that brought us together.' },
        toneNote: { ar: 'ذاكرة قريبة', en: 'Shared memories' },
        response: {
          ar: 'العودة لتفاصيلنا الصغيرة تذكرنا كيف يمكن للصدف العادية أن تصبح أجمل الحكايات.',
          en: 'Looking back at small moments reminds us how ordinary coincidences turn into favorite memories.',
        },
      },
      {
        id: 'q10-silence',
        text: { ar: 'ربما أفضل أن نستمتع بالصمت.', en: "Maybe I'd rather just enjoy the quiet." },
        toneNote: { ar: 'سكينة مريحة', en: 'Peaceful comfort' },
        response: {
          ar: 'أجمل ما في الرفقة الحقيقية أن الصمت معها لا يكون محرجاً أبداً، بل مريحاً ودافئاً.',
          en: 'The rarest kind of comfort is when quiet moments feel completely warm without needing to fill the air.',
        },
      },
    ],
  },
  // Q11
  {
    id: 'q11',
    chapterLabel: {
      ar: '١١ · مع الأيام',
      en: '11 · Leaving Room for Tomorrow',
    },
    question: {
      ar: 'هل تحبين أن نترك الأيام تخبرنا إن كان بيننا شيء جميل يستحق الاكتشاف؟',
      en: 'Would you like to let the days ahead show us if there is something lovely worth discovering between us?',
    },
    subtitle: {
      ar: 'كل خيار هنا مُرحّب به تماماً وبكل احترام.',
      en: 'Every single answer here is received with full warmth and respect.',
    },
    options: [
      {
        id: 'q11-love',
        text: { ar: 'أحب هذه الفكرة.', en: 'I love that idea.' },
        toneNote: { ar: 'بداية هادئة جميلة', en: 'A gentle yes' },
        response: {
          ar: 'يسعدني ذلك كثيراً يا كامي. لنترك الأيام تمشي بخفة، ولنستمتع بكل تفصيل صغير فيها.',
          en: 'That makes me genuinely happy, Kamee. Let us let the days unfold gently and enjoy every small chapter.',
        },
      },
      {
        id: 'q11-maybe',
        text: { ar: 'ربما، دعنا نرى.', en: "Maybe, let's see." },
        toneNote: { ar: 'تريّث لطيف', en: 'Easygoing pace' },
        response: {
          ar: 'لا أجمل من أن نترك الأمور تأتي بطبيعتها دون أي عجلة—«دعنا نرى» بداية لطيفة جداً.',
          en: 'Letting things unfold naturally without rushing is wonderful—“let’s see” is a very kind place to stand.',
        },
      },
      {
        id: 'q11-time',
        text: { ar: 'أحتاج بعض الوقت.', en: 'I need a little time.' },
        toneNote: { ar: 'احترام كامل', en: 'Full respect' },
        response: {
          ar: 'خذي كل الوقت الذي تحتاجينه بكل طمأنينة. سأظل أحترم وتيرتكِ ومشاعركِ دائماً.',
          en: 'Take all the time you need, with zero pressure. Your pace and peace of mind will always come first.',
        },
      },
      {
        id: 'q11-friends',
        text: { ar: 'أفضل أن نبقى أصدقاء.', en: "I'd prefer for us to stay friends." },
        toneNote: { ar: 'تقدير وصداقة صادقة', en: 'Sincere appreciation' },
        response: {
          ar: 'أحترم صراحتكِ وأقدّرها جداً يا كامي. وجودكِ كصديقة حقيقية هو شيء جميل وثمين بحد ذاته، ولن يتغير احترامي ودفئي تجاهكِ أبداً.',
          en: 'I truly respect and appreciate your honesty, Kamee. Having you as a genuine friend is something meaningful in itself, and my warmth and respect for you remain unchanged.',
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
    title: { ar: 'قبل أن تبدئي', en: 'Before You Begin' },
    message: {
      ar: 'كامي، حتى قبل أن تقرئي كلمة واحدة هنا، التفكير في ابتسامتكِ كان أدفأ جزء في تجهيز هذه الليلة الصغيرة.',
      en: 'Kamee, even before a single line was read here, imagining your smile was the warmest part of making this quiet space.',
    },
    whisper: { ar: 'الهمسة ١ من ٥', en: 'Hidden Note 1 of 5' },
  },
  {
    id: 'secret-letter',
    sectionId: 'letter',
    iconKind: 'quill',
    label: { ar: 'همسة مخبأة في حاشية الرسالة', en: 'Hidden note in letter margin' },
    title: { ar: 'ملاحظة على الهامش', en: 'A Note in the Margin' },
    message: {
      ar: 'بعض الجمل كُتبت ومُحيت أكثر من مرة حتى تبقى خفيفة وصادقة تماماً كما تستحقين.',
      en: 'A few lines were written and rewritten just to keep them light, genuine, and warm—exactly as you deserve.',
    },
    whisper: { ar: 'الهمسة ٢ من ٥', en: 'Hidden Note 2 of 5' },
  },
  {
    id: 'secret-journey',
    sectionId: 'journey',
    iconKind: 'crescent',
    label: { ar: 'همسة مخبأة عند الأسئلة', en: 'Hidden note in questions' },
    title: { ar: 'بين السؤال والجواب', en: 'Between Question and Answer' },
    message: {
      ar: 'أياً كانت إجاباتكِ اليوم، الشيء الأكيد هو أن حضوركِ يجعل أبسط المحادثات أحلى مما تتوقعين.',
      en: 'Whatever your choices are tonight, one thing stays true: your presence turns ordinary chats into favorite parts of the day.',
    },
    whisper: { ar: 'الهمسة ٣ من ٥', en: 'Hidden Note 3 of 5' },
  },
  {
    id: 'secret-gallery',
    sectionId: 'gallery',
    iconKind: 'star',
    label: { ar: 'همسة مخبأة بين الإطارات', en: 'Hidden note among frames' },
    title: { ar: 'إطار ينتظر كوب قهوة', en: 'A Frame Waiting for Coffee' },
    message: {
      ar: 'أجمل ما في الإطارات المفتوحة أنها تترك مكاناً دافئاً لضحكة عفوية أو كوب شوكولاتة ساخنة قادم.',
      en: 'The nicest part of open frames is leaving cozy room for an unscripted laugh or a warm cup of cocoa ahead.',
    },
    whisper: { ar: 'الهمسة ٤ من ٥', en: 'Hidden Note 4 of 5' },
  },
  {
    id: 'secret-finale',
    sectionId: 'finale',
    iconKind: 'spark',
    label: { ar: 'همسة مخبأة في الختام', en: 'Hidden note in finale' },
    title: { ar: 'شكراً على هذه الدقائق', en: 'Thank You for These Quiet Minutes' },
    message: {
      ar: 'يكفي أنكِ مررتِ من هنا يا كامي. أتمنى لكِ ليلة دافئة، وابتسامة تبقى معكِ حتى الصباح.',
      en: 'Simply knowing you spent a few cozy minutes here means a lot, Kamee. Wishing you a warm night and an easy smile.',
    },
    whisper: { ar: 'الهمسة ٥ من ٥', en: 'Hidden Note 5 of 5' },
  },
];

export const INITIAL_GALLERY_SLOTS: GallerySlot[] = [
  {
    id: 'main-frame',
    isMain: true,
    defaultCaption: {
      ar: 'الصورة الرئيسية — مساحة للحظة دافئة',
      en: 'Centerpiece Photograph — Space for a warm memory',
    },
    placeholderTitle: {
      ar: 'إطار الصورة الرئيسية',
      en: 'Main Photograph Frame',
    },
    placeholderSubtitle: {
      ar: 'اختيارية · يمكن إضافة صورة خاصة تعبّر عن اللحظة',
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
      ar: 'الإطار الثاني · ليلة شتوية جميلة',
      en: 'Frame II · A quiet winter evening',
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
      ar: 'الإطار الثالث · ضحكة بين السطور',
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
