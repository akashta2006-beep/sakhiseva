import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, MicOff, Volume2, VolumeX, X, AlertTriangle, Apple, Calendar, Landmark, BookOpen, MessageCircle, HelpCircle } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import toast from 'react-hot-toast';

// Language speech settings mapping
const SPEECH_SETTINGS = {
  en: { recognitionLang: 'en-IN', voiceLocale: 'en-IN', label: 'English' },
  hi: { recognitionLang: 'hi-IN', voiceLocale: 'hi-IN', label: 'हिंदी' },
  kn: { recognitionLang: 'kn-IN', voiceLocale: 'kn-IN', label: 'ಕನ್ನಡ' },
  te: { recognitionLang: 'te-IN', voiceLocale: 'te-IN', label: 'తెలుగు' },
  ta: { recognitionLang: 'ta-IN', voiceLocale: 'ta-IN', label: 'தமிழ்' },
  ml: { recognitionLang: 'ml-IN', voiceLocale: 'ml-IN', label: 'മലയാളം' },
  mr: { recognitionLang: 'mr-IN', voiceLocale: 'mr-IN', label: 'मराठी' }
};

// Multilingual translations for the assistant UI itself
const ASSISTANT_UI = {
  en: {
    welcome: "Hello sister! I am Sakhi. Tap me and speak! Try saying 'Help me' for SOS, 'Open nutrition' to see diet, or 'My period started today'.",
    listening: "Sakhi is listening... Speak now",
    notSupported: "Voice recognition is not supported on this browser.",
    ttsToggle: "Toggle Voice Output",
    close: "Close Assistant",
    speakBtn: "Tap to Speak",
    stopBtn: "Stop Listening",
    suggestionsHeader: "Try saying:",
    navSchemes: "Show government schemes",
    navNutrition: "Open nutrition tracker",
    sosCmd: "Help me / Emergency",
    periodCmd: "My period started today",
    nutritionCmd: "I ate rice and spinach",
    askDoctor: "Ask health question...",
    aiThinking: "Sakhi is analyzing...",
    sosActivated: "Emergency alert sent successfully! Open emergency call support.",
    periodLogged: "Your period start date has been successfully logged.",
    nutritionLogged: "Diet logged successfully! Squeeze lemon over dal to double iron absorption.",
    offlineSaved: "Saved in offline mode.",
    howCanIHelp: "How can I help you today?",
    cantHear: "Sorry, I didn't hear that. Could you please repeat?",
    navigated: "Navigating to page"
  },
  hi: {
    welcome: "नमस्ते बहन! मैं सखी हूँ। मुझसे बात करने के लिए बटन दबाएं। आप 'मदद करो' (SOS), 'पोषण खोलो' या 'मेरा पीरियड आज शुरू हुआ' कह सकती हैं।",
    listening: "सखी सुन रही है... बोलिए",
    notSupported: "इस ब्राउज़र में आवाज़ पहचान समर्थित नहीं है।",
    ttsToggle: "आवाज़ आउटपुट बदलें",
    close: "बंद करें",
    speakBtn: "बोलने के लिए दबाएं",
    stopBtn: "सुनना बंद करें",
    suggestionsHeader: "यह बोलकर देखें:",
    navSchemes: "सरकारी योजनाएं दिखाओ",
    navNutrition: "पोषण ट्रैकर खोलो",
    sosCmd: "बचाओ / मदद करो",
    periodCmd: "मेरा पीरियड आज शुरू हुआ",
    nutritionCmd: "मैंने चावल और पालक खाया",
    askDoctor: "स्वास्थ्य संबंधी सवाल पूछें...",
    aiThinking: "सखी विश्लेषण कर रही है...",
    sosActivated: "आपातकालीन अलर्ट सफलतापूर्वक भेजा गया! आपातकालीन कॉल शुरू की जा रही है।",
    periodLogged: "आपके पीरियड की तारीख सफलतापूर्वक दर्ज कर ली गई है।",
    nutritionLogged: "भोजन सफलतापूर्वक दर्ज किया गया! आयरन अवशोषण बढ़ाने के लिए दाल पर नींबू निचोड़ें।",
    offlineSaved: "ऑफ़लाइन मोड में सहेजा गया।",
    howCanIHelp: "आज मैं आपकी क्या सहायता कर सकती हूँ?",
    cantHear: "क्षमा करें, मैं सुन नहीं पाई। क्या आप कृपया दोहरा सकती हैं?",
    navigated: "पेज पर जा रहे हैं"
  },
  kn: {
    welcome: "ನಮಸ್ತೆ ಸಹೋದರಿ! ನಾನು ಸಖಿ. ಮಾತನಾಡಲು ಮೈಕ್ ಒತ್ತಿ! ತುರ್ತು ಪರಿಸ್ಥಿತಿಗಾಗಿ 'ಬಚಾವೋ', ಆಹಾರ ಮಾಹಿತಿ ನೋಡಲು 'ಆಹಾರ ಟ್ರ್ಯಾಕರ್', ಅಥವಾ 'ಪೀರಿಯಡ್ ಇಂದು ಶುರುವಾಗಿದೆ' ಎಂದು ಹೇಳಿ.",
    listening: "ಸಖಿ ಕೇಳುತ್ತಿದ್ದಾರೆ... ಮಾತನಾಡಿ",
    notSupported: "ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಧ್ವನಿ ಗುರುತಿಸುವಿಕೆ ಬೆಂಬಲಿಸುವುದಿಲ್ಲ.",
    ttsToggle: "ಧ್ವನಿ ಪ್ರತಿಕ್ರಿಯೆ ಆನ್/ಆಫ್",
    close: "ಮುಚ್ಚಿ",
    speakBtn: "ಮಾತನಾಡಲು ಒತ್ತಿ",
    stopBtn: "ಕೇಳಿಸುವುದನ್ನು ನಿಲ್ಲಿಸಿ",
    suggestionsHeader: "ಹೀಗೆ ಹೇಳಿ ನೋಡಿ:",
    navSchemes: "ಸರ್ಕಾರಿ ಯೋಜನೆಗಳನ್ನು ತೋರಿಸಿ",
    navNutrition: "ಆಹಾರ ಟ್ರ್ಯಾಕರ್ ಓಪನ್ ಮಾಡಿ",
    sosCmd: "ಬಚಾವೋ / ಕಾಪಾಡು",
    periodCmd: "ಪೀರಿಯಡ್ ಇಂದು ಶುರುವಾಗಿದೆ",
    nutritionCmd: "ನಾನು ಇಂದು ಅನ್ನ ಮತ್ತು ಸೊಪ್ಪು ತಿಂದೆ",
    askDoctor: "ಆರೋಗ್ಯದ ಪ್ರಶ್ನೆ ಕೇಳಿ...",
    aiThinking: "ಸಖಿ ಯೋಚಿಸುತ್ತಿದ್ದಾರೆ...",
    sosActivated: "ತುರ್ತು ಅಲರ್ಟ್ ಯಶಸ್ವಿಯಾಗಿ ಕಳುಹಿಸಲಾಗಿದೆ! ತುರ್ತು ಕರೆ ಆರಂಭಿಸಲಾಗುತ್ತಿದೆ.",
    periodLogged: "ನಿಮ್ಮ ಮುಟ್ಟಿನ ದಿನಾಂಕವನ್ನು ಯಶಸ್ವಿಯಾಗಿ ದಾಖಲಿಸಲಾಗಿದೆ.",
    nutritionLogged: "ಆಹಾರವನ್ನು ಯಶಸ್ವಿಯಾಗಿ ದಾಖಲಿಸಲಾಗಿದೆ! ಕಬ್ಬಿಣಾಂಶ ಹೀರಿಕೊಳ್ಳಲು ದಾಲ್ ಮೇಲೆ ನಿಂಬೆಹಣ್ಣು ಹಿಂಡಿ.",
    offlineSaved: "ಆಫ್‌ಲೈನ್ ಮೋಡ್‌ನಲ್ಲಿ ಉಳಿಸಲಾಗಿದೆ.",
    howCanIHelp: "ಇಂದು ನಾನು ನಿಮಗೆ ಹೇಗೆ ಸಹಾಯ ಮಾಡಲಿ?",
    cantHear: "ಕ್ಷಮಿಸಿ, ಕೇಳಿಸಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೊಮ್ಮೆ ಹೇಳುತ್ತೀರಾ?",
    navigated: "ಪುಟಕ್ಕೆ ಹೋಗಲಾಗುತ್ತಿದೆ"
  },
  te: {
    welcome: "నమస్తే సోదరి! నేను సఖిని. మాట్లాడటానికి మైక్ నొక్కండి! అత్యవసర అలర్ట్ కోసం 'ఆపద', ఆహార సమాచారం కోసం 'ఆహార ట్రాకర్', లేదా 'పీరియడ్ ఈరోజు ప్రారంభమైంది' అని చెప్పండి.",
    listening: "సఖి వింటున్నారు... మాట్లాడండి",
    notSupported: "ఈ బ్రౌజర్‌లో వాయిస్ రికగ్నిషన్ సపోర్ట్ చేయదు.",
    ttsToggle: "వాయిస్ అవుట్‌పుట్ ఆన్/ఆఫ్",
    close: "మూసివేయి",
    speakBtn: "మాట్లాడటానికి నొక్కండి",
    stopBtn: "వినడం ఆపివేయి",
    suggestionsHeader: "ఇలా చెప్పి చూడండి:",
    navSchemes: "ప్రభుత్వ పథకాలు చూపించు",
    navNutrition: "ఆహార ట్రాకర్ ఓపెన్ చేయి",
    sosCmd: "నన్ను కాపాడండి / ఆపద",
    periodCmd: "నా పీరియడ్ ఈరోజు ప్రారంభమైంది",
    nutritionCmd: "నేను ఈరోజు అన్నం మరియు పాలకూర తిన్నాను",
    askDoctor: "ఆరోగ్య ప్రశ్న అడగండి...",
    aiThinking: "సఖి విశ్లేషిస్తోంది...",
    sosActivated: "అత్యవసర అలర్ట్ విజయవంతంగా పంపబడింది! అత్యవసర కాల్ ప్రారంభించబడుతోంది.",
    periodLogged: "మీ పీరియడ్ ప్రారంభ తేదీ విజయవంతంగా రికార్డ్ చేయబడింది.",
    nutritionLogged: "ఆహార వివరాలు నమోదయ్యాయి! ఐరన్ గ్రహణ శక్తిని పెంచడానికి పప్పుపై నిమ్మరసం పిండండి.",
    offlineSaved: "ఆఫ్‌లైన్ మోడ్‌లో సేవ్ చేయబడింది.",
    howCanIHelp: "ఈరోజు మీకు ఎలా సహాయపడగలను?",
    cantHear: "క్షమించండి, వినబడలేదు. మళ్లీ చెబుతారా?",
    navigated: "పేజీకి వెళ్తున్నారు"
  },
  ta: {
    welcome: "வணக்கம் சகோதரி! நான் சகி. பேச மைக் பொத்தானை அழுத்தவும்! அவசர உதவிக்கு 'காப்பாத்து', ஊட்டச்சத்து பார்க்க 'உணவு டிராக்கர்', அல்லது 'மாதவிடாய் இன்று ஆரம்பம்' என சொல்லவும்.",
    listening: "சகி கேட்கிறார்... பேசுங்கள்",
    notSupported: "இந்த உலாவியில் குரல் அங்கீகாரம் ஆதரிக்கப்படவில்லை.",
    ttsToggle: "குரல் வெளியீடு மாற்று",
    close: "மூடு",
    speakBtn: "பேச அழுத்தவும்",
    stopBtn: "கேட்பதை நிறுத்து",
    suggestionsHeader: "இப்படி சொல்லி பாருங்கள்:",
    navSchemes: "அரசு திட்டங்களை காட்டு",
    navNutrition: "உணவு டிராக்கரை திற",
    sosCmd: "காப்பாத்து / அவசரநிலை",
    periodCmd: "மாதவிடாய் இன்று ஆரம்பம்",
    nutritionCmd: "நான் இன்று சோறும் கீரையும் சாப்பிட்டேன்",
    askDoctor: "சுகாதார கேள்வி கேட்க...",
    aiThinking: "சகி பகுப்பாய்வு செய்கிறார்...",
    sosActivated: "அவசரகால அலர்ட் வெற்றிகரமாக அனுப்பப்பட்டது! அவசர அழைப்பு தொடங்கப்படுகிறது.",
    periodLogged: "உங்கள் மாதவிடாய் தேதி வெற்றிகரமாக பதிவு செய்யப்பட்டுள்ளது.",
    nutritionLogged: "உணவு வெற்றிகரமாக பதிவு செய்யப்பட்டது! இரும்புச்சத்து உறிஞ்சுதலை அதிகரிக்க பருப்பில் எலுமிச்சை பிழியவும்.",
    offlineSaved: "ஆஃப்லைன் பயன்முறையில் சேமிக்கப்பட்டது.",
    howCanIHelp: "இன்று நான் உங்களுக்கு எவ்வாறு உதவ வேண்டும்?",
    cantHear: "மன்னிக்கவும், கேட்கவில்லை. தயவுசெய்து மீண்டும் கூற முடியுமா?",
    navigated: "பக்கத்திற்கு செல்கிறது"
  },
  ml: {
    welcome: "നമസ്തേ സഹോദരി! ഞാൻ സഖി. സംസാരിക്കാൻ മൈക്ക് അമർത്തുക! അടിയന്തിര സഹായത്തിന് 'ബചാവോ/രക്ഷിക്കൂ', ആഹാര വിവരത്തിന് 'ഭക്ഷണ ട്രാക്കർ', അല്ലെങ്കിൽ 'ആർത്തവം ഇന്ന് തുടങ്ങി' എന്ന് പറയുക.",
    listening: "സഖി കേൾക്കുന്നു... സംസാരിക്കൂ",
    notSupported: "ഈ ബ്രൗസറിൽ വോയ്‌സ് റെക്കഗ്നിഷൻ ലഭ്യമല്ല.",
    ttsToggle: "ശബ്ദ പ്രതികരണം ഓൺ/ഓഫ് ചെയ്യുക",
    close: "അടയ്ക്കുക",
    speakBtn: "സംസാരിക്കാൻ അമർത്തുക",
    stopBtn: "കേൾക്കുന്നത് നിർത്തുക",
    suggestionsHeader: "ഇങ്ങനെ പറഞ്ഞു നോക്കൂ:",
    navSchemes: "സർക്കാർ പദ്ധതികൾ കാണിക്കുക",
    navNutrition: "ഭക്ഷണ ട്രാക്കർ തുറക്കുക",
    sosCmd: "രക്ഷിക്കൂ / അടിയന്തിരാവസ്ഥ",
    periodCmd: "ആർത്തവം ഇന്ന് തുടങ്ങി",
    nutritionCmd: "ഞാൻ ഇന്ന് ചോറും ചീരയും കഴിച്ചു",
    askDoctor: "ആരോഗ്യ സംബന്ധമായ ചോദ്യം ചോദിക്കുക...",
    aiThinking: "സഖി വിശകലനം ചെയ്യുന്നു...",
    sosActivated: "അടിയന്തിര അലേർട്ട് വിജയകരമായി അയച്ചു! അടിയന്തിര കോൾ ആരംഭിക്കുന്നു.",
    periodLogged: "നിങ്ങളുടെ ആർത്തവ തീയതി വിജയകരമായി രേഖപ്പെടുത്തിയിരിക്കുന്നു.",
    nutritionLogged: "ഭക്ഷണം വിജയകരമായി രേഖപ്പെടുത്തി! ഇരുമ്പ് ആഗിരണം കൂട്ടാൻ പരിപ്പിൽ നാരങ്ങ നീര് ഒഴിക്കുക.",
    offlineSaved: "ഓഫ്‌ലൈൻ മോഡിൽ സൂക്ഷിച്ചു.",
    howCanIHelp: "ഇന്ന് ഞാൻ നിങ്ങൾക്ക് എങ്ങനെയാണ് സഹായിക്കേണ്ടത്?",
    cantHear: "ക്ഷമിക്കണം, കേട്ടില്ല. ദയവായി ആവർത്തിക്കാമോ?",
    navigated: "പേജിലേക്ക് പോകുന്നു"
  },
  mr: {
    welcome: "नमस्ते बहीण! मी सखी आहे. माझ्याशी बोलण्यासाठी बटण दाबा. तुम्ही 'मदत करा' (SOS), 'पोषण उघडा' किंवा 'माझी मासिक पाळी आज सुरू झाली' म्हणू शकता.",
    listening: "सखी ऐकत आहे... बोला",
    notSupported: "या ब्राउझरमध्ये आवाज ओळखणे समर्थित नाही.",
    ttsToggle: "आवाज आउटपुट बदला",
    close: "बंद करा",
    speakBtn: "बोलण्यासाठी दाबा",
    stopBtn: "ऐकणे थांबवा",
    suggestionsHeader: "हे बोलून पहा:",
    navSchemes: "सरकारी योजना दाखवा",
    navNutrition: "पोषण ट्रॅकर उघडा",
    sosCmd: "बचाव / मदत करा",
    periodCmd: "माझी मासिक पाळी आज सुरू झाली",
    nutritionCmd: "मी आज भात आणि पालक खाल्ला",
    askDoctor: "आरोग्याविषयी प्रश्न विचारा...",
    aiThinking: "सखी विश्लेषण करत आहे...",
    sosActivated: "आपत्कालीन अलर्ट यशस्वीरित्या पाठवला गेला! आपत्कालीन कॉल सुरू केला जात आहे.",
    periodLogged: "मासिक पाळीची तारीख यशस्वीरित्या नोंदवली गेली.",
    nutritionLogged: "भोजन यशस्वीरित्या नोंदवले गेले! लोह शोषण वाढवण्यासाठी वरण-भातावर लिंबू पिळा.",
    offlineSaved: "ऑफलाईन मोडमध्ये जतन केले.",
    howCanIHelp: "आज मी तुम्हाला कशी मदत करू शकते?",
    cantHear: "क्षमस्व, मी ऐकू शकले नाही. कृपया पुन्हा सांगू शकाल का?",
    navigated: "पेजवर जात आहे"
  }
};

