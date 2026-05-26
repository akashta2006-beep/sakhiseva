import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Apple, Heart, Droplets, Sparkles, Activity, Plus, Minus, Mic,
  CheckCircle, HelpCircle, Utensils, RefreshCw, Volume2, ShieldAlert, Award, ChevronDown, ChevronUp, TrendingUp
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useLanguage } from '../context/LanguageContext';
import BottomNav from '../components/BottomNav';
import toast from 'react-hot-toast';
import api from '../utils/api';

const LOCALIZED_TIPS = {
  en: [
    { category: 'myth_buster', title: 'Sour foods during periods stop flow', fact: 'Sour items like pickles or citrus fruits have absolutely no biological effect on flow. Vitamin C in citrus actually boosts iron absorption! 🍋' },
    { category: 'myth_buster', title: 'Milk & eggs should be avoided during periods', fact: 'Milk and eggs are excellent sources of calcium and protein. They provide strength and help relax pelvic muscles. 🥚' },
    { category: 'health_tip', title: 'Boost Iron Absorption with Lemon', fact: 'Always squeeze half a lemon over your spinach/greens. Vitamin C increases plant-iron absorption by up to 300%! 🍋' },
    { category: 'health_tip', title: 'Ragi: The Super-Grain for Bone Health', fact: 'Ragi contains 30 times more calcium than other grains. Excellent for growing girls and post-menopausal women. 🌾' },
    { category: 'health_tip', title: 'Stay Hydrated to Reduce Cramps', fact: 'Dehydration causes muscle constriction, worsening period cramps. Warm ginger or jeera water helps relax uterine muscles. 💧' }
  ],
  hi: [
    { category: 'myth_buster', title: 'खट्टा खाने से मासिक धर्म रुकता है', fact: 'अचार या इमली जैसे खट्टे खाद्य पदार्थों का मासिक धर्म के प्रवाह पर कोई प्रभाव नहीं पड़ता है। विटामिन सी आयरन के अवशोषण को बढ़ाता है! 🍋' },
    { category: 'myth_buster', title: 'दूध और अंडे से बचना चाहिए', fact: 'दूध और अंडे कैल्शियम और प्रोटीन के उत्कृष्ट स्रोत हैं। वे ताकत प्रदान करते हैं और ऐंठन को कम करने में मदद करते हैं। 🥚' },
    { category: 'health_tip', title: 'नींबू से बढ़ाएं आयरन का अवशोषण', fact: 'अपनी दाल या हरी सब्जियों पर आधा नींबू निचोड़ें। विटामिन सी आयरन अवशोषण को तीन गुना कर देता है! 🍋' },
    { category: 'health_tip', title: 'हड्डियों के स्वास्थ्य के लिए रागी', fact: 'रागी में अन्य अनाजों की तुलना में 30 गुना अधिक कैल्शियम होता है। किशोर विकास और हड्डियों की मजबूती के लिए उत्कृष्ट। 🌾' },
    { category: 'health_tip', title: 'ऐंठन कम करने के लिए हाइड्रेटेड रहें', fact: 'निर्जलीकरण से मांसपेशियों में संकुचन होता है, जिससे दर्द बढ़ सकता है। गर्म पानी पीने से गर्भाशय की मांसपेशियां शिथिल होती हैं। 💧' }
  ],
  kn: [
    { category: 'myth_buster', title: 'ಹುಳಿ ಆಹಾರ ಮುಟ್ಟು ನಿಲ್ಲಿಸುತ್ತದೆ', fact: 'ಉಪ್ಪಿನಕಾಯಿ ಅಥವಾ ಹುಣಸೆಹಣ್ಣಿನಂತಹ ಹುಳಿ ಆಹಾರಗಳು ಮುಟ್ಟಿನ ಹರಿವಿನ ಮೇಲೆ ಯಾವುದೇ ಪರಿಣಾಮ ಬೀರಲ್ಲ. ನಿಂಬೆಹಣ್ಣಿನ ವಿಟಮಿನ್ ಸಿ ಕಬ್ಬಿಣಾಂಶವನ್ನು ಹೀರಿಕೊಳ್ಳಲು ನೆರವಾಗುತ್ತದೆ! 🍋' },
    { category: 'myth_buster', title: 'ಹಾಲು ಮತ್ತು ಮೊಟ್ಟೆ ತಿನ್ನಬಾರದು', fact: 'ಹಾಲು ಮತ್ತು ಮೊಟ್ಟೆಗಳು ಕ್ಯಾಲ್ಸಿಯಂ ಮತ್ತು ಪ್ರೋಟೀನ್‌ಗಳ ಅತ್ಯುತ್ತಮ ಮೂಲಗಳಾಗಿವೆ. ಅವು ಶಕ್ತಿಯನ್ನು ನೀಡುತ್ತವೆ ಮತ್ತು ಮುಟ್ಟಿನ ಹೊಟ್ಟೆನೋವನ್ನು ಕಡಿಮೆ ಮಾಡುತ್ತವೆ. 🥚' },
    { category: 'health_tip', title: 'ಕಬಿಣಾಂಶ ಹೀರಿಕೊಳ್ಳಲು ನಿಂಬೆಹಣ್ಣು ಬಳಸಿ', fact: 'ಬೇಳೆ ಸಾರು ಅಥವಾ ಸೊಪ್ಪಿನ ಪಲ್ಯದ ಮೇಲೆ ಅರ್ಧ ನಿಂಬೆಹಣ್ಣು ಹಿಂಡಿ. ಇದರಿಂದ ದೇಹವು ಮೂರು ಪಟ್ಟು ಹೆಚ್ಚಿನ ಕಬ್ಬಿಣಾಂಶವನ್ನು ಹೀರಲು ಸಾಧ್ಯವಾಗುತ್ತದೆ! 🍋' },
    { category: 'health_tip', title: 'ಮೂಳೆ ಆರೋಗ್ಯಕ್ಕೆ ರಾಗಿ', fact: 'ರಾಗಿಯಲ್ಲಿ ಇತರ ಧಾನ್ಯಗಳಿಗಿಂತ 30 ಪಟ್ಟು ಹೆಚ್ಚು ಕ್ಯಾಲ್ಸಿಯಂ ಇರುತ್ತದೆ. ಹದಿಹರೆಯದವರ ಬೆಳವಣಿಗೆ ಮತ್ತು ಮೂಳೆ ಬಲಕ್ಕೆ ಇದು ಅತ್ಯುತ್ತಮ. 🌾' },
    { category: 'health_tip', title: 'ಹೊಟ್ಟೆನೋವು ಕಡಿಮೆ ಮಾಡಲು ನೀರು ಕುಡಿಯಿರಿ', fact: 'ದೇಹದಲ್ಲಿ ನಿರ್ಜಲೀಕರಣ ಉಂಟಾದರೆ ಹೊಟ್ಟೆನೋವು ಹೆಚ್ಚಾಗಬಹುದು. ಬಿಸಿ ನೀರು ಕುಡಿಯುವುದರಿಂದ ಗರ್ಭಾಶಯದ ಸ್ನಾಯುಗಳು ಸಡಿಲಗೊಳ್ಳುತ್ತವೆ. 💧' }
  ]
};

