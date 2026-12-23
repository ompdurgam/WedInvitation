export type LanguageCode = "en" | "hi" | "mr" | "gu" | "pa" | "bn" | "ta" | "te" | "ml" | "kn";

export type CardWording = {
  label: string;
  locale: string;
  top: string;
  invite: string;
  and: string;
  rsvp: string;
};

export const LANGUAGES: Record<LanguageCode, CardWording> = {
  en: { label: "English", locale: "en-IN", top: "Together with their families", invite: "request the pleasure of your company at the wedding of", and: "&", rsvp: "RSVP" },
  hi: { label: "हिन्दी", locale: "hi-IN", top: "शुभ विवाह", invite: "आपको सपरिवार सादर आमंत्रित करते हैं", and: "संग", rsvp: "संपर्क" },
  mr: { label: "मराठी", locale: "mr-IN", top: "शुभ विवाह", invite: "आपणास सहकुटुंब सस्नेह निमंत्रण", and: "आणि", rsvp: "संपर्क" },
  gu: { label: "ગુજરાતી", locale: "gu-IN", top: "શુભ લગ્ન", invite: "આપને સપરિવાર સાદર આમંત્રણ", and: "અને", rsvp: "સંપર્ક" },
  pa: { label: "ਪੰਜਾਬੀ", locale: "pa-IN", top: "ਸ਼ੁਭ ਵਿਆਹ", invite: "ਆਪ ਜੀ ਨੂੰ ਪਰਿਵਾਰ ਸਮੇਤ ਸਾਦਰ ਸੱਦਾ", and: "ਅਤੇ", rsvp: "ਸੰਪਰਕ" },
  bn: { label: "বাংলা", locale: "bn-IN", top: "শুভ বিবাহ", invite: "আপনাকে সপরিবারে সাদর আমন্ত্রণ", and: "ও", rsvp: "যোগাযোগ" },
  ta: { label: "தமிழ்", locale: "ta-IN", top: "திருமண அழைப்பிதழ்", invite: "தங்களை குடும்பத்துடன் அன்புடன் அழைக்கிறோம்", and: "மற்றும்", rsvp: "தொடர்பு" },
  te: { label: "తెలుగు", locale: "te-IN", top: "శుభ వివాహం", invite: "మిమ్మల్ని కుటుంబ సమేతంగా సాదరంగా ఆహ్వానిస్తున్నాము", and: "మరియు", rsvp: "సంప్రదించండి" },
  ml: { label: "മലയാളം", locale: "ml-IN", top: "ശുഭ വിവാഹം", invite: "നിങ്ങളെ കുടുംബസമേതം സ്നേഹപൂർവ്വം ക്ഷണിക്കുന്നു", and: "ഉം", rsvp: "ബന്ധപ്പെടുക" },
  kn: { label: "ಕನ್ನಡ", locale: "kn-IN", top: "ಶುಭ ವಿವಾಹ", invite: "ತಮ್ಮನ್ನು ಕುಟುಂಬ ಸಮೇತ ಆದರದಿಂದ ಆಹ್ವಾನಿಸುತ್ತೇವೆ", and: "ಮತ್ತು", rsvp: "ಸಂಪರ್ಕಿಸಿ" },
};

export const LANGUAGE_CODES = Object.keys(LANGUAGES) as LanguageCode[];
