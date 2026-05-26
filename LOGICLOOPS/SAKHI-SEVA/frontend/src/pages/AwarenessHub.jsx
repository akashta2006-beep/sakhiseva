import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, ChevronUp, Volume2, Play, Pause, SkipForward, VolumeX, Headphones } from 'lucide-react';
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
    id: 1, cat: 'Hygiene', icon: '🧼',
    title: 'Proper Pad Disposal',
    titleHi: 'पैड का सही निपटान', titleKn: 'ಪ್ಯಾಡ್ ವಿಲೇವಾರಿ', titleTe: 'ప్యాడ్ విసర్జన', titleTa: 'பேடு அகற்றும் முறை', titleMl: 'പാഡ് കളയൽ', titleMr: 'पॅड विल्हेवाट',
    time: '3 min', color: '#f43f5e',
    content: 'Always wrap used pads in paper or the wrapper before disposing. Never flush pads — they block drains. Use designated bins. Wash hands thoroughly before and after changing. Change every 4-6 hours.',
    contentHi: 'उपयोग किए गए पैड को फेंकने से पहले हमेशा कागज में लपेटें। पैड को कभी भी फ्लश न करें। हर 4-6 घंटे में बदलें।',
    contentKn: 'ಪ್ಯಾಡ್ ಅನ್ನು ಕಾಗದದಲ್ಲಿ ಸುತ್ತಿ ಹಾಕಿ. ಫ್ಲಶ್ ಮಾಡಬೇಡಿ. ಪ್ರತಿ 4-6 ಗಂಟೆಗೊಮ್ಮೆ ಬದಲಾಯಿಸಿ.',
    contentTe: 'ప్యాడ్‌లను పేపర్‌లో చుట్టి పడేయండి. ఫ్లష్ చేయవద్దు. ప్రతి 4-6 గంటలకు మార్చండి.',
    contentTa: 'பேடுகளை காகிதத்தில் சுற்றி போடவும். ஒருபோதும் பிளஷ் செய்ய வேண்டாம். 4-6 மணி நேரத்திற்கு ஒருமுறை மாற்றவும்.',
    contentMl: 'പاഡ് കളയുമ്പോൾ പേപ്പർ ഉപയോഗിക്കൂ. ഫ്ലഷ് ചെയ്യരുത്. 4-6 മണിക്കൂർ ഇടവിട്ട് മാറ്റൂ.',
    contentMr: 'पॅड कागदात गुंडाळून टाका. फ्लश करू नका. दर ४-६ तासांनी बदला.',
  },
  {
    id: 2, cat: 'Nutrition', icon: '🥬',
    title: 'Iron-Rich Foods for Periods',
    titleHi: 'आयरन से भरपूर भोजन', titleKn: 'ಕಬ್ಬಿಣಾಂಶದ ಆಹಾರ', titleTe: 'ఐరన్ అధిక ఆహారాలు', titleTa: 'இரும்புச்சத்து உணவுகள்', titleMl: 'ഇരുമ്പ് ഭക്ഷണങ്ങൾ', titleMr: 'लोहयुक्त अन्न',
    time: '4 min', color: '#10b981',
    content: 'Replenish lost iron with green leafy greens, dal, jaggery, sesame seeds, beetroot, and raisins. Pair with Vitamin C (lemon/amla) to double iron absorption. Avoid tea immediately after meals.',
    contentHi: 'पालक, दाल, गुड़, तिल, चुकंदर से आयरन की पूर्ति करें। विटामिन सी के साथ लें। भोजन के बाद चाय से बचें।',
    contentKn: 'ಸೊಪ್ಪು, ಬೇಳೆ, ಬೆಲ್ಲ, ಎಳ್ಳಿನಿಂದ ಕಬ್ಬಿಣಾಂಶ ಪಡೆಯಿರಿ. ವಿಟಮಿನ್ ಸಿ ಜೊತೆ ತೆಗೆದುಕೊಳ್ಳಿ.',
    contentTe: 'ఆకుకూరలు, పప్పు, బెల్లం, నువ్వులతో ఐరన్ పూరించుకోండి. విటమిన్ C తో తీసుకోండి.',
    contentTa: 'கீரை, பருப்பு, வெல்லம், எள் சாப்பிடுங்கள். வைட்டமின் சி உடன் சேர்த்து உண்ணுங்கள்.',
    contentMl: 'ചീര, പരിപ്പ്, ശർക്കര, എള്ള് കഴിക്കൂ. വിറ്റാമിൻ C ഉള്ള ഭക്ഷണം കൂടെ കഴിക്കൂ.',
    contentMr: 'पालेभाज्या, डाळ, गूळ, तीळ खा. व्हिटॅमिन सी सोबत घ्या.',
  },
  {
    id: 3, cat: 'Exercise', icon: '🧘',
    title: 'Yoga Poses for Period Pain',
    titleHi: 'पीरियड दर्द के लिए योगासन', titleKn: 'ಮುಟ್ಟಿನ ನೋವಿಗೆ ಯೋಗ', titleTe: 'పీరియడ్ నొప్పికి యోగాసనాలు', titleTa: 'மாதவிடாய் வலிக்கு யோகா', titleMl: 'ആർത്തവ വേദനക്ക് യോഗ', titleMr: 'मासिक पाळीसाठी योगासने',
    time: '5 min', color: '#a855f7',
    content: "Yoga poses like Child's Pose (Balasana), Cat-Cow Stretch, and Butterfly Pose can reduce cramps by up to 40%. Breathe deeply and gently. Never force a pose when in pain.",
    contentHi: 'बालासन, मार्जरी आसन, तितली आसन दर्द को 40% तक कम कर सकते हैं। गहरी सांसें लें।',
    contentKn: 'ಬಾಲಾಸನ, ಮಾರ್ಜಾಲಾಸನ, ಚಿಟ್ಟೆ ಆಸನ ನೋವನ್ನು 40% ಕಡಿಮೆ ಮಾಡಬಹುದು.',
    contentTe: 'బాలాసనం, మార్జాలాసనం, సీతాకోకచిలుక ఆసనం నొప్పిని 40% తగ్గిస్తాయి.',
    contentTa: 'பாலாசனா, பூனை-பசு, பட்டாம்பூச்சி ஆசனம் வலியை 40% குறைக்கும்.',
    contentMl: 'ബാലാസനം, മാർജാരിയാസനം, ബട്ടർഫ്ലൈ ആസനം വേദന 40% കുറക്കും.',
    contentMr: 'बालासन, मांजर-गाय ताण, फुलपाखरू आसन वेदना ४०% कमी करतात.',
  },
  {
    id: 4, cat: 'Mental Health', icon: '💆',
    title: 'Managing PMS Mood Swings',
    titleHi: 'मूड स्विंग्स को संभालना', titleKn: 'ಮೂಡ್ ಸ್ವಿಂಗ್ ನಿರ್ವಹಣೆ', titleTe: 'మూడ్ స్వింగ్స్ నిర్వహణ', titleTa: 'மனநிலை மாற்றங்கள்', titleMl: 'മൂഡ് സ്വിങ്ങ് കൈകാര്യം', titleMr: 'मूड स्विंग्स व्यवस्थापन',
    time: '4 min', color: '#f59e0b',
    content: 'PMS mood swings are caused by hormonal fluctuations. Talk to someone you trust. Journaling, music, and 8 hours of sleep help regulate mood. Dark chocolate contains magnesium which reduces anxiety.',
    contentHi: 'PMS मूड स्विंग हार्मोन के उतार-चढ़ाव से होते हैं। किसी विश्वसनीय से बात करें। डार्क चॉकलेट मैग्नीशियम देती है।',
    contentKn: 'PMS ಮೂಡ್ ಸ್ವಿಂಗ್ ಹಾರ್ಮೋನ್ ಬದಲಾವಣೆಯಿಂದ. ವಿಶ್ವಾಸಾರ್ಹರೊಂದಿಗೆ ಮಾತಾಡಿ.',
    contentTe: 'PMS మూడ్ స్వింగ్స్ హార్మోన్ ఒడుదుడుకుల వల్ల వస్తాయి. నమ్మకమైన వారితో మాట్లాడండి.',
    contentTa: 'PMS மனநிலை மாற்றங்கள் ஹார்மோன் மாற்றங்களால் வருகின்றன. நம்பகமான ஒருவரிடம் பேசுங்கள்.',
    contentMl: 'PMS മൂഡ് സ്വിങ്ങ് ഹോർമോൺ മാറ്റം കൊണ്ടാണ്. വിശ്വസ്തരോടു സംസാരിക്കൂ.',
    contentMr: 'PMS मूड स्विंग हार्मोनल बदलांमुळे होतात. विश्वासू व्यक्तीशी बोला.',
  },
];