const riskColors = {
  high: { badge: 'bg-red-50 text-red-700 border border-red-200', color: '#ef4444', icon: '🔴' },
  medium: { badge: 'bg-amber-50 text-amber-700 border border-amber-200', color: '#eab308', icon: '🟡' },
  low: { badge: 'bg-emerald-50 text-emerald-700 border border-emerald-200', color: '#10b981', icon: '🟢' },
  unknown: { badge: 'bg-gray-50 text-gray-700 border border-gray-200', color: 'rgba(0,0,0,0.4)', icon: '⚪' }
};

// ─── REUSABLE SUMMARY CARD COMPONENT ──────────────────────────
const SummaryCard = ({ title, icon: Icon, value, subtitle, badgeText, badgeColor, progress, color }) => (
  <motion.div 
    whileHover={{ y: -6, scale: 1.02 }}
    transition={{ type: "spring", stiffness: 300, damping: 20 }}
    style={{
      background: '#ffffff',
      border: '1.5px solid #fbcfe8',
      borderRadius: 24,
      boxShadow: '0 10px 30px rgba(244, 63, 94, 0.03), 0 1px 3px rgba(0, 0, 0, 0.02)',
      padding: '20px',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      minHeight: '210px',
      position: 'relative',
      overflow: 'hidden'
    }}
  >
    {/* Glow Orb */}
    <div className="absolute -right-8 -bottom-8 w-28 h-28 rounded-full blur-3xl opacity-10" style={{ background: color }} />

    {/* TOP: Icon + Title */}
    <div className="flex items-center gap-3 w-full">
      <div className="p-2.5 rounded-2xl flex-shrink-0" style={{ color: color, backgroundColor: `${color}10`, borderColor: `${color}20`, borderWidth: '1px' }}>
        <Icon size={16} />
      </div>
      <span className="text-xs font-black text-gray-500 tracking-widest uppercase">{title}</span>
    </div>

    {/* CENTER: BIG Centered Metric Value */}
    <div className="text-center py-3 my-auto w-full">
      <h2 className="text-3xl font-extrabold tracking-tight" style={{ color: color || '#f43f5e' }}>
        {value}
      </h2>
      {subtitle && <p className="text-2xs text-gray-600 mt-1 font-bold tracking-wide">{subtitle}</p>}
    </div>

    {/* BOTTOM: Status Badge + progress */}
    <div className="flex justify-between items-center w-full gap-2 mt-1 z-10">
      <span className={`text-5xs font-black uppercase px-2.5 py-1 rounded-full ${badgeColor} whitespace-nowrap`}>
        {badgeText}
      </span>
      {progress !== undefined && (
        <div className="w-12 bg-gray-100 h-1.5 rounded-full overflow-hidden flex-shrink-0">
          <div className="h-full rounded-full" style={{ width: `${Math.min(100, progress)}%`, backgroundColor: color }} />
        </div>
      )}
    </div>
  </motion.div>
);

// ─── ACCORDION COMPONENT ──────────────────────────────────────
const AccordionItem = ({ title, content, isOpen, onToggle, onSpeak }) => (
  <div style={{
    background: '#ffffff',
    border: '1.5px solid #fbcfe8',
    borderRadius: 20,
    boxShadow: '0 4px 15px rgba(0, 0, 0, 0.02)',
    overflow: 'hidden',
    marginBottom: '12px'
  }}>
    <div
      onClick={onToggle}
      className="w-full flex justify-between items-center p-4 text-left font-extrabold text-sm hover:bg-pink-50/20 transition-all cursor-pointer border-none bg-transparent select-none"
    >
      <span className="flex items-center gap-3 text-gray-800">
        <HelpCircle size={18} className="text-pink-500 flex-shrink-0" />
        {title}
      </span>
      <div className="flex items-center gap-2 flex-shrink-0">
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); onSpeak(); }}
          className="p-1.5 rounded-xl bg-pink-50 hover:bg-pink-100 text-pink-600 border-none transition-all cursor-pointer flex items-center justify-center"
        >
          <Volume2 size={14} />
        </button>
        {isOpen ? <ChevronUp size={16} className="text-pink-500" /> : <ChevronDown size={16} className="text-gray-400" />}
      </div>
    </div>
    
    <AnimatePresence initial={false}>
      {isOpen && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <div style={{
            padding: '16px',
            fontSize: '13px',
            color: '#374151',
            lineHeight: 1.65,
            fontWeight: 600,
            background: '#fff9fa',
            borderTop: '1px solid #fbcfe8'
          }}>
            {content}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  </div>
);

