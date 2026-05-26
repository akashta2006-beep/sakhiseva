import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Apple, Heart, Droplets, Sparkles, ChevronRight, Activity, Plus, Minus,
  AlertTriangle, CheckCircle, Info, HelpCircle, BookOpen, Utensils,
  MapPin, Phone, TrendingUp, RefreshCw, Volume2
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import BottomNav from '../components/BottomNav';
import toast from 'react-hot-toast';
import api from '../utils/api';

// --- Localized Static Guidelines & Tips in case of api offline ---
const LOCALIZED_TIPS = {
  en: [
    { category: 'myth_buster', title: 'Myth: Eating sour foods during periods stops or spoils flow', fact: 'Eating citrus fruits, pickles, or tamarind has absolutely no effect on your menstrual flow. In fact, citrus fruits are rich in Vitamin C, which increases the absorption of iron from your meals, helping you fight fatigue and anemia! 🍋' },
    { category: 'myth_buster', title: 'Myth: Milk and eggs should be avoided during menstruation', fact: 'Milk and eggs are excellent sources of calcium and protein. Consuming them during your periods provides strength, helps reduce cramps. 🥚' },
    { category: 'health_tip', title: 'Boost Iron Absorption with Lemon', fact: 'Always squeeze half a lemon (Vitamin C) over your dal or vegetables. Vitamin C increases the absorption of iron from plant sources up to 300%! 🍋' },
    { category: 'health_tip', title: 'Ragi: The Indian Super-Grain for Bone Health', fact: 'Ragi contains 5 to 30 times more calcium than other cereals. It is excellent for growing adolescent girls and older women to prevent bone density loss. 🌾' },
    { category: 'health_tip', title: 'Stay Hydrated to Reduce Cramps', fact: 'Dehydration causes muscle constriction, which can worsen menstrual cramps. Drinking warm water or herbal tea (ginger/fennel) helps relax uterine muscles. 💧' }
  ],
  hi: [
    { category: 'myth_buster', title: 'मिथक: खट्टा खाने से मासिक धर्म रुकता है', fact: 'अचार या इमली जैसे खट्टे खाद्य पदार्थों का मासिक धर्म के प्रवाह पर कोई प्रभाव नहीं पड़ता है। खट्टे फलों में मौजूद विटामिन सी वास्तव में आयरन के अवशोषण को बढ़ाता है! 🍋' },
    { category: 'myth_buster', title: 'मिथक: दूध और अंडे से बचना चाहिए', fact: 'दूध और अंडे कैल्शियम और प्रोटीन के उत्कृष्ट स्रोत हैं। वे ताकत प्रदान करते हैं और ऐंठन को कम करने में मदद करते हैं। 🥚' },
    { category: 'health_tip', title: 'नींबू से बढ़ाएं आयरन का अवशोषण', fact: 'अपनी दाल या हरी सब्जियों पर आधा नींबू (विटामिन सी) निचोड़ें। विटामिन सी पौधे-आधारित आयरन अवशोषण को तीन गुना कर देता है! 🍋' },
    { category: 'health_tip', title: 'हड्डियों के स्वास्थ्य के लिए रागी', fact: 'रागी में अन्य अनाजों की तुलना में 30 गुना अधिक कैल्शियम होता है। किशोर विकास और हड्डियों की मजबूती के लिए उत्कृष्ट। 🌾' },
    { category: 'health_tip', title: 'ऐंठन कम करने के लिए हाइड्रेटेड रहें', fact: 'निर्जलीकरण से मांसपेशियों में संकुचन होता है, जिससे दर्द बढ़ सकता है। गर्म पानी पीने से गर्भाशय की मांसपेशियां शिथिल होती हैं। 💧' }
  ],
  kn: [
    { category: 'myth_buster', title: 'ಅಪನಂಬಿಕೆ: ಹುಳಿ ಆಹಾರ ಮುಟ್ಟು ನಿಲ್ಲಿಸುತ್ತದೆ', fact: 'ಉಪ್ಪಿನಕಾಯಿ ಅಥವಾ ಹುಣಸೆಹಣ್ಣಿನಂತಹ ಹುಳಿ ಆಹಾರಗಳು ಮುಟ್ಟಿನ ಹರಿವಿನ ಮೇಲೆ ಯಾವುದೇ ಪರಿಣಾಮ ಬೀರಲ್ಲ. ನಿಂಬೆಹಣ್ಣಿನ ವಿಟಮಿನ್ ಸಿ ಕಬ್ಬಿಣಾಂಶವನ್ನು ಹೆಚ್ಚು ಹೀರಿಕೊಳ್ಳಲು ನೆರವಾಗುತ್ತದೆ! 🍋' },
    { category: 'myth_buster', title: 'ಅಪನಂಬಿಕೆ: ಹಾಲು ಮತ್ತು ಮೊಟ್ಟೆ ತಿನ್ನಬಾರದು', fact: 'ಹಾಲು ಮತ್ತು ಮೊಟ್ಟೆಗಳು ಕ್ಯಾಲ್ಸಿಯಂ ಮತ್ತು ಪ್ರೋಟೀನ್‌ಗಳ ಅತ್ಯುತ್ತಮ ಮೂಲಗಳಾಗಿವೆ. ಅವು ಶಕ್ತಿಯನ್ನು ನೀಡುತ್ತವೆ ಮತ್ತು ಮುಟ್ಟಿನ ಹೊಟ್ಟೆನೋವನ್ನು ಕಡಿಮೆ ಮಾಡುತ್ತವೆ. 🥚' },
    { category: 'health_tip', title: 'ಕಬ್ಬಿಣಾಂಶ ಹೀರಿಕೊಳ್ಳಲು ನಿಂಬೆಹಣ್ಣು ಬಳಸಿ', fact: 'ಬೇಳೆ ಸಾರು ಅಥವಾ ಸೊಪ್ಪಿನ ಪಲ್ಯದ ಮೇಲೆ ಅರ್ಧ ನಿಂಬೆಹಣ್ಣು ಹಿಂಡಿ. ಇದರಿಂದ ದೇಹವು ಮೂರು ಪಟ್ಟು ಹೆಚ್ಚಿನ ಕಬ್ಬಿಣಾಂಶವನ್ನು ಹೀರಲು ಸಾಧ್ಯವಾಗುತ್ತದೆ! 🍋' },
    { category: 'health_tip', title: 'ಮೂಳೆ ಆರೋಗ್ಯಕ್ಕೆ ರಾಗಿ', fact: 'ರಾಗಿಯಲ್ಲಿ ಇತರ ಧಾನ್ಯಗಳಿಗಿಂತ 30 ಪಟ್ಟು ಹೆಚ್ಚು ಕ್ಯಾಲ್ಸಿಯಂ ಇರುತ್ತದೆ. ಹದಿಹರೆಯದವರ ಬೆಳವಣಿಗೆ ಮತ್ತು ಮೂಳೆ ಬಲಕ್ಕೆ ಇದು ಅತ್ಯುತ್ತಮ. 🌾' },
    { category: 'health_tip', title: 'ಹೊಟ್ಟೆನೋವು ಕಡಿಮೆ ಮಾಡಲು ನೀರು ಕುಡಿಯಿರಿ', fact: 'ದೇಹದಲ್ಲಿ ನಿರ್ಜಲೀಕರಣ ಉಂಟಾದರೆ ಹೊಟ್ಟೆನೋವು ಹೆಚ್ಚಾಗಬಹುದು. ಬಿಸಿ ನೀರು ಕುಡಿಯುವುದರಿಂದ ಗರ್ಭಾಶಯದ ಸ್ನಾಯುಗಳು ಸಡಿಲಗೊಳ್ಳುತ್ತವೆ. 💧' }
  ],
  te: [
    { category: 'myth_buster', title: 'అపోహ: పుల్లని ఆహారం తింటే పీరియడ్స్ ఆగుతాయి', fact: 'చింతపండు, ఊరగాయ లాంటి పుల్లని పదార్థాల వల్ల పీరియడ్స్ ప్రవాహం ఆగదు. సిట్రస్ పండ్లలోని విటమిన్ సి ఐరన్ గ్రహణ శక్తిని పెంచుతుంది! 🍋' },
    { category: 'myth_buster', title: 'అపోహ: పాలు మరియు గుడ్లు తినకూడదు', fact: 'పాలు, గుడ్లు క్యాల్షియం మరియు ప్రొటీన్ల యొక్క అద్భుతమైన వనరులు. ఇవి శరీరానికి శక్తిని ఇస్తాయి మరియు కడుపు నొప్పిని తగ్గిస్తాయి. 🥚' },
    { category: 'health_tip', title: 'నిమ్మరసంతో ఐరన్ పెంచండి', fact: 'పప్పు లేదా ఆకుకూరలపై నిమ్మరసం పిండండి. విటమిన్ సి మొక్కల ఆధారిత ఐరన్ శోషణను మూడు రెట్లు పెంచుతుంది! 🍋' },
    { category: 'health_tip', title: 'ఎముకల బలానికి రాగి', fact: 'ఇతర తృణధాన్యాల కంటే రాగులలో 30 రెట్లు ఎక్కువ క్యాల్షియం ఉంటుంది. కౌమార బాలికల ఎదుగుదలకు, ఎముకల బలానికి ఇది చాలా మంచిది. 🌾' },
    { category: 'health_tip', title: 'నొప్పి తగ్గడానికి తగినంత నీరు తాగండి', fact: 'డీహైడ్రేషన్ వల్ల కండరాలు బిగుసుకుపోయి నొప్పి పెరుగుతుంది. గోరువెచ్చని నీరు తాగడం వల్ల గర్భాశయ కండరాలు సడలుతాయి. 💧' }
  ],
  ta: [
    { category: 'myth_buster', title: 'மூடநம்பிக்கை: புளிப்பு உணவுகள் மாதவிடாயை தடுக்கும்', fact: 'புளிப்பு உணவுகள் மாதவிடாய் ஓட்டத்தை பாதிக்காது. எலுமிச்சையிலுள்ள வைட்டமின் சி இரும்புச்சத்தை உடல் உறிஞ்ச வழிவகை செய்கிறது! 🍋' },
    { category: 'myth_buster', title: 'மூடநம்பிக்கை: பால் மற்றும் முட்டைகளை தவிர்க்க வேண்டும்', fact: 'பால் மற்றும் முட்டைகள் கால்சியம் மற்றும் புரதச்சத்தின் சிறந்த ஆதாரங்கள் ஆகும். இவை உடலுக்கு வலிமை தந்து வயிற்று வலியை குறைக்கின்றன. 🥚' },
    { category: 'health_tip', title: 'எலுமிச்சை கொண்டு இரும்புச்சத்தை கூட்டுங்கள்', fact: 'பறுப்பு அல்லது கீரையில் அரை எலுமிச்சையை பிழியவும். வைட்டமின் சி தாவரவகை இரும்பு உறிஞ்சுதலை மூன்று மடங்கு கூட்டுகிறது! 🍋' },
    { category: 'health_tip', title: 'எலும்பு ஆரோக்கியத்திற்கு ராகி', fact: 'ராகியில் மற்ற தானியங்களை விட 30 மடங்கு அதிக கால்சியம் உள்ளது. வளரிளம் பெண்களின் எலும்பு வளர்ச்சிக்கு இது மிகவும் சிறந்தது. 🌾' },
    { category: 'health_tip', title: 'வயிற்றுவலியை குறைக்க நீர் அருந்துங்கள்', fact: 'நீர்ச்சத்து குறைப்பாடு தசைപ്പിடிப்பை உண்டாக்கி வயிற்றுவலியை அதிகரிக்கும். வெதுவெதுப்பான நீர் குடிப்பது கர்ப்பப்பை தசைகளை தளர்த்தும். 💧' }
  ],
  ml: [
    { category: 'myth_buster', title: 'അന്ധവിശ്വാസം: പുളിയുള്ള ഭക്ഷണങ്ങൾ ആർത്തവത്തെ ബാധിക്കും', fact: 'പൂളിയുള്ള ഭക്ഷണങ്ങൾ ആർത്തവത്തെ ബാധിക്കില്ല. നാരങ്ങയിലെ വിറ്റാമിൻ സി ഇരുമ്പ് ആഗിരണം വർദ്ധിപ്പിക്കുകയാണ് ചെയ്യുന്നത്! 🍋' },
    { category: 'myth_buster', title: 'അന്ധവിശ്വാസം: പാലും മുട്ടയും ഒഴിവാക്കണം', fact: 'പാലും മുട്ടയും കാൽസ്യത്തിന്റെയും പ്രോട്ടീന്റെയും മികച്ച ഉറവിടങ്ങളാണ്. ഇവ ശരീരത്തിന് ബലം നൽകുകയും വേദന കുറയ്ക്കുകയും ചെയ്യുന്നു. 🥚' },
    { category: 'health_tip', title: 'ഇരുമ്പ് ആഗിരണം കൂട്ടാൻ നാരങ്ങ', fact: 'പരിപ്പിലോ പച്ചക്കറിയിലോ അല്പം നാരങ്ങ നീരൊഴിക്കൂ. വിറ്റാമിൻ സി ഇരുമ്പ് ആഗിരണം ചെയ്യാൻ മൂന്നിരട്ടി സഹായിക്കും! 🍋' },
    { category: 'health_tip', title: 'എല്ലുകളുടെ ആരോഗ്യത്തിന് റാഗി', fact: 'റാഗിയിൽ മറ്റ് ധാന്യങ്ങളേക്കാൾ 30 മടങ്ങ് കാൽസ്യം അടങ്ങിയിരിക്കുന്നു. കൗമാരക്കാരുടെ എല്ലുകളുടെ വളർച്ചയ്ക്ക് ഇത് വളരെ ഉത്തമമാണ്. 🌾' },
    { category: 'health_tip', title: 'വേദന കുറയ്ക്കാൻ നിർജ്ജലീകരണം ഒഴിവാക്കൂ', fact: 'നിർജ്ജലീകരണം പേശീവലിവ് കൂട്ടി വയറുവേദന വർദ്ധിപ്പിക്കും. ചൂടുവെള്ളം കുടിക്കുന്നത് ഗർഭാശയ പേശികളെ അയവുള്ളതാക്കും. 💧' }
  ],
  mr: [
    { category: 'myth_buster', title: 'भ्रम: आंबट खाल्ल्याने मासिक पाळी थांबते', fact: 'लोणचे या चिंचेमुळे मासिक पाळीच्या प्रवाहावर काहीही परिणाम होत नाही. लिंबामधील व्हिटॅमिन सी शरीराला लोह शोषून घेण्यास मदत करते! 🍋' },
    { category: 'myth_buster', title: 'भ्रम: दूध आणि अंडी टाळावीत', fact: 'दूध आणि अंडी कॅल्शियम आणि प्रथिनांचे उत्तम स्रोत आहेत. ते शरीराला ताकद देतात आणि पोटदुखी कमी करतात. 🥚' },
    { category: 'health_tip', title: 'लिंबाने वाढवा लोह शोषण', fact: 'वरण किंवा पालेभाज्यांवर लिंबू पिळा. व्हिटॅमिन सी वनस्पती-आधारित लोह शोषण तीन पटीने वाढवते! 🍋' },
    { category: 'health_tip', title: 'हाडांच्या मजबुतीसाठी नाचणी/रागी', fact: 'नाचणीमध्ये इतर धान्यांच्या तुलनेत ३० पट जास्त कॅल्शियम असते. किशोरवयीन मुलींच्या हाडांच्या वाढीसाठी उत्कृष्ट. 🌾' },
    { category: 'health_tip', title: 'पोटदुखी कमी करण्यासाठी भरपूर पाणी प्या', fact: 'डिहायड्रेशनमुळे स्नायू आकुंचन पावतात, ज्यामुळे वेदना वाढू शकते. कोमट पाणी प्यायल्याने गर्भाशयाचे स्नायू शिथिल होतात. 💧' }
  ]
};