const myths = [
  {
    myth: 'Girls cannot enter kitchen or temples during periods',
    mythHi: 'लड़कियां पीरियड में रसोई या मंदिर नहीं जा सकतीं',
    mythKn: 'ಋತುಚಕ್ರದ ಸಮಯದಲ್ಲಿ ಅಡುಗೆಮನೆ ಅಥವಾ ದೇವಸ್ಥಾನಕ್ಕೆ ಹೋಗಬಾರದು',
    mythTe: 'పీరియడ్ సమయంలో వంటగదిలోకి లేదా గుడిలోకి వెళ్ళకూడదు',
    mythTa: 'மாதவிடாய் காலத்தில் சமையலறை/கோவிலுக்குள் நுழையக்கூடாது',
    mythMl: 'ആർത്തവ സമയത്ത് അടുക്കളയിലോ ക്ഷേത്രത്തിലോ പ്രവേശിക്കരുത്',
    mythMr: 'मासिक पाळीत स्वयंपाकघर किंवा मंदिरात जाऊ नये',
    fact: 'This is a cultural belief, not a medical fact. Menstruation has no impact on your spiritual connection or physical safety.',
    factHi: 'यह एक सांस्कृतिक धारणा है। मासिक धर्म का आपके आध्यात्मिक संबंध पर कोई प्रभाव नहीं पड़ता।',
    factKn: 'ಇದು ಸಾಂಸ್ಕೃತಿಕ ನಂಬಿಕೆ, ವೈದ್ಯಕೀಯ ಸತ್ಯವಲ್ಲ. ಋತುಚಕ್ರ ಯಾವ ಶ್ರೇಷ್ಠ ಸಂಪರ್ಕವನ್ನೂ ಕಡಿಮೆ ಮಾಡುವುದಿಲ್ಲ.',
    factTe: 'ఇది సాంప్రదాయ నమ్మకం మాత్రమే. రుతుస్రావం ఆధ్యాత్మిక లేదా శారీరక సురక్షితతపై ప్రభావం చూపదు.',
    factTa: 'இது கலாச்சார நம்பிக்கை மட்டுமே. மாதவிடாய் ஆன்மிகத்தையோ உடல் பாதுகாப்பையோ பாதிக்காது.',
    factMl: 'ഇത് ഒരു സാംസ്കാരിക വിശ്വാസം. ആർത്തവം ആത്മീയ ബന്ധത്തെ ബാധിക്കുന്നില്ല.',
    factMr: 'हा सांस्कृतिक समज आहे. मासिक पाळीचा आध्यात्मिक संबंधावर काहीही परिणाम नाही.',
  },
  {
    myth: 'Eating sour foods worsens periods',
    mythHi: 'खट्टा खाने से पीरियड बिगड़ जाता है',
    mythKn: 'ಹುಳಿ ತಿನ್ನುವುದರಿಂದ ಮುಟ್ಟು ಹೆಚ್ಚಾಗುತ್ತದೆ',
    mythTe: 'పులుపు ఆహారాలు తినడం వల్ల రుతుస్రావం మరింత తీవ్రమవుతుంది',
    mythTa: 'புளிப்பு உணவுகளை உண்பது மாதவிடாயை மோசமாக்கும்',
    mythMl: 'പുളിയുള്ള ഭക്ഷണം ആർത്തവ പ്രശ്നങ്ങൾ കൂട്ടും',
    mythMr: 'आंबट पदार्थ खाल्ल्याने मासिक पाळी त्रासदायक होते',
    fact: 'No scientific evidence supports this. Eat a balanced diet including vitamin C rich fruits that help absorb iron.',
    factHi: 'कोई वैज्ञानिक प्रमाण नहीं। संतुलित आहार लें जिसमें आयरन अवशोषण के लिए विटामिन सी हो।',
    factKn: 'ಯಾವ ವೈಜ್ಞಾನಿಕ ಪುರಾವೆಯಿಲ್ಲ. ವಿಟಮಿನ್ ಸಿ ಯುಕ್ತ ಸಮತೋಲಿತ ಆಹಾರ ಸೇವಿಸಿ.',
    factTe: 'శాస్త్రీయ ఆధారాలు లేవు. ఐరన్ గ్రహణ శక్తి పెంచే విటమిన్ C అధిక ఆహారం తీసుకోండి.',
    factTa: 'அறிவியல் சான்றுகள் இல்லை. வைட்டமின் சி நிறைந்த சமச்சீர் உணவை உண்ணுங்கள்.',
    factMl: 'ശാസ്ത്രീയ തെളിവുകളില്ല. വിറ്റാമിൻ C അടങ്ങിയ സമീകൃതാഹാരം കഴിക്കൂ.',
    factMr: 'याला शास्त्रीय पुरावा नाही. व्हिटॅमिन सी असलेले संतुलित अन्न घ्या.',
  },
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
    a: 'Yes, absolutely! Menstruation should not prevent you from attending school. With proper hygiene supplies, you can attend comfortably. Inform a female teacher if you need support.',
    aHi: 'हाँ, बिल्कुल! मासिक धर्म स्कूल जाने से नहीं रोकना चाहिए। उचित स्वच्छता के साथ आप आराम से जा सकती हैं।',
    aKn: 'ಹೌದು, ಖಂಡಿತ! ಋತುಚಕ್ರ ಶಾಲೆಗೆ ಹೋಗುವುದನ್ನು ತಡೆಯಬಾರದು. ಸ್ವಚ್ಛ ಪ್ಯಾಡ್ ಬಳಸಿ ಆರಾಮವಾಗಿ ಹೋಗಿ.',
    aTe: 'అవును! రుతుస్రావం పాఠశాలకు వెళ్ళకుండా ఆపకూడదు. సరైన ప్యాడ్లతో సుఖంగా వెళ్ళవచ్చు.',
    aTa: 'ஆம்! மாதவிடாய் பள்ళிக்கு செல்வதை தடுக்கக் கூடாது. முறையான பேட்டுடன் வசதியாக செல்லலாம்.',
    aMl: 'അതെ! ആർത്തവം സ്കൂളിൽ പോകുന്നതിന് തടസ്സമേ ആകരുത്. ശരിയായ പ്യാഡ് ഉപയോഗിച്ചാൽ ആർക്കും ബുദ്ധിമുട്ടില്ല.',
    aMr: 'होय! मासिक पाळीमुळे शाळेत जाणे थांबवू नये. योग्य स्वच्छता ठेवून तुम्ही जाऊ शकता.',
  },
  {
    q: 'What is a normal cycle length?',
    qHi: 'एक सामान्य चक्र की लंबाई क्या होती है?',
    qKn: 'ಸಾಮಾನ್ಯ ಋತುಚಕ್ರದ ಅವಧಿ ಎಷ್ಟು?',
    qTe: 'సాధారణ పీరియడ్స్ చక్రం వ్యవధి ఎంత?',
    qTa: 'சாதாரண மாதவிடாய் சுழற்சியின் நீளம் என்ன?',
    qMl: 'സാധാരണ ആർത്തവ ചക്രത്തിൻ്റെ ദൈർഘ്യം?',
    qMr: 'सामान्य मासिक पाळीच्या चक्राची लांबी किती?',
    a: "A normal menstrual cycle is anywhere from 21 to 35 days. Most commonly it's around 28 days. In teenage years, cycles can be irregular for up to 2 years — this is normal.",
    aHi: 'सामान्य चक्र 21 से 35 दिनों का होता है। आमतौर पर 28 दिन। किशोरावस्था में 2 साल तक अनियमित हो सकता है।',
    aKn: 'ಸಾಮಾನ್ಯ ಚಕ್ರ 21-35 ದಿನ. ಹೆಚ್ಚಾಗಿ 28 ದಿನ. ಹದಿಹರೆಯದಲ್ಲಿ 2 ವರ್ಷ ಅನಿಯಮಿತ ಇರಬಹುದು.',
    aTe: 'సాధారణ చక్రం 21-35 రోజులు. సాధారణంగా 28 రోజులు. కౌమారంలో 2 సంవత్సరాల వరకు అనిశ్చితంగా ఉండవచ్చు.',
    aTa: 'ஒரு சாதாரண சுழற்சி 21 முதல் 35 நாட்கள். பொதுவாக 28 நாட்கள். இளம் வயதில் 2 ஆண்டுகள் ஒழுங்கற்றதாக இருக்கலாம்.',
    aMl: 'സാധാരണ ചക്രം 21-35 ദിവസം. 28 ദിവസം ഏറ്റവും സാധാരണ. കൗമാരത്തിൽ 2 വർഷം ക്രമരഹിതം ആകാം.',
    aMr: 'सामान्य चक्र २१-३५ दिवसांचे. साधारणतः २८ दिवस. पौगंडावस्थेत २ वर्षांपर्यंत अनियमित राहू शकते.',
  },
];

