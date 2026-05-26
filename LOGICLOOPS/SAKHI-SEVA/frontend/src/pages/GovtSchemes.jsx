import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, ChevronDown, ChevronUp, CheckCircle, XCircle,
  Star, MapPin, Phone, ExternalLink, Sparkles, Filter,
  FileText, Gift, Heart, Shield, BookOpen, Mic, Volume2
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import BottomNav from '../components/BottomNav';
import toast from 'react-hot-toast';
// ─── DATA ─────────────────────
const schemes = [
  {
    id: 1,
    name: 'Rashtriya Kishor Swasthya Karyakram (RKSK)',
    nameHi: 'राष्ट्रीय किशोर स्वास्थ्य कार्यक्रम (RKSK)',
    nameKn: 'ರಾಷ್ಟ್ರೀಯ ಕಿಶೋರ ಆರೋಗ್ಯ ಕಾರ್ಯಕ್ರಮ (RKSK)',
    nameTe: 'రాష్ట్రీయ కిశోర్ స్వస్థ్య కార్యక్రమం (RKSK)',
    nameTa: 'ராஷ்ட்ரிய கிஷோர் ஸ்வஸ்திய கார்யக்ரம் (RKSK)',
    nameMl: 'ദേശീയ കൗമാര ആരോഗ്യ പദ്ധതി (RKSK)',
    nameMr: 'राष्ट्रीय किशोर स्वास्थ्य कार्यक्रम (RKSK)',
    ministry: 'Ministry of Health & Family Welfare',
    type: 'Central',
    category: 'menstrual',
    icon: '🏥',
    color: '#f43f5e',
    benefit: 'Free menstrual health services, counseling, and sanitary napkins at health centers',
    benefitHi: 'स्वास्थ्य केंद्रों पर मुफ्त मासिक धर्म स्वास्थ्य सेवाएं, परामर्श और सैनिटरी नैपकिन',
    benefitKn: 'ಆರೋಗ್ಯ ಕೇಂದ್ರಗಳಲ್ಲಿ ಉಚಿತ ಋತುಚಕ್ರ ಆರೋಗ್ಯ ಸೇವೆಗಳು, ಸಮಾಲೋಚನೆ ಮತ್ತು ಸ್ಯಾನಿಟರಿ ನ್ಯಾಪ್ಕಿನ್',
    benefitTe: 'ఆరోగ్య కేంద్రాలలో ఉచిత రుతుస్రావ ఆరోగ్య సేవలు, కౌన్సిలింగ్ మరియు శానిటరీ నాప్కిన్లు',
    benefitTa: 'சுகாதார நிலையங்களில் இலவச மாதவிடாய் சுகாதார சேவைகள், ஆலோசனை மற்றும் சுகாதாரமான பேடுகள்',
    benefitMl: 'ആരോഗ്യ കേന്ദ്രങ്ങളിൽ സൌജന്യ ആർത്തവ ആരോഗ്യ സേവനങ്ങൾ, കൗൺസിലിംഗ്, സാനിറ്ററി നാപ്കിനുകൾ എന്നിവ ലഭിക്കുന്നു',
    benefitMr: 'आरोग्य केंद्रांवर मोफत मासिक पाळी आरोग्य सेवा, समुपदेशन आणि सॅनिटरी नॅपकिन्स',
    eligibility: { minAge: 10, maxAge: 19, gender: 'female', bplRequired: false, schoolRequired: false },
    documents: ['Age proof (Aadhar / Birth certificate)', 'Address proof', 'School ID (optional)'],
    helpline: '1800-180-1104',
    website: 'https://nhm.gov.in/index1.php?lang=1&level=3&sublinkid=1019&lid=387',
    applyUrl: 'https://nhm.gov.in/index1.php?lang=1&level=3&sublinkid=1019&lid=387',
    states: 'All States',
    tags: ['Free Pads', 'Health Services', 'Counseling', 'All India'],
  },
  {
    id: 2,
    name: 'Menstrual Hygiene Scheme (MHS)',
    nameHi: 'मासिक धर्म स्वच्छता योजना (MHS)',
    nameKn: 'ಮಾಸಿಕ ಸ್ವಚ್ಛತಾ ಯೋಜನೆ (MHS)',
    nameTe: 'రుతుస్రావ పరిశుభ్రత పథకం (MHS)',
    nameTa: 'மாதவிடாய் சுகாதாரத் திட்டம் (MHS)',
    nameMl: 'ആർത്തവ ശുചിത്വ പദ്ധതി (MHS)',
    nameMr: 'मासिक पाळी स्वच्छता योजना (MHS)',
    ministry: 'Ministry of Health & Family Welfare',
    type: 'Central',
    category: 'menstrual',
    icon: '🩺',
    color: '#a855f7',
    benefit: '6 subsidized sanitary napkins per month distributed through ASHA workers at ₹6',
    benefitHi: 'ASHA कार्यकर्ताओं द्वारा ₹6 में प्रति माह 6 सब्सिडी वाले सैनिटरी नैपकिन',
    benefitKn: 'ASHA ಕಾರ್ಯಕರ್ತರ ಮೂಲಕ ₹6 ರಲ್ಲಿ ತಿಂಗಳಿಗೆ 6 ಸಬ್ಸಿಡಿ ಸ್ಯಾನಿಟरी ನ್ಯಾಪ್ಕಿನ್',
    benefitTe: 'ఆశా కార్యకర్తల ద్వారా నెలకు ₹6 కే 6 సబ్సిడీ శానిటరీ నాప్కిన్లు పంపిణీ',
    benefitTa: 'ஆஷா பணியாளர்கள் மூலம் மாதம் ₹6 விலையில் 6 மானிய விலையிலான பேடுகள் விநியோகம்',
    benefitMl: 'ആശ പ്രവർത്തകർ വഴി പ്രതിമാസം 6 സാനിറ്ററി നാപ്കിനുകൾ വെറും ₹6 സബ്‌സിഡി നിരക്കിൽ ലഭിക്കുന്നു',
    benefitMr: 'आशा कार्यकर्त्यांद्वारे दरमहा ₹६ मध्ये ६ अनुदानित सॅनिटरी नॅपकिन्सचे वाटप',
    eligibility: { minAge: 10, maxAge: 19, gender: 'female', bplRequired: false, schoolRequired: false, rural: true },
    documents: ['Aadhar Card', 'Village proof'],
    helpline: '104',
    website: 'https://nhm.gov.in/index1.php?lang=1&level=3&sublinkid=1021&lid=391',
    applyUrl: 'https://nhm.gov.in/index1.php?lang=1&level=3&sublinkid=1021&lid=391',
    states: 'Rural areas — all states',
    tags: ['Subsidized Pads', 'ASHA Workers', 'Rural', 'Affordable'],
  },
  {
    id: 3,
    name: 'Beti Bachao Beti Padhao (BBBP)',
    nameHi: 'बेटी बचाओ बेटी पढ़ाओ (BBBP)',
    nameKn: 'ಬೇಟಿ ಬಚಾವೋ ಬೇಟಿ ಪಢಾವೋ (BBBP)',
    nameTe: 'బేటీ బచావో బేటీ పఢావో (BBBP)',
    nameTa: 'பெட்டி பச்சாவ் பெட்டி படாவ் (BBBP)',
    nameMl: 'ബേട്ടി ബച്ചാവോ ബേട്ടി പഠാവോ (BBBP)',
    nameMr: 'बेटी बचाओ बेटी पढाओ (BBBP)',
    ministry: 'Ministry of Women & Child Development',
    type: 'Central',
    category: 'education',
    icon: '📚',
    color: '#3b82f6',
    benefit: 'Scholarships, education support, and girl child welfare programs across India',
    benefitHi: 'पूरे भारत में छात्रवृत्ति, शिक्षा सहायता और बालिका कल्याण कार्यक्रम',
    benefitKn: 'ಭಾರತದಾದ್ಯಂತ ವಿದ್ಯಾರ್ಥಿ ವೇತನ, ಶಿಕ್ಷಣ ಬೆಂಬಲ ಮತ್ತು ಹೆಣ್ಣು ಮಗು ಕಲ್ಯಾಣ ಕಾರ್ಯಕ್ರಮಗಳು',
    benefitTe: 'భారతదేశమంతటా స్కాలర్‌షిప్‌లు, విద్యా మద్దతు మరియు బాలికల సంక్షేమ కార్యక్రమాలు',
    benefitTa: 'இந்தியா முழுவதும் கல்வி உதவித்தொகை, கல்வி ஆதரவு மற்றும் பெண் குழந்தை நலத்திட்டங்கள்',
    benefitMl: 'ഇന്ത്യയിലുടനീളം സ്കോളർഷിപ്പുകൾ, വിദ്യാഭ്യാസ പിന്തുണ, പെൺകുട്ടികളുടെ ക്ഷേമ പദ്ധതികൾ എന്നിവ ലഭ്യമാക്കുന്നു',
    benefitMr: 'भारतघर शिष्यवृत्ती, शिक्षण मदत आणि बालिका कल्याण कार्यक्रम',
    eligibility: { minAge: 0, maxAge: 18, gender: 'female', bplRequired: false, schoolRequired: true },
    documents: ['Birth certificate', 'School enrollment proof', 'Parent Aadhar'],
    helpline: '1091',
    website: 'https://wcd.nic.in/schemes/beti-bachao-beti-padhao-empathy-campaign-girls-education',
    applyUrl: 'https://wcd.nic.in/schemes/beti-bachao-beti-padhao-empathy-campaign-girls-education',
    states: 'All States',
    tags: ['Education', 'Scholarship', 'Girl Child', 'All India'],
  },
  {
    id: 4,
    name: 'Pradhan Mantri Matru Vandana Yojana (PMMVY)',
    nameHi: 'प्रधानमंत्री मातृ वंदना योजना (PMMVY)',
    nameKn: 'ಪ್ರಧಾನ ಮಂತ್ರಿ ಮಾತೃ ವಂದನಾ ಯೋಜನೆ (PMMVY)',
    nameTe: 'ప్రధాన మంత్రి మాతృ వందన యోజన (PMMVY)',
    nameTa: 'பிரதான் மந்திரி மாத்ரு வந்தனா யோஜனா (PMMVY)',
    nameMl: 'പ്രധാൻ മന്ത്രി മാതൃ വന്ദന യോജന (PMMVY)',
    nameMr: 'प्रधानमंत्री मातृ वंदना योजना (PMMVY)',
    ministry: 'Ministry of Women & Child Development',
    type: 'Central',
    category: 'welfare',
    icon: '👩‍👦',
    color: '#10b981',
    benefit: '₹5,000 cash benefit in 3 installments for first live birth — nutrition and health support',
    benefitHi: 'पहले जीवित बच्चे के लिए 3 किस्तों में ₹5,000 नकद लाभ — पोषण और स्वास्थ्य सहायता',
    benefitKn: 'ಮೊದಲ ಜೀವಂತ ಜನ್ಮಕ್ಕೆ 3 ಕಂತುಗಳಲ್ಲಿ ₹5,000 ನಗದು ಪ್ರಯೋಜನ — ಪೋಷಣೆ ಮತ್ತು ಆರೋಗ್ಯ ಬೆಂಬಲ',
    benefitTe: 'మొదటి సజీవ ప్రసవానికి 3 విడతల్లో ₹5,000 నగదు ప్రయోజనం — పోషకాహారం మరియు ఆరోగ్య సహాయం',
    benefitTa: 'முதல் ప్రసవத்திற்கு 3 தவணைகளில் ₹5,000 ரொக்க உதவி — ஊட்டச்சத்து மற்றும் சுகாதார ஆதரவு',
    benefitMl: 'ആദ്യ പ്രസവത്തിന് 3 ഗഡുക്കളായി ₹5,000 സാമ്പത്തിക സഹായം — പോഷകാഹാരവും ആരോഗ്യ പിന്തുണയും',
    benefitMr: 'पहिल्या जिवंत अपत्यासाठी ३ हप्त्यांमध्ये ₹५,००० रोख लाभ — पोषण आणि आरोग्य मदत',
    eligibility: { minAge: 18, maxAge: 99, gender: 'female', bplRequired: false, pregnant: true },
    documents: ['Aadhar', 'Bank passbook', 'MCP card'],
    helpline: '011-23388253',
    website: 'https://pmmvy.wcd.gov.in/',
    applyUrl: 'https://pmmvy.wcd.gov.in/citizen-login',
    states: 'All States',
    tags: ['Maternity', 'Cash Benefit', 'Nutrition', 'All India'],
  },
  {
    id: 5,
    name: 'Sukanya Samridhi Yojana (SSY)',
    nameHi: 'सुकन्या समृद्धि योजना (SSY)',
    nameKn: 'ಸುಕನ್ಯಾ ಸಮೃದ್ಧಿ ಯೋಜನೆ (SSY)',
    nameTe: 'సుకన్య సమృద్ధి యోజన (SSY)',
    nameTa: 'சுகன்யா சம்ரித்தி யோజనా (SSY)',
    nameMl: 'സുകന്യ സമൃദ്ധി യോജന (SSY)',
    nameMr: 'सुकन्या समृद्धी योजना (SSY)',
    ministry: 'Ministry of Finance',
    type: 'Central',
    category: 'finance',
    icon: '💰',
    color: '#f59e0b',
    benefit: 'High-interest savings bond for girl child — up to 8.2% interest, tax-free maturity',
    benefitHi: 'बालिकाओं के लिए उच्च ब्याज बचत योजना — 8.2% तक ब्याज, कर-मुक्त परिपक्वता',
    benefitKn: 'ಹೆಣ್ಣು ಮಗುವಿಗಾಗಿ ಹೆಚ್ಚಿನ ಬಡ್ಡಿ ಉಳಿತಾಯ ಯೋಜನೆ — 8.2% ವರೆಗೆ ಬಡ್ಡಿ, ತೆರಿಗೆ-ಮುಕ್ತ',
    benefitTe: 'బాలికల కోసం అధిక వడ్డీ పొదుపు పథకం — 8.2% వరకు వడ్డీ, పన్ను రహిత మెచ్యూరిటీ',
    benefitTa: 'பெண் குழந்தைகளுக்கான உயர் வட்டி சேமிப்புத் திட்டம் — 8.2% வரை வட்டி, வரி இல்லாத முதிர்வு',
    benefitMl: 'പെൺകുട്ടികൾക്കായുള്ള ഉയർന്ന പലിശ നിക്ഷേപ പദ്ധതി — 8.2% വരെ പലിശ, നികുതിരഹിത കാലാവധി പൂർത്തിയാക്കൽ',
    benefitMr: 'बालिकेसाठी उच्च व्याज बचत योजना — ८.२% पर्यंत व्याज, करमुक्त परिपक्वता',
    eligibility: { minAge: 0, maxAge: 10, gender: 'female', bplRequired: false },
    documents: ['Birth certificate', 'Parent Aadhar', 'Address proof'],
    helpline: '1800-266-6868',
    website: 'https://www.nsiindia.gov.in/InternalPage.aspx?Id_Pk=89',
    applyUrl: 'https://www.nsiindia.gov.in/InternalPage.aspx?Id_Pk=89',
    states: 'All States',
    tags: ['Savings', 'Girl Child', 'Finance', 'Tax Free'],
  },
  {
    id: 6,
    name: 'Karnataka Bhagyalakshmi Scheme',
    nameHi: 'कर्नाटक भाग्यलक्ष्मी योजना',
    nameKn: 'ಕರ್ನಾಟಕ ಭಾಗ್ಯಲಕ್ಷ್ಮಿ ಯೋಜನೆ',
    nameTe: 'కర్ణాటక భాగ్యలక్ష్మి పథకం',
    nameTa: 'கர்நாடகா பாக்யலக்ஷ்மி திட்டம்',
    nameMl: 'ಕರ್ನಾಟಕ ಭಾಗ್ಯಲಕ್ಷ್ಮಿ ಯೋಜನೆ',
    nameMr: 'कर्नाटक भाग्यलक्ष्मी योजना',
    ministry: 'Karnataka State Govt — WCD',
    type: 'State',
    category: 'welfare',
    icon: '🌺',
    color: '#ec4899',
    benefit: '₹1 lakh bond at birth + scholarships + free health services for BPL girl children in Karnataka',
    benefitHi: 'कर्नाटक में BPL बालिकाओं के लिए जन्म पर ₹1 लाख बॉन्ड + छात्रवृत्ति + मुफ्त स्वास्थ्य सेवाएं',
    benefitKn: 'ಕರ್ನಾಟಕದ BPL ಹೆಣ್ಣು ಮಕ್ಕಳಿಗೆ ಜನ್ಮದಲ್ಲಿ ₹1 ಲಕ್ಷ ಬಾಂಡ್ + ವಿದ್ಯಾರ್ಥಿ ವೇತನ + ಉಚಿತ ಆರೋಗ್ಯ ಸೇವೆ',
    benefitTe: 'కర్ణాటకలోని బిపిఎల్ బాలికలకు పుట్టినప్పుడు ₹1 లక్ష బాండ్ + స్కాలర్‌షిప్‌లు + ఉచిత ఆరోగ్య సేవలు',
    benefitTa: 'கர்நாடகாவில் உள்ள வறுமைக் கோட்டிற்கு கீழுள்ள பெண் குழந்தைகளுக்கு பிறப்பில் ₹1 லட்சம் பாண்ட் + கல்வி உதவித்தொகை + இலவச சுகாதார சேவைகள்',
    benefitMl: 'കർണാടകയിലെ ബിപിഎൽ പെൺകുട്ടികൾക്ക് ജനനസമയത്ത് ₹1 ലക്ഷത്തിന്റെ ബോണ്ട് + സ്കോളർഷിപ്പ് + സൌജന്യ ആരോഗ്യ സേവനങ്ങൾ',
    benefitMr: 'कर्नाटकमधील दारिद्र्यरेषेखालील (BPL) मुलींसाठी जन्माच्या वेळी ₹१ लाख रोखे + शिष्यवृत्ती + मोफत आरोग्य सेवा',
    eligibility: { minAge: 0, maxAge: 18, gender: 'female', bplRequired: true, state: 'Karnataka' },
    documents: ['BPL card', 'Birth certificate', 'Aadhar', 'Bank account'],
    helpline: '080-22032536',
    website: 'https://bhagyalakshmi.karnataka.gov.in/',
    applyUrl: 'https://bhagyalakshmi.karnataka.gov.in/',
    states: 'Karnataka Only',
    tags: ['BPL', 'Karnataka', 'Cash Bond', 'Scholarship'],
  },
  {
    id: 7,
    name: 'Free Bicycle Scheme for Girl Students',
    nameHi: 'छात्राओं के लिए नि:शुल्क साइकिल योजना',
    nameKn: 'ವಿದ್ಯಾರ್ಥಿನಿಯರಿಗೆ ಉಚಿತ ಸೈಕಲ್ ಯೋಜನೆ',
    nameTe: 'బాలికా విద్యార్థులకు ఉచిత సైకిల్ పథకం',
    nameTa: 'மாணவிகளுக்கான இலவச மிதிவண்டி திட்டம்',
    nameMl: 'പെൺകുട്ടികൾക്കായുള്ള സൌജന്യ സൈക്കിൾ പദ്ധതി',
    nameMr: 'विद्यार्थिनींसाठी मोफत सायकल योजना',
    ministry: 'State Education Departments',
    type: 'State',
    category: 'education',
    icon: '🚲',
    color: '#06b6d4',
    benefit: 'Free bicycle for girl students in classes 8–10 studying in government schools',
    benefitHi: 'सरकारी स्कूलों में कक्षा 8-10 में पढ़ने वाली छात्राओं को मुफ्त साइकिल',
    benefitKn: 'ಸರ್ಕಾರಿ ಶಾಲೆಗಳಲ್ಲಿ 8-10 ತರಗತಿ ಓದುವ ಹೆಣ್ಣು ವಿದ್ಯಾರ್ಥಿಗಳಿಗೆ ಉಚಿತ ಸೈಕಲ್',
    benefitTe: 'ప్రభుత్వ పాఠశాలల్లో 8-10 తరగతులు చదువుతున్న బాలికలకు ఉచిత సైకిల్ పంపిణీ',
    benefitTa: 'அரசுப் பள்ளிகளில் 8-10 வகுப்புகளில் படிக்கும் மாணவிகளுக்கு இலவச மிதிவண்டி',
    benefitMl: 'സർക്കാർ സ്കൂളുകളിൽ 8-10 ക്ലാസുകളിൽ പഠിക്കുന്ന പെൺകുട്ടികൾക്ക് സൌജന്യ സൈക്കിൾ നൽകുന്നു',
    benefitMr: 'सरकारी शाळांमध्ये इयत्ता ८ वी ते १० वीत शिकणाऱ्या विद्यार्थिनींना मोफत सायकल',
    eligibility: { minAge: 12, maxAge: 16, gender: 'female', schoolRequired: true, govtSchool: true },
    documents: ['School ID card', 'Parent Aadhar', 'Address proof'],
    helpline: '1800-425-8884',
    website: 'https://schooleducation.karnataka.gov.in/',
    applyUrl: 'https://schooleducation.karnataka.gov.in/',
    states: 'Karnataka, Maharashtra, Tamil Nadu, MP',
    tags: ['Bicycle', 'Government School', 'Education', 'Transport'],
  },
  {
    id: 8,
    name: 'Kishori Shakti Yojana (KSY)',
    nameHi: 'किशोरी शक्ति योजना (KSY)',
    nameKn: 'ಕಿಶೋರಿ ಶಕ್ತಿ ಯೋಜನೆ (KSY)',
    nameTe: 'కిశోరి शक्ति योजना (KSY)',
    nameTa: 'கிஷோரி சக்தி யோஜனா (KSY)',
    nameMl: 'കിശോരി ശക്തി യോജന (KSY)',
    nameMr: 'किशोरवयीन मुलींसाठी पोषण, आरोग्य शिक्षण, जीवन कौशल्ये, आणि व्यावसायिक प्रशिक्षण (KSY)',
    ministry: 'Ministry of Women & Child Development',
    type: 'Central',
    category: 'menstrual',
    icon: '💪',
    color: '#8b5cf6',
    benefit: 'Nutrition, health education, life skills, vocational training for adolescent girls',
    benefitHi: 'किशोरी बालिकाओं के लिए पोषण, स्वास्थ्य शिक्षा, जीवन कौशल, व्यावसायिक प्रशिक्षण',
    benefitKn: 'ಹದಿಹರೆಯದ ಹುಡುಗಿಯರಿಗೆ ಪೋಷಣೆ, ಆರೋಗ್ಯ ಶಿಕ್ಷಣ, ಜೀವನ ಕೌಶಲ, ವೃತ್ತಿ ತರಬೇತಿ',
    benefitTe: 'కౌమారదశలో ఉన్న బాలికలకు పోషకాహారం, ఆరోగ్య విద్య, జీవన నైపుణ్యాలు, వృత్తి శిక్షణ',
    benefitTa: 'இளம் பெண்களுக்கான ஊட்டச்சத்து, சுகாதார கல்வி, வாழ்க்கைத் திறன் மற்றும் தொழிற்பயிற்சி',
    benefitMl: 'കൗമാരക്കാരായ പെൺകുട്ടികൾക്ക് പോഷകാഹാരം, ആരോഗ്യ വിദ്യാഭ്യാസം, ജീവന കഴിവുകൾ, തൊഴിൽ പരിശീലനം എന്നിവ നൽകുന്നു',
    benefitMr: 'किशोरवयीन मुलींसाठी पोषण, आरोग्य शिक्षण, जीवन कौशल्ये, आणि व्यावसायिक प्रशिक्षण',
    eligibility: { minAge: 11, maxAge: 18, gender: 'female', bplRequired: true },
    documents: ['Age proof', 'BPL card', 'Aadhar'],
    helpline: '1800-180-1104',
    website: 'https://wcd.nic.in/kishori-shakti-yojana',
    applyUrl: 'https://wcd.nic.in/kishori-shakti-yojana',
    states: 'All States (selected districts)',
    tags: ['Nutrition', 'Life Skills', 'BPL', 'Training'],
  },
];