const LOCALIZED_DRIVES = {
  en: [
    { name: 'Ramapura', district: 'Dharwad', urgencyScore: 82, status: 'Urgent Drive Needed', recommendedAction: '⚠️ Send ASHA workers with organic nutrition kits (Ragi, Dates, Jaggery) to Ramapura.' },
    { name: 'Shirol', district: 'Davangere', urgencyScore: 18, status: 'Satisfactory', recommendedAction: '✅ Shirol shows healthy dietary scores. Maintain regular support.' }
  ],
  hi: [
    { name: 'रामपुरा', district: 'धारवाड़', urgencyScore: 82, status: 'तत्काल अभियान आवश्यक', recommendedAction: '⚠️ रामपुरा में जैविक पोषण किट (रागी, खजूर, गुड़) के साथ आशा कार्यकर्ताओं को भेजें।' },
    { name: 'शिरोल', district: 'दावणगेरे', urgencyScore: 18, status: 'संतोषजनक', recommendedAction: '✅ शिरोल स्वस्थ आहार स्कोर दिखाता है। नियमित सहायता बनाए रखें।' }
  ],
  kn: [
    { name: 'ರಾಮಪುರ', district: 'ಧಾರವಾಡ', urgencyScore: 82, status: 'ತುರ್ತು ಆಹಾರ ವಿತರಣೆ ಅಗತ್ಯ', recommendedAction: '⚠️ ರಾಮಪುರಕ್ಕೆ ಸಾವಯವ ಪೌಷ್ಟಿಕಾಂಶದ ಕಿಟ್‌ಗಳೊಂದಿಗೆ (ರಾಗಿ, ಖರ್ಜೂರ, ಬೆಲ್ಲ) ಆಶಾ ಕಾರ್ಯಕರ್ತೆಯರನ್ನು ಕಳುಹಿಸಿ.' },
    { name: 'ಶಿರೋಳ', district: 'ದಾವಣಗೆರೆ', urgencyScore: 18, status: 'ತೃಪ್ತಿಕರ', recommendedAction: '✅ ಶಿರೋಳ ಗ್ರಾಮದಲ್ಲಿ ಉತ್ತಮ ಆಹಾರ ಪದ್ಧತಿ ಇದೆ. ಎಂದಿನಂತೆ ಪ್ರೋತ್ಸಾಹಿಸಿ.' }
  ],
  te: [
    { name: 'రామపురం', district: 'ధార్వాడ్', urgencyScore: 82, status: 'అత్యవసర డ్రైవ్ అవసరం', recommendedAction: '⚠️ రామపురానికి సేంద్రీయ పోషకాహార కిట్‌లతో (రాగులు, ఖర్జూరం, బెల్లం) ఆశా కార్యకర్తలను పంపండి.' },
    { name: 'శిరోల్', district: 'దావణగెరె', urgencyScore: 18, status: 'సంతృప్తికరం', recommendedAction: '✅ శిరోల్ ఆరోగ్యకరమైన ఆహార స్కోర్‌లను చూపుతోంది. మద్దతు కొనసాగించండి.' }
  ],
  ta: [
    { name: 'இராமாபுரம்', district: 'தார்வாட்', urgencyScore: 82, status: 'அவசர முகாம் தேவை', recommendedAction: '⚠️ இராமாபுரத்திற்கு சத்துணவு பெட்டகங்களுடன் (ராகி, பேரீச்சை, வெல்லம்) ஆஷா பணியாளர்களை அனுப்பவும்.' },
    { name: 'ஷிரோல்', district: 'தாவணகரே', urgencyScore: 18, status: 'திருப்திகரமானது', recommendedAction: '✅ ஷிரோல் ஆரோக்கியமான உணவு முறையைக் காட்டுகிறது. தொடர்ந்து ஆதரவளிக்கவும்.' }
  ],
  ml: [
    { name: 'രാമപുരം', district: 'ധാർവാഡ്', urgencyScore: 82, status: 'ഉടൻ ക്യാമ്പ് ആവശ്യമാണ്', recommendedAction: '⚠️ രാമപുരത്തേക്ക് പോഷകാഹാര കിറ്റുകളുമായി (റാഗി, ഈന്തപ്പഴം, ശർക്കര) ആശാ പ്രവർത്തകരെ അയക്കുക.' },
    { name: 'శిരോൾ', district: 'ദാവൻഗരെ', urgencyScore: 18, status: 'തൃപ്തികരമാണ്', recommendedAction: '✅ ഷിരോളിൽ മികച്ച ഭക്ഷണക്രമം കാണിക്കുന്നു. പിന്തുണ തുടരുക.' }
  ],
  mr: [
    { name: 'रामपूर', district: 'धारवाड', urgencyScore: 82, status: 'तातडीची मोहीम आवश्यक', recommendedAction: '⚠️ रामपूरमध्ये सेंद्रिय पोषण किटसह (नाचणी, खजूर, गूळ) आशा कार्यकर्त्यांना पाठवा.' },
    { name: 'शिरोळ', district: 'दावणगेरे', urgencyScore: 18, status: 'समाधानकारक', recommendedAction: '✅ शिरोळमध्ये निरोगी आहार स्कोअर दिसत आहेत. नियमित मदत सुरू ठेवा.' }
  ]
};