// Multilingual Offline AI Health Responses for the Voice Assistant
const VOICE_OFFLINE_ANSWERS = {
  en: {
    period: "Your menstrual cycle is completely normal. Keep clean pads, change every 5 hours, and eat iron-rich foods like spinach or beetroot.",
    cramp: "For cramps, put a warm water bag on your stomach, drink warm tea, and take rest. Avoid high salt and high tea.",
    school: "Yes, you can absolutely go to school. Exercise and walking help ease the pain. Keep pads in your bag.",
    hygiene: "Change pads every 4 to 6 hours. Wash hands. Dispose pads in a wrapper, never flush them in toilets.",
    nutrition: "Eat fresh ragi rotis, leafy greens, sprouts, and dates. Avoid spicy and deep-fried junk foods.",
    myth: "Periods are a healthy biological process, not impure. Girls can play, cook, and attend classes normally.",
    default: "I am Sakhi, your personal health assistant. I can guide you on periods, nutrition, and government schemes. Ask me anything!"
  },
  hi: {
    period: "मासिक धर्म बिल्कुल सामान्य है। साफ पैड रखें, हर 5 घंटे में बदलें, और पालक या चुकंदर जैसी आयरन से भरपूर चीजें खाएं।",
    cramp: "दर्द के लिए पेट पर गर्म पानी की थैली रखें, गर्म चाय पिएं और आराम करें। ज्यादा नमक और चाय से बचें।",
    school: "हाँ, आप बिल्कुल स्कूल जा सकती हैं। हल्का चलने-फिरने से दर्द कम होता है। अपने बैग में अतिरिक्त पैड रखें।",
    hygiene: "हर 4 से 6 घंटे में पैड बदलें। हाथ धोएं। पैड को कागज में लपेटकर फेंकें, शौचालय में फ्लश न करें।",
    nutrition: "ताजी रागी रोटी, हरी सब्जियां, अंकुरित अनाज और खजूर खाएं। तीखे और तले हुए भोजन से बचें।",
    myth: "मासिक धर्म अशुद्ध नहीं है, यह एक स्वस्थ प्रक्रिया है। लड़कियां सामान्य रूप से खेल सकती हैं, खाना बना सकती हैं और पढ़ सकती हैं।",
    default: "मैं सखी हूँ, आपकी स्वास्थ्य सहायक। मैं आपको पीरियड, पोषण और सरकारी योजनाओं के बारे में बता सकती हूँ। कुछ भी पूछें!"
  },
  kn: {
    period: "ಋತುಚಕ್ರವು ಸಂಪೂರ್ಣವಾಗಿ ಸಹಜವಾದದ್ದು. ಸ್ವಚ್ಛವಾದ ಪ್ಯಾಡ್ ಬಳಸಿ, ಪ್ರತಿ 5 ಗಂಟೆಗೊಮ್ಮೆ ಬದಲಾಯಿಸಿ ಮತ್ತು ಸೊಪ್ಪು, ಬೆಲ್ಲದಂತಹ ಕಬ್ಬಿಣಾಂಶದ ಆಹಾರ ಸೇವಿಸಿ.",
    cramp: "ಹೊಟ್ಟೆನೋವಿಗೆ ಬಿಸಿ ನೀರಿನ ಶಾಖ ಕೊಡಿ, ಬಿಸಿ ಚಹಾ ಕುಡಿಯಿರಿ ಮತ್ತು ವಿಶ್ರಾಂತಿ ತಗೊಳ್ಳಿ. ಅತಿಯಾದ ಉಪ್ಪು ಮತ್ತು ಕಾಫಿ ಸೇವನೆ ಬೇಡ.",
    school: "ಖಂಡಿತ ಶಾಲೆಗೆ ಹೋಗಬಹುದು. ನಡಿಗೆ ಅಥವಾ ಲಘು ವ್ಯಾಯಾಮದಿಂದ ನೋವು ಕಡಿಮೆಯಾಗುತ್ತದೆ. ಬ್ಯಾಗ್‌ನಲ್ಲಿ ಒಂದು ಪ್ಯಾಡ್ ಹೆಚ್ಚುವರಿ ಇಟ್ಟುಕೊಳ್ಳಿ.",
    hygiene: "ಪ್ರತಿ 4 ರಿಂದ 6 ಗಂಟೆಗೊಮ್ಮೆ ಪ್ಯಾಡ್ ಬದಲಾಯಿಸಿ. ಕೈಗಳನ್ನು ತೊಳೆದುಕೊಳ್ಳಿ. ಪ್ಯಾಡ್ ಅನ್ನು ಪೇಪರ್‌ನಲ್ಲಿ ಸುತ್ತಿ ಕಸದ ಬುಟ್ಟಿಗೆ ಹಾಕಿ, ಫ್ಲಶ್ ಮಾಡಬೇಡಿ.",
    nutrition: "ರಾಗಿ ಮುದ್ದೆ, ರೊಟ್ಟಿ, ಹಸಿರು ತರಕಾರಿ, ಮೊಳಕೆ ಕಾಳು ಮತ್ತು ಒಣ ದ್ರಾಕ್ಷಿ ಸೇವಿಸಿ. ಖಾರ ಹಾಗೂ ಎಣ್ಣೆ ಪದಾರ್ಥಗಳನ್ನು ತಿನ್ನಬೇಡಿ.",
    myth: "ಋತುಚಕ್ರವು ಅಪವಿತ್ರವಲ್ಲ, ಅದು ಹೆಣ್ಣಿನ ಆರೋಗ್ಯದ ಸಂಕೇತ. ಮುಟ್ಟಿನ ದಿನಗಳಲ್ಲಿ ಆಟವಾಡಬಹುದು, ಅಡುಗೆ ಮಾಡಬಹುದು, ಶಾಲೆಗೆ ಹೋಗಬಹುದು.",
    default: "ನಾನು ಸಖಿ, ನಿಮ್ಮ ಆರೋಗ್ಯ ಸಂಗಾತಿ. ಋತುಚಕ್ರ, ಆಹಾರ ಪದ್ಧತಿ ಮತ್ತು ಸರ್ಕಾರಿ ಯೋಜನೆಗಳ ಬಗ್ಗೆ ನಾನು ನಿಮಗೆ ಮಾಹಿತಿ ನೀಡಬಲ್ಲೆ. ಯಾವುದೇ ಪ್ರಶ್ನೆ ಕೇಳಿ!"
  },
  te: {
    period: "రుతుస్రావం అనేది పూర్తిగా సహజమైన ప్రక్రియ. శుభ్రమైన ప్యాడ్‌లు వాడండి, ప్రతి 5 గంటలకు మార్చండి, పాలకూర, బీట్‌రూట్ వంటి ఐరన్ ఉన్న ఆహారాలు తినండి.",
    cramp: "నొప్పి తగ్గడానికి పొట్టపై వేడి నీటి సంచి పెట్టుకోండి, గోరువెచ్చని టీ తాగండి, విశ్రాంతి తీసుకోండి. ఉప్పు మరియు కాఫీ తగ్గించండి.",
    school: "అవును, రుతుస్రావ సమయంలో తప్పకుండా బడికి వెళ్ళవచ్చు. నడవడం వల్ల నొప్పి తగ్గుతుంది. బ్యాగ్‌లో అదనపు ప్యాడ్ ఉంచుకోండి.",
    hygiene: "ప్రతి 4 నుండి 6 గంటలకు ప్యాడ్ మార్చండి. చేతులు శుభ్రం చేసుకోండి. ప్యాడ్‌ను పేపర్‌లో చుట్టి మాత్రమే డస్ట్‌బిన్‌లో వేయండి.",
    nutrition: "తాజా రాగి రొట్టెలు, ఆకుకూరలు, మొలకెత్తిన గింజలు, ఖర్జూరం తీసుకోండి. జంక్ ఫుడ్స్ మరియు మసాలాలు తినకండి.",
    myth: "రుతుస್ರಾవం అపవిత్రం కాదు, ఇది ఒక ఆరోగ్యకరమైన జీవక్రియ. ఈ సమయంలో ఆడుకోవచ్చు, వంట చేయవచ్చు, తరగతులకు హాజరుకావచ్చు.",
    default: "నేను సఖిని, మీ ఆరోగ్య సహాయకురాలిని. నేను పీరియడ్స్, పోషకాహారం, ప్రభుత్వ పథకాలపై మీకు సహాయం చేయగలను. ఏదైనా అడగండి!"
  },
  ta: {
    period: "மாதவிடாய் என்பது முற்றிலும் இயற்கையானது. சுத்தமான பேடுகளைப் பயன்படுத்துங்கள், 5 மணி நேரத்திற்கு ஒருமுறை மாற்றவும், கீரை அல்லது பீட்ரூட் போன்ற இரும்புச்சத்து உணவுகளை உண்ணுங்கள்.",
    cramp: "வயிற்று வலிக்கு சுடுநீர் ஒத்தடம் கொடுக்கவும், சூடான டீ குடிக்கவும், ஓய்வெடுக்கவும். அதிக உப்பு மற்றும் காபியை தவிர்க்கவும்.",
    school: "ஆம், தாராளமாக பள்ளிக்குச் செல்லலாம். நடப்பது மற்றும் லேசான உடற்பயிற்சி வலியை குறைக்கும். பையில் கூடுதல் பேடு வைக்கவும்.",
    hygiene: "4 முதல் 6 மணி நேரத்திற்கு ஒருமுறை பேடை மாற்றவும். கைகளை கழுவவும். பேடுகளை காகிதத்தில் சுற்றி குப்பைத்தொட்டியில் போடவும், பிளஷ் செய்ய வேண்டாம்.",
    nutrition: "கேழ்வரகு ரொட்டி, கீரைகள், முளைக்கட்டிய பயறு, பேரீச்சம்பழம் சாப்பிடவும். காரமான மற்றும் வறுத்த உணவுகளை தவிர்க்கவும்.",
    myth: "மாதவிடாய் தீட்டு அல்ல, அது ஆரோக்கியமான உடல் செயல்முறை. இந்த நாட்களில் விளையாடலாம், சமைக்கலாம், பள்ளிக்கு செல்லலாம்.",
    default: "நான் சகி, உங்கள் சுகாதார தோழி. மாதவிடாய், ஊட்டச்சத்து, அரசு திட்டங்கள் பற்றி நான் உங்களுக்கு வழிகாட்டுவேன். எதையும் கேளுங்கள்!"
  },
  ml: {
    period: "ആർത്തവം തികച്ചും സ്വാഭാവികമാണ്. വൃത്തിയുള്ള പാഡുകൾ ഉപയോഗിക്കുക, 5 മണിക്കൂർ കൂടുമ്പോൾ മാറ്റുക, ചീര, ബീറ്റ്‌റൂട്ട് തുടങ്ങിയ ഇരുമ്പ് അടങ്ങിയ ഭക്ഷണങ്ങൾ കഴിക്കുക.",
    cramp: "വയറുവേദനയ്ക്ക് ചൂടുവെള്ളം വയറ്റിൽ വെക്കുക, ചൂടു ചായ കുടിക്കുക, വിശ്രമിക്കുക. ഉപ്പും ചായയും കുറയ്ക്കുക.",
    school: "അതെ, തീർച്ചയായും സ്കൂളിൽ പോകാം. നടത്തം വേദന കുറയ്ക്കാൻ സഹായിക്കും. ബാഗിൽ ഒരു പാഡ് അധികം സൂക്ഷിക്കുക.",
    hygiene: "ഓരോ 4 മുതൽ 6 മണിക്കൂറിലും പാഡ് മാറ്റുക. കൈകൾ കഴുകുക. പാഡ് പേപ്പറിൽ പൊതിഞ്ഞു മാത്രം കളയുക, ടോയ്‌ലറ്റിൽ ഫ്ലഷ് ചെയ്യരുത്.",
    nutrition: "റാഗി റൊട്ടി, പച്ചക്കറികൾ, മുളപ്പിച്ച ധാന്യങ്ങൾ, ഈന്തപ്പഴം എന്നിവ കഴിക്കുക. എണ്ണയും എരിവുമുള്ള ഭക്ഷണങ്ങൾ ഒഴിവാക്കുക.",
    myth: "ആർത്തവം അശുദ്ധിയല്ല, അത് ശരീരത്തിന്റെ ആരോഗ്യ ലക്ഷണമാണ്. ഈ ദിവസങ്ങളിൽ കളിക്കാം, പാചകം ചെയ്യാം, സ്കൂളിൽ പോകാം.",
    default: "ഞാൻ സഖി, നിങ്ങളുടെ ആരോഗ്യ സഹായി. ആർത്തവം, ഭക്ഷണം, പദ്ധതികൾ എന്നിവയിൽ ഞാൻ നിങ്ങൾക്ക് മാർഗ്ഗനിർദ്ദേശം നൽകാം. എന്തുവേണമെങ്കിലും ചോദിക്കാം!"
  },
  mr: {
    period: "मासिक पाळी अत्यंत सामान्य आहे. स्वच्छ पॅड वापरा, दर ५ तासांनी बदला, आणि पालक किंवा बीट सारखे लोहयुक्त अन्न खा.",
    cramp: "पोटदुखीसाठी पोटावर गरम पाण्याच्या पिशवीने शेका, कोमट चहा प्या आणि आराम करा. जास्त मीठ आणि चहा टाळा.",
    school: "होय, तुम्ही नक्कीच शाळेत जाऊ शकता. चालण्याने किंवा हलक्या व्यायामाने आराम मिळतो. बॅगमध्ये अतिरिक्त पॅड ठेवा.",
    hygiene: "दर ४ ते ६ तासांनी पॅड बदला. हात स्वच्छ धुवा. पॅड कागदात गुंडाळून कचरापेटीत टाका, फ्लश करू नका.",
    nutrition: "ताज्या नाचणीच्या भाकरी, पालेभाज्या, मोड आलेली कडधान्ये आणि खजूर खा. तिखट आणि तळलेले अन्न टाळा.",
    myth: "मासिक पाळी अपवित्र नसते, ती निरोगी शरीराची खूण आहे. या दिवसात खेळू शकता, स्वयंपाक करू शकता, शाळेत जाऊ शकता.",
    default: "मी सखी आहे, तुमची आरोग्य सोबती. मासिक पाळी, पोषण, आणि सरकारी योजनांविषयी मी तुम्हाला मदत करू शकते. काहीही विचारा!"
  }
};