const nearbyHealthCenters = [
  { name: 'Primary Health Centre, Hubli', type: 'PHC', distance: '1.2 km', services: ['Free pads', 'Counseling', 'RKSK'], phone: '+91 836-222-0000', open: '8AM–4PM' },
  { name: 'Community Health Centre, Dharwad', type: 'CHC', distance: '4.5 km', services: ['All RKSK services', 'Gynecologist', 'Ultrasound'], phone: '+91 836-244-0001', open: '24 Hours' },
  { name: 'ASHA Worker — Savita Devi', type: 'ASHA', distance: '0.3 km', services: ['Subsidized pads ₹6', 'Home visits', 'Awareness'], phone: '+91 9876543200', open: 'Call anytime' },
  { name: 'Anganwadi Centre No.42', type: 'AWC', distance: '0.8 km', services: ['Nutrition supplements', 'Health checkups', 'KSY'], phone: '+91 9876543201', open: '9AM–3PM' },
];

const categoryColors = { menstrual: '#f43f5e', education: '#3b82f6', welfare: '#10b981', finance: '#f59e0b' };
const categoryIcons = { menstrual: '🩺', education: '📚', welfare: '👐', finance: '💰' };
const typeColors = { Central: '#a855f7', State: '#06b6d4' };

// ─── AI Recommender ───────────────────────────────────────────
const getRecommendations = (profile) => {
  const { age, bpl, enrolled, state, rural } = profile;
  return schemes.filter(s => {
    const e = s.eligibility;
    if (age < e.minAge || age > e.maxAge) return false;
    if (e.bplRequired && !bpl) return false;
    if (e.schoolRequired && !enrolled) return false;
    if (e.rural && !rural) return false;
    if (e.state && !state?.toLowerCase().includes(e.state.toLowerCase())) return false;
    return true;
  }).sort((a, b) => {
    // Priority: menstrual health first, then state-specific, then others
    if (a.category === 'menstrual' && b.category !== 'menstrual') return -1;
    if (b.category === 'menstrual' && a.category !== 'menstrual') return 1;
    if (a.type === 'State' && b.type !== 'State') return -1;
    return 0;
  });
};

