import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, ChevronUp, BookOpen, HelpCircle, Zap, Volume2 } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import BottomNav from '../components/BottomNav';

const categories = {
  en: ['All', 'Hygiene', 'Nutrition', 'Exercise', 'Mental Health', 'Myths'],
  hi: ['सभी', 'स्वच्छता', 'पोषण', 'व्यायाम', 'मानसिक स्वास्थ्य', 'मिथक'],
  kn: ['ಎಲ್ಲವೂ', 'ನೈರ್ಮಲ್ಯ', 'ಪೋಷಣೆ', 'ವ್ಯಾಯಾಮ', 'ಮಾನಸಿಕ ಆರೋಗ್ಯ', 'ಅಪನಂಬಿಕೆಗಳು'],
  te: ['అన్నీ', 'పరిశుభ్రత', 'పోషకాహారం', 'వ్యాయామం', 'మానసిక ఆరోగ్యం', 'అపోహలు'],
  ta: ['அனைத்தும்', 'சுகாதாரம்', 'ஊட்டச்சத்து', 'உடற்பயிற்சி', 'மனநலம்', 'மூடநம்பிக்கைகள்'],
  ml: ['എല്ലാം', 'ശുചിത്വം', 'പോഷകാഹാരം', 'വ്യായാമം', 'മാനസികാരോഗ്യം', 'അന്ധവിശ്വാസങ്ങൾ'],
  mr: ['सर्व', 'स्वच्छता', 'पोषण', 'व्यायाम', 'मानसिक आरोग्य', 'भ्रम']
};