export default function Nutrition() {
  const { language } = useLanguage();
  const [activeTab, setActiveTab] = useState('tracker');
  const [loading, setLoading] = useState(false);

  // --- Tracker States ---
  const [meals, setMeals] = useState('');
  const [waterGlasses, setWaterGlasses] = useState(6);
  const [junkFood, setJunkFood] = useState('rarely');
  const [ironRich, setIronRich] = useState(false);
  const [selectedSymptoms, setSelectedSymptoms] = useState([]);
  const [selectedConditions, setSelectedConditions] = useState([]);

  // --- Profile state for predictions ---
  const [userAge, setUserAge] = useState(() => {
    const saved = localStorage.getItem('sakhi-user');
    if (saved) {
      try { return JSON.parse(saved).age || 17; } catch { return 17; }
    }
    return 17;
  });

  // --- Dynamic Fetch States ---
  const [history, setHistory] = useState([]);
  const [tips, setTips] = useState(() => LOCALIZED_TIPS[language] || LOCALIZED_TIPS.en);
  const [drives, setDrives] = useState(() => LOCALIZED_DRIVES[language] || LOCALIZED_DRIVES.en);
  const [latestPrediction, setLatestPrediction] = useState(null);
  const [ageGroupGuide, setAgeGroupGuide] = useState('adolescent');

  const symptomsList = [
    { id: 'fatigue', label: language === 'kn' ? 'ಸದಾ ಸುಸ್ತು / ಆಯಾಸ' : language === 'hi' ? 'थकान' : language === 'te' ? 'అలసట' : language === 'ta' ? 'சோர்வு' : language === 'ml' ? 'ക്ഷീണം' : language === 'mr' ? 'थकवा' : 'Constant Fatigue' },
    { id: 'weakness', label: language === 'kn' ? 'ಸಾಮಾನ್ಯ ನಿಶ್ಯಕ್ತಿ / ದೌರ್ಬಲ್ಯ' : language === 'hi' ? 'कमजोरी' : language === 'te' ? 'నీరసం' : language === 'ta' ? 'பலவீனம்' : language === 'ml' ? 'ശരീര തളർച്ച' : language === 'mr' ? 'अशक्तपणा' : 'General Weakness' },
    { id: 'pale skin', label: language === 'kn' ? 'ಬಿಳಿಚಿಕೊಂಡ ಚರ್ಮ / ರಕ್ತಹೀನತೆ' : language === 'hi' ? 'त्वचा का पीलापन' : language === 'te' ? 'చర్మం పాలిపోవడం' : language === 'ta' ? 'வெளுத்த தோல்' : language === 'ml' ? 'വിളർച്ച' : language === 'mr' ? 'त्वचा पिवळी पडणे' : 'Pale/Yellowish Skin' },
    { id: 'dizziness', label: language === 'kn' ? 'ತಲೆಸುತ್ತು / ತಲೆನೋವು' : language === 'hi' ? 'चक्कर / सिरदर्द' : language === 'te' ? 'కళ్ళు తిరగడం' : language === 'ta' ? 'தலைச்சுற்றல்' : language === 'ml' ? 'തലകறക്കം' : language === 'mr' ? 'ಚಕ್ಕರ್ ಏಣೆ' : 'Dizziness/Headache' },
    { id: 'breathlessness', label: language === 'kn' ? 'ಉಸಿರಾಟದ ತೊಂದರೆ' : language === 'hi' ? 'सांस फूलना' : language === 'te' ? 'ఆయాసం' : 'Shortness of Breath' },
    { id: 'weight loss', label: language === 'kn' ? 'ಹಠಾತ್ ತೂಕ ನಷ್ಟ' : language === 'hi' ? 'वजन घटना' : language === 'te' ? 'బరువు తగ్గడం' : 'Sudden Weight Loss' },
    { id: 'hair loss', label: language === 'kn' ? 'ಕೂದಲು ಉದುರುವುದು' : language === 'hi' ? 'बाल झड़ना' : language === 'te' ? 'జుಟ್ಟು రాలడం' : 'Hair Loss' }
  ];

  const conditionsList = [
    { id: 'heavy bleeding', label: language === 'kn' ? 'ಮುಟ್ಟಿನ ಸಮಯದಲ್ಲಿ ಅತಿಯಾದ ರಕ್ತಸ್ರಾವ' : language === 'hi' ? 'अत्यधिक रक्तस्राव' : language === 'te' ? 'అధిక రక్తస్రావం' : language === 'ta' ? 'அதிக உதிரப்போக்கு' : language === 'ml' ? 'അമിത രക്തസ്രാവം' : language === 'mr' ? 'अत्यधिक रक्तस्त्राव' : 'Heavy Bleeding' },
    { id: 'pregnancy', label: language === 'kn' ? 'ಗರ್ಭಿಣಿ' : language === 'hi' ? 'गर्भावस्था' : language === 'te' ? 'గర్భధారణ' : language === 'ta' ? 'கர்ப்பம்' : language === 'ml' ? 'ഗർഭാവസ്ഥ' : language === 'mr' ? 'गर्भावस्था' : 'Pregnancy' },
    { id: 'breastfeeding', label: language === 'kn' ? 'ಸ್ತನ್ಯಪಾನ' : language === 'hi' ? 'स्तनपान' : 'Breastfeeding' },
    { id: 'irregular cycle', label: language === 'kn' ? 'ಅನಿಯಮಿತ ಋತುಚಕ್ರ' : language === 'hi' ? 'अनियमित मासिक धर्म' : 'Irregular Periods' }
  ];

  const ageGuidelines = {
    adolescent: {
      title: language === 'kn' ? 'ಹದಿಹರೆಯದ ಬಾಲಕಿಯರು (10-19 ವರ್ಷ)' : language === 'hi' ? 'किशोर लड़कियां (10-19 वर्ष)' : 'Adolescent Girls (10–19 Years)',
      description: language === 'kn' ? 'ವೇಗದ ದೈಹಿಕ ಬೆಳವಣಿಗೆ ಮತ್ತು ಪೀರಿಯಡ್ಸ್ ಆರಂಭವಾಗುವ ಸಮಯ. ದೇಹಕ್ಕೆ ಹೆಚ್ಚಿನ ಕಬ್ಬಿಣಾಂಶ, ಪ್ರೋಟೀನ್ ಮತ್ತು ಕ್ಯಾಲ್ಸಿಯಂ ಅಗತ್ಯವಿದೆ.' : language === 'hi' ? 'तेजी से शारीरिक विकास और मासिक धर्म की शुरुआत। शरीर को उच्च आयरन, कैल्शियम और प्रोटीन की आवश्यकता होती है।' : 'Rapid physical growth and onset of periods. Body requires high iron, calcium, and protein.',
      foods: [
        { name: language === 'kn' ? 'ಹಸಿರು ಸೊಪ್ಪು ತರಕಾರಿಗಳು' : 'Iron-rich greens', details: language === 'kn' ? 'ಪಾಲಕ್ ಸೊಪ್ಪು, ಮೆಂತೆ ಸೊಪ್ಪು, ನುಗ್ಗೆ ಸೊಪ್ಪು.' : 'Spinach (Palak), Methi, Coriander, Moringa leaves.' },
        { name: language === 'kn' ? 'ವಿಟಮಿನ್ ಸಿ ಹಣ್ಣುಗಳು' : 'Vitamin C boosters', details: language === 'kn' ? 'ನೆಲ್ಲಿಕಾಯಿ, ನಿಂಬೆಹಣ್ಣು, ಪೇರಲ, ಕಿತ್ತಳೆ ಹಣ್ಣು.' : 'Amla, Lemons, Guavas, Oranges (eaten with iron foods to double absorption).' },
        { name: language === 'kn' ? 'ಕಾರ್ಬನ್ ಆಹಾರಗಳು' : 'Calcium support', details: language === 'kn' ? 'ರಾಗಿ ಅಂಬಲಿ, ರಾಗಿ ರೊಟ್ಟಿ, ಎಳ್ಳು, ಹಾಲು, ಮೊಸರು.' : 'Ragi (finger millet) porridge/roti, sesame seeds, milk, curd.' }
      ]
    },
    adult: {
      title: language === 'kn' ? 'ವಯಸ್ಕ ಮಹಿಳೆಯರು (20-40 ವರ್ಷ)' : language === 'hi' ? 'वयस्क महिलाएं (20-40 वर्ष)' : 'Adult Women (20–40 Years)',
      description: language === 'kn' ? 'ಹಾರ್ಮೋನ್ ಸಮತೋಲನ, ಗರ್ಭಾವಸ್ಥೆಯ ತಯಾರಿ ಮತ್ತು ದಿನನಿತ್ಯದ ಚೈತನ್ಯದ ಮೇಲೆ ಗಮನ ಹರಿಸಿ.' : language === 'hi' ? 'हार्मोनल संतुलन, प्रजनन स्वास्थ्य और दैनिक जीवन शक्ति पर ध्यान केंद्रित।' : 'Focused on hormonal balance, reproductive wellness, energy, and prenatal preparation.',
      foods: [
        { name: 'Folate rich', details: 'Sprouts, whole grains, green veggies, chickpeas.' },
        { name: 'Hormonal support fats', details: 'Groundnuts, almonds, sesame oil, ghee in moderation.' }
      ]
    },
    older: {
      title: language === 'kn' ? 'ಹಿರಿಯ ಮಹಿಳೆಯರು (40+ ವರ್ಷ)' : language === 'hi' ? 'ಬಡಿ ಉಮ್ರ ಕೀ ಮಹಿಲಾಯೇ (40+ ವರ್ಷ)' : 'Older Women (40+ Years)',
      description: language === 'kn' ? 'ಮೂಳೆ ಸಂರಕ್ಷಣೆ, ಹೃದಯದ ಕಾಳಜಿ ಮತ್ತು ಮುಟ್ಟು ನಿಲ್ಲುವ ಹಂತದ ಸಮತೋಲನ.' : language === 'hi' ? 'हड्डियों के संरक्षण, हृदय की देखभाल और रजोनिवृत्ति संतुलन पर ध्यान केंद्रित।' : 'Focused on bone preservation, cardiac health, menopause ease, and blood sugar control.',
      foods: [
        { name: 'High Calcium superfoods', details: 'Double ragi roti, curry leaves, dairy products.' },
        { name: 'Antioxidants', details: 'Turmeric, amla, carrot juice, beetroot juice.' }
      ]
    }
  };

  // --- Fetch History, Tips, Drives ---
  const speakText = (title, text) => {
    if (window.speakText) {
      window.speakText(`${title}. ${text}`);
    } else if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(`${title}. ${text}`);
      const mapping = { en: 'en-IN', hi: 'hi-IN', kn: 'kn-IN', te: 'te-IN', ta: 'ta-IN', ml: 'ml-IN', mr: 'mr-IN' };
      u.lang = mapping[language] || 'en-IN';
      u.rate = 0.85;
      window.speechSynthesis.speak(u);
    }
  };

  const fetchData = async () => {
    try {
      const user = JSON.parse(localStorage.getItem('sakhi-user') || '{}');
      const userId = user.id || '2';
      
      // History
      const histRes = await api.get(`/nutrition/history/${userId}`);
      if (histRes.data && histRes.data.logs) {
        setHistory(histRes.data.logs);
        if (histRes.data.logs.length > 0) {
          setLatestPrediction(histRes.data.logs[0].aiPrediction);
        }
      }

      // Tips
      const tipsRes = await api.get('/nutrition/tips');
      if (tipsRes.data) setTips(tipsRes.data);

      // Village Drives
      const drivesRes = await api.get('/nutrition/village-drives');
      if (drivesRes.data && drivesRes.data.villages && drivesRes.data.villages.length > 0) {
        setDrives(drivesRes.data.villages);
      }
    } catch (e) {
      console.log('API call failed, using local fallback state', e);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    setTips(LOCALIZED_TIPS[language] || LOCALIZED_TIPS.en);
    setDrives(LOCALIZED_DRIVES[language] || LOCALIZED_DRIVES.en);
  }, [language]);

  const handleSymptomToggle = (id) => {
    setSelectedSymptoms(prev =>
      prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]
    );
  };

  const handleConditionToggle = (id) => {
    setSelectedConditions(prev =>
      prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!meals.trim()) {
      return toast.error('Please mention what you ate today! 🍛');
    }

    setLoading(true);
    const user = JSON.parse(localStorage.getItem('sakhi-user') || '{}');
    const userId = user.id || '2';
    const userName = user.name || 'Priya Devi';
    const village = user.village || 'Hubli';
    const district = user.district || 'Dharwad';

    const payload = {
      userId,
      userName,
      userAge,
      village,
      district,
      meals: meals.split(',').map(m => m.trim()),
      waterIntake: waterGlasses,
      junkFoodFrequency: junkFood,
      ironRichFoods: ironRich,
      symptoms: selectedSymptoms,
      healthConditions: selectedConditions
    };

    try {
      const res = await api.post('/nutrition/log', payload);
      toast.success('Diet & Health Logged! 🥗');
      
      // Update local states
      setLatestPrediction(res.data.prediction);
      setHistory(prev => [res.data.log, ...prev]);
      
      // Reset form fields
      setMeals('');
      setWaterGlasses(6);
      setJunkFood('rarely');
      setIronRich(false);
      setSelectedSymptoms([]);
      setSelectedConditions([]);
      
      // Switch tab to show results
      setActiveTab('score');
      fetchData(); // Refresh logs/drives
    } catch (err) {
      console.log(err);
      // Offline fallback saving
      const offlineLog = {
        id: `nut_off_${Date.now()}`,
        ...payload,
        timestamp: new Date().toISOString(),
        aiPrediction: runOfflinePrediction(payload)
      };
      
      const pending = JSON.parse(localStorage.getItem('sakhi-pending-nutrition') || '[]');
      pending.push(offlineLog);
      localStorage.setItem('sakhi-pending-nutrition', JSON.stringify(pending));
      
      setLatestPrediction(offlineLog.aiPrediction);
      setHistory(prev => [offlineLog, ...prev]);
      
      toast.success('Saved locally! Will sync when connection restores 📱');
      setActiveTab('score');
    }
    setLoading(false);
  };

  // Static offline algorithm matching the backend logic
  const runOfflinePrediction = (log) => {
    let anemiaScore = log.ironRichFoods ? 15 : 45;
    let malnutScore = log.waterIntake < 5 ? 40 : log.waterIntake < 8 ? 20 : 5;
    
    if (log.symptoms.includes('fatigue')) anemiaScore += 25;
    if (log.symptoms.includes('weakness')) anemiaScore += 15;
    if (log.symptoms.includes('pale skin')) anemiaScore += 20;
    if (log.symptoms.includes('weight loss')) malnutScore += 30;
    
    if (log.healthConditions.includes('heavy bleeding')) anemiaScore += 30;
    if (log.junkFoodFrequency === 'daily') malnutScore += 20;

    const anemiaRisk = anemiaScore > 65 ? 'High' : anemiaScore > 35 ? 'Medium' : 'Low';
    const malnutritionRisk = malnutScore > 60 ? 'High' : malnutritionScore > 30 ? 'Medium' : 'Low';

    const recs = [];
    if (anemiaRisk !== 'Low') recs.push('🥬 Eat green leafy vegetables and dates. Squeeze lemon over your foods.');
    if (malnutritionRisk !== 'Low') recs.push('🌾 Eat Ragi porridge/roti and germinated sprouts for protein.');
    if (log.waterIntake < 8) recs.push('💧 Increase hydration: Aim for 8-10 glasses of water daily.');

    return {
      anemiaScore,
      anemiaRisk,
      malnutritionScore: malnutScore,
      malnutritionRisk,
      recommendations: recs.length > 0 ? recs : ['✅ Maintain your current balanced diet! Good job.']
    };
  };

  return (
    <div style={{ minHeight: '100vh', paddingBottom: 90 }}>
      {/* --- HEADER --- */}
      <div style={{ padding: '20px 24px 0' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 900, display: 'flex', alignItems: 'center', gap: 8 }}>
              🥗 <span className="gradient-text">Nutrition & Health</span>
            </h1>
            <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.45)', marginTop: 2 }}>
              Personalized Dietary Care & Risk Prevention
            </p>
          </div>
          <button
            onClick={() => { fetchData(); toast.success('Data synchronized!'); }}
            style={{ width: 36, height: 36, borderRadius: '50%', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justify: 'center', color: '#f43f5e', cursor: 'pointer' }}
          >
            <RefreshCw size={15} />
          </button>
        </div>
      </div>

      {/* --- TABS --- */}
      <div style={{ padding: '14px 24px 0', display: 'flex', gap: 6, overflowX: 'auto', scrollbarWidth: 'none' }}>
        {[
          { id: 'tracker', label: '📝 Habit Tracker' },
          { id: 'score', label: '📈 My AI Score' },
          { id: 'guide', label: '🌾 Age Diet Guide' },
          { id: 'tips', label: '💡 Myths & Tips' },
          { id: 'asha', label: '👩‍⚕️ Village drives' }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              whiteSpace: 'nowrap',
              padding: '9px 14px',
              borderRadius: 12,
              fontSize: 12,
              fontWeight: activeTab === tab.id ? 700 : 400,
              cursor: 'pointer',
              border: `1px solid ${activeTab === tab.id ? 'rgba(244,63,94,0.5)' : 'rgba(255,255,255,0.1)'}`,
              background: activeTab === tab.id ? 'rgba(244,63,94,0.15)' : 'rgba(255,255,255,0.04)',
              color: activeTab === tab.id ? '#f43f5e' : 'rgba(255,255,255,0.5)'
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* --- CONTENT AREA --- */}
      <AnimatePresence mode="wait">
        {/* --- TRACKER TAB --- */}
        {activeTab === 'tracker' && (
          <motion.div
            key="tracker"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            style={{ padding: '16px 24px' }}
          >
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {/* Daily Meals */}
              <div className="glass-card" style={{ padding: 18 }}>
                <label style={{ fontSize: 13, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
                  <Utensils size={15} style={{ color: '#f43f5e' }} /> Meals eaten today (आज का भोजन) *
                </label>
                <textarea
                  className="input-field"
                  rows={2}
                  placeholder="e.g. Rice, Roti, Dal, Potatoes, Tea, Banana..."
                  value={meals}
                  onChange={e => setMeals(e.target.value)}
                  style={{ resize: 'none', fontSize: 13 }}
                />
                <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.4)', marginTop: 4, display: 'block' }}>
                  Mention items separated by commas.
                </span>
              </div>

              {/* Water intake */}
              <div className="glass-card" style={{ padding: 18 }}>
                <label style={{ fontSize: 13, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6, marginBottom: 12 }}>
                  <Droplets size={15} style={{ color: '#3b82f6' }} /> Water Intake (पानी की मात्रा)
                </label>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', gap: 4 }}>
                    {[...Array(12)].map((_, i) => (
                      <motion.div
                        key={i}
                        animate={{ scale: i < waterGlasses ? [1, 1.2, 1] : 1 }}
                        style={{
                          width: 14,
                          height: 20,
                          borderRadius: '40% 40% 50% 50%',
                          background: i < waterGlasses ? '#3b82f6' : 'rgba(255,255,255,0.1)',
                          cursor: 'pointer'
                        }}
                        onClick={() => setWaterGlasses(i + 1)}
                      />
                    ))}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <button
                      type="button"
                      onClick={() => setWaterGlasses(Math.max(1, waterGlasses - 1))}
                      style={{ width: 28, height: 28, borderRadius: '50%', background: 'rgba(255,255,255,0.1)', border: 'none', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                    >
                      <Minus size={12} />
                    </button>
                    <span style={{ fontSize: 14, fontWeight: 800, minWidth: 50, textAlign: 'center' }}>
                      {waterGlasses} glass
                    </span>
                    <button
                      type="button"
                      onClick={() => setWaterGlasses(Math.min(12, waterGlasses + 1))}
                      style={{ width: 28, height: 28, borderRadius: '50%', background: 'rgba(255,255,255,0.1)', border: 'none', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                    >
                      <Plus size={12} />
                    </button>
                  </div>
                </div>
              </div>

              {/* Fast Food & Iron Intake */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div className="glass-card" style={{ padding: 14 }}>
                  <label style={{ fontSize: 12, color: 'rgba(255,255,255,0.6)', display: 'block', marginBottom: 6 }}>
                    Junk food consumption?
                  </label>
                  <select
                    className="input-field"
                    value={junkFood}
                    onChange={e => setJunkFood(e.target.value)}
                    style={{ padding: '8px 10px', fontSize: 12 }}
                  >
                    <option value="rarely" style={{ background: '#1a0a2e' }}>Rarely (कभी कभार)</option>
                    <option value="weekly" style={{ background: '#1a0a2e' }}>Weekly (सप्ताह में)</option>
                    <option value="daily" style={{ background: '#1a0a2e' }}>Daily (रोजाना)</option>
                  </select>
                </div>
                <div
                  className="glass-card"
                  style={{
                    padding: 14,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    border: ironRich ? '1px solid rgba(16,185,129,0.4)' : '1px solid rgba(255,255,255,0.12)',
                    background: ironRich ? 'rgba(16,185,129,0.06)' : 'rgba(255,255,255,0.07)',
                    cursor: 'pointer'
                  }}
                  onClick={() => setIronRich(p => !p)}
                >
                  <label style={{ fontSize: 12, color: 'rgba(255,255,255,0.6)', display: 'block', marginBottom: 4, cursor: 'pointer' }}>
                    Iron-Rich food taken?
                  </label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 700, color: ironRich ? '#10b981' : 'rgba(255,255,255,0.4)' }}>
                    <CheckCircle size={14} /> {ironRich ? 'Yes (लिया है)' : 'No (नहीं लिया)'}
                  </div>
                </div>
              </div>

              {/* Age Entry in form for dynamic prediction */}
              <div className="glass-card" style={{ padding: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <label style={{ fontSize: 12, color: 'rgba(255,255,255,0.6)' }}>
                    Your Age (आपकी उम्र):
                  </label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <input
                      type="number"
                      value={userAge}
                      onChange={e => {
                        const val = Math.max(10, Math.min(100, Number(e.target.value)));
                        setUserAge(val);
                      }}
                      className="input-field"
                      style={{ width: 60, padding: '4px 8px', fontSize: 12, textAlign: 'center' }}
                    />
                    <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)' }}>years</span>
                  </div>
                </div>
              </div>

              {/* Symptoms */}
              <div className="glass-card" style={{ padding: 18 }}>
                <label style={{ fontSize: 13, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10 }}>
                  <Activity size={15} style={{ color: '#a855f7' }} /> Current Symptoms (लक्षण यदि कोई हो)
                </label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {symptomsList.map(s => {
                    const active = selectedSymptoms.includes(s.id);
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => handleSymptomToggle(s.id)}
                        style={{
                          padding: '6px 12px',
                          borderRadius: 20,
                          fontSize: 11,
                          fontWeight: 600,
                          cursor: 'pointer',
                          border: `1px solid ${active ? 'rgba(168,85,247,0.5)' : 'rgba(255,255,255,0.1)'}`,
                          background: active ? 'rgba(168,85,247,0.15)' : 'rgba(255,255,255,0.04)',
                          color: active ? '#c084fc' : 'rgba(255,255,255,0.6)'
                        }}
                      >
                        {s.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Health Conditions */}
              <div className="glass-card" style={{ padding: 18 }}>
                <label style={{ fontSize: 13, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10 }}>
                  <Heart size={15} style={{ color: '#f43f5e' }} /> Health Status (स्वास्थ्य की स्थिति)
                </label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {conditionsList.map(c => {
                    const active = selectedConditions.includes(c.id);
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => handleConditionToggle(c.id)}
                        style={{
                          padding: '6px 12px',
                          borderRadius: 20,
                          fontSize: 11,
                          fontWeight: 600,
                          cursor: 'pointer',
                          border: `1px solid ${active ? 'rgba(244,63,94,0.5)' : 'rgba(255,255,255,0.1)'}`,
                          background: active ? 'rgba(244,63,94,0.15)' : 'rgba(255,255,255,0.04)',
                          color: active ? '#fca5a5' : 'rgba(255,255,255,0.6)'
                        }}
                      >
                        {c.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <motion.button
                type="submit"
                disabled={loading}
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
                style={{
                  width: '100%',
                  padding: '14px',
                  borderRadius: 14,
                  border: 'none',
                  background: 'linear-gradient(135deg,#f43f5e,#a855f7)',
                  color: 'white',
                  fontSize: 14,
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                  boxShadow: '0 8px 30px rgba(244,63,94,0.35)'
                }}
              >
                <Sparkles size={16} />
                {loading ? 'Analyzing Diet...' : 'Analyze My Diet (आहार का विश्लेषण करें)'}
              </motion.button>
            </form>
          </motion.div>
        )}

        {/* --- SCORE & RECOMMENDATIONS TAB --- */}
        {activeTab === 'score' && (
          <motion.div
            key="score"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            style={{ padding: '16px 24px' }}
          >
            {latestPrediction ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {/* Score Summary Card */}
                <div
                  className="glass-card"
                  style={{
                    padding: 20,
                    background: 'linear-gradient(135deg, rgba(26,10,46,0.9), rgba(45,16,96,0.3))',
                    border: '1px solid rgba(244,63,94,0.25)',
                    textAlign: 'center'
                  }}
                >
                  <div style={{ fontSize: 13, fontWeight: 700, color: '#f9a8d4', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, marginBottom: 14 }}>
                    <Sparkles size={14} /> AI Health Risk Predictor
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 14 }}>
                    {/* Anemia */}
                    <div style={{ padding: '12px 10px', borderRadius: 14, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                      <div style={{ fontSize: 24, fontWeight: 900, color: latestPrediction.anemiaRisk === 'High' ? '#dc2626' : latestPrediction.anemiaRisk === 'Medium' ? '#f59e0b' : '#10b981' }}>
                        {latestPrediction.anemiaRisk}
                      </div>
                      <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.5)', marginTop: 4 }}>Anemia Risk (एनीमिया खतरा)</div>
                    </div>
                    {/* Malnutrition */}
                    <div style={{ padding: '12px 10px', borderRadius: 14, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                      <div style={{ fontSize: 24, fontWeight: 900, color: latestPrediction.malnutritionRisk === 'High' ? '#dc2626' : latestPrediction.malnutritionRisk === 'Medium' ? '#f59e0b' : '#10b981' }}>
                        {latestPrediction.malnutritionRisk}
                      </div>
                      <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.5)', marginTop: 4 }}>Malnutrition Risk (कुपोषण खतरा)</div>
                    </div>
                  </div>

                  {latestPrediction.needsUrgentSupport && (
                    <div style={{ display: 'flex', items: 'center', gap: 8, padding: '10px 12px', borderRadius: 12, background: 'rgba(220,38,38,0.15)', border: '1px solid rgba(220,38,38,0.3)', color: '#fca5a5', fontSize: 11, textAlign: 'left' }}>
                      <AlertTriangle size={15} style={{ flexShrink: 0, color: '#ef4444' }} />
                      <span>
                        <strong>Urgent Attention:</strong> High-risk score detected. Please check recommendations or consult the local ASHA worker.
                      </span>
                    </div>
                  )}
                </div>

                {/* Recommendations */}
                <div className="glass-card" style={{ padding: 18 }}>
                  <h3 style={{ fontSize: 14, fontWeight: 800, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
                    🍎 AI Food Recommendations (आहार सलाह)
                  </h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {latestPrediction.recommendations.map((rec, idx) => (
                      <motion.div
                        key={idx}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.1 }}
                        style={{
                          padding: '10px 12px',
                          borderRadius: 12,
                          background: 'rgba(255,255,255,0.04)',
                          borderLeft: '4px solid #f43f5e',
                          fontSize: 12,
                          color: 'rgba(255,255,255,0.85)',
                          lineHeight: 1.6
                        }}
                      >
                        {rec}
                      </motion.div>
                    ))}
                  </div>
                </div>

                {/* Log history list */}
                <div style={{ marginTop: 10 }}>
                  <h3 style={{ fontSize: 14, fontWeight: 800, color: 'rgba(255,255,255,0.6)', marginBottom: 10 }}>
                    🕒 Tracking History ({history.length} Logs)
                  </h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {history.slice(0, 4).map((log, i) => (
                      <div
                        key={log.id || i}
                        style={{
                          padding: '12px 14px',
                          borderRadius: 14,
                          background: 'rgba(255,255,255,0.04)',
                          border: '1px solid rgba(255,255,255,0.08)',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center'
                        }}
                      >
                        <div>
                          <div style={{ fontSize: 12, fontWeight: 700 }}>
                            🍛 {log.meals.slice(0, 3).join(', ')}{log.meals.length > 3 ? '...' : ''}
                          </div>
                          <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.4)', marginTop: 4 }}>
                            📅 {new Date(log.timestamp).toLocaleDateString()} · 💧 {log.waterIntake} glasses
                          </div>
                        </div>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <span style={{ fontSize: 10, padding: '2px 8px', borderRadius: 10, background: log.aiPrediction.anemiaRisk === 'High' ? 'rgba(220,38,38,0.2)' : 'rgba(16,185,129,0.2)', color: log.aiPrediction.anemiaRisk === 'High' ? '#ef4444' : '#10b981' }}>
                            Anemia: {log.aiPrediction.anemiaRisk}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="glass-card" style={{ padding: 30, textAlign: 'center', color: 'rgba(255,255,255,0.5)' }}>
                <Utensils size={36} style={{ color: '#f43f5e', marginBottom: 12, marginInline: 'auto' }} />
                <h3>No Logs Found</h3>
                <p style={{ fontSize: 12, marginTop: 4 }}>
                  Log your food habits under the tracker tab to view your AI analysis!
                </p>
                <button
                  onClick={() => setActiveTab('tracker')}
                  style={{ marginTop: 14, padding: '8px 16px', borderRadius: 10, background: 'rgba(244,63,94,0.15)', border: '1px solid rgba(244,63,94,0.3)', color: '#f43f5e', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}
                >
                  Track Diet Now
                </button>
              </div>
            )}
          </motion.div>
        )}

        {/* --- AGE DIET GUIDE TAB --- */}
        {activeTab === 'guide' && (
          <motion.div
            key="guide"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            style={{ padding: '16px 24px' }}
          >
            {/* Age selector buttons */}
            <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
              {[
                { id: 'adolescent', label: '👧 Adolescent (10-19)' },
                { id: 'adult', label: '👩 Adult (20-40)' },
                { id: 'older', label: '👵 Older (40+)' }
              ].map(group => (
                <button
                  key={group.id}
                  onClick={() => setAgeGroupGuide(group.id)}
                  style={{
                    flex: 1,
                    padding: '8px 10px',
                    borderRadius: 10,
                    fontSize: 11,
                    fontWeight: 700,
                    cursor: 'pointer',
                    border: ageGroupGuide === group.id ? '1px solid rgba(244,63,94,0.4)' : '1px solid rgba(255,255,255,0.1)',
                    background: ageGroupGuide === group.id ? 'rgba(244,63,94,0.12)' : 'rgba(255,255,255,0.03)',
                    color: ageGroupGuide === group.id ? '#f43f5e' : 'rgba(255,255,255,0.5)'
                  }}
                >
                  {group.label}
                </button>
              ))}
            </div>

            {/* Guideline Detail */}
            <div className="glass-card" style={{ padding: 18 }}>
              <h3 style={{ fontSize: 16, fontWeight: 900, color: '#f43f5e', marginBottom: 4 }}>
                {ageGuidelines[ageGroupGuide].title}
              </h3>
              <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.6)', lineHeight: 1.5, marginBottom: 16 }}>
                {ageGuidelines[ageGroupGuide].description}
              </p>

              <h4 style={{ fontSize: 12, fontWeight: 700, color: '#a855f7', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 10 }}>
                💡 Key Indigenous Foods to Eat:
              </h4>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {ageGuidelines[ageGroupGuide].foods.map((food, idx) => (
                  <div
                    key={idx}
                    style={{
                      padding: 12,
                      borderRadius: 12,
                      background: 'rgba(255,255,255,0.03)',
                      border: '1px solid rgba(255,255,255,0.06)'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ fontSize: 13, fontWeight: 800, color: '#f9a8d4' }}>{food.name}</div>
                      <button type="button" onClick={() => speakText(food.name, food.details)} style={{ background: 'none', border: 'none', color: '#f43f5e', cursor: 'pointer' }}><Volume2 size={13} /></button>
                    </div>
                    <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.7)', marginTop: 4, lineHeight: 1.4 }}>
                      {food.details}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* --- MYTHS & TIPS TAB --- */}
        {activeTab === 'tips' && (
          <motion.div
            key="tips"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            style={{ padding: '16px 24px' }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {tips.map((tip, idx) => (
                <div
                  key={idx}
                  className="glass-card"
                  style={{
                    padding: 16,
                    borderLeft: `4px solid ${tip.category === 'myth_buster' ? '#a855f7' : '#10b981'}`
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                    <span
                      style={{
                        fontSize: 10,
                        fontWeight: 800,
                        padding: '2px 8px',
                        borderRadius: 10,
                        background: tip.category === 'myth_buster' ? 'rgba(168,85,247,0.15)' : 'rgba(16,185,129,0.15)',
                        color: tip.category === 'myth_buster' ? '#c084fc' : '#34d399'
                      }}
                    >
                      {tip.category === 'myth_buster' ? '🚫 MYTH BUSTER' : '💡 HEALTH TIP'}
                    </span>
                    <button type="button" onClick={() => speakText(tip.title, tip.fact)} style={{ background: 'rgba(255,255,255,0.06)', border: 'none', borderRadius: '50%', width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#f43f5e', cursor: 'pointer' }}><Volume2 size={12} /></button>
                  </div>
                  <h3 style={{ fontSize: 13, fontWeight: 800, color: 'white', marginBottom: 6 }}>
                    {tip.title}
                  </h3>
                  <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.75)', lineHeight: 1.5 }}>
                    <strong>{tip.category === 'myth_buster' ? 'Fact: ' : 'Guide: '}</strong> {tip.fact}
                  </p>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* --- ASHA DRIVES TAB --- */}
        {activeTab === 'asha' && (
          <motion.div
            key="asha"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            style={{ padding: '16px 24px' }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {/* Info Header */}
              <div
                className="glass-card"
                style={{
                  padding: 16,
                  background: 'rgba(16,185,129,0.08)',
                  border: '1px solid rgba(16,185,129,0.2)'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                  <Info size={18} style={{ color: '#10b981', flexShrink: 0, marginTop: 2 }} />
                  <div>
                    <h3 style={{ fontSize: 13, fontWeight: 800, color: '#86efac' }}>ASHA Nutrition Intelligence</h3>
                    <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.6)', lineHeight: 1.5, marginTop: 4 }}>
                      Aggregated village dietary logs used to predict where local nutrient deficits require medical drive support or community food camps.
                    </p>
                  </div>
                </div>
              </div>

              {/* Village Drives List */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {drives.map((v, idx) => (
                  <div
                    key={v.name || idx}
                    className="glass-card"
                    style={{
                      padding: 16,
                      border: `1px solid ${v.urgencyScore > 70 ? 'rgba(220,38,38,0.3)' : v.urgencyScore > 40 ? 'rgba(245,158,11,0.3)' : 'rgba(16,185,129,0.2)'}`
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                      <div>
                        <h4 style={{ fontSize: 14, fontWeight: 800 }}>🏘️ {v.name}</h4>
                        <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)' }}>📍 {v.district}</span>
                      </div>
                      <span
                        style={{
                          fontSize: 10,
                          fontWeight: 700,
                          padding: '3px 8px',
                          borderRadius: 20,
                          background: v.urgencyScore > 70 ? 'rgba(220,38,38,0.12)' : v.urgencyScore > 40 ? 'rgba(245,158,11,0.12)' : 'rgba(16,185,129,0.12)',
                          color: v.urgencyScore > 70 ? '#ef4444' : v.urgencyScore > 40 ? '#f59e0b' : '#10b981'
                        }}
                      >
                        Urgency: {v.urgencyScore}%
                      </span>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 12, fontSize: 11 }}>
                      <div style={{ color: 'rgba(255,255,255,0.6)' }}>
                        🩸 High Anemia: <strong style={{ color: '#ef4444' }}>{v.highAnemiaCount || 0} cases</strong>
                      </div>
                      <div style={{ color: 'rgba(255,255,255,0.6)' }}>
                        🍲 Malnutrition: <strong style={{ color: '#f59e0b' }}>{v.highMalnutritionCount || 0} cases</strong>
                      </div>
                      <div style={{ color: 'rgba(255,255,255,0.6)' }}>
                        💧 Avg Water: <strong>{v.avgWaterIntake || 0} glasses</strong>
                      </div>
                      <div style={{ color: 'rgba(255,255,255,0.6)' }}>
                        📊 Total Logs: <strong>{v.totalLogs || 0} users</strong>
                      </div>
                    </div>

                    <div
                      style={{
                        padding: '10px 12px',
                        background: 'rgba(255,255,255,0.03)',
                        borderRadius: 10,
                        fontSize: 11,
                        lineHeight: 1.5,
                        color: 'rgba(255,255,255,0.8)',
                        borderLeft: `3px solid ${v.urgencyScore > 70 ? '#ef4444' : v.urgencyScore > 40 ? '#f59e0b' : '#10b981'}`
                      }}
                    >
                      {v.recommendedAction}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* --- BOTTOM NAV --- */}
      <BottomNav />
    </div>
  );
}