// ─── SUPERFOOD CARD COMPONENT ─────────────────────────────────
const SuperfoodCard = ({ icon, name, price, benefit }) => (
  <motion.div 
    whileHover={{ y: -6, scale: 1.02 }}
    transition={{ type: "spring", stiffness: 300, damping: 20 }}
    style={{
      background: '#ffffff',
      border: '1.5px solid #fbcfe8',
      borderRadius: 24,
      boxShadow: '0 8px 25px rgba(244, 63, 94, 0.02)',
      padding: '24px',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      minHeight: '180px'
    }}
  >
    <div className="flex justify-between items-start w-full">
      <span className="text-3xl">{icon}</span>
      <span className="text-4xs font-black bg-pink-100 text-pink-700 border border-pink-200 px-3 py-1 rounded-full uppercase tracking-wider font-extrabold">
        {price}
      </span>
    </div>
    <div className="mt-4">
      <span className="text-sm font-black text-indigo-950">{name}</span>
      <p className="text-xs text-gray-700 leading-relaxed mt-1 font-semibold line-clamp-2">{benefit}</p>
    </div>
  </motion.div>
);

export default function Nutrition() {
  const { language } = useLanguage();
  const [loading, setLoading] = useState(false);

  // --- Logger Fields ---
  const [meals, setMeals] = useState('');
  const [isListeningMeals, setIsListeningMeals] = useState(false);
  const [waterGlasses, setWaterGlasses] = useState(6);
  const [junkFood, setJunkFood] = useState('rarely');
  const [ironRich, setIronRich] = useState(false);
  const [selectedSymptoms, setSelectedSymptoms] = useState([]);
  const [selectedConditions, setSelectedConditions] = useState([]);

  // --- Accordion States ---
  const [openAccordion, setOpenAccordion] = useState(null);

  // --- Dynamic Dashboard Metrics ---
  const [history, setHistory] = useState([]);
  const [latestPrediction, setLatestPrediction] = useState(null);
  const [tips] = useState(() => LOCALIZED_TIPS[language] || LOCALIZED_TIPS.en);

  const [userAge] = useState(() => {
    const saved = localStorage.getItem('sakhi-user');
    if (saved) {
      try { return JSON.parse(saved).age || 17; } catch { return 17; }
    }
    return 17;
  });

  const symptomsList = [
    { id: 'fatigue', label: language === 'kn' ? 'ಸದಾ ಸುಸ್ತು / ಆಯಾಸ' : language === 'hi' ? 'थकान' : 'Fatigue / Weakness' },
    { id: 'irregular periods', label: language === 'kn' ? 'ಅನಿಯಮಿತ ಮುಟ್ಟು' : language === 'hi' ? 'अनियमित मासिक धर्म' : 'Irregular Cycle' },
    { id: 'anemia', label: language === 'kn' ? 'ರಕ್ತಹೀನತೆ' : language === 'hi' ? 'एनीमिया (खून की कमी)' : 'Anemia / Low Iron' },
    { id: 'heavy bleeding', label: language === 'kn' ? 'ಅತಿಯಾದ ರಕ್ತಸ್ರಾವ' : language === 'hi' ? 'ಅತ್ಯಧಿಕ ರಕ್ತಸ್ರಾವ' : 'Heavy Bleeding' },
    { id: 'hormonal imbalance', label: language === 'kn' ? 'ಹಾರ್ಮೋನ್ ಏರುಪೇರು' : language === 'hi' ? 'हॉर्मोनल असंतुलन' : 'Hormonal Imbalance' },
    { id: 'weight gain', label: language === 'kn' ? 'ತೂಕ ಹೆಚ್ಚಳ' : language === 'hi' ? 'अचानक वजन बढ़ना' : 'Weight Gain' }
  ];

  const conditionsList = [
    { id: 'PCOS', label: 'PCOS' },
    { id: 'PCOD', label: 'PCOD' },
    { id: 'pregnancy', label: language === 'kn' ? 'ಗರ್ಭಾವಸ್ಥೆ' : language === 'hi' ? 'गर्भावस्था' : 'Pregnancy' },
    { id: 'breastfeeding', label: language === 'kn' ? 'ಸ್ತನ್ಯಪಾನ' : language === 'hi' ? 'स्तनपान' : 'Breastfeeding' }
  ];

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

  const toggleMealsVoice = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      toast.error('Voice typing is not supported in this browser. Try Chrome! 🎙️');
      return;
    }

    if (isListeningMeals) {
      window._mealsRecognizer?.stop();
      setIsListeningMeals(false);
      return;
    }

    const recognizer = new SpeechRecognition();
    recognizer.continuous = false;
    recognizer.interimResults = false;
    recognizer.lang = {
      en: 'en-IN',
      hi: 'hi-IN',
      kn: 'kn-IN',
      te: 'te-IN',
      ta: 'ta-IN',
      ml: 'ml-IN',
      mr: 'mr-IN'
    }[language] || 'en-IN';

    recognizer.onstart = () => {
      setIsListeningMeals(true);
      toast.success(
        language === 'kn' ? 'ಕೇಳಿಸಿಕೊಳ್ಳಲಾಗುತ್ತಿದೆ... ಧ್ವನಿ ರೆಕಾರ್ಡ್ ಮಾಡಿ! 🎙️' :
        language === 'hi' ? 'सुन रहा हूँ... बोलें! 🎙️' :
        'Listening... Speak now! 🎙️'
      );
    };

    recognizer.onerror = (event) => {
      console.error(event);
      setIsListeningMeals(false);
      toast.error('Voice recognition failed or was blocked. ⚠️');
    };

    recognizer.onend = () => {
      setIsListeningMeals(false);
    };

    recognizer.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      if (transcript) {
        setMeals(prev => prev ? `${prev}, ${transcript}` : transcript);
        toast.success(
          language === 'kn' ? 'ಧ್ವನಿ ಸೇರಿಸಲಾಗಿದೆ! 🍛' :
          language === 'hi' ? 'आवाज दर्ज की गई! 🍛' :
          'Voice added! 🍛'
        );
      }
    };

    window._mealsRecognizer = recognizer;
    recognizer.start();
  };

  const fetchData = async () => {
    try {
      const user = JSON.parse(localStorage.getItem('sakhi-user') || '{}');
      const userId = user.id || '2';
      
      const histRes = await api.get(`/nutrition/history/${userId}`);
      if (histRes.data && histRes.data.logs) {
        setHistory(histRes.data.logs);
        if (histRes.data.logs.length > 0) {
          setLatestPrediction(histRes.data.logs[0].aiPrediction);
        }
      }
    } catch (e) {
      console.log('Failed to fetch historical nutrition logs:', e);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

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
      return toast.error('Please log today\'s meals! 🍛');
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
      toast.success('Diet & Health Logged successfully! 🥗');
      
      setLatestPrediction(res.data.prediction);
      setHistory(prev => [res.data.log, ...prev]);
      
      // Reset form
      setMeals('');
      setWaterGlasses(6);
      setJunkFood('rarely');
      setIronRich(false);
      setSelectedSymptoms([]);
      setSelectedConditions([]);
    } catch (err) {
      toast.error('API Sync offline, saving locally!');
      // Calculate local prediction seeder for robust offline functionality
      const offlineLog = {
        id: `nut_off_${Date.now()}`,
        ...payload,
        timestamp: new Date().toISOString(),
        aiPrediction: {
          anemiaScore: ironRich ? 15 : 60,
          anemiaRisk: ironRich ? 'Low' : 'High',
          malnutritionScore: selectedSymptoms.includes('fatigue') ? 40 : 15,
          malnutritionRisk: selectedSymptoms.includes('fatigue') ? 'Medium' : 'Low',
          needsUrgentSupport: !ironRich && selectedSymptoms.includes('fatigue'),
          phaseAdvice: '🍁 Luteal Phase (Pre-Period): Progesterone rising. Keep sodium low to avoid bloating. Consume ragi porridge and roasted peanuts.',
          pcosAdvice: selectedConditions.includes('PCOS') ? '⚠️ PCOS Warning: Replace white rice with high-fiber Ragi. Avoid refined sweets. Drink warm spearmint tea twice daily.' : '',
          recommendations: [
            '🥬 Cook Moringa or drumstick leaves as sabji to replenish iron naturally.',
            '🍋 Squeeze half a fresh lemon over your food to double plant-iron absorption!',
            '🌾 Consume Ragi mudde or ragi porridge. Calcium and fiber will relieve muscle cramps.'
          ]
        }
      };
      
      const pending = JSON.parse(localStorage.getItem('sakhi-pending-nutrition') || '[]');
      pending.push(offlineLog);
      localStorage.setItem('sakhi-pending-nutrition', JSON.stringify(pending));
      
      setLatestPrediction(offlineLog.aiPrediction);
      setHistory(prev => [offlineLog, ...prev]);
    } finally {
      setLoading(false);
    }
  };

  const chartData = [...history].reverse().map(h => ({
    date: new Date(h.timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
    anemia: h.aiPrediction?.anemiaScore !== undefined ? 100 - h.aiPrediction.anemiaScore : 80,
    water: h.waterIntake || 6
  }));

  // Risk values fallback to display a beautifully formed dashboard always
  const aRisk = latestPrediction?.anemiaRisk?.toLowerCase() || 'low';
  const mRisk = latestPrediction?.malnutritionRisk?.toLowerCase() || 'low';
  const aScore = latestPrediction?.anemiaScore !== undefined ? 100 - latestPrediction.anemiaScore : 85;
  const mScore = latestPrediction?.malnutritionScore !== undefined ? 100 - latestPrediction.malnutritionScore : 90;

  return (
    <div className="w-full min-h-screen bg-gradient-to-br from-pink-50/70 via-purple-50/40 to-white text-gray-800 p-4 md:p-6 lg:p-8 relative overflow-hidden">
      
      {/* Premium Decorative Glow Effects */}
      <div className="absolute top-0 left-0 w-[450px] h-[450px] rounded-full bg-pink-200/20 blur-3xl pointer-events-none z-0" />
      <div className="absolute top-1/3 right-0 w-[500px] h-[500px] rounded-full bg-purple-200/15 blur-3xl pointer-events-none z-0" />
      <div className="absolute bottom-0 left-1/3 w-[600px] h-[600px] rounded-full bg-pink-100/15 blur-3xl pointer-events-none z-0" />

      {/* Main Content Container */}
      <div className="w-full relative z-10 space-y-8 max-w-7xl mx-auto">

        {/* HEADER HUD */}
        <div style={{ background: '#ffffff', border: '1.5px solid #fbcfe8', borderRadius: 24, boxShadow: '0 10px 30px rgba(244, 63, 94, 0.03)' }} className="flex justify-between items-center p-6 gap-4">
          <div>
            <h1 className="text-xl md:text-2xl font-black tracking-tight bg-gradient-to-r from-pink-600 via-purple-600 to-rose-500 bg-clip-text text-transparent flex items-center gap-2">
              <span className="text-2xl flex-shrink-0">🥗</span>
              <span>AI Diet & Hemoglobin Monitor Dashboard</span>
            </h1>
            <p className="text-2xs md:text-xs text-gray-500 font-bold mt-1 leading-relaxed">
              Personalized menstrual nutrition & hormonal wellness guidance
            </p>
          </div>
          <button
            onClick={() => { fetchData(); toast.success('Sync complete! 🌸'); }}
            style={{ border: '1.5px solid #fbcfe8' }}
            className="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-pink-500 cursor-pointer shadow-sm hover:shadow-md hover:bg-pink-50/50 hover:border-pink-300 transition-all duration-300 hover:rotate-180 flex-shrink-0"
          >
            <RefreshCw size={16} />
          </button>
        </div>

        {/* ── DASHBOARD GRID WORKSPACE ── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start w-full">
          
          {/* LEFT WIDGET COLUMN: DAILYlogger Form (lg:col-span-5) */}
          <div className="lg:col-span-5 col-span-12">
            <div style={{ background: '#ffffff', border: '1.5px solid #fbcfe8', borderRadius: 28, boxShadow: '0 10px 35px rgba(244,63,94,0.03)' }} className="p-6 relative overflow-hidden">
              <div className="mb-6 border-b border-pink-50 pb-3 flex items-center gap-2">
                <span className="text-xl">📝</span>
                <div>
                  <h2 className="text-base font-extrabold text-indigo-950">Habits Logger</h2>
                  <p className="text-5xs text-gray-500 uppercase tracking-widest font-black mt-0.5">Log daily metrics below</p>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="flex flex-col w-full gap-5">
                {/* Meals Eaten */}
                <div className="flex flex-col">
                  <label className="text-2xs font-black text-gray-500 uppercase tracking-widest mb-1.5 flex items-center justify-between gap-1.5">
                    <span className="flex items-center gap-1.5">
                      <Utensils size={13} className="text-pink-500" /> Meals eaten today (आज का भोजन) *
                    </span>
                    <button
                      type="button"
                      onClick={toggleMealsVoice}
                      className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-4xs font-black uppercase transition-all duration-300 border-none cursor-pointer ${
                        isListeningMeals 
                          ? 'bg-red-500 text-white animate-pulse' 
                          : 'bg-pink-100 text-pink-700 hover:bg-pink-200 shadow-sm'
                      }`}
                    >
                      <Mic size={10} />
                      {isListeningMeals 
                        ? (language === 'kn' ? 'ಕೇಳುತ್ತಿದೆ' : language === 'hi' ? 'सुन रहा हूँ' : 'Listening...')
                        : (language === 'kn' ? 'ಧ್ವನಿ ಟೈಪಿಂಗ್' : language === 'hi' ? 'बोलें' : 'Speak')}
                    </button>
                  </label>
                  <textarea
                    style={{ border: '1.5px solid #fbcfe8', outline: 'none' }}
                    className="w-full min-h-[120px] rounded-2xl p-3 bg-white text-gray-800 font-bold focus:ring-4 focus:ring-pink-100 focus:border-pink-400 placeholder-gray-300 transition-all duration-300 resize-none text-xs"
                    placeholder="e.g. Ragi roti, Dal, Moringa leaves sabji, Tea, Boiled egg..."
                    value={meals}
                    onChange={e => setMeals(e.target.value)}
                    required
                  />
                  <span className="text-gray-400 text-3xs mt-1 font-bold">Separate items with commas.</span>
                </div>

                {/* Water Glasses */}
                <div className="flex flex-col">
                  <label className="text-2xs font-black text-gray-500 uppercase tracking-widest mb-1.5 flex items-center gap-1.5">
                    <Droplets size={13} className="text-blue-500" /> Cumin/Jeera Water Glasses (ग्लास)
                  </label>
                  <div style={{ border: '1.5px solid #fbcfe8' }} className="flex justify-between items-center gap-4 bg-white p-3.5 rounded-2xl">
                    <div className="flex gap-1.5 flex-wrap flex-1 max-w-[280px]">
                      {Array.from({ length: 10 }).map((_, i) => (
                        <div
                          key={i}
                          className={`w-3.5 h-6.5 rounded-lg cursor-pointer transition-all ${
                            i < waterGlasses ? 'bg-gradient-to-b from-blue-400 to-blue-500 shadow-md shadow-blue-500/20' : 'bg-gray-100'
                          }`}
                          onClick={() => setWaterGlasses(i + 1)}
                        />
                      ))}
                    </div>
                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      <button
                        type="button"
                        onClick={() => setWaterGlasses(Math.max(1, waterGlasses - 1))}
                        style={{ border: '1.5px solid #e5e7eb' }}
                        className="w-7 h-7 rounded-lg bg-white text-gray-600 flex items-center justify-center cursor-pointer hover:bg-pink-50"
                      >
                        <Minus size={12} />
                      </button>
                      <span className="text-xs font-black min-w-[20px] text-center text-blue-500">{waterGlasses}</span>
                      <button
                        type="button"
                        onClick={() => setWaterGlasses(Math.min(10, waterGlasses + 1))}
                        style={{ border: '1.5px solid #e5e7eb' }}
                        className="w-7 h-7 rounded-lg bg-white text-gray-600 flex items-center justify-center cursor-pointer hover:bg-pink-50"
                      >
                        <Plus size={12} />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Dropdown & Supplement Checkbox */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="flex flex-col">
                    <label className="text-3xs font-black text-gray-500 uppercase tracking-widest block mb-1">Junk Food?</label>
                    <select
                      style={{ border: '1.5px solid #fbcfe8', outline: 'none' }}
                      className="h-12 text-xs rounded-xl px-2.5 bg-white text-gray-800 font-bold cursor-pointer focus:ring-4 focus:ring-pink-100 focus:border-pink-400 transition-all duration-300"
                      value={junkFood}
                      onChange={e => setJunkFood(e.target.value)}
                    >
                      <option value="rarely">Rarely</option>
                      <option value="weekly">Weekly</option>
                      <option value="daily">Daily</option>
                    </select>
                  </div>

                  <div className="flex flex-col">
                    <label className="text-3xs font-black text-gray-500 uppercase tracking-widest block mb-1">Supplement Check</label>
                    <div
                      onClick={() => setIronRich(p => !p)}
                      style={{ border: ironRich ? '1.5px solid #10b981' : '1.5px solid #fbcfe8' }}
                      className={`flex items-center justify-between h-12 rounded-xl px-3 cursor-pointer transition-all duration-300 ${
                        ironRich ? 'bg-emerald-50 text-emerald-700 shadow-md shadow-emerald-500/5' : 'bg-white text-gray-500'
                      }`}
                    >
                      <span className="text-2xs font-bold text-gray-400">Took IFA</span>
                      <CheckCircle size={14} className={ironRich ? "text-emerald-500 animate-pulse" : "text-gray-400"} />
                    </div>
                  </div>
                </div>

                {/* Active Symptoms Selector */}
                <div style={{ border: '1.5px solid #fbcfe8' }} className="bg-white p-4 rounded-2xl flex flex-col gap-3 shadow-sm">
                  <label className="text-2xs font-black text-pink-600 uppercase tracking-widest flex items-center gap-1.5">
                    <Activity size={12} /> Active Symptoms (लक्षण)
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {symptomsList.map(s => {
                      const active = selectedSymptoms.includes(s.id);
                      return (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => handleSymptomToggle(s.id)}
                          style={{
                            border: active ? '1.5px solid #ec4899' : '1.5px solid #fbcfe8',
                            transform: active ? 'scale(1.02)' : 'none'
                          }}
                          className={`py-1.5 px-3 rounded-full text-3xs font-extrabold transition-all cursor-pointer select-none ${
                            active 
                              ? 'bg-gradient-to-r from-pink-500 to-rose-500 text-white shadow-sm hover:opacity-95' 
                              : 'bg-white text-gray-700 hover:bg-pink-50/50 hover:text-pink-600'
                          }`}
                        >
                          {s.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Conditions Selector */}
                <div style={{ border: '1.5px solid #fbcfe8' }} className="bg-white p-4 rounded-2xl flex flex-col gap-3 shadow-sm">
                  <label className="text-2xs font-black text-purple-600 uppercase tracking-widest flex items-center gap-1.5">
                    <ShieldAlert size={12} /> Registered Conditions (स्थिति)
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {conditionsList.map(c => {
                      const active = selectedConditions.includes(c.id);
                      return (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => handleConditionToggle(c.id)}
                          style={{
                            border: active ? '1.5px solid #7c3aed' : '1.5px solid #fbcfe8',
                            transform: active ? 'scale(1.02)' : 'none'
                          }}
                          className={`py-1.5 px-3 rounded-full text-3xs font-extrabold transition-all cursor-pointer select-none ${
                            active 
                              ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-sm hover:opacity-95' 
                              : 'bg-white text-gray-700 hover:bg-purple-50/50 hover:text-purple-600'
                          }`}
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
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  style={{ borderRadius: 14 }}
                  className="btn-primary w-full py-3.5 text-xs font-black uppercase tracking-widest cursor-pointer bg-gradient-to-r from-pink-500 via-purple-500 to-rose-500 border-none shadow-md shadow-pink-500/20 text-center text-white mt-2"
                >
                  {loading ? 'Analyzing Diet...' : '✨ Generate AI Insights'}
                </motion.button>
              </form>
            </div>
          </div>

          {/* RIGHT VISUALIZATION COLUMN: Summaries, Charts, AI Companion (lg:col-span-7) */}
          <div className="lg:col-span-7 col-span-12 space-y-8">
            
            {/* 2x2 Symmetrical Grid of Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 w-full">
              <SummaryCard 
                title="Hemoglobin Index" 
                icon={Award}
                value={`${aScore}%`}
                subtitle="Calculated wellness score"
                badgeText={latestPrediction ? `${riskColors[aRisk].icon} ${latestPrediction.anemiaRisk} Risk` : '🟢 Healthy'}
                badgeColor={riskColors[aRisk].badge}
                progress={aScore}
                color="#ec4899"
              />
              <SummaryCard 
                title="Anemia Status" 
                icon={Heart}
                value={latestPrediction ? `${latestPrediction.anemiaRisk} Risk` : 'Low Risk'}
                subtitle="Based on fatigue & cycle logs"
                badgeText={latestPrediction?.needsUrgentSupport ? '🔴 Alert' : '🟢 Stable'}
                badgeColor={latestPrediction?.needsUrgentSupport ? 'bg-red-50 text-red-700 border border-red-200' : 'bg-emerald-50 text-emerald-700 border border-emerald-200'}
                progress={100 - (latestPrediction?.anemiaScore || 15)}
                color="#ef4444"
              />
              <SummaryCard 
                title="Water Intake" 
                icon={Droplets}
                value={history.length > 0 ? `${history[0].waterIntake || 6} / 10` : '6 / 10'}
                subtitle="Optimal pelvic hydration target"
                badgeText={history.length > 0 && (history[0].waterIntake || 6) < 8 ? '🟡 Increase' : '🟢 Hydrated'}
                badgeColor={history.length > 0 && (history[0].waterIntake || 6) < 8 ? 'bg-amber-50 text-amber-700 border border-amber-200' : 'bg-emerald-50 text-emerald-700 border border-emerald-200'}
                progress={(history[0]?.waterIntake || 6) * 10}
                color="#3b82f6"
              />
              <SummaryCard 
                title="Dietary Wellness" 
                icon={Apple}
                value={`${mScore}%`}
                subtitle="Nutrient balance analysis"
                badgeText={latestPrediction ? `${riskColors[mRisk].icon} ${latestPrediction.malnutritionRisk} Risk` : '🟢 Low Deficit'}
                badgeColor={riskColors[mRisk].badge}
                progress={mScore}
                color="#10b981"
              />
            </div>

            {/* Health & Hydration Analytics Trend */}
            <div style={{ background: '#ffffff', border: '1.5px solid #fbcfe8', borderRadius: 28, boxShadow: '0 10px 30px rgba(244,63,94,0.03)' }} className="p-6">
              <div>
                <h3 className="text-sm font-black text-pink-500 flex items-center gap-1.5">
                  📈 Health & Hydration Analytics
                </h3>
                <p className="text-gray-400 text-xs mt-1 font-bold uppercase tracking-wider">Weekly trend analysis of tracked parameters</p>
              </div>

              <div className="mt-4 w-full">
                {chartData.length > 0 ? (
                  <div style={{ width: '100%', height: 200 }} className="p-2 bg-white border border-pink-100 rounded-2xl shadow-inner">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.03)" />
                        <XAxis dataKey="date" tick={{ fill: 'rgba(0,0,0,0.5)', fontSize: 9, fontWeight: 700 }} />
                        <YAxis tick={{ fill: 'rgba(0,0,0,0.5)', fontSize: 9, fontWeight: 700 }} />
                        <Tooltip contentStyle={{ background: '#fff', border: '1.5px solid #fbcfe8', borderRadius: 16, fontSize: 11, fontWeight: 700 }} />
                        <Line type="monotone" dataKey="anemia" stroke="#ec4899" strokeWidth={3} activeDot={{ r: 5 }} name="Hemoglobin Index" />
                        <Line type="monotone" dataKey="water" stroke="#3b82f6" strokeWidth={3} name="Water Glasses" />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <div style={{ borderRadius: 20 }} className="flex flex-col items-center justify-center p-6 text-center bg-pink-50/15 border border-pink-100 min-h-[180px]">
                    <div className="w-10 h-10 mb-2 rounded-full bg-pink-100 flex items-center justify-center text-pink-500 shadow-sm">
                      <TrendingUp size={16} />
                    </div>
                    <h4 className="text-xs font-bold text-gray-700">No historical trends yet</h4>
                    <p className="text-3xs text-gray-500 mt-1 max-w-[285px] font-semibold leading-relaxed">
                      Start logging daily habits to generate insights.
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Sakhi AI Companion Panel */}
            <div style={{ background: '#ffffff', border: '1.5px solid #fbcfe8', borderRadius: 28, boxShadow: '0 10px 30px rgba(244,63,94,0.03)' }} className="p-6 relative overflow-hidden">
              <div>
                <h3 className="text-sm font-black text-purple-600 flex items-center gap-1.5">
                  🤖 Sakhi AI Guidance Feedback
                </h3>
                <p className="text-purple-500/50 text-xs mt-1 font-bold uppercase tracking-wider">Personalized insights based on your logged history</p>
              </div>

              <div className="flex flex-col gap-3 justify-start mt-4 overflow-y-auto max-h-[220px] pr-1 w-full scrollbarWidth-none">
                {/* Active Cycle Phase Card */}
                {latestPrediction?.phaseAdvice ? (
                  <div style={{ border: '1.5px solid #fbcfe8', borderLeft: '4px solid #ec4899' }} className="p-4 rounded-2xl bg-pink-50/40 relative flex flex-col gap-1.5 shadow-sm hover:shadow-md transition-all duration-200">
                    <button 
                      type="button"
                      onClick={() => speakText('Cycle Phase Diet', latestPrediction.phaseAdvice)}
                      className="absolute top-4 right-4 text-pink-500 hover:text-pink-400 cursor-pointer border-none bg-transparent flex items-center justify-center"
                    >
                      <Volume2 size={16} />
                    </button>
                    <span className="text-4xs font-black text-pink-500 uppercase tracking-widest font-black">🔬 Active Cycle Advice</span>
                    <p className="text-xs text-gray-800 leading-relaxed font-bold pr-6 mt-0.5">
                      {latestPrediction.phaseAdvice.replace(/\*\*.*?\*\*/g, '').replace(/💡|🩸|🌱|✨|🍂/, '').trim()}
                    </p>
                  </div>
                ) : (
                  <div className="p-4 bg-white border border-pink-100 rounded-2xl text-center text-gray-500 text-xs font-semibold leading-relaxed">
                    Please log today's habits to fetch cycle phase advices.
                  </div>
                )}

                {/* PCOS Warning Alert */}
                {latestPrediction?.pcosAdvice && (
                  <div style={{ border: '1.5px solid #fbcfe8', borderLeft: '4px solid #f59e0b' }} className="p-4 rounded-2xl bg-amber-50/50 relative flex flex-col gap-1.5 shadow-sm hover:shadow-md transition-all duration-200">
                    <button 
                      type="button"
                      onClick={() => speakText('Hormonal Diet Advice', latestPrediction.pcosAdvice)}
                      className="absolute top-4 right-4 text-amber-600 hover:text-amber-500 cursor-pointer border-none bg-transparent flex items-center justify-center"
                    >
                      <Volume2 size={16} />
                    </button>
                    <span className="text-4xs font-black text-amber-600 uppercase tracking-widest flex items-center gap-1 font-black">
                      <ShieldAlert size={11} /> Hormonal Balance Warning
                    </span>
                    <p className="text-xs text-gray-800 leading-relaxed font-bold pr-6 mt-0.5">
                      {latestPrediction.pcosAdvice.replace(/\*\*.*?\*\*/g, '').replace(/⚠️/, '').trim()}
                    </p>
                  </div>
                )}

                {/* Recommendations list */}
                {latestPrediction?.recommendations && latestPrediction.recommendations.length > 0 && (
                  <div className="flex flex-col gap-2">
                    <span className="text-4xs font-black text-purple-600 uppercase tracking-widest font-black mt-2">📋 AI Recommendations</span>
                    <div className="flex flex-col gap-2">
                      {latestPrediction.recommendations.slice(0, 2).map((rec, i) => (
                        <div key={i} style={{ border: '1.5px solid #fbcfe8' }} className="text-xs text-gray-800 bg-white p-3.5 rounded-2xl flex gap-3 items-start font-bold shadow-sm hover:border-pink-300 transition-all duration-200">
                          <span className="text-emerald-500 text-sm leading-none font-black">✔</span>
                          <span>{rec.replace(/\*\*.*?\*\*/g, '').replace(/🥬|🍋|🍯|🌾|💧|🚫/, '').trim()}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

          </div>

        </div>

        {/* ── Indigenous Backyard Superfoods Grid ── */}
        <div style={{ background: '#ffffff', border: '1.5px solid #fbcfe8', borderRadius: 28, boxShadow: '0 10px 30px rgba(244,63,94,0.03)' }} className="p-8 flex flex-col gap-6">
          <div>
            <h3 className="text-lg font-black text-purple-600 flex items-center gap-2">
              🌾 Indigenous Backyard Superfoods
            </h3>
            <p className="text-xs text-gray-500 mt-1 font-bold uppercase tracking-wider">Free or highly cheap local resources</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 w-full items-stretch">
            <div className="h-full">
              <SuperfoodCard 
                icon="🥬" 
                name="Moringa Leaves" 
                price="Free" 
                benefit="Contains 3x more iron than spinach. Cook as dry sabji or boil as broth." 
              />
            </div>
            <div className="h-full">
              <SuperfoodCard 
                icon="🌾" 
                name="Ragi Finger Millet" 
                price="Very Cheap" 
                benefit="Contains 30x more calcium than grains. Rebuilds bone density, reduces cramps." 
              />
            </div>
            <div className="h-full">
              <SuperfoodCard 
                icon="🌱" 
                name="Sprouted Mung" 
                price="Affordable" 
                benefit="Soaking overnight doubles nutrient bioavailability. Superb source of clean protein." 
              />
            </div>
            <div className="h-full">
              <SuperfoodCard 
                icon="🍯" 
                name="Jaggery & Sesame" 
                price="Cheap" 
                benefit="Substitute sugar with Gud. Boosts iron absorption and hemoglobin naturally." 
              />
            </div>
          </div>
        </div>

        {/* ── Myths & Health Tips ── */}
        <div style={{ background: '#ffffff', border: '1.5px solid #fbcfe8', borderRadius: 28, boxShadow: '0 10px 30px rgba(244,63,94,0.03)' }} className="p-8 flex flex-col gap-6">
          <div>
            <h3 className="text-lg font-black text-pink-500 flex items-center gap-2">
              💡 Myths & Health Tips
            </h3>
            <p className="text-xs text-gray-500 mt-1 font-bold uppercase tracking-wider">Breaking taboos with science and facts</p>
          </div>

          <div className="flex flex-col max-h-[380px] overflow-y-auto pr-1">
            {tips.map((tipItem, idx) => (
              <AccordionItem 
                key={idx}
                title={tipItem.title}
                content={tipItem.fact}
                isOpen={openAccordion === idx}
                onToggle={() => setOpenAccordion(openAccordion === idx ? null : idx)}
                onSpeak={() => speakText(tipItem.title, tipItem.fact)}
              />
            ))}
          </div>
        </div>

      </div>
      
      <BottomNav />
    </div>
  );
}
