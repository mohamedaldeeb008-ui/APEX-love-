export const EXPERIENCE_ID = 'between-us-kamee';
export const PROJECT_NAME = 'Between Us';
export const RECIPIENT_NAME = 'Kamee';

export interface QuestionSummaryMeta {
  id: string;
  order: number;
  questionAr: string;
  questionEn: string;
  options: Record<string, { ar: string; en: string }>;
}

export const QUESTION_CATALOG: QuestionSummaryMeta[] = [
  {
    id: 'q1',
    order: 1,
    questionAr: 'هل كنتِ تلاحظين تلك التلميحات الصغيرة؟',
    questionEn: 'Have you been noticing those little hints?',
    options: {
      'q1-maybe': { ar: 'ربما كنت ألاحظها.', en: 'Maybe I was noticing them.' },
      'q1-definitely': { ar: 'بالتأكيد.', en: 'Definitely.' },
      'q1-unsure': { ar: 'لست متأكدة.', en: "I'm not sure." },
    },
  },
  {
    id: 'q2',
    order: 2,
    questionAr: 'هل شعرتِ يوماً أن بيننا شيئاً جميلاً لم نتحدث عنه؟',
    questionEn: 'Have you ever felt there was something beautiful between us left unspoken?',
    options: {
      'q2-yes': { ar: 'نعم، شعرت بذلك.', en: 'Yes, I felt that.' },
      'q2-maybe': { ar: 'ربما.', en: 'Maybe.' },
      'q2-more': { ar: 'أريد أن أعرف أكثر.', en: 'I want to know more.' },
    },
  },
  {
    id: 'q3',
    order: 3,
    questionAr: 'ماذا لو قررنا ألا نترك هذه الحكاية مجرد تلميحات؟',
    questionEn: 'What if we decided not to leave this story as just hints?',
    options: {
      'q3-see': { ar: 'لنرَ إلى أين تأخذنا.', en: "Let's see where it takes us." },
      'q3-time': { ar: 'أعطني بعض الوقت.', en: 'Give me some time.' },
      'q3-talk': { ar: 'أريد أن نتحدث أولاً.', en: 'I want us to talk first.' },
    },
  },
  {
    id: 'q4',
    order: 4,
    questionAr: 'لو وجدتِ رسالة مني في هاتفك عند الاستيقاظ، ماذا تتمنين أن تكون؟',
    questionEn: 'If you woke up to a text from me on your phone, what would you hope it says?',
    options: {
      'q4-morning': { ar: 'صباح الخير يا أجمل صدفة.', en: 'Good morning, sweetest coincidence.' },
      'q4-thinking': { ar: 'كنت أفكر فيك.', en: 'I was thinking of you.' },
      'q4-brighter': { ar: 'هل تعرفين أنك تجعلين يومي أجمل؟', en: 'Do you know you make my day brighter?' },
      'q4-see-today': { ar: 'أريد أن أراك اليوم.', en: 'I want to see you today.' },
    },
  },
  {
    id: 'q5',
    order: 5,
    questionAr: 'لو خرجنا في موعد عفوي، ماذا تختارين؟',
    questionEn: 'If we went out spontaneously, what would you pick?',
    options: {
      'q5-coffee': { ar: 'قهوة وحديث طويل.', en: 'Coffee and a long conversation.' },
      'q5-walk': { ar: 'نتمشى ونضيع في الشوارع.', en: 'Walk around and get lost in the streets.' },
      'q5-adventure': { ar: 'مغامرة غير مخطط لها.', en: 'An unplanned adventure.' },
      'q5-company': { ar: 'أي مكان، المهم الرفقة.', en: 'Anywhere—the company is what matters.' },
    },
  },
  {
    id: 'q6',
    order: 6,
    questionAr: 'من تتوقعين أن يضحك أولاً عندما نحاول أن نكون جادّين؟',
    questionEn: 'Who do you think would laugh first if we tried to keep a serious face?',
    options: {
      'q6-me': { ar: 'أنا طبعاً.', en: 'Me, obviously.' },
      'q6-you': { ar: 'أنت بالتأكيد.', en: 'You, definitely.' },
      'q6-both': { ar: 'سنضحك معاً.', en: "We'll laugh at the exact same time." },
      'q6-never': { ar: 'لن نصل أصلاً إلى مرحلة الجدية!', en: "We'll never even make it to being serious!" },
    },
  },
  {
    id: 'q7',
    order: 7,
    questionAr: 'لو أخبرتك أن لدي مفاجأة لك، هل ستصبرين؟',
    questionEn: 'If I told you I had a surprise for you, could you actually be patient?',
    options: {
      'q7-impossible': { ar: 'مستحيل، أريد أن أعرف الآن!', en: 'Impossible, I want to know right now!' },
      'q7-try': { ar: 'سأحاول… لكن لا أعدك.', en: "I'll try… though no promises." },
      'q7-love': { ar: 'أحب المفاجآت.', en: 'I love surprises.' },
      'q7-depends': { ar: 'يعتمد على من يقدمها.', en: "Depends on who's giving it." },
    },
  },
  {
    id: 'q8',
    order: 8,
    questionAr: 'لو كان بإمكانك اختيار لقب لي، ماذا تختارين؟',
    questionEn: 'If you could pick a nickname for me, which one would it be?',
    options: {
      'q8-smile': { ar: 'صاحب الابتسامة.', en: 'The one with the smile.' },
      'q8-troublemaker': { ar: 'المشاغب.', en: 'The troublemaker.' },
      'q8-mysterious': { ar: 'الشخص الغامض.', en: 'The mysterious one.' },
      'q8-invent': { ar: 'سأخترع لك لقباً خاصاً.', en: "I'll invent a secret nickname just for you." },
    },
  },
  {
    id: 'q9',
    order: 9,
    questionAr: 'هل حدث أن ابتسمتِ عندما رأيتِ اسمي على شاشة هاتفك؟',
    questionEn: 'Have you ever caught yourself smiling when my name popped up on your phone?',
    options: {
      'q9-yes': { ar: 'نعم، أكثر من مرة.', en: 'Yes, more than once.' },
      'q9-secret': { ar: 'ربما… لن أخبرك.', en: "Maybe… I'm not telling you." },
      'q9-unnoticed': { ar: 'لم أنتبه لذلك من قبل.', en: "I hadn't noticed before." },
      'q9-guessing': { ar: 'سأتركك تخمّن.', en: "I'll leave you guessing." },
    },
  },
  {
    id: 'q10',
    order: 10,
    questionAr: 'لو جلسنا معاً تحت النجوم، ما أول شيء قد تحبين الحديث عنه؟',
    questionEn: 'If we sat together under the night stars, what would you want to talk about first?',
    options: {
      'q10-unsaid': { ar: 'الأشياء التي لا نقولها عادة.', en: 'The things we usually leave unsaid.' },
      'q10-dreams': { ar: 'أحلامنا والمستقبل.', en: 'Our dreams and the future.' },
      'q10-moments': { ar: 'اللحظات التي جمعتنا.', en: 'The moments that brought us together.' },
      'q10-silence': { ar: 'ربما أفضل أن نستمتع بالصمت.', en: "Maybe I'd rather just enjoy the quiet." },
    },
  },
  {
    id: 'q11',
    order: 11,
    questionAr: 'هل تحبين أن نترك الأيام تخبرنا إن كان بيننا شيء جميل يستحق الاكتشاف؟',
    questionEn: 'Would you like to let the days ahead show us if there is something lovely worth discovering between us?',
    options: {
      'q11-love': { ar: 'أحب هذه الفكرة.', en: 'I love that idea.' },
      'q11-maybe': { ar: 'ربما، دعنا نرى.', en: "Maybe, let's see." },
      'q11-time': { ar: 'أحتاج بعض الوقت.', en: 'I need a little time.' },
      'q11-friends': { ar: 'أفضل أن نبقى أصدقاء.', en: "I'd prefer for us to stay friends." },
    },
  },
];