// Audio lessons for the dedicated audio tab
const AUDIO_LESSONS = [
  {
    id: 'al1', title: 'Menstrual Hygiene Basics', titleHi: 'मासिक स्वच्छता के मूल सिद्धांत',
    speaker: 'Dr. Sunita Rao', duration: '4:30', cat: 'Hygiene',
    gradient: 'linear-gradient(135deg,#f43f5e,#fb923c)',
    icon: '🧼',
    script: {
      en: "Welcome to Sakhi Seva audio lesson on menstrual hygiene. Changing your pad every 4 to 6 hours is the most important step. Always wash your hands before and after. Never flush pads — wrap them in paper and dispose in a bin.",
      hi: "सखी सेवा के मासिक स्वच्छता पाठ में आपका स्वागत है। हर 4 से 6 घंटे में पैड बदलना सबसे महत्वपूर्ण है। हाथ हमेशा धोएं।",
      kn: "ಸಖಿ ಸೇವಾ ಮಾಸಿಕ ನೈರ್ಮಲ್ಯ ಪಾಠಕ್ಕೆ ಸ್ವಾಗತ. ಪ್ರತಿ 4-6 ಗಂಟೆಗೊಮ್ಮೆ ಪ್ಯಾಡ್ ಬದಲಾಯಿಸಿ. ಕೈ ತೊಳೆಯಿರಿ.",
      te: "సఖి సేవ ఆడియో పాఠానికి స్వాగతం. ప్రతి 4-6 గంటలకు ప్యాడ్ మార్చడం చాలా ముఖ్యం.",
      ta: "சகி சேவை ஆடியோ பாடத்திற்கு வரவேற்கிறோம். 4-6 மணி நேரத்திற்கு ஒரு முறை பேட் மாற்றுங்கள்.",
      ml: "സഖി സേവ ഓഡിയോ ക്ലാസ്സിലേക്ക് സ്വാഗതം. 4-6 മണിക്കൂർ ഇടവിട്ട് പ്യാഡ് മാറ്റൂ.",
      mr: "सखी सेवा ऑडिओ धड्यात आपले स्वागत. दर ४-६ तासांनी पॅड बदलणे सर्वात महत्त्वाचे आहे.",
    }
  },
  {
    id: 'al2', title: 'Iron & Nutrition During Periods', titleHi: 'पीरियड में पोषण',
    speaker: 'ASHA Meena Devi', duration: '3:45', cat: 'Nutrition',
    gradient: 'linear-gradient(135deg,#10b981,#059669)',
    icon: '🥬',
    script: {
      en: "During your period, your body loses iron through blood. Eat spinach, dal, ragi, beetroot, and jaggery to replenish it. Squeeze lemon over dal to double iron absorption. Avoid tea within 1 hour of meals.",
      hi: "पीरियड में शरीर आयरन खोता है। पालक, दाल, रागी, चुकंदर खाएं। दाल पर नींबू निचोड़ें। खाने के 1 घंटे बाद चाय पिएं।",
      kn: "ಮುಟ್ಟಿನ ಸಮಯದಲ್ಲಿ ದೇಹ ಕಬ್ಬಿಣಾಂಶ ಕಳೆದುಕೊಳ್ಳುತ್ತದೆ. ಸೊಪ್ಪು, ಬೇಳೆ, ರಾಗಿ ತಿನ್ನಿ. ದಾಲ್ ಮೇಲೆ ನಿಂಬೆ ಹಿಂಡಿ.",
      te: "పీరియడ్ సమయంలో శరీరం ఐరన్ కోల్పోతుంది. పాలకూర, పప్పు, రాగి, బీట్‌రూట్ తినండి.",
      ta: "மாதவிடாய் நேரத்தில் உடல் இரும்புச்சத்தை இழக்கிறது. கீரை, பருப்பு, ராகி சாப்பிடுங்கள்.",
      ml: "ആർത്തവ സമയത്ത് ശരീരം ഇരുമ്പ് നഷ്ടപ്പെടുത്തുന്നു. ചീര, പരിപ്പ്, റാഗി, ബീറ്റ്‌റൂട്ട് കഴിക്കൂ.",
      mr: "मासिक पाळीत शरीर लोह गमावते. पालेभाज्या, डाळ, नाचणी, बीट खा.",
    }
  },
  {
    id: 'al3', title: 'Yoga & Breathing for Cramps', titleHi: 'ऐंठन के लिए योग',
    speaker: 'Yoga Teacher Kavitha', duration: '5:10', cat: 'Exercise',
    gradient: 'linear-gradient(135deg,#a855f7,#7c3aed)',
    icon: '🧘',
    script: {
      en: "Start with Balasana — child's pose. Sit on your heels and fold forward. Breathe slowly in for 4 counts, hold 4, out for 6. This releases tension in the lower back and reduces cramps significantly.",
      hi: "बालासन से शुरुआत करें। एड़ियों पर बैठें और आगे झुकें। 4 गिनती में सांस लें, 4 रोकें, 6 में छोड़ें। यह कमर का तनाव कम करता है।",
      kn: "ಬಾಲಾಸನದಿಂದ ಪ್ರಾರಂಭಿಸಿ. ಹಿಮ್ಮಡಿ ಮೇಲೆ ಕೂತು ಮುಂದೆ ಬಾಗಿ. 4 ಎಣಿಕೆಯಲ್ಲಿ ಉಸಿರಾಡಿ, 4 ತಡೆ, 6 ಹೊರಬಿಡಿ.",
      te: "బాలాసనంతో ప్రారంభించండి. మడమలపై కూర్చుని ముందుకు వంగండి. 4 లెక్కకు శ్వాస తీసుకోండి.",
      ta: "பாலாசனாவுடன் தொடங்குங்கள். குதிகால்மீது உட்கார்ந்து முன்னால் வளையுங்கள்.",
      ml: "ബാലാസനത്തോടെ ആരംഭിക്കൂ. പാദത്തിൽ ഇരുന്ന് മുന്നോട്ട് കുനിയൂ.",
      mr: "बालासनाने सुरुवात करा. टाचांवर बसून पुढे झुका.",
    }
  },
  {
    id: 'al4', title: 'Busting Menstrual Myths', titleHi: 'मिथक तोड़ें',
    speaker: 'Health Educator Priya', duration: '3:20', cat: 'Myths',
    gradient: 'linear-gradient(135deg,#f59e0b,#d97706)',
    icon: '🔬',
    script: {
      en: "Myth one: You cannot go to school during periods. Fact: You absolutely can! Exercise and movement actually reduce cramps. Myth two: Periods are impure. Fact: Menstruation is a healthy, normal biological process.",
      hi: "मिथक 1: पीरियड में स्कूल नहीं जा सकते। सच: बिल्कुल जा सकते हैं! मिथक 2: पीरियड अशुद्ध है। सच: यह एक स्वस्थ जैविक प्रक्रिया है।",
      kn: "ಮಿಥ್ 1: ಋತುಚಕ್ರದಲ್ಲಿ ಶಾಲೆಗೆ ಹೋಗಬಾರದು. ಸತ್ಯ: ಹೋಗಬಹುದು! ಮಿಥ್ 2: ಮುಟ್ಟು ಅಶುದ್ಧ. ಸತ್ಯ: ಇದು ಸ್ವಾಭಾವಿಕ.",
      te: "మిథ్ 1: పీరియడ్‌లో పాఠశాలకు వెళ్ళకూడదు. నిజం: వెళ్ళవచ్చు! మిథ్ 2: పీరియడ్ అపవిత్రం. నిజం: ఇది సహజమైన ప్రక్రియ.",
      ta: "மூடநம்பிக்கை 1: பள்ளிக்கு செல்லக்கூடாது. உண்மை: தாராளமாக செல்லலாம்! மூடநம்பிக்கை 2: தீட்டு. உண்மை: ஆரோக்கியமான நிகழ்வு.",
      ml: "മിഥ്യ 1: ആർത്തവ സമയത്ത് സ്കൂളിൽ പോകരുത്. സത്യം: പോകാം! മിഥ്യ 2: ആർത്തവം അശുദ്ധം. സത്യം: ഇത് സ്വാഭാവിക ജൈവ പ്രക്രിയ.",
      mr: "मिथक 1: पाळीत शाळेत जाऊ नये. सत्य: जाऊ शकता! मिथक 2: पाळी अशुद्ध. सत्य: ती एक नैसर्गिक प्रक्रिया आहे.",
    }
  },
];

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