const articles = [
  {
    id: 1,
    cat: 'Hygiene',
    icon: '🧼',
    title: 'Proper Pad Disposal',
    titleHi: 'पैड का सही निपटान',
    titleKn: 'ಪ್ಯಾಡ್ ವಿಲೇವಾರಿಯ ಸರಿಯಾದ ವಿಧಾನ',
    titleTe: 'ప్యాడ్ల సరైన విసర్జన విధానం',
    titleTa: 'பேடுகளை அகற்றும் சரியான முறை',
    titleMl: 'പാഡുകൾ ശരിയായി കളയേണ്ട രീതി',
    titleMr: 'पॅडची योग्य विल्हेवाट',
    time: '3 min',
    color: '#f43f5e',
    content: 'Always wrap used pads in paper or the wrapper before disposing. Never flush pads — they block drains. Use designated bins. Wash hands thoroughly before and after changing. Change every 4-6 hours.',
    contentHi: 'उपयोग किए गए पैड को फेंकने से पहले हमेशा कागज या रैपर में लपेटें। पैड को कभी भी फ्लश न करें — वे नालियों को अवरुद्ध करते हैं। निर्दिष्ट डिब्बे का उपयोग करें। बदलने से पहले और बाद में हाथ अच्छी तरह धोएं। हर 4-6 घंटे में बदलें।',
    contentKn: 'ಬಳಸಿದ ಪ್ಯಾಡ್‌ಗಳನ್ನು ಎಸೆಯುವ ಮೊದಲು ಯಾವಾಗಲೂ ಕಾಗದ ಅಥವಾ ಕವರ್‌ನಲ್ಲಿ ಸುತ್ತಿ. ಪ್ಯಾಡ್‌ಗಳನ್ನು ಎಂದಿಗೂ ಫ್ಲಶ್ ಮಾಡಬೇಡಿ — ಅವು ಚರಂಡಿಗಳನ್ನು ನಿರ್ಬಂಧಿಸುತ್ತವೆ. ಗೊತ್ತುಪಡಿಸಿದ ಬುಟ್ಟಿಗಳನ್ನು ಬಳಸಿ. ಬದಲಾಯಿಸುವ ಮೊದಲು ಮತ್ತು ನಂತರ ಕೈಗಳನ್ನು ಚೆನ್ನಾಗಿ ತೊಳೆಯಿರಿ. ಪ್ರತಿ 4-6 ಗಂಟೆಗಳಿಗೊಮ್ಮೆ ಬದಲಾಯಿಸಿ.',
    contentTe: 'ఉపయోగించిన ప్యాడ్‌లను పారవేసే ముందు ఎల్లప్పుడూ కాగితం లేదా రేపర్‌లో చుట్టండి. ప్యాడ్‌లను ఎప్పుడೂ ఫ్లష్ చేయవద్దు — అవి మురుగు కాలువలను అడ్డుకుంటాయి. నిర్ణీత చెత్త బుట్టలను ఉపయోగించండి. ప్యాడ్ మార్చడానికి ముందు, తర్వాత చేతులు శుభ్రంగా కడుక్కోండి. ప్రతి 4-6 గంటలకు మార్చండి.',
    contentTa: 'பயன்படுத்திய பேடுகளை அகற்றுவதற்கு முன் எப்போதும் காகிதத்தில் சுற்றவும். பேடுகளை ஒருபோதும் பிளஷ் செய்ய வேண்டாம் — அவை வடிகால்களை அடைத்துவிடும். பிரத்யேக குப்பைத்தொட்டிகளைப் பயன்படுத்தவும். மாற்றுவதற்கு முன்னும் பின்னும் கைகளை நன்கு கழுவவும். 4-6 மணி நேரத்திற்கு ஒருமுறை மாற்றவும்.',
    contentMl: 'ഉപയോഗിച്ച പാഡുകൾ കളയുന്നതിന് മുൻപ് എപ്പോഴും പേപ്പറിലോ കവറിലോ പൊതിയുക. പാഡുകൾ ഒരിക്കലും ഫ്ലഷ് ചെയ്യരുത് — അവ ഓടകൾ അടയ്ക്കും. ഇതിനായി വെച്ചിട്ടുള്ള വേസ്റ്റ് ബിന്നുകൾ മാത്രം ഉപയോഗിക്കുക. മാറ്റുന്നതിന് മുൻപും ശേഷവും കൈകൾ നന്നായി കഴുകുക. 4-6 മണിക്കൂർ കൂടുമ്പോൾ മാറ്റുക.',
    contentMr: 'वापरलेले पॅड टाकण्यापूर्वी नेहमी कागद किंवा रॅपरमध्ये गुंडाळा. पॅड कधीही फ्लश करू नका — ते गटारे अडवतात. नियुक्त कचराकुंडी वापरा. बदलण्यापूर्वी आणि नंतर हात व्यवस्थित धुवा. दर ४-६ तासांनी बदला.'
  },
  {
    id: 2,
    cat: 'Nutrition',
    icon: '🥬',
    title: 'Iron-Rich Foods for Periods',
    titleHi: 'मासिक धर्म के लिए आयरन से भरपूर भोजन',
    titleKn: 'ಋತುಚಕ್ರದ ಸಮಯಕ್ಕೆ ಕಬ್ಬಿಣಾಂಶದ ಆಹಾರಗಳು',
    titleTe: 'పీరియడ్స్ సమయంలో ఐరన్ అధికంగా ఉండే ఆహారాలు',
    titleTa: 'மாதவிடாய் காலத்திற்கான இரும்புச்சத்து உணவுகள்',
    titleMl: 'ആർത്തവ സമയത്ത് കഴിക്കേണ്ട ഇരുമ്പ് അടങ്ങിയ ഭക്ഷണങ്ങൾ',
    titleMr: 'मासिक पाळीसाठी लोहयुक्त अन्न',
    time: '4 min',
    color: '#10b981',
    content: 'Replenish lost iron with green leafy greens, dal, jaggery, sesame seeds, beetroot, and raisins. Pair with Vitamin C (lemon/amla) to double iron absorption. Avoid tea immediately after meals.',
    contentHi: 'हरी पत्तेदार सब्जियां, दाल, गुड़, तिल, चुकंदर और किशमिश खाकर खोए हुए आयरन की पूर्ति करें। आयरन के अवशोषण को दोगुना करने के लिए विटामिन सी (नींबू/आंवला) के साथ खाएं। भोजन के तुरंत बाद चाय से बचें।',
    contentKn: 'ಹಸಿರು ತರಕಾರಿ, ಬೇಳೆಕಾಳುಗಳು, ಬೆಲ್ಲ, ಎಳ್ಳು, ಬೀಟ್‌ರೂಟ್ ಮತ್ತು ಒಣದ್ರಾಕ್ಷಿ ತಿನ್ನುವ ಮೂಲಕ ದೇಹದ ಕಬ್ಬಿಣಾಂಶವನ್ನು ಹೆಚ್ಚಿಸಿಕೊಳ್ಳಿ. ಕಬ್ಬಿಣಾಂಶ ಹೀರಿಕೊಳ್ಳಲು ವಿಟಮಿನ್ ಸಿ (ನಿಂಬೆ/ನೆಲ್ಲಿಕಾಯಿ) ಬಳಸಿ. ಊಟದ ನಂತರ ತಕ್ಷಣ ಟೀ ಕುಡಿಯಬೇಡಿ.',
    contentTe: 'ఆకుకూరలు, పప్పులు, బెల్లం, నువ్వులు, బీట్‌రూట్ మరియు ఎండుద్రాక్షలతో కోల్పోయిన ఐరన్‌ను తిరిగి పొందండి. ఐరన్ గ్రహణ శక్తిని రెండింతలు చేయడానికి విటమిన్ సి (నిమ్మరసం/ఉసిరి) తో కలిపి తీసుకోండి. భోజనం తర్వాత వెంటనే టీ తాగకండి.',
    contentTa: 'பச்சை இலைக் காய்கறிகள், பருப்பு, வெல்லம், எள், பீட்ரூட் மற்றும் உலர் திராட்சை சாப்பிடுவதன் மூலம் இழந்த இரும்புச்சத்தை ஈடுசெய்யுங்கள். இரும்பு உறிஞ்சுதலை இரட்டிப்பாக்க வைட்டமின் சி (எலுமிச்சை/நெல்லி) உடன் சேர்த்து உண்ணுங்கள். உணவுக்கு பின் டீ குடிப்பதை தவிர்க்கவும்.',
    contentMl: 'പച്ചക്കറികൾ, പരിപ്പ്, ശർക്കര, എള്ള്, ബീറ്റ്‌റൂട്ട്, ഉണക്കമുന്തിരി എന്നിവ കഴിച്ച് നഷ്ടപ്പെട്ട ഇരുമ്പ് വീണ്ടെടുക്കുക. ഇരുമ്പ് ആഗിരണം ഇരട്ടിയാക്കാൻ വിറ്റാമിൻ സി (നാരങ്ങ/നെല്ലിക്ക) അടങ്ങിയവ കഴിക്കുക. ഭക്ഷണത്തിന് ശേഷം ഉടൻ ചായ കുടിക്കരുത്.',
    contentMr: 'हिरव्या पालेभाज्या, डाळ, गूळ, तीळ, बीट आणि मनुके खाऊन हरवलेले लोह भरून काढा. लोह शोषण दुप्पट करण्यासाठी व्हिटॅमिन सी (लिंबू/आवळा) सोबत खा. जेवणानंतर लगेच चहा पिणे टाळा.'
  },
  {
    id: 3,
    cat: 'Exercise',
    icon: '🧘',
    title: 'Yoga Poses for Period Pain',
    titleHi: 'पीरियड दर्द के लिए योगासन',
    titleKn: 'ಮುಟ್ಟಿನ ನೋವಿಗೆ ಯೋಗಾಸನಗಳು',
    titleTe: 'పీరియడ్ నొప్పి నివారణకు యోగాసనాలు',
    titleTa: 'மாதவிடாய் வலிக்கு யோகாசனங்கள்',
    titleMl: 'ആർത്തവ വേദന കുറയ്ക്കാൻ യോഗാസനങ്ങൾ',
    titleMr: 'मासिक पाळीच्या वेदनांसाठी योगासने',
    time: '5 min',
    color: '#a855f7',
    content: 'Yoga poses like Child\'s Pose (Balasana), Cat-Cow Stretch, and Butterfly Pose can reduce cramps by up to 40%. Breathe deeply and gently. Never force a pose when in pain.',
    contentHi: 'बालासन (Child\'s Pose), मार्जरी आसन (Cat-Cow) और तितली आसन (Butterfly) जैसे योग दर्द को 40% तक कम कर सकते हैं। गहरी और धीमी सांसें लें। दर्द होने पर कभी भी जबरदस्ती आसन न करें।',
    contentKn: 'ಬಾಲಾಸನ, ಮಾರ್ಜಾಲಾಸನ ಮತ್ತು ಚಿಟ್ಟೆ ಆಸನ (ಬಟರ್‌ಫ್ಲೈ ಆಸನ) ಮುಂತಾದ ಯೋಗಾಸನಗಳು ಹೊಟ್ಟೆನೋವನ್ನು ಶೇಕಡಾ 40 ರಷ್ಟು ಕಡಿಮೆ ಮಾಡಬಹುದು. ನಿಧಾನವಾಗಿ ಉಸಿರಾಡಿ. ನೋವು ಹೆಚ್ಚಿದ್ದಾಗ ಬಲವಂತವಾಗಿ ಯೋಗ ಮಾಡಬೇಡಿ.',
    contentTe: 'బాలాసనం (చైల్డ్ పోజ్), మార్జాలాసనం (క్యాట్-కౌ), సీతాకోకచిలుక ఆసనం (బటర్‌ఫ్లై పోజ్) వంటి యోగాసనాలు నొప్పిని 40% వరకు తగ్గిస్తాయి. ప్రశాంతంగా శ్వాస తీసుకోండి. నొప్పిగా ఉన్నಾಗ బలవంతంగా ఆసనాలు వేయకండి.',
    contentTa: 'பாலாசனா, பூனை-பசு நீட்சி மற்றும் பட்டாம்பூச்சி ஆசனம் போன்ற யோகாசனங்கள் மாதவிடாய் வலியை 40% வரை குறைக்கும். ஆழமாகவும் மெதுவாகவும் சுவாசிக்கவும். வலி அதிகமாக இருக்கும் போது வலுக்கட்டாயமாக செய்ய வேண்டாம்.',
    contentMl: 'ബാലാസനം, മാർജാരിയാസനം, ബട്ടർഫ്ലൈ പോസ് തുടങ്ങിയ യോഗാസനങ്ങൾ വയറുവേദന 40% വരെ കുറയ്ക്കും. സാവധാനം ശ്വാസമെടുക്കുക. വേദനയുള്ളപ്പോൾ നിർബന്ധിച്ച് യോഗ ചെയ്യരുത്.',
    contentMr: 'बालासन, मांजर-गाय ताण, आणि फुलपाखरू आसन यांसारखी योगासने वेदना ४०% पर्यंत कमी करू शकतात. खोल आणि हळू श्वास घ्या. वेदना होत असताना कधीही जबरदस्तीने आसन करू नका.'
  }
];