// ─── SCHEME CARD ─────────────────────────────────────────────
function SchemeCard({ scheme, expanded, onToggle, language }) {
  const { t } = useLanguage();
  
  const name =
    language === 'hi' ? (scheme.nameHi || scheme.name) :
    language === 'kn' ? (scheme.nameKn || scheme.name) :
    language === 'te' ? (scheme.nameTe || scheme.name) :
    language === 'ta' ? (scheme.nameTa || scheme.name) :
    language === 'ml' ? (scheme.nameMl || scheme.name) :
    language === 'mr' ? (scheme.nameMr || scheme.name) :
    scheme.name;

  const benefit =
    language === 'hi' ? (scheme.benefitHi || scheme.benefit) :
    language === 'kn' ? (scheme.benefitKn || scheme.benefit) :
    language === 'te' ? (scheme.benefitTe || scheme.benefit) :
    language === 'ta' ? (scheme.benefitTa || scheme.benefit) :
    language === 'ml' ? (scheme.benefitMl || scheme.benefit) :
    language === 'mr' ? (scheme.benefitMr || scheme.benefit) :
    scheme.benefit;

  const speak = () => {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(`${name}. ${benefit}`);
    
    // Choose high-quality voice using selectBestVoice helper if loaded
    u.lang =
      language === 'hi' ? 'hi-IN' :
      language === 'kn' ? 'kn-IN' :
      language === 'te' ? 'te-IN' :
      language === 'ta' ? 'ta-IN' :
      language === 'ml' ? 'ml-IN' :
      language === 'mr' ? 'mr-IN' :
      'en-IN';
    u.rate = 0.85;
    
    if (window.speechSynthesis.getVoices) {
      const selectBestVoice = (locale) => {
        const voices = window.speechSynthesis.getVoices();
        const baseLocale = locale.split('-')[0].toLowerCase();
        const matchingVoices = voices.filter(v => v.lang.replace('_', '-').toLowerCase().startsWith(baseLocale));
        if (matchingVoices.length === 0) return null;
        return matchingVoices.find(v => v.name.toLowerCase().includes('google')) || matchingVoices[0];
      };
      const best = selectBestVoice(u.lang);
      if (best) u.voice = best;
    }
    
    window.speechSynthesis.speak(u);
  };

  const handleRedirect = (url) => {
    if (!url) return toast.error('Official website URL not found!');
    try {
      const parsedUrl = new URL(url);
      if (parsedUrl.protocol === 'http:' || parsedUrl.protocol === 'https:') {
        window.open(url, '_blank', 'noopener,noreferrer');
        toast.success('Opening official government portal... 🏛️');
      } else {
        toast.error('Invalid government portal URL protocol.');
      }
    } catch (e) {
      toast.error('Invalid government portal URL.');
    }
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.01, borderColor: scheme.color }}
      onClick={() => handleRedirect(scheme.website)}
      style={{
        background: '#ffffff',
        border: '1.5px solid #e5e7eb',
        borderRadius: 20,
        boxShadow: '0 4px 15px rgba(0, 0, 0, 0.05)',
        cursor: 'pointer',
        transition: 'all 0.25s ease-in-out',
        overflow: 'hidden'
      }}
    >
      {/* Header Info */}
      <div style={{ padding: '20px', display: 'flex', gap: 16, alignItems: 'flex-start', flexWrap: 'wrap' }}>
        <div style={{ width: 50, height: 50, borderRadius: 16, background: `${scheme.color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, flexShrink: 0 }}>
          {scheme.icon}
        </div>
        <div style={{ flex: 1, minWidth: 260 }}>
          <div style={{ display: 'flex', gap: 8, marginBottom: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            <span style={{ padding: '3px 10px', background: `${typeColors[scheme.type]}15`, color: typeColors[scheme.type], borderRadius: 20, fontSize: 11, fontWeight: 800 }}>
              {scheme.type}
            </span>
            <span style={{ padding: '3px 10px', background: `${categoryColors[scheme.category]}15`, color: categoryColors[scheme.category], borderRadius: 20, fontSize: 11, fontWeight: 800 }}>
              {categoryIcons[scheme.category]} {scheme.category.charAt(0).toUpperCase() + scheme.category.slice(1)}
            </span>
          </div>
          <h3 style={{ fontSize: 16, fontWeight: 800, color: '#111827', marginBottom: 6, lineHeight: 1.4 }}>
            {name}
          </h3>
          <p style={{ fontSize: 13.5, color: '#374151', lineHeight: 1.6, fontWeight: 500 }}>{benefit}</p>

          {/* Tags */}
          <div style={{ display: 'flex', gap: 6, marginTop: 10, flexWrap: 'wrap' }}>
            {scheme.tags.slice(0, 3).map(tag => (
              <span key={tag} style={{ padding: '3px 8px', background: '#f3f4f6', borderRadius: 12, fontSize: 10.5, color: '#4b5563', fontWeight: 600 }}>
                #{tag}
              </span>
            ))}
          </div>
        </div>
        
        {/* Buttons tray right side */}
        <div style={{ display: 'flex', flexDirection: 'row', mdDirection: 'column', gap: 8, flexShrink: 0, width: '100%', mdWidth: 'auto', justifyContent: 'flex-end', marginTop: 10 }}>
          <button
            onClick={e => { e.stopPropagation(); speak(); }}
            style={{ background: '#f3f4f6', border: 'none', borderRadius: '50%', width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#4b5563', cursor: 'pointer', transition: 'background 0.2s' }}
            title="Read Aloud"
          >
            <Volume2 size={16} />
          </button>
          <button
            onClick={e => { e.stopPropagation(); onToggle(); }}
            style={{
              background: expanded ? `${scheme.color}12` : '#ffffff',
              border: `1.5px solid ${expanded ? scheme.color : '#d1d5db'}`,
              borderRadius: 12,
              padding: '6px 14px',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              color: expanded ? scheme.color : '#374151',
              cursor: 'pointer',
              fontSize: 12,
              fontWeight: 700,
              transition: 'all 0.2s',
            }}
          >
            <span>{expanded ? 'Hide Info' : 'View Details'}</span>
            {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>
        </div>
      </div>

      {/* Expanded Content Details */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={e => e.stopPropagation()}
          >
            <div style={{ padding: '20px', borderTop: '1.5px solid #e5e7eb', background: '#fafafa' }}>
              {/* Eligibility checklist */}
              <div>
                <div style={{ fontSize: 11, fontWeight: 800, color: '#4b5563', textTransform: 'uppercase', letterSpacing: 1.2, marginBottom: 10 }}>
                  📋 Scheme Eligibility Criteria
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {[
                    { label: `Age ${scheme.eligibility.minAge}–${scheme.eligibility.maxAge} years`, ok: true },
                    { label: 'Girls Only', ok: true },
                    { label: 'BPL Card Required', ok: scheme.eligibility.bplRequired ?? false, optional: !scheme.eligibility.bplRequired },
                    { label: 'School Enrolled', ok: scheme.eligibility.schoolRequired ?? false, optional: !scheme.eligibility.schoolRequired },
                    { label: scheme.states, ok: true },
                  ].map(item => (
                    <div key={item.label} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 14px', borderRadius: 20, background: item.optional ? '#f3f4f6' : item.ok ? '#ecfdf5' : '#fef2f2', border: `1px solid ${item.optional ? '#e5e7eb' : item.ok ? '#a7f3d0' : '#fca5a5'}`, fontSize: 12 }}>
                      {item.optional ? <span style={{ color: '#9ca3af', fontSize: 16, lineHeight: 1 }}>○</span> : item.ok ? <CheckCircle size={13} color="#059669" /> : <XCircle size={13} color="#dc2626" />}
                      <span style={{ color: item.optional ? '#4b5563' : item.ok ? '#065f46' : '#991b1b', fontWeight: 700 }}>{item.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Benefits details */}
              <div style={{ marginTop: 18 }}>
                <div style={{ fontSize: 11, fontWeight: 800, color: '#4b5563', textTransform: 'uppercase', letterSpacing: 1.2, marginBottom: 8 }}>
                  🎁 {t('schemeBenefit') || 'Welfare Benefits'}
                </div>
                <div style={{ fontSize: 14, color: '#1e1b4b', lineHeight: 1.7, background: `${scheme.color}05`, border: `1.5px solid ${scheme.color}20`, padding: '12px 16px', borderRadius: 14, fontWeight: 600 }}>
                  {benefit}
                </div>
              </div>

              {/* Documents needed list */}
              <div style={{ marginTop: 18 }}>
                <div style={{ fontSize: 11, fontWeight: 800, color: '#4b5563', textTransform: 'uppercase', letterSpacing: 1.2, marginBottom: 8 }}>
                  📂 Documents Required for Application
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {scheme.documents.map(doc => (
                    <div key={doc} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13.5, color: '#374151', fontWeight: 600 }}>
                      <div style={{ width: 6, height: 6, borderRadius: '50%', background: scheme.color, flexShrink: 0 }} />
                      {doc}
                    </div>
                  ))}
                </div>
              </div>

              {/* High Contrast Contact/Apply Buttons tray */}
              <div style={{ display: 'flex', gap: 10, marginTop: 20, flexWrap: 'wrap' }}>
                <a
                  href={`tel:${scheme.helpline}`}
                  style={{ flex: '1 1 140px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '12px', borderRadius: 14, background: '#ffffff', border: `2px solid ${scheme.color}`, color: scheme.color, textDecoration: 'none', fontSize: 13.5, fontWeight: 800, boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}
                >
                  <Phone size={15} /> {scheme.helpline}
                </a>
                <button
                  onClick={() => handleRedirect(scheme.website)}
                  style={{ flex: '1 1 140px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '12px', borderRadius: 14, background: '#ffffff', border: '2px solid #4b5563', color: '#1f2937', fontSize: 13.5, fontWeight: 800, cursor: 'pointer' }}
                >
                  <ExternalLink size={15} /> {t('viewScheme') || 'Official Info'}
                </button>
                <button
                  onClick={() => handleRedirect(scheme.applyUrl)}
                  style={{ flex: '2 1 180px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '12px', borderRadius: 14, background: `linear-gradient(135deg, ${scheme.color}, #a855f7)`, border: 'none', color: '#ffffff', fontSize: 13.5, fontWeight: 900, cursor: 'pointer', boxShadow: `0 6px 20px ${scheme.color}35` }}
                >
                  {t('applyNow') || 'Apply Online Now'} →
                </button>
              </div>

              {/* Offline dial tip banner */}
              <div style={{ marginTop: 14, padding: '10px 14px', background: '#ecfdf5', border: '1.5px solid #a7f3d0', borderRadius: 14, fontSize: 12.5, color: '#047857', display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700 }}>
                📱 <span>No Internet Connection? Dial <strong style={{ color: '#065f46' }}>*123#</strong> → Govt Schemes → {scheme.nameHi ? 'योजनाएं' : 'Schemes'}</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ─── ELIGIBILITY CHECKER ─────────────────────────────────────
function EligibilityChecker({ onResult }) {
  const [profile, setProfile] = useState({ age: '', bpl: false, enrolled: true, state: 'Karnataka', rural: true });
  const [checked, setChecked] = useState(false);

  const run = () => {
    if (!profile.age) return toast.error('Please enter your age');
    const results = getRecommendations({ ...profile, age: Number(profile.age) });
    setChecked(true);
    onResult(results);
    toast.success(`Found ${results.length} schemes for you! 🎉`);
  };

  return (
    <div style={{ padding: 22, marginBottom: 20, background: '#ffffff', border: '1.5px solid #e5e7eb', borderRadius: 20, boxShadow: '0 4px 20px rgba(0, 0, 0, 0.04)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 18 }}>
        <div style={{ width: 40, height: 40, borderRadius: 12, background: 'rgba(168,85,247,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>🎯</div>
        <div>
          <div style={{ fontWeight: 800, fontSize: 16, color: '#1e1b4b' }}>AI Scheme Finder</div>
          <div style={{ fontSize: 12, color: '#4b5563', fontWeight: 600, marginTop: 1 }}>Find schemes you are eligible for</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 16 }}>
        <div>
          <label style={{ fontSize: 12, color: '#374151', fontWeight: 700, display: 'block', marginBottom: 6 }}>Your Age *</label>
          <input
            type="number" min={0} max={60}
            style={{
              width: '100%',
              padding: '11px 14px',
              borderRadius: 12,
              border: '1.5px solid #e5e7eb',
              background: '#ffffff',
              color: '#111827',
              fontSize: 14,
              outline: 'none',
              transition: 'all 0.2s',
            }}
            placeholder="e.g. 14"
            value={profile.age}
            onChange={e => setProfile(p => ({ ...p, age: e.target.value }))}
            onFocus={e => e.target.style.borderColor = '#a855f7'}
            onBlur={e => e.target.style.borderColor = '#e5e7eb'}
          />
        </div>
        <div>
          <label style={{ fontSize: 12, color: '#374151', fontWeight: 700, display: 'block', marginBottom: 6 }}>State</label>
          <select
            style={{
              width: '100%',
              padding: '11px 14px',
              borderRadius: 12,
              border: '1.5px solid #e5e7eb',
              background: '#ffffff',
              color: '#111827',
              fontSize: 14,
              outline: 'none',
              transition: 'all 0.2s',
            }}
            value={profile.state}
            onChange={e => setProfile(p => ({ ...p, state: e.target.value }))}
            onFocus={e => e.target.style.borderColor = '#a855f7'}
            onBlur={e => e.target.style.borderColor = '#e5e7eb'}
          >
            {['Karnataka', 'Maharashtra', 'Tamil Nadu', 'Madhya Pradesh', 'Uttar Pradesh', 'Rajasthan', 'Gujarat', 'Other'].map(s => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 18 }}>
        {[
          { key: 'bpl', label: '🪪 BPL Card holder', color: '#f59e0b' },
          { key: 'enrolled', label: '🏫 Currently in school', color: '#3b82f6' },
          { key: 'rural', label: '🌾 Rural / Village area', color: '#10b981' },
        ].map(opt => (
          <label key={opt.key} style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', fontSize: 13.5, fontWeight: 600, color: '#374151' }}>
            <input
              type="checkbox"
              checked={profile[opt.key]}
              onChange={e => setProfile(p => ({ ...p, [opt.key]: e.target.checked }))}
              style={{ accentColor: opt.color, width: 18, height: 18 }}
            />
            <span>{opt.label}</span>
          </label>
        ))}
      </div>

      <motion.button
        whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
        onClick={run}
        style={{ width: '100%', padding: '13px', borderRadius: 14, border: 'none', background: 'linear-gradient(135deg,#a855f7,#f43f5e)', color: 'white', fontSize: 14, fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, boxShadow: '0 4px 15px rgba(168,85,247,0.3)' }}
      >
        <Sparkles size={16} /> Find My Schemes
      </motion.button>
    </div>
  );
}

// ─── MAIN PAGE ────────────────────────────────────────────────
export default function GovtSchemes() {
  const { t, language } = useLanguage();
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const [activeType, setActiveType] = useState('all');
  const [expandedId, setExpandedId] = useState(null);
  const [recommendedIds, setRecommendedIds] = useState(null);
  const [activeTab, setActiveTab] = useState('schemes');

  const filtered = useMemo(() => {
    let list = schemes;
    if (recommendedIds !== null) list = list.filter(s => recommendedIds.some(r => r.id === s.id));
    if (activeCategory !== 'all') list = list.filter(s => s.category === activeCategory);
    if (activeType !== 'all') list = list.filter(s => s.type === activeType);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(s =>
        s.name.toLowerCase().includes(q) ||
        s.benefit.toLowerCase().includes(q) ||
        s.tags.some(tag => tag.toLowerCase().includes(q))
      );
    }
    return list;
  }, [search, activeCategory, activeType, recommendedIds]);

  const speakUssd = () => {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance('Dial star 123 hash. Then press 6 for Government Schemes. You can check scheme eligibility and nearby health centres without internet.');
    u.lang = 'en-IN'; u.rate = 0.85;
    window.speechSynthesis.speak(u);
  };

  return (
    <div style={{ minHeight: '100vh', paddingBottom: 90, background: 'linear-gradient(135deg, #fdf2f8 0%, #ffffff 50%, #f5f3ff 100%)' }}>
      {/* ── Header ── */}
      <div style={{ padding: '20px 24px 0' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 850, lineHeight: 1.3, color: '#111827' }}>
              🏛️{' '}
              {language === 'hi' ? 'सरकारी योजनाएं' : language === 'kn' ? 'ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು' : 'Govt Schemes'}
            </h1>
            <p style={{ color: '#be185d', fontSize: 13, marginTop: 3, fontWeight: 700 }}>
              {language === 'hi' ? 'आपकी सुविधाएं और अधिकार' : language === 'kn' ? 'ನಿಮ್ಮ ಸೌಲಭ್ಯಗಳು ಮತ್ತು ಹಕ್ಕುಗಳು' : 'Your entitlements & welfare rights'}
            </p>
          </div>
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={speakUssd}
            style={{ background: '#ecfdf5', border: '1.5px solid #a7f3d0', borderRadius: '50%', width: 40, height: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#047857', cursor: 'pointer' }}
          >
            <Volume2 size={18} />
          </motion.button>
        </div>

        {/* USSD Banner */}
        <motion.div
          initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
          style={{ marginTop: 14, padding: '14px 18px', background: '#ecfdf5', border: '1.5px solid #a7f3d0', borderRadius: 16, display: 'flex', alignItems: 'center', gap: 12, boxShadow: '0 4px 10px rgba(16,185,129,0.06)' }}
        >
          <span style={{ fontSize: 24 }}>📱</span>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 13.5, fontWeight: 800, color: '#047857' }}>No Internet? Access via USSD!</div>
            <div style={{ fontSize: 12, color: '#374151', fontWeight: 600, marginTop: 1 }}>
              {language === 'hi' ? '*123# डायल करें → 6 दबाएं → सरकारी योजनाएं' : language === 'kn' ? '*123# ಡಯಲ್ ಮಾಡಿ → 6 ಒತ್ತಿ → ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು' : 'Dial *123# → Press 6 → Govt Schemes'}
            </div>
          </div>
          <div style={{ fontFamily: 'monospace', fontSize: 18, fontWeight: 900, color: '#047857' }}>*123#</div>
        </motion.div>
      </div>

      {/* ── Tabs ── */}
      <div style={{ padding: '16px 24px 0', display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {[
          { id: 'schemes', label: '📋 Schemes' },
          { id: 'checker', label: '🎯 Eligibility' },
          { id: 'nearby', label: '📍 Nearby PHCs' },
          { id: 'ussd', label: '📱 Offline USSD' },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              flex: '1 1 auto',
              padding: '10px 12px',
              borderRadius: 14,
              fontSize: 12,
              fontWeight: 800,
              cursor: 'pointer',
              border: `1.5px solid ${activeTab === tab.id ? '#e11d48' : '#d1d5db'}`,
              background: activeTab === tab.id ? 'linear-gradient(135deg, #f43f5e, #e11d48)' : '#ffffff',
              color: activeTab === tab.id ? '#ffffff' : '#374151',
              boxShadow: activeTab === tab.id ? '0 4px 10px rgba(244,63,94,0.2)' : 'none',
              transition: 'all 0.2s',
            }}
          >{tab.label}</button>
        ))}
      </div>

      {/* ── TAB: SCHEMES ── */}
      {activeTab === 'schemes' && (
        <div style={{ padding: '16px 24px' }}>
          {/* Search */}
          <div style={{ position: 'relative', marginBottom: 16 }}>
            <Search size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
            <input
              style={{
                width: '100%',
                padding: '12px 14px 12px 40px',
                borderRadius: 16,
                border: '1.5px solid #d1d5db',
                background: '#ffffff',
                color: '#111827',
                fontSize: 14,
                fontWeight: 600,
                outline: 'none',
                boxShadow: '0 2px 5px rgba(0,0,0,0.02)',
                transition: 'border-color 0.2s'
              }}
              placeholder={language === 'hi' ? 'योजनाएं खोजें...' : language === 'kn' ? 'ಯೋಜನೆಗಳನ್ನು ಹುಡುಕಿ...' : 'Search schemes, benefits, tags...'}
              value={search}
              onChange={e => setSearch(e.target.value)}
              onFocus={e => e.target.style.borderColor = '#ec4899'}
              onBlur={e => e.target.style.borderColor = '#d1d5db'}
            />
          </div>

          {/* Filters row */}
          <div style={{ display: 'flex', gap: 8, overflowX: 'auto', scrollbarWidth: 'none', marginBottom: 16 }}>
            {/* Category */}
            {[
              { key: 'all', label: '🌐 All' },
              { key: 'menstrual', label: '🩺 Menstrual' },
              { key: 'education', label: '📚 Education' },
              { key: 'welfare', label: '👐 Welfare' },
              { key: 'finance', label: '💰 Finance' },
            ].map(f => (
              <button key={f.key} onClick={() => setActiveCategory(f.key)} style={{ whiteSpace: 'nowrap', padding: '8px 16px', borderRadius: 20, fontSize: 12, fontWeight: 800, cursor: 'pointer', border: `1.5px solid ${activeCategory === f.key ? '#e11d48' : '#d1d5db'}`, background: activeCategory === f.key ? '#fff1f2' : '#ffffff', color: activeCategory === f.key ? '#e11d48' : '#4b5563', transition: 'all 0.2s' }}>
                {f.label}
              </button>
            ))}
            <div style={{ width: 2, background: '#e5e7eb', flexShrink: 0 }} />
            {[
              { key: 'all', label: 'All Types' },
              { key: 'Central', label: '🏛 Central' },
              { key: 'State', label: '📍 State' },
            ].map(f => (
              <button key={f.key} onClick={() => setActiveType(f.key)} style={{ whiteSpace: 'nowrap', padding: '8px 16px', borderRadius: 20, fontSize: 12, fontWeight: 800, cursor: 'pointer', border: `1.5px solid ${activeType === f.key ? '#9333ea' : '#d1d5db'}`, background: activeType === f.key ? '#faf5ff' : '#ffffff', color: activeType === f.key ? '#9333ea' : '#4b5563', transition: 'all 0.2s' }}>
                {f.label}
              </button>
            ))}
          </div>

          {/* Recommendation notice */}
          {recommendedIds !== null && (
            <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: 14, padding: '12px 16px', background: '#faf5ff', border: '1.5px solid #e9d5ff', borderRadius: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 4px 10px rgba(168,85,247,0.04)' }}>
              <span style={{ fontSize: 13.5, color: '#7e22ce', fontWeight: 700 }}>✨ Showing {filtered.length} recommended scheme{filtered.length !== 1 ? 's' : ''} for you</span>
              <button onClick={() => setRecommendedIds(null)} style={{ background: 'none', border: 'none', color: '#6b7280', cursor: 'pointer', fontSize: 12.5, fontWeight: 700, textDecoration: 'underline' }}>Clear</button>
            </motion.div>
          )}

          {/* Count */}
          <div style={{ fontSize: 12, color: '#4b5563', fontWeight: 700, marginBottom: 12, paddingLeft: 2 }}>
            {filtered.length} scheme{filtered.length !== 1 ? 's' : ''} found
          </div>

          {/* Scheme cards */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {filtered.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px 24px', color: '#4b5563' }}>
                <div style={{ fontSize: 40, marginBottom: 12 }}>🔍</div>
                <div style={{ fontSize: 15, fontWeight: 700 }}>No schemes found for this filter</div>
              </div>
            ) : (
              filtered.map(scheme => (
                <SchemeCard
                  key={scheme.id}
                  scheme={scheme}
                  language={language}
                  expanded={expandedId === scheme.id}
                  onToggle={() => setExpandedId(expandedId === scheme.id ? null : scheme.id)}
                />
              ))
            )}
          </div>
        </div>
      )}

      {/* ── TAB: ELIGIBILITY CHECKER ── */}
      {activeTab === 'checker' && (
        <div style={{ padding: '16px 24px' }}>
          <EligibilityChecker onResult={(results) => { setRecommendedIds(results); setActiveTab('schemes'); }} />
          {/* AI Tip */}
          <div style={{ padding: 20, background: '#fff1f2', border: '1.5px solid #fecdd3', borderRadius: 20, boxShadow: '0 4px 15px rgba(244,63,94,0.04)' }}>
            <div style={{ fontSize: 14.5, fontWeight: 800, marginBottom: 10, color: '#e11d48', display: 'flex', alignItems: 'center', gap: 6 }}>💡 Entitlement Tip: Did you know?</div>
            <div style={{ fontSize: 13.5, color: '#4c0519', lineHeight: 1.7, fontWeight: 500 }}>
              Every girl aged 10–19 in India is eligible for <strong style={{ color: '#e11d48', fontWeight: 800 }}>RKSK</strong> services — free menstrual health counseling and subsidized pads at your nearest PHC (Primary Health Centre).
              <br /><br />
              If you are from a BPL family, you may additionally qualify for <strong style={{ color: '#9333ea', fontWeight: 800 }}>Kishori Shakti Yojana</strong> which provides nutrition and vocational training!
            </div>
          </div>
        </div>
      )}

      {/* ── TAB: NEARBY HEALTH CENTRES ── */}
      {activeTab === 'nearby' && (
        <div style={{ padding: '16px 24px' }}>
          <div style={{ marginBottom: 16, padding: '14px 18px', background: '#eff6ff', border: '1.5px solid #bfdbfe', borderRadius: 16, fontSize: 13.5, color: '#1e3a8a', display: 'flex', gap: 10, alignItems: 'center', fontWeight: 700, boxShadow: '0 4px 10px rgba(59,130,246,0.04)' }}>
            <MapPin size={16} className="text-blue-600" />
            <span>Showing centres near <strong>Hubli, Dharwad</strong>. Update location in profile.</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {nearbyHealthCenters.map((centre, i) => (
              <motion.div key={centre.name} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }} style={{ padding: '20px', background: '#ffffff', border: '1.5px solid #e5e7eb', borderRadius: 20, boxShadow: '0 4px 15px rgba(0,0,0,0.04)' }}>
                <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start', marginBottom: 12 }}>
                  <div style={{ width: 44, height: 44, borderRadius: 12, background: '#fff1f2', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, flexShrink: 0 }}>
                    {centre.type === 'ASHA' ? '👩‍⚕️' : centre.type === 'AWC' ? '🏠' : centre.type === 'CHC' ? '🏥' : '🩺'}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <h3 style={{ fontSize: 14.5, fontWeight: 800, color: '#111827', lineHeight: 1.4, flex: 1 }}>{centre.name}</h3>
                      <span style={{ fontSize: 12.5, color: '#059669', fontWeight: 800, flexShrink: 0, marginLeft: 8 }}>📍 {centre.distance}</span>
                    </div>
                    <div style={{ display: 'flex', gap: 8, marginTop: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                      <span style={{ padding: '3px 10px', background: '#faf5ff', color: '#7c3aed', borderRadius: 12, fontSize: 11, fontWeight: 800 }}>{centre.type}</span>
                      <span style={{ fontSize: 12, color: '#6b7280', fontWeight: 600 }}>⏰ {centre.open}</span>
                    </div>
                  </div>
                </div>
                {/* Services */}
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 14 }}>
                  {centre.services.map(s => (
                    <span key={s} style={{ padding: '4px 10px', background: '#ecfdf5', border: '1.5px solid #a7f3d0', borderRadius: 12, fontSize: 11.5, color: '#065f46', fontWeight: 700 }}>✓ {s}</span>
                  ))}
                </div>
                <a href={`tel:${centre.phone}`} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '11px', borderRadius: 14, background: '#ecfdf5', border: '1.5px solid #a7f3d0', color: '#047857', textDecoration: 'none', fontSize: 13.5, fontWeight: 800, boxShadow: '0 2px 4px rgba(16,185,129,0.06)' }}>
                  <Phone size={14} /> {centre.phone}
                </a>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* ── TAB: USSD GUIDE ── */}
      {activeTab === 'ussd' && (
        <div style={{ padding: '16px 24px' }}>
          <div style={{ marginBottom: 16 }}>
            <h3 style={{ fontSize: 16, fontWeight: 800, color: '#111827', marginBottom: 6 }}>📱 Access Govt Schemes via USSD</h3>
            <p style={{ fontSize: 13.5, color: '#4b5563', lineHeight: 1.7, marginBottom: 16, fontWeight: 600 }}>
              No smartphone or internet needed. Works on any basic keypad phone on any network.
            </p>
          </div>

          {/* USSD flow diagram */}
          <div style={{ padding: '20px', marginBottom: 16, background: '#f8fafc', border: '1.5px solid #cbd5e1', borderRadius: 20, boxShadow: '0 4px 15px rgba(0,0,0,0.02)', fontFamily: 'monospace' }}>
            <div style={{ color: '#047857', fontSize: 18, fontWeight: 900, marginBottom: 16 }}>📟 Dial *123#</div>
            {[
              { step: '→ Main Menu appears', sub: null },
              { step: '→ Press 6 for Govt Schemes', sub: null },
              { step: '→ Sub-menu:', sub: ['1. Free Pad Schemes', '2. Education Schemes', '3. Girl Child Welfare', '4. Eligibility Check', '5. Nearby Health Centre', '0. Back'] },
            ].map((item, i) => (
              <div key={i} style={{ marginBottom: 10 }}>
                <div style={{ color: '#065f46', fontSize: 13.5, fontWeight: 700 }}>{item.step}</div>
                {item.sub && item.sub.map(s => (
                  <div key={s} style={{ color: '#334155', fontSize: 12.5, paddingLeft: 20, marginTop: 3, fontWeight: 600 }}>  {s}</div>
                ))}
              </div>
            ))}
          </div>

          {/* Language options */}
          <div style={{ padding: '20px', background: '#ffffff', border: '1.5px solid #e5e7eb', borderRadius: 20, boxShadow: '0 4px 15px rgba(0,0,0,0.04)' }}>
            <div style={{ fontSize: 15, fontWeight: 800, color: '#111827', marginBottom: 12 }}>🌐 Available in 3 Languages</div>
            {[
              { lang: 'English', code: '1', sample: 'Free Pad Scheme — Eligibility: Girls 10-19 yrs. Dial 104 for nearest ASHA worker.' },
              { lang: 'हिंदी', code: '2', sample: 'मुफ्त पैड योजना — पात्रता: 10-19 वर्ष की बालिकाएं। ASHA कार्यकर्ता के लिए 104 डायल करें।' },
              { lang: 'ಕನ್ನಡ', code: '3', sample: 'ಉಚಿತ ಪ್ಯಾಡ್ ಯೋಜನೆ — ಅರ್ಹತೆ: 10-19 ವರ್ಷ ಹೆಣ್ಣು ಮಕ್ಕಳು. ASHA ಗಾಗಿ 104 ಡಯಲ್ ಮಾಡಿ.' },
            ].map(item => (
              <div key={item.lang} style={{ marginBottom: 14, paddingBottom: 14, borderBottom: '1px solid #f3f4f6' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, flexWrap: 'wrap', gap: 4 }}>
                  <span style={{ fontWeight: 800, fontSize: 14, color: '#111827' }}>{item.lang}</span>
                  <span style={{ fontSize: 12, color: '#6b7280', fontWeight: 600 }}>Press {item.code} for this language</span>
                </div>
                <p style={{ fontSize: 13, color: '#374151', lineHeight: 1.6, fontWeight: 500 }}>{item.sample}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      <BottomNav />
    </div>
  );
}
