import type { LanguageCode } from "./languages";

/**
 * One landing page per card language, at /cards/<slug>. Each is written in that language,
 * with the words people actually search for, in their own script and in English letters
 * ("shaadi card", "pelli patrika", "kalyana pathirikai").
 * Have a native speaker read a page before changing its wording.
 */
export type CardLanding = {
  code: Exclude<LanguageCode, "en">;
  slug: string;
  /** BCP 47 tag for lang= and hreflang */
  tag: string;
  english: string;
  native: string;
  /** main heading, in the language */
  h1: string;
  /** the same words in English letters (Hinglish, Tanglish, Tenglish…) */
  roman: string;
  intro: string;
  points: (designs: number) => string[];
  cta: string;
  /** search terms in English letters, shown on the page as "Also called" */
  alsoCalled: string[];
};

export const CARD_LANDINGS: CardLanding[] = [
  {
    code: "hi", slug: "hindi", tag: "hi-IN", english: "Hindi", native: "हिन्दी",
    h1: "शादी का कार्ड ऑनलाइन बनाएं",
    roman: "Shaadi card, vivah patrika ya wedding invitation – Hindi mein, free.",
    intro: "अपनी पसंद का डिज़ाइन चुनें, नाम और तारीख लिखें, और व्हाट्सऐप के लिए फ़ोटो या प्रिंट के लिए PDF मुफ़्त में डाउनलोड करें।",
    points: (n) => [`${n} डिज़ाइन, हर परंपरा के लिए`, "हिंदी में शब्द और तारीख", "व्हाट्सऐप के लिए फ़ोटो, प्रिंट के लिए PDF"],
    cta: "अभी कार्ड बनाएं",
    alsoCalled: ["shaadi card", "shadi ka card", "vivah patrika", "vivah nimantran patra", "shaadi invitation card"],
  },
  {
    code: "mr", slug: "marathi", tag: "mr-IN", english: "Marathi", native: "मराठी",
    h1: "लग्नपत्रिका ऑनलाइन बनवा",
    roman: "Lagna patrika, lagnachi invitation card – Marathi madhye, free.",
    intro: "तुमच्या आवडीचे डिझाइन निवडा, नावे आणि तारीख लिहा, आणि व्हॉट्सॲपसाठी फोटो किंवा छपाईसाठी PDF मोफत डाउनलोड करा.",
    points: (n) => [`${n} डिझाइन, प्रत्येक परंपरेसाठी`, "मराठीत मजकूर आणि तारीख", "व्हॉट्सॲपसाठी फोटो, छपाईसाठी PDF"],
    cta: "आत्ता पत्रिका बनवा",
    alsoCalled: ["lagna patrika", "lagnachi patrika", "marathi wedding card", "lagna nimantran"],
  },
  {
    code: "gu", slug: "gujarati", tag: "gu-IN", english: "Gujarati", native: "ગુજરાતી",
    h1: "લગ્નની કંકોત્રી ઓનલાઇન બનાવો",
    roman: "Kankotri, lagna kankotri ane wedding card – Gujarati ma, free.",
    intro: "તમારી પસંદની ડિઝાઇન પસંદ કરો, નામ અને તારીખ લખો, અને વોટ્સએપ માટે ફોટો અથવા પ્રિન્ટ માટે PDF મફત ડાઉનલોડ કરો.",
    points: (n) => [`${n} ડિઝાઇન, દરેક પરંપરા માટે`, "ગુજરાતીમાં લખાણ અને તારીખ", "વોટ્સએપ માટે ફોટો, પ્રિન્ટ માટે PDF"],
    cta: "હમણાં કંકોત્રી બનાવો",
    alsoCalled: ["kankotri", "lagna kankotri", "gujarati wedding card", "lagan patrika"],
  },
  {
    code: "pa", slug: "punjabi", tag: "pa-IN", english: "Punjabi", native: "ਪੰਜਾਬੀ",
    h1: "ਵਿਆਹ ਦਾ ਕਾਰਡ ਆਨਲਾਈਨ ਬਣਾਓ",
    roman: "Viah da card, Anand Karaj invitation – Punjabi vich, free.",
    intro: "ਆਪਣੀ ਪਸੰਦ ਦਾ ਡਿਜ਼ਾਈਨ ਚੁਣੋ, ਨਾਂ ਅਤੇ ਤਾਰੀਖ਼ ਲਿਖੋ, ਅਤੇ ਵਟਸਐਪ ਲਈ ਫ਼ੋਟੋ ਜਾਂ ਛਪਾਈ ਲਈ PDF ਮੁਫ਼ਤ ਡਾਊਨਲੋਡ ਕਰੋ।",
    points: (n) => [`${n} ਡਿਜ਼ਾਈਨ, ਹਰ ਰਿਵਾਇਤ ਲਈ`, "ਪੰਜਾਬੀ ਵਿੱਚ ਸ਼ਬਦ ਅਤੇ ਤਾਰੀਖ਼", "ਵਟਸਐਪ ਲਈ ਫ਼ੋਟੋ, ਛਪਾਈ ਲਈ PDF"],
    cta: "ਹੁਣੇ ਕਾਰਡ ਬਣਾਓ",
    alsoCalled: ["viah da card", "punjabi wedding card", "anand karaj card", "shaadi card punjabi"],
  },
  {
    code: "bn", slug: "bengali", tag: "bn-IN", english: "Bengali", native: "বাংলা",
    h1: "বিয়ের কার্ড অনলাইনে বানান",
    roman: "Biyer card, biyer nimantran potro – Banglay, free.",
    intro: "আপনার পছন্দের ডিজাইন বেছে নিন, নাম আর তারিখ লিখুন, তারপর হোয়াটসঅ্যাপের জন্য ছবি বা ছাপানোর জন্য PDF বিনামূল্যে ডাউনলোড করুন।",
    points: (n) => [`${n}টি ডিজাইন, সব রীতির জন্য`, "বাংলায় লেখা ও তারিখ", "হোয়াটসঅ্যাপের জন্য ছবি, ছাপানোর জন্য PDF"],
    cta: "এখনই কার্ড বানান",
    alsoCalled: ["biyer card", "biye card", "bengali wedding card", "biyer nimantran patra"],
  },
  {
    code: "ta", slug: "tamil", tag: "ta-IN", english: "Tamil", native: "தமிழ்",
    h1: "திருமண அழைப்பிதழ் ஆன்லைனில் உருவாக்குங்கள்",
    roman: "Kalyana pathirikai, thirumana azhaippithazh – Tamil-la, free.",
    intro: "உங்களுக்குப் பிடித்த வடிவமைப்பைத் தேர்ந்தெடுத்து, பெயர்களையும் தேதியையும் எழுதி, வாட்ஸ்அப்பிற்கான படம் அல்லது அச்சிடுவதற்கான PDF-ஐ இலவசமாகப் பதிவிறக்குங்கள்.",
    points: (n) => [`${n} வடிவமைப்புகள், எல்லா மரபுகளுக்கும்`, "தமிழில் வாசகமும் தேதியும்", "வாட்ஸ்அப்பிற்கு படம், அச்சிட PDF"],
    cta: "இப்போதே அழைப்பிதழ் உருவாக்குங்கள்",
    alsoCalled: ["kalyana pathirikai", "thirumana azhaippithazh", "tamil wedding card", "kalyana invitation"],
  },
  {
    code: "te", slug: "telugu", tag: "te-IN", english: "Telugu", native: "తెలుగు",
    h1: "పెళ్లి పత్రిక ఆన్‌లైన్‌లో తయారు చేయండి",
    roman: "Pelli patrika, pelli card, subhalekha – Telugu lo, free.",
    intro: "మీకు నచ్చిన డిజైన్ ఎంచుకోండి, పేర్లు మరియు తేదీ రాయండి, వాట్సాప్ కోసం ఫోటో లేదా ప్రింట్ కోసం PDF ఉచితంగా డౌన్‌లోడ్ చేసుకోండి.",
    points: (n) => [`${n} డిజైన్లు, అన్ని సంప్రదాయాలకు`, "తెలుగులో పదాలు మరియు తేదీ", "వాట్సాప్ కోసం ఫోటో, ప్రింట్ కోసం PDF"],
    cta: "ఇప్పుడే పత్రిక తయారు చేయండి",
    alsoCalled: ["pelli patrika", "pelli card", "subhalekha", "telugu wedding card", "pelli invitation"],
  },
  {
    code: "ml", slug: "malayalam", tag: "ml-IN", english: "Malayalam", native: "മലയാളം",
    h1: "കല്യാണക്കുറി ഓൺലൈനായി തയ്യാറാക്കാം",
    roman: "Kalyana kuri, vivaha kshanakathu, wedding card – Malayalathil, free.",
    intro: "ഇഷ്ടപ്പെട്ട ഡിസൈൻ തിരഞ്ഞെടുക്കൂ, പേരുകളും തീയതിയും എഴുതൂ, വാട്സ്ആപ്പിനുള്ള ചിത്രമോ പ്രിന്റിനുള്ള PDF-ഓ സൗജന്യമായി ഡൗൺലോഡ് ചെയ്യൂ.",
    points: (n) => [`${n} ഡിസൈനുകൾ, എല്ലാ പാരമ്പര്യങ്ങൾക്കും`, "മലയാളത്തിൽ വാക്കുകളും തീയതിയും", "വാട്സ്ആപ്പിന് ചിത്രം, പ്രിന്റിന് PDF"],
    cta: "ഇപ്പോൾ കുറി തയ്യാറാക്കൂ",
    alsoCalled: ["kalyana kuri", "kalyanakkuri", "vivaha kshanakathu", "malayalam wedding card", "kerala wedding invitation"],
  },
  {
    code: "kn", slug: "kannada", tag: "kn-IN", english: "Kannada", native: "ಕನ್ನಡ",
    h1: "ಮದುವೆ ಆಮಂತ್ರಣ ಪತ್ರಿಕೆ ಆನ್‌ಲೈನ್‌ನಲ್ಲಿ ಮಾಡಿ",
    roman: "Maduve card, lagna patrike, wedding invitation – Kannadadalli, free.",
    intro: "ನಿಮಗಿಷ್ಟವಾದ ವಿನ್ಯಾಸ ಆರಿಸಿ, ಹೆಸರು ಮತ್ತು ದಿನಾಂಕ ಬರೆಯಿರಿ, ವಾಟ್ಸ್‌ಆ್ಯಪ್‌ಗಾಗಿ ಚಿತ್ರ ಅಥವಾ ಮುದ್ರಣಕ್ಕಾಗಿ PDF ಉಚಿತವಾಗಿ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ.",
    points: (n) => [`${n} ವಿನ್ಯಾಸಗಳು, ಎಲ್ಲ ಸಂಪ್ರದಾಯಗಳಿಗೆ`, "ಕನ್ನಡದಲ್ಲಿ ಪದಗಳು ಮತ್ತು ದಿನಾಂಕ", "ವಾಟ್ಸ್‌ಆ್ಯಪ್‌ಗೆ ಚಿತ್ರ, ಮುದ್ರಣಕ್ಕೆ PDF"],
    cta: "ಈಗಲೇ ಪತ್ರಿಕೆ ಮಾಡಿ",
    alsoCalled: ["maduve card", "maduve invitation", "lagna patrike", "kannada wedding card", "maduve aamantrana"],
  },
];

export const landingBySlug = (slug: string) => CARD_LANDINGS.find((l) => l.slug === slug);

/** hreflang map for every card page: English /cards plus each language page. */
export function cardAlternates(): Record<string, string> {
  return {
    "en-IN": "/cards",
    ...Object.fromEntries(CARD_LANDINGS.map((l) => [l.tag, `/cards/${l.slug}`])),
    "x-default": "/cards",
  };
}