const faqs = [
  {
    q: 'Is it safe to go to school during periods?',
    qHi: 'क्या पीरियड के दौरान स्कूल जाना सुरक्षित है?',
    qKn: 'ಋತುಚಕ್ರದ ಸಮಯದಲ್ಲಿ ಶಾಲೆಗೆ ಹೋಗುವುದು ಸುರಕ್ಷಿತವೇ?',
    qTe: 'పీరియడ్స్ సమయంలో పాఠశాలకు వెళ్ళడం సురక్షితమేనా?',
    qTa: 'மாதவிடாய் காலத்தில் பள்ளிக்குச் செல்வது பாதுகாப்பானதா?',
    qMl: 'ആർത്തവ സമയത്ത് സ്കൂളിൽ പോകുന്നത് സുരക്ഷിതമാണോ?',
    qMr: 'मासिक पाळीच्या दरम्यान शाळेत जाणे सुरक्षित आहे का?',
    a: 'Yes, absolutely! Menstruation should not prevent you from attending school. With proper hygiene supplies and knowing the school facilities, you can attend comfortably. Inform a female teacher if you need support.',
    aHi: 'हाँ, बिल्कुल! मासिक धर्म आपको स्कूल जाने से नहीं रोकना चाहिए। उचित स्वच्छता आपूर्ति और स्कूल की सुविधाओं को जानकर, आप आराम से भाग ले सकती हैं। यदि आपको सहायता की आवश्यकता हो तो एक महिला शिक्षिका को सूचित करें।',
    aKn: 'ಹೌದು, ಖಂಡಿತವಾಗಿ! ಋತುಚಕ್ರವು ನೀವು ಶಾಲೆಗೆ ಹೋಗುವುದನ್ನು ತಡೆಯಬಾರದು. ಸರಿಯಾದ ನೈರ್ಮಲ್ಯ ಪ್ಯಾಡ್‌ಗಳನ್ನು ಬಳಸಿಕೊಂಡು ನೀವು ಆರಾಮವಾಗಿ ಶಾಲೆಗೆ ಹೋಗಬಹುದು. ಯಾವುದೇ ಸಹಾಯಕ್ಕಾಗಿ ಮಹಿಳಾ ಶಿಕ್ಷಕರಿಗೆ ತಿಳಿಸಿ.',
    aTe: 'అవును, ఖచ్చితంగా! రుతుస్రావం మిమ్మల్ని పాఠశాలకు వెళ్లకుండా ఆపకూడదు. సరైన ప్యాడ్లు మరియు తగిన ఏర్పాట్లతో మీరు సుఖంగా వెళ్ళవచ్చు. ఏదైనా సహాయం కావాలంటే మహిళా ఉపాధ్యాయురాలికి చెప్పండి.',
    aTa: 'ஆம், நிச்சயமாக! மாதவிடாய் உங்களை பள்ளிக்குச் செல்வதைத் தடுக்கக் கூடாது. முறையான சுகாதாரப் பொருட்கள் மற்றும் பள்ளியின் வசதிகளைத் தெரிந்துகொண்டு, நீங்கள் வசதியாகச் செல்லலாம். உதவி தேவைப்பட்டால் பெண் ஆசிரியரிடம் தெரிவிக்கவும்.',
    aMl: 'അതെ, തീർച്ചയായും! ആർത്തവം നിങ്ങളുടെ സ്കൂൾ പഠനത്തിന് തടസ്സമാകരുത്. ശരിയായ ശുചിത്വ സാമഗ്രികളും സ്കൂൾ സൗകര്യങ്ങളും അറിഞ്ഞാൽ നിങ്ങൾക്ക് സുഖമായി പോകാം. സഹായം വേണമെങ്കിൽ അധ്യാപികയെ അറിയിക്കുക.',
    aMr: 'होय, नक्कीच! मासिक पाळीमुळे तुम्ही शाळेत जाणे थांबवू नये. योग्य स्वच्छता साधनांसह तुम्ही आरामात शाळेत जाऊ शकता. मदत हवी असल्यास महिला शिक्षिकेला सांगा.'
  },
  {
    q: 'What is a normal cycle length?',
    qHi: 'एक सामान्य चक्र की लंबाई क्या होती है?',
    qKn: 'ಸಾಮಾನ್ಯ ಮುಟ್ಟಿನ ಚಕ್ರದ ಅವಧಿ ಎಷ್ಟು?',
    qTe: 'సాధారణ పీరియడ్స్ చక్రం వ్యవధి ఎంత ఉంటుంది?',
    qTa: 'சாதாரண மாதவிடாய் சுழற்சியின் நீளம் என்ன?',
    qMl: 'സാധാരണ ആർത്തവ ചക്രത്തിന്റെ ദൈർഘ്യം എത്രയാണ്?',
    qMr: 'सामान्य मासिक पाळीच्या चक्राची लांबी किती असते?',
    a: 'A normal menstrual cycle is anywhere from 21 to 35 days. Most commonly it\'s around 28 days. In teenage years, cycles can be irregular for up to 2 years after the first period — this is normal.',
    aHi: 'एक सामान्य मासिक धर्म चक्र 21 से 35 दिनों का होता है। आमतौर पर यह लगभग 28 दिनों का होता है। किशोरावस्था में, पहले पीरियड के बाद 2 साल तक चक्र अनियमित हो सकते हैं — यह सामान्य है।',
    aKn: 'ಸಾಮಾನ್ಯ ಋತುಚಕ್ರವು 21 ರಿಂದ 35 ದಿನಗಳವರೆಗೆ ಇರುತ್ತದೆ. ಸಾಮಾನ್ಯವಾಗಿ ಇದು ಸುಮಾರು 28 ದಿನಗಳು. ಹದಿಹರೆಯದವರಲ್ಲಿ, ಮೊದಲ ಪೀರಿಯಡ್ಸ್ ನಂತರ 2 ವರ್ಷಗಳವರೆಗೆ ಚಕ್ರಗಳು ಅನಿಯಮಿತವಾಗಿರಬಹುದು — ಇದು ಸಾಮಾನ್ಯ.',
    aTe: 'సాధారణ రుతుచక్రం 21 నుండి 35 రోజుల వరకు ఉంటుంది. సాధారణంగా ఇది 28 రోజులు ఉంటుంది. కౌమారదశలో, మొదటి పీరియడ్ తర్వాత 2 సంవత్సరాల వరకు పీరియడ్స్ సరిగ్గా రాకపోవచ్చు — ఇది సాధారణమే.',
    aTa: 'ஒரு சாதாரண மாதவிடாய் சுழற்சி 21 முதல் 35 நாட்கள் வரை இருக்கும். பொதுவாக ಇದು சுமார் 28 நாட்கள் ஆகும். இளம் வயதில், முதல் மாதவிடாய்க்குப் பிறகு 2 ஆண்டுகள் வரை சுழற்சிகள் ஒழுங்கற்றதாக இருக்கலாம் — ಇದು இயல்பானது.',
    aMl: 'ഒരു സാധാരണ ആർത്തവ ചക്രം 21 മുതൽ 35 ദിവസങ്ങൾ വരെയാണ്. സാധാരണയായി ഇത് 28 ദിവസമാണ്. കൗമാരപ്രായത്തിൽ, ആദ്യ ആർത്തവത്തിന് ശേഷം 2 വർഷം വരെ ചക്രങ്ങൾ ക്രമരഹിതമായിരിക്കാം — ഇത് സ്വാഭാവികമാണ്.',
    aMr: 'सामान्य मासिक पाळीचे चक्र २१ ते ३५ दिवसांचे असते. सामान्यतः ते २८ दिवसांचे असते. पौगंडावस्थेत, पहिल्या पाळीनंतर २ वर्षांपर्यंत चक्र अनियमित असू शकतात — हे सामान्य आहे.'
  }
];