const getVoiceOfflineResponse = (msg, lang) => {
  const m = msg.toLowerCase();
  const dict = VOICE_OFFLINE_ANSWERS[lang] || VOICE_OFFLINE_ANSWERS.en;

  if (m.includes('cramp') || m.includes('pain') || m.includes('दर्द') || m.includes('ನೋವು') || m.includes('నొప్పి') || m.includes('வலி') || m.includes('വേദന') || m.includes('कळ')) return dict.cramp;
  if (m.includes('school') || m.includes('study') || m.includes('स्कूल') || m.includes('ಶಾಲೆ') || m.includes('బడి') || m.includes('பள்ளி') || m.includes('സ്കൂൾ')) return dict.school;
  if (m.includes('hygiene') || m.includes('pad') || m.includes('clean') || m.includes('स्वच्छ') || m.includes('ಪ್ಯಾಡ್') || m.includes('சுத்தம்') || m.includes('ಶುಚಿ')) return dict.hygiene;
  if (m.includes('nutrition') || m.includes('food') || m.includes('eat') || m.includes('diet') || m.includes('भोजन') || m.includes('ಆಹಾರ') || m.includes('ಊಟ') || m.includes('உணவு') || m.includes('తిన్నా') || m.includes('ഭക്ഷണം')) return dict.nutrition;
  if (m.includes('myth') || m.includes('fact') || m.includes('मिथक') || m.includes('ಅಪನಂಬಿಕೆ') || m.includes('ಮಿಥ್') || m.includes('மூடநம்பிக்கை') || m.includes('വിശ്വാസം')) return dict.myth;
  if (m.includes('period') || m.includes('cycle') || m.includes('periods') || m.includes('मासिक') || m.includes('ಪೀರಿಯಡ್') || m.includes('ಮುಟ್ಟು') || m.includes('மாதவிடாய்') || m.includes('నెలసరి')) return dict.period;

  return dict.default;
};

