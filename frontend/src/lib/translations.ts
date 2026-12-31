export interface LocalizedCopy {
  heroTitleA: string;
  heroTitleHighlight: string;
  heroTitleB: string;
  heroSubtitle: string;
  exploreInsurance: string;
  calculatePremium: string;
  viewPrices: string;
  quoteStudio: string;
  protectHeading: string;
  getQuote?: string;
}

const DEFAULT_EN: LocalizedCopy = {
  heroTitleA: 'Life moves fast. ',
  heroTitleHighlight: 'Your protection should keep up.',
  heroTitleB: '',
  heroSubtitle:
    'Explore thoughtfully designed insurance solutions for your health, family, vehicle, travel and business.',
  exploreInsurance: 'Explore protection',
  calculatePremium: 'Calculate Premium',
  viewPrices: 'View indicative plans',
  quoteStudio: 'Instant Quote Studio',
  protectHeading: 'What would you like to protect?',
  getQuote: 'Get a Quote',
};

export const LOCALIZED_COPY: Record<string, LocalizedCopy> = {
  EN: DEFAULT_EN,
  HI: {
    heroTitleA: 'हर उस चीज़ की सुरक्षा जो ',
    heroTitleHighlight: 'मायने रखती है',
    heroTitleB: '।',
    heroSubtitle: 'बीमा को समझें, कवरेज की जानकारी लें और अपनी सुरक्षा को भरोसे के साथ संभालें।',
    exploreInsurance: 'बीमा देखें',
    calculatePremium: 'प्रीमियम की गणना करें',
    viewPrices: 'कीमतें देखें',
    quoteStudio: 'त्वरित कोट स्टूडियो',
    protectHeading: 'आज आप किसकी सुरक्षा करना चाहते हैं?',
  },
  MR: {
    heroTitleA: 'जे महत्त्वाचे आहे त्याचे ',
    heroTitleHighlight: 'संरक्षण',
    heroTitleB: '.',
    heroSubtitle: 'विमा समजून घ्या, कव्हरेज जाणून घ्या आणि आपल्या संरक्षणाचे विश्वासाने व्यवस्थापन करा.',
    exploreInsurance: 'विमा पहा',
    calculatePremium: 'प्रीमियम मोजा',
    viewPrices: 'किंमती पहा',
    quoteStudio: 'त्वरित कोट स्टुडिओ',
    protectHeading: 'आज तुम्हाला कशाचे संरक्षण करायचे आहे?',
  },
  TA: {
    heroTitleA: 'முக்கியமான அனைத்திற்கும் ',
    heroTitleHighlight: 'பாதுகாப்பு',
    heroTitleB: '.',
    heroSubtitle: 'காப்பீட்டைப் புரிந்துகொண்டு, கவரேஜை அறிந்து, உங்கள் பாதுகாப்பை நம்பிக்கையுடன் நிர்வகிக்கவும்.',
    exploreInsurance: 'காப்பீட்டை ஆராயுங்கள்',
    calculatePremium: 'பிரீமியத்தைக் கணக்கிடுங்கள்',
    viewPrices: 'விலைகளைப் பார்க்க',
    quoteStudio: 'உடனடி மேற்கோள் ஸ்டுடியோ',
    protectHeading: 'இன்று எதைப் பாதுகாக்க விரும்புகிறீர்கள்?',
  },
  TE: {
    heroTitleA: 'ముఖ్యమైన ప్రతిదానికీ ',
    heroTitleHighlight: 'రక్షణ',
    heroTitleB: '.',
    heroSubtitle: 'బీమాను అర్థం చేసుకోండి, కవరేజీని తెలుసుకోండి మరియు మీ రక్షణను విశ్వాసంతో నిర్వహించండి.',
    exploreInsurance: 'బీమాను అన్వేషించండి',
    calculatePremium: 'ప్రీమియంను లెక్కించండి',
    viewPrices: 'ధరలు చూడండి',
    quoteStudio: 'తక్షణ కోట్ స్టూడియో',
    protectHeading: 'ఈరోజు మీరు దేనిని రక్షించుకోవాలనుకుంటున్నారు?',
  },
  BN: {
    heroTitleA: 'যা কিছু গুরুত্বপূর্ণ, তার ',
    heroTitleHighlight: 'সুরক্ষা',
    heroTitleB: '।',
    heroSubtitle: 'বিমা বুঝুন, কভারেজ জানুন এবং আত্মবিশ্বাসের সঙ্গে আপনার সুরক্ষা পরিচালনা করুন।',
    exploreInsurance: 'বিমা দেখুন',
    calculatePremium: 'প্রিমিয়াম গণনা করুন',
    viewPrices: 'দাম দেখুন',
    quoteStudio: 'তাৎক্ষণিক কোট স্টুডিও',
    protectHeading: 'আজ আপনি কী সুরক্ষিত করতে চান?',
  },
  UR: {
    heroTitleA: 'ہر اہم چیز کے لیے ',
    heroTitleHighlight: 'تحفظ',
    heroTitleB: '۔',
    heroSubtitle: 'انشورنس کو سمجھیں، کوریج جانیں اور اپنے تحفظ کو اعتماد کے ساتھ منظم کریں۔',
    exploreInsurance: 'انشورنس دیکھیں',
    calculatePremium: 'پریمیم کا حساب لگائیں',
    viewPrices: 'قیمتیں دیکھیں',
    quoteStudio: 'فوری کوٹ اسٹوڈیو',
    protectHeading: 'آج آپ کس چیز کا تحفظ کرنا چاہتے ہیں؟',
  },
  GU: {
    heroTitleA: 'જે મહત્વનું છે તે બધાની ',
    heroTitleHighlight: 'સુરક્ષા',
    heroTitleB: '.',
    heroSubtitle: 'વીમો સમજો, કવરેજ જાણો અને તમારી સુરક્ષાનું આત્મવિશ્વાસથી સંચાલન કરો.',
    exploreInsurance: 'વીમો જુઓ',
    calculatePremium: 'પ્રીમિયમની ગણતરી કરો',
    viewPrices: 'કિંમતો જુઓ',
    quoteStudio: 'ત્વરિત કોટ સ્ટુડિયો',
    protectHeading: 'આજે તમે શું સુરક્ષિત કરવા માંગો છો?',
  },
  KN: {
    heroTitleA: 'ಮುಖ್ಯವಾದ ಎಲ್ಲದಕ್ಕೂ ',
    heroTitleHighlight: 'ರಕ್ಷಣೆ',
    heroTitleB: '.',
    heroSubtitle: 'ವಿಮೆಯನ್ನು ಅರ್ಥಮಾಡಿಕೊಳ್ಳಿ, ಕವರೇಜ್ ತಿಳಿಯಿರಿ ಮತ್ತು ನಿಮ್ಮ ರಕ್ಷಣೆಯನ್ನು ವಿಶ್ವಾಸದಿಂದ ನಿರ್ವಹಿಸಿ.',
    exploreInsurance: 'ವಿಮೆ ನೋಡಿ',
    calculatePremium: 'ಪ್ರೀಮಿಯಂ ಲೆಕ್ಕಹಾಕಿ',
    viewPrices: 'ಬೆಲೆಗಳನ್ನು ನೋಡಿ',
    quoteStudio: 'ತ್ವರಿತ ಕೋಟ್ ಸ್ಟುಡಿಯೋ',
    protectHeading: 'ಇಂದು ನೀವು ಏನನ್ನು ರಕ್ಷಿಸಲು ಬಯಸುತ್ತೀರಿ?',
  },
  ML: {
    heroTitleA: 'പ്രധാനപ്പെട്ട എല്ലാത്തിനും ',
    heroTitleHighlight: 'സംരക്ഷണം',
    heroTitleB: '.',
    heroSubtitle: 'ഇൻഷുറൻസ് മനസ്സിലാക്കുക, കവറേജ് അറിയുക, നിങ്ങളുടെ സംരക്ഷണം ആത്മവിശ്വാസത്തോടെ കൈകാര്യം ചെയ്യുക.',
    exploreInsurance: 'ഇൻഷുറൻസ് കാണുക',
    calculatePremium: 'പ്രീമിയം കണക്കാക്കുക',
    viewPrices: 'വിലകൾ കാണുക',
    quoteStudio: 'തൽക്ഷണ കോട്ട് സ്റ്റുഡിയോ',
    protectHeading: 'ഇന്ന് നിങ്ങൾ എന്താണ് സംരക്ഷിക്കാൻ ആഗ്രഹിക്കുന്നത്?',
  },
};

/** Returns localized hero copy for a language code, falling back to English. */
export function getCopy(code: string): LocalizedCopy {
  return LOCALIZED_COPY[code.toUpperCase()] ?? DEFAULT_EN;
}

export function hasLocalizedCopy(code: string): boolean {
  return Boolean(LOCALIZED_COPY[code.toUpperCase()]);
}