const myths = [
  {
    myth: 'Girls cannot entry kitchen or entry temples during periods',
    mythHi: 'लड़कियां मासिक धर्म के दौरान रसोई या मंदिरों में प्रवेश नहीं कर सकतीं',
    mythKn: 'ಋತುಚಕ್ರದ ಸಮಯದಲ್ಲಿ ಹುಡುಗಿಯರು ಅಡುಗೆಮನೆ ಅಥವಾ ದೇವಸ್ಥಾನಗಳಿಗೆ ಹೋಗಬಾರದು',
    mythTe: 'రుతుస్రావ సమయంలో బాలికలు వంటగదిలోకి లేదా గుడిలోకి వెళ్ళకూడదు',
    mythTa: 'மாதவிடாய் காலத்தில் பெண்கள் சமையலறை அல்லது கோவில்களுக்குள் நுழையக்கூடாது',
    mythMl: 'ആർത്തവ സമയത്ത് പെൺകുട്ടികൾ അടുക്കളയിലോ ക്ഷേത്രങ്ങളിലോ പ്രവേശിക്കരുത്',
    mythMr: 'मासिक पाळीच्या काळात मुली स्वयंपाकघरात किंवा मंदिरात प्रवेश करू शकत नाहीत',
    fact: 'This is a cultural belief, not a medical fact. Menstruation has no impact on your spiritual connection or physical safety.',
    factHi: 'यह एक सांस्कृतिक धारणा है, कोई चिकित्सीय तथ्य नहीं। मासिक धर्म का आपके आध्यात्मिक संबंध या शारीरिक सुरक्षा पर कोई प्रभाव नहीं पड़ता है।',
    factKn: 'ಇದು ಸಾಂಸ್ಕೃತಿಕ ನಂಬಿಕೆಯಾಗಿದೆ, ವೈದ್ಯಕೀಯ ಸತ್ಯವಲ್ಲ. ಋತುಚಕ್ರವು ನಿಮ್ಮ ಆಧ್ಯಾತ್ಮಿಕ ಸಂಪರ್ಕ ಅಥವಾ ದೈಹಿಕ ಸುರಕ್ಷತೆಯ ಮೇಲೆ ಯಾವುದೇ ಪರಿಣಾಮ ಬೀರುವುದಿಲ್ಲ.',
    factTe: 'ఇది ఒక సాంప్రదాయ నమ్మకం మాత్రమే, వైద్యపరమైన నిజం కాదు. రుతుస్రావం మీ ఆధ్యాత్మిక సంబంధంపై లేదా శారీరక భద్రతపై ఎటువంటి ప్రభావం చూపదు.',
    factTa: 'இது ஒரு கலாச்சார நம்பிக்கை மட்டுமே, மருத்துவ உண்மை அல்ல. மாதவிடாய் உங்கள் ஆன்மீகத் தொடர்பு அல்லது உடல் பாதுகாப்பில் எந்தப் பாதிப்பையும் ஏற்படுத்தாது.',
    factMl: 'ഇത് ഒരു സാംസ്കാരിക വിശ്വാസമാണ്, ശാസ്ത്രീയ വസ്തുതയല്ല. ആർത്തവം നിങ്ങളുടെ ആത്മീയ ബന്ധത്തെയോ ശാരീരിക സുരക്ഷയെയോ ബാധിക്കുന്നില്ല.',
    factMr: 'हा एक सांस्कृतिक विश्वास आहे, वैद्यकीय तथ्य नाही. मासिक पाळीचा तुमच्या आध्यात्मिक संबंधावर किंवा शारीरिक सुरक्षेवर कोणताही परिणाम होत नाही।'
  },
  {
    myth: 'Eating sour foods worsens periods',
    mythHi: 'खट्टा खाना खाने से पीरियड बिगड़ जाता है',
    mythKn: 'ಹುಳಿ ಪದಾರ್ಥಗಳನ್ನು ತಿನ್ನುವುದರಿಂದ ಮುಟ್ಟು ಹೆಚ್ಚಾಗುತ್ತದೆ',
    mythTe: 'పుల్లని ఆహారాలు తినడం వల్ల రుతుస్రావం మరింత తీవ్రమవుతుంది',
    mythTa: 'புளிப்பு உணவுகளை உண்பது மாதவிடாயை மோசமாக்குகிறது',
    mythMl: 'പുളിയുള്ള ഭക്ഷണങ്ങൾ കഴിക്കുന്നത് ആർത്തവ പ്രശ്നങ്ങൾ കൂട്ടും',
    mythMr: 'आंबट पदार्थ खाल्ल्याने मासिक पाळी त्रासदायक होते',
    fact: 'No scientific evidence supports this. Eat a balanced diet including vitamin C rich fruits that help absorb iron.',
    factHi: 'कोई वैज्ञानिक प्रमाण इसका समर्थन नहीं करता है। विटामिन सी से भरपूर फलों सहित संतुलित आहार लें जो आयरन को अवशोषित करने में मदद करते हैं।',
    factKn: 'ಇದಕ್ಕೆ ಯಾವುದೇ ವೈದ್ಯಕೀಯ ಪುರಾವೆಗಳಿಲ್ಲ. ಕಬ್ಬಿಣಾಂಶವನ್ನು ಹೀರಿಕೊಳ್ಳಲು ಸಹಾಯ ಮಾಡುವ ವಿಟಮಿನ್ ಸಿ ಯುಕ್ತ ಹಣ್ಣುಗಳು ಸೇರಿದಂತೆ ಸಮತೋಲಿತ ಆಹಾರವನ್ನು ಸೇವಿಸಿ.',
    factTe: 'దీనికి ఎటువంటి శాస్త్రీయ ఆధారాలు లేవు. ఐరన్ గ్రహించడానికి సహాయపడే విటమిన్ సి అధికంగా ఉండే పండ్లతో కూడిన సమతుల్య ఆహారాన్ని తీసుకోండి.',
    factTa: 'இதற்கு அறிவியல் பூர்வமான சான்றுகள் இல்லை. இரும்புச்சத்தை உறிஞ்ச உதவும் வைட்டமின் சி நிறைந்த பழங்கள் உட்பட சமச்சீர் உணவை உண்ணுங்கள்.',
    factMl: 'ഇതിന് ശാസ്ത്രീയമായ തെളിവുകളില്ല. ഇരുമ്പ് ആഗിരണം ചെയ്യാൻ സഹായിക്കുന്ന വിറ്റാമിൻ സി അടങ്ങിയ പഴങ്ങൾ ഉൾപ്പെടെയുള്ള സമീകൃതാഹാരം കഴിക്കുക.',
    factMr: 'याला कोणताही शास्त्रीय पुरावा नाही. लोह शोषून घेण्यास मदत करणाऱ्या व्हिटॅमिन सी समृद्ध फळांसह संतुलित आहार घ्या.'
  }
];