// Localized greetings and navigation feedback
const YOGA_WELCOMES = {
  en: "Opening Menstrual Wellness and Yoga Poses guide",
  hi: "मासिक धर्म स्वास्थ्य और योगासन मार्गदर्शिका खोली जा रही है",
  kn: "ಮುಟ್ಟಿನ ನೋವು ನಿವಾರಣೆಯ ಯೋಗಾಸನಗಳನ್ನು ತೆರೆಯಲಾಗುತ್ತಿದೆ",
  te: "రుతుస్రావ ఆరోగ్యం మరియు యోగాసనాల మార్గదర్శిని తెరుస్తున్నాము",
  ta: "மாதவிடாய் ஆரோக்கியம் மற்றும் யோகாசனங்கள் வழிகாட்டி திறக்கப்படுகிறது",
  ml: "ആർത്തവ ആരോഗ്യവും യോഗാസനങ്ങളും സംബന്ധിച്ച ഗൈഡ് തുറക്കുന്നു",
  mr: "मासिक पाळी आरोग्य आणि योगासने मार्गदर्शिका उघडली जात आहे"
};

const REPORT_WELCOMES = {
  en: "Opening Village Cleanliness Report center",
  hi: "ग्राम स्वच्छता रिपोर्ट केंद्र खोला जा रहा है",
  kn: "ನೈರ್ಮಲ್ಯ ದೂರು ವರದಿ ಕೇಂದ್ರವನ್ನು ತೆರೆಯಲಾಗುತ್ತಿದೆ",
  te: "గ్రామ పరిశుభ్రత నివేదిక కేంద్రాన్ని తెరుస్తున్నాము",
  ta: "கிராம தூய்மை அறிக்கை மையம் திறக்கப்படுகிறது",
  ml: "ഗ്രാമ ശുചിത്വ റിപ്പോർട്ട് കേന്ദ്രം തുറക്കുന്നു",
  mr: "ग्राम स्वच्छता अहवाल केंद्र उघडले जात आहे"
};