export default function AwarenessHub() {
  const { language } = useLanguage();
  const [activeCategory, setActiveCategory] = useState('All');
  const [expandedArticle, setExpandedArticle] = useState(null);
  const [expandedFaq, setExpandedFaq] = useState(null);
  const [activeTab, setActiveTab] = useState('articles');

  // Audio player state
  const [playingLesson, setPlayingLesson] = useState(null);
  const [isPaused, setIsPaused] = useState(false);
  const [audioProgress, setAudioProgress] = useState({});
  const speechRef = useRef(null);
  const progressTimerRef = useRef(null);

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

  const localizedCategories = categories[language] || categories.en;

  const getLocalizedArticle = (art) => {
    const title = language === 'hi' ? art.titleHi : language === 'kn' ? art.titleKn : language === 'te' ? art.titleTe : language === 'ta' ? art.titleTa : language === 'ml' ? art.titleMl : language === 'mr' ? art.titleMr : art.title;
    const content = language === 'hi' ? art.contentHi : language === 'kn' ? art.contentKn : language === 'te' ? art.contentTe : language === 'ta' ? art.contentTa : language === 'ml' ? art.contentMl : language === 'mr' ? art.contentMr : art.content;
    return { ...art, title, content };
  };

  const getLocalizedFaq = (faq) => {
    const q = language === 'hi' ? faq.qHi : language === 'kn' ? faq.qKn : language === 'te' ? faq.qTe : language === 'ta' ? faq.qTa : language === 'ml' ? faq.qMl : language === 'mr' ? faq.qMr : faq.q;
    const a = language === 'hi' ? faq.aHi : language === 'kn' ? faq.aKn : language === 'te' ? faq.aTe : language === 'ta' ? faq.aTa : language === 'ml' ? faq.aMl : language === 'mr' ? faq.aMr : faq.a;
    return { q, a };
  };

  const getLocalizedMyth = (my) => {
    const mythText = language === 'hi' ? my.mythHi : language === 'kn' ? my.mythKn : language === 'te' ? my.mythTe : language === 'ta' ? my.mythTa : language === 'ml' ? my.mythMl : language === 'mr' ? my.mythMr : my.myth;
    const factText = language === 'hi' ? my.factHi : language === 'kn' ? my.factKn : language === 'te' ? my.factTe : language === 'ta' ? my.factTa : language === 'ml' ? my.factMl : language === 'mr' ? my.factMr : my.fact;
    return { myth: mythText, fact: factText };
  };

  const getCategoryKey = (index) => (categories.en)[index] || 'All';

  const filtered = articles.filter(art => {
    if (activeCategory === 'All') return true;
    const activeIndex = localizedCategories.indexOf(activeCategory);
    return art.cat === getCategoryKey(activeIndex);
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
      
      const bestVoice = selectBestVoice(u.lang);
      if (bestVoice) {
        u.voice = bestVoice;
      }
      
      window.speechSynthesis.speak(u);
    }
  };

  // Audio lesson player logic
  const playLesson = (lesson) => {
    window.speechSynthesis?.cancel();
    clearInterval(progressTimerRef.current);

    const script = lesson.script[language] || lesson.script.en;
    const utterance = new SpeechSynthesisUtterance(script);
    const langMap = { en: 'en-IN', hi: 'hi-IN', kn: 'kn-IN', te: 'te-IN', ta: 'ta-IN', ml: 'ml-IN', mr: 'mr-IN' };
    utterance.lang = langMap[language] || 'en-IN';
    utterance.rate = 0.82;
    utterance.pitch = 1.05;
    
    const bestVoice = selectBestVoice(utterance.lang);
    if (bestVoice) {
      utterance.voice = bestVoice;
    }

    // Estimate total word count for progress simulation
    const words = script.split(' ').length;
    const estDuration = words * 0.55 * 1000; // ~0.55s per word

    setPlayingLesson(lesson.id);
    setIsPaused(false);
    setAudioProgress(prev => ({ ...prev, [lesson.id]: 0 }));

    const startTime = Date.now();
    progressTimerRef.current = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const pct = Math.min((elapsed / estDuration) * 100, 99);
      setAudioProgress(prev => ({ ...prev, [lesson.id]: pct }));
    }, 300);

    utterance.onend = () => {
      clearInterval(progressTimerRef.current);
      setAudioProgress(prev => ({ ...prev, [lesson.id]: 100 }));
      setTimeout(() => {
        setPlayingLesson(null);
        setAudioProgress(prev => ({ ...prev, [lesson.id]: 0 }));
      }, 1000);
    };

    utterance.onerror = () => {
      clearInterval(progressTimerRef.current);
      setPlayingLesson(null);
    };

    speechRef.current = utterance;
    window.speechSynthesis?.speak(utterance);
  };

  const pauseLesson = () => {
    if (window.speechSynthesis?.speaking) {
      window.speechSynthesis.pause();
      setIsPaused(true);
      clearInterval(progressTimerRef.current);
    }
  };

  const resumeLesson = () => {
    if (window.speechSynthesis?.paused) {
      window.speechSynthesis.resume();
      setIsPaused(false);
      // Resume progress timer
      const currentProg = audioProgress[playingLesson] || 0;
      const remainingPct = 100 - currentProg;
      const script = AUDIO_LESSONS.find(l => l.id === playingLesson)?.script[language] || '';
      const words = script.split(' ').length;
      const remainingMs = (remainingPct / 100) * words * 550;
      const startTime = Date.now();
      progressTimerRef.current = setInterval(() => {
        const elapsed = Date.now() - startTime;
        const pct = Math.min(currentProg + (elapsed / remainingMs) * remainingPct, 99);
        setAudioProgress(prev => ({ ...prev, [playingLesson]: pct }));
      }, 300);
    }
  };

  const stopLesson = () => {
    window.speechSynthesis?.cancel();
    clearInterval(progressTimerRef.current);
    setPlayingLesson(null);
    setIsPaused(false);
  };

  useEffect(() => {
    return () => {
      window.speechSynthesis?.cancel();
      clearInterval(progressTimerRef.current);
    };
  }, []);

  const TABS = [
    { id: 'articles', label: language === 'hi' ? '📖 लेख' : language === 'kn' ? '📖 ಲೇಖನ' : '📖 Articles' },
    { id: 'audio', label: language === 'hi' ? '🎧 ऑडियो' : language === 'kn' ? '🎧 ಆಡಿಯೋ' : '🎧 Audio' },
    { id: 'myths', label: language === 'hi' ? '🔬 मिथक' : language === 'kn' ? '🔬 ಮಿಥ್' : '🔬 Myths' },
    { id: 'faq', label: language === 'hi' ? '❓ FAQ' : '❓ FAQ' },
  ];

  return (
    <div style={{ minHeight: '100vh', paddingBottom: 80 }}>
      {/* Header */}
      <div style={{ padding: '20px 24px 16px' }}>
        <h1 style={{ fontSize: 22, fontWeight: 800, color: '#9d174d' }}>
          📚 {language === 'hi' ? 'जागरूकता हब' : language === 'kn' ? 'ಜಾಗೃತಿ ಕೇಂದ್ರ' : 'Awareness Hub'}
        </h1>
        <p style={{ color: 'rgba(100,30,60,0.55)', fontSize: 13, marginTop: 4 }}>
          {language === 'hi' ? 'सीखें, बढ़ें और रूढ़ियों को तोड़ें' : language === 'kn' ? 'ಕಲಿಯಿರಿ, ಬೆಳೆಯಿರಿ' : 'Learn, grow, and break taboos'}
        </p>
      </div>

      {/* Tabs */}
      <div style={{ padding: '0 24px', marginBottom: 20, display: 'flex', gap: 6 }}>
        {TABS.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              flex: 1, padding: '9px 4px', borderRadius: 14,
              border: `1.5px solid ${activeTab === tab.id ? '#ec4899' : 'rgba(236,72,153,0.2)'}`,
              background: activeTab === tab.id ? 'linear-gradient(135deg,rgba(236,72,153,0.15),rgba(168,85,247,0.1))' : 'rgba(255,255,255,0.7)',
              color: activeTab === tab.id ? '#be185d' : 'rgba(100,30,60,0.5)',
              fontSize: 11, fontWeight: activeTab === tab.id ? 800 : 500, cursor: 'pointer', transition: 'all 0.2s',
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ── ARTICLES ── */}
      {activeTab === 'articles' && (
        <div style={{ padding: '0 24px' }}>
          {/* Category filter */}
          <div style={{ display: 'flex', gap: 8, overflowX: 'auto', scrollbarWidth: 'none', marginBottom: 20 }}>
            {localizedCategories.map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                style={{
                  whiteSpace: 'nowrap', padding: '7px 14px', borderRadius: 20,
                  border: `1.5px solid ${activeCategory === cat ? '#ec4899' : 'rgba(236,72,153,0.2)'}`,
                  background: activeCategory === cat ? 'rgba(236,72,153,0.12)' : 'rgba(255,255,255,0.7)',
                  color: activeCategory === cat ? '#be185d' : 'rgba(100,30,60,0.5)',
                  fontSize: 12, fontWeight: activeCategory === cat ? 700 : 400, cursor: 'pointer'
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
                  className="glass-card" style={{ overflow: 'hidden', border: `1px solid ${article.color}25` }}
                >
                  <div
                    style={{ padding: '16px 18px', display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer' }}
                    onClick={() => setExpandedArticle(expandedArticle === article.id ? null : article.id)}
                  >
                    <div style={{ width: 46, height: 46, borderRadius: 14, background: `${article.color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, flexShrink: 0 }}>
                      {article.icon}
                    </div>
                    <div style={{ flex: 1 }}>
                      <span style={{ padding: '2px 10px', background: `${article.color}18`, color: article.color, borderRadius: 20, fontSize: 10, fontWeight: 700 }}>
                        {categories[language]?.[categories.en.indexOf(article.cat)] || article.cat}
                      </span>
                      <h3 style={{ fontSize: 14, fontWeight: 700, marginTop: 4, marginBottom: 2, color: '#4c1d95' }}>{article.title}</h3>
                      <span style={{ fontSize: 11, color: 'rgba(100,30,60,0.4)' }}>⏱ {article.time} read</span>
                    </div>
                    <button
                      onClick={e => { e.stopPropagation(); speakItem(article.title, article.content); }}
                      style={{ background: 'rgba(236,72,153,0.08)', border: '1px solid rgba(236,72,153,0.2)', borderRadius: '50%', width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ec4899', cursor: 'pointer' }}
                    >
                      <Volume2 size={13} />
                    </button>
                    {expandedArticle === article.id ? <ChevronUp size={16} style={{ color: '#ec4899', flexShrink: 0 }} /> : <ChevronDown size={16} style={{ color: 'rgba(100,30,60,0.3)', flexShrink: 0 }} />}
                  </div>
                  <AnimatePresence>
                    {expandedArticle === article.id && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
                        <div style={{ padding: '0 18px 18px', borderTop: '1px solid rgba(236,72,153,0.1)', paddingTop: 14 }}>
                          <p style={{ color: 'rgba(76,29,149,0.75)', fontSize: 14, lineHeight: 1.8 }}>{article.content}</p>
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

      {/* ── AUDIO LESSONS ── */}
      {activeTab === 'audio' && (
        <div style={{ padding: '0 24px' }}>
          {/* Header banner */}
          <div className="glass-card" style={{ padding: '16px 18px', marginBottom: 16, background: 'linear-gradient(135deg,rgba(236,72,153,0.1),rgba(168,85,247,0.08))', border: '1px solid rgba(236,72,153,0.2)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ width: 40, height: 40, borderRadius: 12, background: 'linear-gradient(135deg,#ec4899,#a855f7)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Headphones size={18} color="white" />
              </div>
              <div>
                <div style={{ fontSize: 14, fontWeight: 800, color: '#9d174d' }}>
                  {language === 'hi' ? '🎧 ऑडियो स्वास्थ्य पाठ' : language === 'kn' ? '🎧 ಆಡಿಯೋ ಆರೋಗ್ಯ ಪಾಠ' : '🎧 Audio Health Lessons'}
                </div>
                <div style={{ fontSize: 11, color: 'rgba(100,30,60,0.5)' }}>
                  {language === 'hi' ? 'अपनी भाषा में सुनें • महिला स्वास्थ्य' : 'Listen in your language • Women health education'}
                </div>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {AUDIO_LESSONS.map((lesson, i) => {
              const isPlaying = playingLesson === lesson.id;
              const progress = audioProgress[lesson.id] || 0;
              const localTitle = language === 'hi' ? lesson.titleHi : lesson.title;

              return (
                <motion.div
                  key={lesson.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="glass-card"
                  style={{
                    overflow: 'hidden',
                    border: isPlaying ? '1.5px solid rgba(236,72,153,0.4)' : '1px solid rgba(236,72,153,0.15)',
                    boxShadow: isPlaying ? '0 8px 30px rgba(236,72,153,0.15)' : undefined,
                  }}
                >
                  {/* Lesson header */}
                  <div style={{ padding: '16px 18px', display: 'flex', gap: 14, alignItems: 'center' }}>
                    {/* Icon disc */}
                    <div style={{
                      width: 52, height: 52, borderRadius: 16, background: lesson.gradient,
                      display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, flexShrink: 0,
                      boxShadow: `0 4px 16px ${lesson.gradient.includes('f43f5e') ? 'rgba(244,63,94,0.3)' : lesson.gradient.includes('10b981') ? 'rgba(16,185,129,0.3)' : 'rgba(168,85,247,0.3)'}`,
                    }}>
                      {isPlaying ? (
                        <motion.div
                          animate={{ scale: [1, 1.2, 1] }}
                          transition={{ repeat: Infinity, duration: 1 }}
                          style={{ color: 'white', fontSize: 18 }}
                        >🔊</motion.div>
                      ) : lesson.icon}
                    </div>

                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 13, fontWeight: 800, color: '#4c1d95', marginBottom: 2 }}>{localTitle}</div>
                      <div style={{ fontSize: 11, color: 'rgba(100,30,60,0.5)', marginBottom: 6 }}>
                        👩‍⚕️ {lesson.speaker} · ⏱ {lesson.duration}
                      </div>
                      {/* Progress bar */}
                      <div style={{ background: 'rgba(236,72,153,0.1)', borderRadius: 4, height: 5, overflow: 'hidden' }}>
                        <motion.div
                          style={{ height: '100%', borderRadius: 4, background: lesson.gradient }}
                          animate={{ width: `${progress}%` }}
                          transition={{ duration: 0.3 }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Control bar */}
                  <div style={{ padding: '0 18px 16px', display: 'flex', gap: 8 }}>
                    {!isPlaying ? (
                      <button
                        onClick={() => playLesson(lesson)}
                        style={{
                          flex: 1, padding: '9px 0', borderRadius: 12,
                          background: lesson.gradient,
                          border: 'none', color: 'white', fontSize: 13, fontWeight: 700,
                          cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                          boxShadow: '0 4px 16px rgba(236,72,153,0.25)'
                        }}
                      >
                        <Play size={14} /> {language === 'hi' ? 'सुनें' : language === 'kn' ? 'ಕೇಳಿ' : 'Play Lesson'}
                      </button>
                    ) : (
                      <>
                        {!isPaused ? (
                          <button
                            onClick={pauseLesson}
                            style={{ flex: 1, padding: '9px 0', borderRadius: 12, background: 'rgba(236,72,153,0.1)', border: '1.5px solid rgba(236,72,153,0.3)', color: '#be185d', fontSize: 13, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
                          >
                            <Pause size={14} /> Pause
                          </button>
                        ) : (
                          <button
                            onClick={resumeLesson}
                            style={{ flex: 1, padding: '9px 0', borderRadius: 12, background: lesson.gradient, border: 'none', color: 'white', fontSize: 13, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
                          >
                            <Play size={14} /> Resume
                          </button>
                        )}
                        <button
                          onClick={stopLesson}
                          style={{ padding: '9px 14px', borderRadius: 12, background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)', color: '#dc2626', fontSize: 12, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}
                        >
                          <VolumeX size={13} /> Stop
                        </button>
                      </>
                    )}
                  </div>

                  {/* Live transcript preview when playing */}
                  {isPlaying && (
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: 'auto' }}
                      style={{ padding: '0 18px 14px', borderTop: '1px solid rgba(236,72,153,0.1)', paddingTop: 10 }}
                    >
                      <div style={{ fontSize: 12, color: 'rgba(100,30,60,0.65)', lineHeight: 1.7, fontStyle: 'italic' }}>
                        📢 {lesson.script[language] || lesson.script.en}
                      </div>
                    </motion.div>
                  )}
                </motion.div>
              );
            })}
          </div>

          {/* Tip footer */}
          <div className="glass-card" style={{ padding: '12px 16px', marginTop: 16, background: 'rgba(236,72,153,0.05)', border: '1px solid rgba(236,72,153,0.15)', display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: 20 }}>💡</span>
            <p style={{ fontSize: 12, color: 'rgba(100,30,60,0.6)', lineHeight: 1.5 }}>
              {language === 'hi' ? 'ऑडियो पाठ आपकी चुनी भाषा में बोले जाते हैं। भाषा बदलने के लिए ऊपरी बार का उपयोग करें।' : 'Audio lessons speak in your selected language. Change your app language using the top bar.'}
            </p>
          </div>
        </div>
      )}

      {/* ── MYTHS ── */}
      {activeTab === 'myths' && (
        <div style={{ padding: '0 24px', display: 'flex', flexDirection: 'column', gap: 14 }}>
          {myths.map((my, i) => {
            const m = getLocalizedMyth(my);
            return (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="glass-card" style={{ padding: 18 }}>
                <div style={{ marginBottom: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                    <span className="badge-danger">{language === 'hi' ? '❌ मिथक' : '❌ MYTH'}</span>
                    <button
                      onClick={() => speakItem(m.myth, m.fact)}
                      style={{ background: 'rgba(236,72,153,0.08)', border: '1px solid rgba(236,72,153,0.2)', borderRadius: '50%', width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ec4899', cursor: 'pointer' }}
                    >
                      <Volume2 size={12} />
                    </button>
                  </div>
                  <p style={{ color: 'rgba(76,29,149,0.7)', fontSize: 14, lineHeight: 1.6, fontStyle: 'italic' }}>"{m.myth}"</p>
                </div>
                <div style={{ borderTop: '1px solid rgba(236,72,153,0.1)', paddingTop: 12 }}>
                  <span className="badge-success" style={{ marginBottom: 8, display: 'inline-block' }}>{language === 'hi' ? '✅ तथ्य' : '✅ FACT'}</span>
                  <p style={{ color: 'rgba(76,29,149,0.85)', fontSize: 14, lineHeight: 1.6, fontWeight: 600 }}>{m.fact}</p>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* ── FAQ ── */}
      {activeTab === 'faq' && (
        <div style={{ padding: '0 24px', display: 'flex', flexDirection: 'column', gap: 12 }}>
          {faqs.map((f, i) => {
            const faq = getLocalizedFaq(f);
            return (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }} className="glass-card" style={{ overflow: 'hidden' }}>
                <div
                  style={{ padding: '14px 18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', gap: 10 }}
                  onClick={() => setExpandedFaq(expandedFaq === i ? null : i)}
                >
                  <p style={{ fontSize: 14, fontWeight: 600, lineHeight: 1.5, flex: 1, color: '#4c1d95' }}>{faq.q}</p>
                  <button
                    onClick={e => { e.stopPropagation(); speakItem(faq.q, faq.a); }}
                    style={{ background: 'rgba(236,72,153,0.08)', border: '1px solid rgba(236,72,153,0.2)', borderRadius: '50%', width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ec4899', cursor: 'pointer', marginRight: 4 }}
                  >
                    <Volume2 size={12} />
                  </button>
                  {expandedFaq === i ? <ChevronUp size={16} style={{ flexShrink: 0, color: '#ec4899' }} /> : <ChevronDown size={16} style={{ flexShrink: 0, color: 'rgba(100,30,60,0.3)' }} />}
                </div>
                <AnimatePresence>
                  {expandedFaq === i && (
                    <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }}>
                      <div style={{ padding: '0 18px 14px', borderTop: '1px solid rgba(236,72,153,0.1)', paddingTop: 12 }}>
                        <p style={{ color: 'rgba(76,29,149,0.7)', fontSize: 14, lineHeight: 1.7 }}>{faq.a}</p>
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