export default function AwarenessHub() {
  const { t, language } = useLanguage();
  const [activeCategory, setActiveCategory] = useState('All');
  const [expandedArticle, setExpandedArticle] = useState(null);
  const [expandedFaq, setExpandedFaq] = useState(null);
  const [activeTab, setActiveTab] = useState('articles');

  const localizedCategories = categories[language] || categories.en;
  
  // Localized article data parser
  const getLocalizedArticle = (art) => {
    const title =
      language === 'hi' ? art.titleHi :
      language === 'kn' ? art.titleKn :
      language === 'te' ? art.titleTe :
      language === 'ta' ? art.titleTa :
      language === 'ml' ? art.titleMl :
      language === 'mr' ? art.titleMr :
      art.title;

    const content =
      language === 'hi' ? art.contentHi :
      language === 'kn' ? art.contentKn :
      language === 'te' ? art.contentTe :
      language === 'ta' ? art.contentTa :
      language === 'ml' ? art.contentMl :
      language === 'mr' ? art.contentMr :
      art.content;

    return { ...art, title, content };
  };

  const getLocalizedFaq = (faq) => {
    const q =
      language === 'hi' ? faq.qHi :
      language === 'kn' ? faq.qKn :
      language === 'te' ? faq.qTe :
      language === 'ta' ? faq.qTa :
      language === 'ml' ? faq.qMl :
      language === 'mr' ? faq.qMr :
      faq.q;

    const a =
      language === 'hi' ? faq.aHi :
      language === 'kn' ? faq.aKn :
      language === 'te' ? faq.aTe :
      language === 'ta' ? faq.aTa :
      language === 'ml' ? faq.aMl :
      language === 'mr' ? faq.aMr :
      faq.a;

    return { q, a };
  };

  const getLocalizedMyth = (my) => {
    const mythText =
      language === 'hi' ? my.mythHi :
      language === 'kn' ? my.mythKn :
      language === 'te' ? my.mythTe :
      language === 'ta' ? my.mythTa :
      language === 'ml' ? my.mythMl :
      language === 'mr' ? my.mythMr :
      my.myth;

    const factText =
      language === 'hi' ? my.factHi :
      language === 'kn' ? my.factKn :
      language === 'te' ? my.factTe :
      language === 'ta' ? my.factTa :
      language === 'ml' ? my.factMl :
      language === 'mr' ? my.factMr :
      my.fact;

    return { myth: mythText, fact: factText };
  };

  // Filter based on selected category (mapping english key)
  const getCategoryKey = (index) => {
    const enCats = categories.en;
    return enCats[index] || 'All';
  };

  const filtered = articles.filter(art => {
    if (activeCategory === 'All') return true;
    
    // Map selected index back to English key to filter correctly
    const activeIndex = localizedCategories.indexOf(activeCategory);
    const engCat = getCategoryKey(activeIndex);
    return art.cat === engCat;
  });

  const speakItem = (title, text) => {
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

  return (
    <div style={{ minHeight: '100vh', paddingBottom: 80 }}>
      {/* Header */}
      <div style={{ padding: '20px 24px 16px' }}>
        <h1 style={{ fontSize: 22, fontWeight: 800 }}>📚 {t('awarenessHub')}</h1>
        <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 13, marginTop: 4 }}>
          {language === 'hi' ? 'सीखें, आगे बढ़ें और रूढ़ियों को तोड़ें' : language === 'kn' ? 'ಕಲಿಯಿರಿ, ಬೆಳೆಯಿರಿ ಮತ್ತು ಮೂಢನಂಬಿಕೆಗಳನ್ನು ಮುರಿಯಿರಿ' : 'Learn, grow, and break taboos'}
        </p>
      </div>

      {/* Tabs */}
      <div style={{ padding: '0 24px', marginBottom: 20, display: 'flex', gap: 8 }}>
        {[
          { id: 'articles', label: language === 'hi' ? '📖 लेख' : language === 'kn' ? '📖 ಲೇಖನಗಳು' : '📖 Articles' },
          { id: 'myths', label: language === 'hi' ? '🔬 मिथक' : language === 'kn' ? '🔬 ಅಪನಂಬಿಕೆಗಳು' : '🔬 Myths' },
          { id: 'faq', label: language === 'hi' ? '❓ प्रश्नोत्तरी' : language === 'kn' ? '❓ ಪ್ರಶ್ನೋತ್ತರ' : '❓ FAQ' },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              flex: 1, padding: '10px 8px', borderRadius: 12,
              border: `1px solid ${activeTab === tab.id ? 'rgba(244,63,94,0.5)' : 'rgba(255,255,255,0.12)'}`,
              background: activeTab === tab.id ? 'rgba(244,63,94,0.15)' : 'rgba(255,255,255,0.05)',
              color: activeTab === tab.id ? '#f43f5e' : 'rgba(255,255,255,0.5)',
              fontSize: 12, fontWeight: activeTab === tab.id ? 700 : 400, cursor: 'pointer', transition: 'all 0.2s',
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'articles' && (
        <div style={{ padding: '0 24px' }}>
          {/* Category filter */}
          <div style={{ display: 'flex', gap: 8, overflowX: 'auto', scrollbarWidth: 'none', marginBottom: 20 }}>
            {localizedCategories.map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                style={{
                  whiteSpace: 'nowrap', padding: '7px 16px', borderRadius: 20,
                  border: `1px solid ${activeCategory === cat ? '#f43f5e' : 'rgba(255,255,255,0.12)'}`,
                  background: activeCategory === cat ? 'rgba(244,63,94,0.15)' : 'rgba(255,255,255,0.05)',
                  color: activeCategory === cat ? '#f43f5e' : 'rgba(255,255,255,0.5)',
                  fontSize: 13, fontWeight: activeCategory === cat ? 600 : 400, cursor: 'pointer'
                }}
              >
                {cat}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {filtered.map((art, i) => {
              const article = getLocalizedArticle(art);
              return (
                <motion.div
                  key={article.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
                  className="glass-card" style={{ overflow: 'hidden', border: `1px solid ${article.color}20` }}
                >
                  <div
                    style={{ padding: '18px 20px', display: 'flex', alignItems: 'center', gap: 14, cursor: 'pointer' }}
                    onClick={() => setExpandedArticle(expandedArticle === article.id ? null : article.id)}
                  >
                    <div style={{ width: 48, height: 48, borderRadius: 14, background: `${article.color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, flexShrink: 0 }}>
                      {article.icon}
                    </div>
                    <div style={{ flex: 1 }}>
                      <span style={{ padding: '2px 10px', background: `${article.color}20`, color: article.color, borderRadius: 20, fontSize: 11, fontWeight: 600 }}>
                        {categories[language]?.[categories.en.indexOf(article.cat)] || article.cat}
                      </span>
                      <h3 style={{ fontSize: 15, fontWeight: 700, marginTop: 4, marginBottom: 2 }}>{article.title}</h3>
                      <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)' }}>⏱ {article.time} read</span>
                    </div>
                    <button
                      onClick={e => { e.stopPropagation(); speakItem(article.title, article.content); }}
                      style={{ background: 'rgba(255,255,255,0.06)', border: 'none', borderRadius: '50%', width: 30, height: 30, display: 'flex', alignItems: 'center', justify: 'center', color: '#f43f5e', cursor: 'pointer', marginRight: 4 }}
                    >
                      <Volume2 size={13} />
                    </button>
                    {expandedArticle === article.id ? <ChevronUp size={18} style={{ color: 'rgba(255,255,255,0.4)', flexShrink: 0 }} /> : <ChevronDown size={18} style={{ color: 'rgba(255,255,255,0.4)', flexShrink: 0 }} />}
                  </div>
                  <AnimatePresence>
                    {expandedArticle === article.id && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
                        <div style={{ padding: '0 20px 20px', borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: 16 }}>
                          <p style={{ color: 'rgba(255,255,255,0.75)', fontSize: 14, lineHeight: 1.8, whiteSpace: 'pre-line' }}>
                            {article.content}
                          </p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </div>
        </div>
      )}

      {activeTab === 'myths' && (
        <div style={{ padding: '0 24px', display: 'flex', flexDirection: 'column', gap: 14 }}>
          {myths.map((my, i) => {
            const m = getLocalizedMyth(my);
            return (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="glass-card" style={{ padding: 20 }}>
                <div style={{ marginBottom: 14, position: 'relative' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                    <span className="badge-danger" style={{ display: 'inline-block' }}>
                      {language === 'hi' ? '❌ मिथक' : language === 'kn' ? '❌ ಅಪನಂಬಿಕೆ' : '❌ MYTH'}
                    </span>
                    <button
                      onClick={() => speakItem(m.myth, m.fact)}
                      style={{ background: 'rgba(255,255,255,0.06)', border: 'none', borderRadius: '50%', width: 28, height: 28, display: 'flex', alignItems: 'center', justify: 'center', color: '#f43f5e', cursor: 'pointer' }}
                    >
                      <Volume2 size={12} />
                    </button>
                  </div>
                  <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: 14, lineHeight: 1.6, fontStyle: 'italic' }}>
                    "{m.myth}"
                  </p>
                </div>
                <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: 14 }}>
                  <span className="badge-success" style={{ marginBottom: 8, display: 'inline-block' }}>
                    {language === 'hi' ? '✅ तथ्य' : language === 'kn' ? '✅ ಸತ್ಯ' : '✅ FACT'}
                  </span>
                  <p style={{ color: 'rgba(255,255,255,0.9)', fontSize: 14, lineHeight: 1.6, fontWeight: 500 }}>
                    {m.fact}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {activeTab === 'faq' && (
        <div style={{ padding: '0 24px', display: 'flex', flexDirection: 'column', gap: 12 }}>
          {faqs.map((f, i) => {
            const faq = getLocalizedFaq(f);
            return (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }} className="glass-card" style={{ overflow: 'hidden' }}>
                <div
                  style={{ padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', gap: 12 }}
                  onClick={() => setExpandedFaq(expandedFaq === i ? null : i)}
                >
                  <p style={{ fontSize: 14, fontWeight: 600, lineHeight: 1.5, flex: 1 }}>{faq.q}</p>
                  <button
                    onClick={e => { e.stopPropagation(); speakItem(faq.q, faq.a); }}
                    style={{ background: 'rgba(255,255,255,0.06)', border: 'none', borderRadius: '50%', width: 28, height: 28, display: 'flex', alignItems: 'center', justify: 'center', color: '#f43f5e', cursor: 'pointer', marginRight: 4 }}
                  >
                    <Volume2 size={12} />
                  </button>
                  {expandedFaq === i ? <ChevronUp size={16} style={{ flexShrink: 0, color: '#f43f5e' }} /> : <ChevronDown size={16} style={{ flexShrink: 0, color: 'rgba(255,255,255,0.4)' }} />}
                </div>
                <AnimatePresence>
                  {expandedFaq === i && (
                    <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }}>
                      <div style={{ padding: '0 20px 16px', borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: 14 }}>
                        <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: 14, lineHeight: 1.7 }}>
                          {faq.a}
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      )}

      <BottomNav />
    </div>
  );
}