const ANEMIA_RISK_LABELS = {
  en: { Low: "Low", Medium: "Medium", High: "High", prefix: "Anemia risk level is " },
  hi: { Low: "कम है", Medium: "मध्यम है", High: "अधिक है", prefix: "एनीमिया का जोखिम " },
  kn: { Low: "ಕಡಿಮೆ ಇದೆ", Medium: "ಮಧ್ಯಮ ಇದೆ", High: "ಹೆಚ್ಚು ಇದೆ", prefix: "ರಕ್ತಹೀನತೆಯ ಅಪಾಯ " },
  te: { Low: "తక్కువగా ఉంది", Medium: "మధ్యస్థంగా ఉంది", High: "ఎక్కువగా ఉంది", prefix: "రక్తహీనత ప్రమాదం " },
  ta: { Low: "குறைவாக உள்ளது", Medium: "நடுத்தரமாக உள்ளது", High: "அதிகமாக உள்ளது", prefix: "இரத்த சோகை ஆபத்து " },
  ml: { Low: "കുറവാണ്", Medium: "മിതമാണ്", High: "കൂടുതലാണ്", prefix: "വിളർച്ച സാധ്യത " },
  mr: { Low: "कमी आहे", Medium: "मध्यम आहे", High: "जास्त आहे", prefix: "ॲनिमियाचा धोका " }
};

// Helper to select high-quality female regional voice
const selectBestVoice = (locale) => {
  if (!window.speechSynthesis) return null;
  const voices = window.speechSynthesis.getVoices();
  const baseLocale = locale.split('-')[0].toLowerCase();
  
  const matchingVoices = voices.filter(voice => {
    const voiceLang = voice.lang.replace('_', '-').toLowerCase();
    return voiceLang === locale.toLowerCase() || voiceLang.startsWith(baseLocale);
  });
  
  if (matchingVoices.length === 0) return null;
  
  // Prefer Google female/high-quality voices
  const googleFemale = matchingVoices.find(v => 
    v.name.toLowerCase().includes('google') && 
    (v.name.toLowerCase().includes('female') || v.name.toLowerCase().includes('woman') || !v.name.toLowerCase().includes('male'))
  );
  if (googleFemale) return googleFemale;
  
  // Prefer any Google voice
  const googleVoice = matchingVoices.find(v => v.name.toLowerCase().includes('google'));
  if (googleVoice) return googleVoice;
  
  // Prefer Microsoft online/natural female voices
  const msNatural = matchingVoices.find(v => 
    v.name.toLowerCase().includes('natural') && 
    (v.name.toLowerCase().includes('female') || v.name.toLowerCase().includes('zira') || v.name.toLowerCase().includes('heera') || v.name.toLowerCase().includes('kalpana') || v.name.toLowerCase().includes('priya') || v.name.toLowerCase().includes('shruti') || v.name.toLowerCase().includes('harshitha') || v.name.toLowerCase().includes('hema') || v.name.toLowerCase().includes('swara'))
  );
  if (msNatural) return msNatural;

  // Prefer Microsoft standard female voices
  const msFemale = matchingVoices.find(v => 
    v.name.toLowerCase().includes('microsoft') && 
    (v.name.toLowerCase().includes('female') || v.name.toLowerCase().includes('zira') || v.name.toLowerCase().includes('heera') || v.name.toLowerCase().includes('kalpana') || v.name.toLowerCase().includes('priya') || v.name.toLowerCase().includes('shruti') || v.name.toLowerCase().includes('harshitha') || v.name.toLowerCase().includes('hema') || v.name.toLowerCase().includes('swara'))
  );
  if (msFemale) return msFemale;

  // Prefer any female voice
  const anyFemale = matchingVoices.find(v => 
    v.name.toLowerCase().includes('female') || 
    v.name.toLowerCase().includes('woman') || 
    v.name.toLowerCase().includes('zira') || 
    v.name.toLowerCase().includes('heera') || 
    v.name.toLowerCase().includes('kalpana') || 
    v.name.toLowerCase().includes('priya') ||
    v.name.toLowerCase().includes('shruti')
  );
  if (anyFemale) return anyFemale;
  
  return matchingVoices[0];
};

export default function GlobalVoiceAssistant() {
  const { language } = useLanguage();
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [isOpen, setIsOpen] = useState(false);
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [aiReply, setAiReply] = useState('');
  const [loading, setLoading] = useState(false);
  const [speechEnabled, setSpeechEnabled] = useState(true);

  const recognitionRef = useRef(null);
  const audioContextRef = useRef(null);

  // Sync references to avoid stale closures in callbacks
  const isOpenRef = useRef(isOpen);
  const speechEnabledRef = useRef(speechEnabled);

  useEffect(() => {
    isOpenRef.current = isOpen;
  }, [isOpen]);

  useEffect(() => {
    speechEnabledRef.current = speechEnabled;
  }, [speechEnabled]);

  // Synchronized localized text labels
  const ui = ASSISTANT_UI[language] || ASSISTANT_UI.en;
  const settings = SPEECH_SETTINGS[language] || SPEECH_SETTINGS.en;

  // Pre-load voices list when component mounts to populate cache asynchronously
  useEffect(() => {
    if (window.speechSynthesis) {
      window.speechSynthesis.getVoices();
      if (window.speechSynthesis.onvoiceschanged !== undefined) {
        window.speechSynthesis.onvoiceschanged = () => {
          window.speechSynthesis.getVoices();
        };
      }
    }
  }, []);

  // Global TTS Speaker utility
  const speakText = (text, customLang = language) => {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel(); // Cancel ongoing voice queue

    // Clean text before reading out
    const cleanText = text
      .replace(/\[([^\]]+)\]\([^\)]+\)/g, '$1') // replace markdown links with just link text
      .replace(/[*#_`~-]/g, '')                 // remove markdown syntax
      .replace(/\s+/g, ' ')                      // normalize spaces
      .trim();

    const utterance = new SpeechSynthesisUtterance(cleanText);
    const speechConf = SPEECH_SETTINGS[customLang] || SPEECH_SETTINGS.en;
    
    // Slow down speed and increase pitch slightly for elder accessibility
    utterance.lang = speechConf.voiceLocale;
    utterance.rate = 0.85; 
    utterance.pitch = 1.1; 
    
    // Assign best high-quality female regional voice if available
    const bestVoice = selectBestVoice(speechConf.voiceLocale);
    if (bestVoice) {
      utterance.voice = bestVoice;
    }
    
    utterance.onstart = () => {
      setListening(false);
    };

    utterance.onend = () => {
      // Continuous turn-based Gemini live loop!
      if (isOpenRef.current && speechEnabledRef.current) {
        setTimeout(() => {
          startListening();
        }, 200);
      }
    };

    utterance.onerror = () => {
      if (isOpenRef.current && speechEnabledRef.current) {
        startListening();
      }
    };
    
    window.speechSynthesis.speak(utterance);
  };

  // Expose speakText on the global window context so pages can use it
  useEffect(() => {
    window.speakText = (text) => {
      if (speechEnabled) {
        speakText(text, language);
        toast.success(language === 'hi' ? 'ऑडियो गाइड जारी... 🔊' : language === 'kn' ? 'ಆಡಿಯೋ ಪ್ಲೇ ಆಗುತ್ತಿದೆ... 🔊' : 'Audio guidance playing... 🔊', { duration: 1500 });
      } else {
        toast.error(language === 'hi' ? 'कृपया ऑडियो सक्षम करें 🔇' : 'Please enable audio output 🔇');
      }
    };

    return () => {
      delete window.speakText;
    };
  }, [language, speechEnabled]);

  // Handle active speech language switching dynamically on changeLanguage
  useEffect(() => {
    if (isOpen && listening) {
      // Restart with new language
      stopListening();
      setTimeout(() => {
        startListening();
      }, 300);
    }
  }, [language]);

  const speakIntro = () => {
    if (speechEnabled) {
      speakText(ui.welcome, language);
    }
  };

  const handleMicTap = () => {
    if (!isOpen) {
      setIsOpen(true);
      setTranscript('');
      setAiReply('');
      // Greet the user in their native language
      setTimeout(() => speakIntro(), 200);
    } else {
      if (listening) {
        stopListening();
      } else {
        startListening();
      }
    }
  };

  const startListening = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      toast.error(ui.notSupported);
      return;
    }

    if (window.speechSynthesis) window.speechSynthesis.cancel(); // Stop talking while listening

    const recognition = new SpeechRecognition();
    recognition.lang = settings.recognitionLang;
    recognition.continuous = false;
    recognition.interimResults = true;

    recognition.onstart = () => {
      setListening(true);
      setTranscript('');
    };

    recognition.onresult = (e) => {
      const currentResult = Array.from(e.results)
        .map(res => res[0].transcript)
        .join('');
      setTranscript(currentResult);
    };

    recognition.onerror = (err) => {
      console.warn("Speech recognition error", err);
      setListening(false);
    };

    recognition.onend = () => {
      setListening(false);
      // Execute matching action if something was spoken
      if (recognitionRef.current && transcript.trim()) {
        processVoiceCommand(transcript.trim());
      }
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
    } catch (e) {
      console.log(e);
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    setListening(false);
  };

  // --- Natural Language Command Parser in 7 Regional Languages ---
  const processVoiceCommand = async (text) => {
    const cleanText = text.toLowerCase().trim();
    console.log("Processing command: ", cleanText, " Lang: ", language);

    // 1. EMERGENCY SOS PANIC TRIGGER
    const sosRegex = /help|emergency|danger|save|ಬಚಾವೋ|ಬಚಾವು|ರಕ್ಷಿಸಿ|ಕಾಪಾಡು|ಕಾಪಾತು|बचाओ|बचाव|मदद|రక్షించండి|రಕ್ಷಿಸು|ఆపద/i;
    if (sosRegex.test(cleanText)) {
      setAiReply(ui.sosActivated);
      speakText(ui.sosActivated);
      
      // Trigger API Alert
      const alertData = {
        user: user?.name || 'Anonymous',
        school: user?.school || 'Unknown School',
        village: user?.village || 'Unknown',
        district: user?.district || 'Unknown',
        emergencyContactName: user?.emergencyContactName || 'None',
        emergencyContactNumber: user?.emergencyContactNumber || 'None',
        relationship: user?.relationship || 'None',
        timestamp: new Date().toISOString(),
        location: 'GPS Hubli, Karnataka',
      };
      
      try {
        await api.post('/sos', alertData);
      } catch {
        const pending = JSON.parse(localStorage.getItem('sakhi-pending-sos') || '[]');
        pending.push(alertData);
        localStorage.setItem('sakhi-pending-sos', JSON.stringify(pending));
      }
      
      toast.error('Emergency Broadcast Activated! 🚨');
      navigate('/sos');
      setIsOpen(false);
      return;
    }

    // 2. PERIOD START DATE LOGGING
    const periodRegex = /period|start|bleeding|cycle|मासिक धर्म|पीरियड|ಪೀರಿಯಡ್|ಮುಟ್ಟು|ಋತುಚಕ್ರ|மாதவிடாய்|பீரியட்|నెలసరి|పీరియడ్స్/i;
    const startRegex = /started|start|today|begin|शुरू|ಶುರು|ആരംഭ|ప్రారంభ/i;
    if (periodRegex.test(cleanText) && startRegex.test(cleanText)) {
      setAiReply(ui.periodLogged);
      speakText(ui.periodLogged);
      
      // Save Period date (today) locally
      const todayStr = new Date().toDateString();
      const saved = localStorage.getItem('sakhi-period-days');
      let currentDays = saved ? JSON.parse(saved).map(d => new Date(d)) : [];
      
      // Prevent duplicates
      if (!currentDays.some(d => d.toDateString() === todayStr)) {
        currentDays.push(new Date());
        localStorage.setItem('sakhi-period-days', JSON.stringify(currentDays));
        
        // Sync online
        try {
          const token = localStorage.getItem('sakhi-token');
          await fetch('http://localhost:5000/api/period', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
              userId: user?.id || 'anonymous',
              startDate: new Date().toISOString().split('T')[0],
              endDate: new Date().toISOString().split('T')[0],
              isAdd: true
            })
          });
        } catch (e) {
          console.log("Offline mode: Period saved locally");
        }
      }
      
      toast.success(ui.periodLogged + ' 🩸');
      navigate('/tracker');
      setIsOpen(false);
      return;
    }

    // 3. NUTRITION MEALS INTENDED LOGGING
    const nutritionLogRegex = /ate|eat|food|meals|nutrition|rice|spinach|roti|dal|खाया|खाना|भोजन|ತಿನ್ನ|ಊಟ|ಆಹಾರ|சாப்பிட்டேன்|சாப்பாடு|உணவு|తిన్నాను|అన్నం|ఆహారం|കഴിച്ചു/i;
    if (nutritionLogRegex.test(cleanText) && cleanText.length > 5) {
      setLoading(true);
      
      // Clean meals list string
      let foodItems = cleanText
        .replace(/i ate|मैंने आज|ನಾನು ಇಂದು|நான் இன்று|నేను ఈరోజు|ഞാൻ ഇന്ന്|मी आज|today|आज|ಇಂದು|இன்று|ఈరోజు|ಇವತ್ತು/g, '')
        .trim();
        
      // If food items become empty, fallback to original transcription
      if (foodItems.length < 3) foodItems = text;

      // Detect if iron rich components are in food string
      const ironRichKeywords = ['spinach', 'leafy', 'dal', 'egg', 'eggs', 'ragi', 'dates', 'beetroot', 'jaggery', 'पालक', 'दाल', 'अंडा', 'रागी', 'ಖರ್ಜೂರ', 'ಸೊಪ್ಪು', 'ಮೊಟ್ಟೆ', 'ಕೀரை', 'முட்டை', 'రొట్టె', 'పాలకూర', 'గుడ్డు', 'ചീര', 'മുട്ട', 'वरण', 'अंडी'];
      const hasIron = ironRichKeywords.some(keyword => cleanText.includes(keyword));

      const payload = {
        userId: user?.id || '2',
        userName: user?.name || 'Priya Devi',
        userAge: user?.age || 17,
        village: user?.village || 'Hubli',
        district: user?.district || 'Dharwad',
        meals: [foodItems],
        waterIntake: 6,
        junkFoodFrequency: 'rarely',
        ironRichFoods: hasIron,
        symptoms: [],
        healthConditions: []
      };

      try {
        const res = await api.post('/nutrition/log', payload);
        const prediction = res.data.prediction;
        
        const langRisk = ANEMIA_RISK_LABELS[language] || ANEMIA_RISK_LABELS.en;
        const translatedRisk = langRisk[prediction.anemiaRisk] || prediction.anemiaRisk;
        const speechOutput = `${ui.nutritionLogged}. ${langRisk.prefix}${translatedRisk}.`;
        
        setAiReply(speechOutput);
        speakText(speechOutput);
        toast.success('Diet Logged! 🥗');
      } catch {
        // Fallback local seeder save
        const offlineLog = {
          id: `nut_off_${Date.now()}`,
          ...payload,
          timestamp: new Date().toISOString(),
          aiPrediction: {
            anemiaScore: hasIron ? 15 : 45,
            anemiaRisk: hasIron ? 'Low' : 'High',
            malnutritionRisk: 'Low',
            recommendations: ['🥬 Consumed organic ingredients. Maintain active hydration.']
          }
        };
        const pending = JSON.parse(localStorage.getItem('sakhi-pending-nutrition') || '[]');
        pending.push(offlineLog);
        localStorage.setItem('sakhi-pending-nutrition', JSON.stringify(pending));
        
        const speechOutput = `${ui.nutritionLogged}. ${ui.offlineSaved || 'Saved in offline mode.'}`;
        setAiReply(speechOutput);
        speakText(speechOutput);
      }
      
      setLoading(false);
      navigate('/nutrition');
      return;
    }

    // 4. NAVIGATION ROUTINGS
    const navNutritionRegex = /nutrition|diet|habits|apple|पोषण|आहार|ಆಹಾರ|ಊಟ|ತರಕಾರಿ|உணவு|சத்து|పోషణ|ఆహారం|ഭക്ഷണം/i;
    if (navNutritionRegex.test(cleanText)) {
      toast.success(`${ui.navigated}: Nutrition Tracker 🥗`);
      navigate('/nutrition');
      setIsOpen(false);
      return;
    }

    const navSchemesRegex = /scheme|schemes|government|portal|योजना|सरकारी|ಯೋಜನೆ|ಸರಕಾರಿ|ದಿಟ್ಟಮ್|அரசு|పథకం|ప్రభుత్వ|പദ്ധതി/i;
    if (navSchemesRegex.test(cleanText)) {
      toast.success(`${ui.navigated}: Government Schemes 🏛️`);
      navigate('/schemes');
      setIsOpen(false);
      return;
    }

    const navTrackerRegex = /tracker|period tracker|calendar|मासिक धर्म ट्रैकर|ಪೀರಿಯಡ್ ಟ್ರ್ಯಾಕರ್|ಕೇಲೆಂಡರ್|நாட்காட்டி|कॅलेंडर/i;
    if (navTrackerRegex.test(cleanText)) {
      toast.success(`${ui.navigated}: Menstrual Period Tracker 📅`);
      navigate('/tracker');
      setIsOpen(false);
      return;
    }

    const navChatbotRegex = /chatbot|sakhi|ask|chat|سخی|बात|ಚಾಟ್|ಸಖಿ|கேள்|సఖి|చాట్/i;
    if (navChatbotRegex.test(cleanText)) {
      toast.success(`${ui.navigated}: Sakhi AI Chatbot 🤖`);
      navigate('/chatbot');
      setIsOpen(false);
      return;
    }

    const navAwarenessRegex = /awareness|education|tips|myth|facts|मिथक|ಅರಿವು|ಮಿಥ್|விழிப்புணர்வு|ജ്ഞാനം/i;
    if (navAwarenessRegex.test(cleanText)) {
      toast.success(`${ui.navigated}: Awareness Hub 💡`);
      navigate('/awareness');
      setIsOpen(false);
      return;
    }

    const navProfileRegex = /profile|account|प्रोफ़ाइल|ಖಾತೆ|ಪ್ರೊಫೈಲ್|சுயவிவரம்|ఖాతా/i;
    if (navProfileRegex.test(cleanText)) {
      toast.success(`${ui.navigated}: Profile Settings 👩`);
      navigate('/profile');
      setIsOpen(false);
      return;
    }

    const navYogaRegex = /yoga|exercise|stretch|cramp exercise|pose|योग|व्यायाम|ಆಸನ|ವ್ಯಾಯಾಮ|ಯೋೋಗ|योगा|യോയോഗ/i;
    if (navYogaRegex.test(cleanText)) {
      toast.success(`${ui.navigated}: Yoga & Wellness 🧘`);
      navigate('/yoga');
      setIsOpen(false);
      const yogaWelc = language === 'kn' ? 'ಮುಟ್ಟಿನ ನೋವು ನಿವಾರಣೆಯ ಯೋಗಾಸನಗಳನ್ನು ತೆರೆಯಲಾಗುತ್ತಿದೆ' : 'Opening Menstrual Wellness and Yoga Poses guide';
      speakText(yogaWelc, language);
      return;
    }

    const navReportRegex = /report|hygiene|toilet|sanitation|garbage|drainage|cleanliness|शिकायत|ಶೌಚಾಲಯ|ನೈರ್ಮಲ್ಯ|పరిశుಭ್ರత|கழிப்பறை|ടೋയ്‌ലറ്റ്|शौचालय/i;
    if (navReportRegex.test(cleanText)) {
      toast.success(`${ui.navigated}: Cleanliness Center 🏫`);
      navigate('/report');
      setIsOpen(false);
      const reportWelc = language === 'kn' ? 'ನೈರ್ಮಲ್ಯ ದೂರು ವರದಿ ಕೇಂದ್ರವನ್ನು ತೆರೆಯಲಾಗುತ್ತಿದೆ' : 'Opening Village Cleanliness Report center';
      speakText(reportWelc, language);
      return;
    }

    const navHomeRegex = /home|dashboard|main|मुख्य|ಮುಖಪುಟ|ಡ್ಯಾಶ್ಬೋರ್ಡ್|முகப்பு|హोम्/i;
    if (navHomeRegex.test(cleanText)) {
      toast.success(`${ui.navigated}: Home Dashboard 🌸`);
      navigate('/dashboard');
      setIsOpen(false);
      return;
    }

    // 5. CHATBOT CONSULTATION FALLBACK
    setLoading(true);
    try {
      const res = await api.post('/chatbot', { message: text, language, anonymous: true });
      const reply = res.data.response;
      setAiReply(reply);
      speakText(reply);
    } catch {
      // Offline fallback dictionary responder
      const reply = getVoiceOfflineResponse(cleanText, language);
      setAiReply(reply);
      speakText(reply);
    }
    setLoading(false);
  };

  const handleSuggestionClick = (phrase) => {
    setTranscript(phrase);
    processVoiceCommand(phrase);
  };

  // Close helper
  const handleClose = () => {
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    stopListening();
    setIsOpen(false);
  };

  return (
    <>
      {/* Floating Microphone Action Button */}
      <motion.button
        onClick={handleMicTap}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        style={{
          position: 'fixed',
          bottom: '86px',
          right: '16px',
          zIndex: 99,
          width: 50,
          height: 50,
          borderRadius: '50%',
          border: 'none',
          background: 'linear-gradient(135deg, #f43f5e, #a855f7)',
          boxShadow: '0 8px 30px rgba(168, 85, 247, 0.45), 0 0 0 3px rgba(255,255,255,0.1)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'white',
          cursor: 'pointer'
        }}
      >
        <Mic size={22} className={listening ? "animate-pulse" : ""} />
        {listening && (
          <span style={{
            position: 'absolute', inset: -4, borderRadius: '50%',
            border: '2px solid #ef4444', animation: 'ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite'
          }} />
        )}
      </motion.button>

      {/* Expandable Voice Panel Overlay */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Dark background overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={handleClose}
              style={{
                position: 'fixed', inset: 0, zIndex: 998,
                background: '#000', cursor: 'pointer', backdropFilter: 'blur(3px)'
              }}
            />

            {/* Premium Glassmorphic Voice Interface Card */}
            <motion.div
              initial={{ opacity: 0, y: 150, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 150, scale: 0.95 }}
              transition={{ type: 'spring', damping: 20 }}
              style={{
                position: 'fixed',
                bottom: 24, left: 16, right: 16,
                zIndex: 999,
                background: 'rgba(20, 8, 36, 0.96)',
                border: '1px solid rgba(244, 63, 94, 0.25)',
                borderRadius: 24,
                padding: '24px 20px',
                boxShadow: '0 20px 60px rgba(0,0,0,0.6)',
                color: 'white',
                backdropFilter: 'blur(20px)',
                maxWidth: 480,
                marginInline: 'auto'
              }}
            >
              {/* Card Header controls */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{ width: 34, height: 34, borderRadius: '50%', background: 'linear-gradient(135deg, #f43f5e, #a855f7)', display: 'flex', alignItems: 'center', justify: 'center', fontSize: 16 }}>🤖</div>
                  <div>
                    <h3 style={{ fontSize: 14, fontWeight: 900 }}>Sakhi Voice AI</h3>
                    <span style={{ fontSize: 10, color: '#10b981', fontWeight: 600 }}>● Connected ({SPEECH_SETTINGS[language]?.label || 'English'})</span>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 10 }}>
                  <button
                    onClick={() => setSpeechEnabled(!speechEnabled)}
                    style={{ background: 'rgba(255,255,255,0.06)', border: 'none', borderRadius: '50%', width: 30, height: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', color: speechEnabled ? '#f43f5e' : 'rgba(255,255,255,0.3)', cursor: 'pointer' }}
                    title={ui.ttsToggle}
                  >
                    {speechEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
                  </button>
                  <button
                    onClick={handleClose}
                    style={{ background: 'rgba(255,255,255,0.06)', border: 'none', borderRadius: '50%', width: 30, height: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgba(255,255,255,0.5)', cursor: 'pointer' }}
                    title={ui.close}
                  >
                    <X size={14} />
                  </button>
                </div>
              </div>

              {/* Real-time speech wave animation & text transcript */}
              <div style={{
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid rgba(255,255,255,0.06)',
                borderRadius: 16,
                padding: 16,
                minHeight: 100,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center',
                textAlign: 'center',
                position: 'relative',
                marginBottom: 16
              }}>
                {listening ? (
                  <>
                    {/* CSS Fluid Wave visualizer strip */}
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4, height: 40, marginBottom: 12, width: '100%' }}>
                      {Array.from({ length: 15 }).map((_, i) => (
                        <div
                          key={i}
                          className="w-1 rounded-full bg-gradient-to-t from-pink-500 to-purple-500"
                          style={{
                            height: '24px',
                            animation: `voice-wave-bar ${0.7 + i * 0.05}s ease-in-out infinite`,
                          }}
                        />
                      ))}
                    </div>
                    <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.9)', fontWeight: 500, fontStyle: 'italic' }}>
                      "{transcript || '...'}"
                    </p>
                  </>
                ) : (
                  <>
                    {aiReply ? (
                      <div style={{ textAlign: 'left', width: '100%' }}>
                        <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', marginBottom: 4, fontWeight: 700 }}>🌸 SAKHI AI REPLY:</p>
                        <p style={{ fontSize: 13, lineHeight: 1.5, color: '#fcd34d', fontWeight: 600 }}>{aiReply}</p>
                      </div>
                    ) : (
                      <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.55)', lineHeight: 1.5 }}>
                        {ui.welcome}
                      </p>
                    )}
                  </>
                )}

                {loading && (
                  <div style={{ display: 'flex', gap: 4, marginTop: 8 }}>
                    <div className="w-1.5 h-1.5 bg-rose-500 rounded-full animate-bounce" style={{ animationDelay: '0s' }} />
                    <div className="w-1.5 h-1.5 bg-rose-500 rounded-full animate-bounce" style={{ animationDelay: '0.15s' }} />
                    <div className="w-1.5 h-1.5 bg-rose-500 rounded-full animate-bounce" style={{ animationDelay: '0.3s' }} />
                  </div>
                )}
              </div>

              {/* Suggested quick click phrases */}
              <div style={{ marginBottom: 18 }}>
                <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', fontWeight: 700, marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                  {ui.suggestionsHeader}
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {[
                    { label: `🆘 ${ui.sosCmd}`, phrase: language === 'kn' ? 'ಬಚಾವೋ' : language === 'hi' ? 'बचाओ' : 'Help me' },
                    { label: `📅 ${ui.periodCmd}`, phrase: language === 'kn' ? 'ಪೀರಿಯಡ್ ಇಂದು ಶುರುವಾಗಿದೆ' : language === 'hi' ? 'मेरा पीरियड आज शुरू हुआ' : 'My period started today' },
                    { label: `🥗 ${ui.nutritionCmd}`, phrase: language === 'kn' ? 'ನಾನು ಇಂದು ಅನ್ನ ಮತ್ತು ಸೊಪ್ಪು ತಿಂದೆ' : language === 'hi' ? 'मैंने आज चावल और पालक खाया' : 'I ate rice and spinach today' },
                    { label: `🏛️ ${ui.navSchemes}`, phrase: language === 'kn' ? 'ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು' : language === 'hi' ? 'सरकारी योजनाएं' : 'Show government schemes' }
                  ].map(s => (
                    <button
                      key={s.phrase}
                      onClick={() => handleSuggestionClick(s.phrase)}
                      style={{
                        textAlign: 'left',
                        padding: '10px 14px',
                        background: 'rgba(255,255,255,0.04)',
                        border: '1px solid rgba(255,255,255,0.08)',
                        borderRadius: 12,
                        color: 'rgba(255,255,255,0.8)',
                        fontSize: 12,
                        fontWeight: 600,
                        cursor: 'pointer',
                        transition: 'all 0.2s'
                      }}
                      onMouseEnter={e => e.currentTarget.style.background = 'rgba(244,63,94,0.1)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.04)'}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Bottom speak triggers */}
              <div style={{ display: 'flex', gap: 10 }}>
                <button
                  onClick={listening ? stopListening : startListening}
                  style={{
                    flex: 1,
                    padding: '12px',
                    borderRadius: 14,
                    border: 'none',
                    background: listening ? 'radial-gradient(circle, #ef4444, #991b1b)' : 'linear-gradient(135deg, #f43f5e, #a855f7)',
                    color: 'white',
                    fontSize: 13,
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 8,
                    boxShadow: '0 4px 15px rgba(244, 63, 94, 0.3)'
                  }}
                >
                  <Mic size={16} />
                  {listening ? ui.stopBtn : ui.speakBtn}
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
