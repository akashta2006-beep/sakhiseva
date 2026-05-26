import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Plus, Save, Droplets, Heart, Zap, Sparkles, AlertTriangle, Settings, HelpCircle, Activity } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import BottomNav from '../components/BottomNav';
import { format, addDays, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, addMonths, subMonths, differenceInDays, parseISO } from 'date-fns';
import toast from 'react-hot-toast';

const moods = ['😊', '😢', '😡', '😴', '🤗', '😰', '🥰', '😤'];
const symptoms = ['Cramps', 'Headache', 'Bloating', 'Fatigue', 'Backache', 'Nausea', 'Mood swings', 'Tender breasts'];

export default function PeriodTracker() {
  const { t, language } = useLanguage();
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showSettings, setShowSettings] = useState(false);

  // Settings
  const [userCycleLength, setUserCycleLength] = useState(() => {
    return Number(localStorage.getItem('sakhi-cycle-length')) || 28;
  });
  const [userPeriodDuration, setUserPeriodDuration] = useState(() => {
    return Number(localStorage.getItem('sakhi-period-duration')) || 5;
  });

  // Period Days
  const [periodDays, setPeriodDays] = useState(() => {
    const saved = localStorage.getItem('sakhi-period-days');
    return saved ? JSON.parse(saved).map(d => new Date(d)) : [
      new Date(2026, 4, 1), new Date(2026, 4, 2), new Date(2026, 4, 3), new Date(2026, 4, 4), new Date(2026, 4, 5),
      new Date(2026, 3, 3), new Date(2026, 3, 4), new Date(2026, 3, 5), new Date(2026, 3, 6), new Date(2026, 3, 7)
    ];
  });

  // Daily Logs
  const [logs, setLogs] = useState(() => {
    const saved = localStorage.getItem('sakhi-logs');
    return saved ? JSON.parse(saved) : {};
  });

  const [showLogForm, setShowLogForm] = useState(false);
  const [logForm, setLogForm] = useState({ mood: '😊', pain: 0, symptoms: [], notes: '' });

  const today = new Date();

  // Save manual overrides
  const saveSettings = () => {
    localStorage.setItem('sakhi-cycle-length', userCycleLength);
    localStorage.setItem('sakhi-period-duration', userPeriodDuration);
    setShowSettings(false);
    toast.success(language === 'hi' ? 'सेटिंग्स सेव की गईं! ⚙️' : language === 'kn' ? 'ಸೇವಿಂಗ್ಸ್ ಯಶಸ್ವಿಯಾಗಿದೆ! ⚙️' : 'Cycle settings updated! ⚙️');
  };

  // Group consecutive logged period days to identify distinct periods
  const historicalPeriods = useMemo(() => {
    if (periodDays.length === 0) return [];
    // Sort chronologically
    const sorted = [...periodDays].sort((a, b) => a.getTime() - b.getTime());
    const groups = [];
    let currentGroup = [sorted[0]];

    for (let i = 1; i < sorted.length; i++) {
      const prev = sorted[i - 1];
      const curr = sorted[i];
      const diff = differenceInDays(curr, prev);
      // If consecutive within 3 days, count as same period block
      if (diff <= 3) {
        currentGroup.push(curr);
      } else {
        groups.push(currentGroup);
        currentGroup = [curr];
      }
    }
    groups.push(currentGroup);

    // Format periods (newest first)
    return groups.map(g => {
      const start = g[0];
      const end = g[g.length - 1];
      const duration = differenceInDays(end, start) + 1;
      return { start, end, duration };
    }).sort((a, b) => b.start.getTime() - a.start.getTime());
  }, [periodDays]);

  // Calculate dynamic cycle stats
  const calculatedCycleLength = useMemo(() => {
    const list = [...historicalPeriods].sort((a, b) => a.start.getTime() - b.start.getTime()); // Oldest first
    if (list.length < 2) return userCycleLength;
    let sum = 0;
    let count = 0;
    for (let i = 1; i < list.length; i++) {
      const diff = differenceInDays(list[i].start, list[i - 1].start);
      // Reasonable cycle boundaries
      if (diff >= 15 && diff <= 45) {
        sum += diff;
        count++;
      }
    }
    return count > 0 ? Math.round(sum / count) : userCycleLength;
  }, [historicalPeriods, userCycleLength]);

  const calculatedPeriodDuration = useMemo(() => {
    if (historicalPeriods.length === 0) return userPeriodDuration;
    const sum = historicalPeriods.reduce((acc, curr) => acc + curr.duration, 0);
    return Math.round(sum / historicalPeriods.length);
  }, [historicalPeriods, userPeriodDuration]);

  // Assign dynamically or manually depending on whether history is present
  const cycleLength = historicalPeriods.length >= 2 ? calculatedCycleLength : userCycleLength;
  const periodDuration = historicalPeriods.length >= 1 ? calculatedPeriodDuration : userPeriodDuration;

  // Irregular cycle checking
  const isIrregular = useMemo(() => {
    const list = [...historicalPeriods].sort((a, b) => a.start.getTime() - b.start.getTime());
    if (list.length < 3) return false;
    const lengths = [];
    for (let i = 1; i < list.length; i++) {
      const diff = differenceInDays(list[i].start, list[i - 1].start);
      if (diff >= 15 && diff <= 45) lengths.push(diff);
    }
    if (lengths.length < 2) return false;
    const minLen = Math.min(...lengths);
    const maxLen = Math.max(...lengths);
    return (maxLen - minLen) > 7; // Irregular if cycle length varies by more than a week
  }, [historicalPeriods]);

  // Last Period Start Date
  const lastPeriodStart = useMemo(() => {
    return historicalPeriods.length > 0 ? historicalPeriods[0].start : new Date(today.getFullYear(), today.getMonth(), today.getDate() - 10);
  }, [historicalPeriods]);

  // Predictions (Safe Javascript Dates calculations)
  const nextPeriodDate = useMemo(() => {
    return addDays(lastPeriodStart, cycleLength);
  }, [lastPeriodStart, cycleLength]);

  const daysUntilNext = differenceInDays(nextPeriodDate, today);

  const ovulationDay = useMemo(() => {
    return addDays(lastPeriodStart, cycleLength - 14);
  }, [lastPeriodStart, cycleLength]);

  const fertileStart = useMemo(() => {
    return addDays(ovulationDay, -4);
  }, [ovulationDay]);

  const fertileEnd = useMemo(() => {
    return addDays(ovulationDay, 1);
  }, [ovulationDay]);

  const pmsStart = useMemo(() => {
    return addDays(nextPeriodDate, -5);
  }, [nextPeriodDate]);

  const cycleDay = useMemo(() => {
    const diff = differenceInDays(today, lastPeriodStart) + 1;
    // Cap at cycleLength, and loop back if past nextPeriodDate
    return diff > 0 ? ((diff - 1) % cycleLength) + 1 : 1;
  }, [lastPeriodStart, cycleLength, today]);

  // Dynamic Phase Identifications
  const activePhase = useMemo(() => {
    if (cycleDay <= periodDuration) return 'Menstrual';
    if (cycleDay < (cycleLength - 14 - 3)) return 'Follicular';
    if (cycleDay >= (cycleLength - 14 - 3) && cycleDay <= (cycleLength - 14 + 1)) return 'Ovulation';
    if (cycleDay < (cycleLength - 4)) return 'Luteal';
    return 'PMS';
  }, [cycleDay, periodDuration, cycleLength]);

  // Calendar logic
  const monthDays = eachDayOfInterval({ start: startOfMonth(currentMonth), end: endOfMonth(currentMonth) });
  const firstDayOfWeek = startOfMonth(currentMonth).getDay();

  const getDayType = (date) => {
    // 1. Is it a logged period day?
    if (periodDays.some(d => isSameDay(d, date))) return 'period';

    // 2. Is it predicted next period?
    const daysDiff = differenceInDays(date, nextPeriodDate);
    if (daysDiff >= 0 && daysDiff < periodDuration) return 'predicted-period';

    // 3. Is it ovulation?
    if (isSameDay(date, ovulationDay)) return 'ovulation';

    // 4. Is it fertile window?
    if (date >= fertileStart && date <= fertileEnd) return 'fertile';

    // 5. Is it PMS?
    if (date >= pmsStart && date < nextPeriodDate) return 'pms';

    // 6. Normal
    return 'normal';
  };

  const getDayLabel = (type) => {
    switch (type) {
      case 'period': return language === 'hi' ? 'पीरियड दिन 🩸' : language === 'kn' ? 'ಋತುಚಕ್ರ ದಿನ 🩸' : 'Logged Period';
      case 'predicted-period': return language === 'hi' ? 'ಭವಿಷ್ಯಾವಾಣಿ ಪಿರಿಯಡ್ 🌸' : language === 'kn' ? 'ಊಹಿಸಿದ ಋತುಚಕ್ರ 🌸' : 'Predicted Period';
      case 'ovulation': return language === 'hi' ? 'ओव्यूलेशन (अंडोत्सर्ग) ⭐' : language === 'kn' ? 'ಅಂಡೋತ್ಪತ್ತಿ ದಿನ ⭐' : 'Ovulation Day';
      case 'fertile': return language === 'hi' ? 'फर्टाइल विंडो ✨' : language === 'kn' ? 'ಫಲವತ್ತಾದ ದಿನಗಳು ✨' : 'Fertile Window';
      case 'pms': return language === 'hi' ? 'PMS चरण 🍂' : language === 'kn' ? 'PMS ಹಂತ 🍂' : 'PMS Phase';
      default: return 'Normal';
    }
  };

  // Sync to Backend
  const syncPeriodToBackend = async (date, isLogged) => {
    const user = JSON.parse(localStorage.getItem('sakhi-user') || '{}');
    const token = localStorage.getItem('sakhi-token');
    if (!user.id) return;

    try {
      await fetch('http://localhost:5000/api/period', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          userId: user.id,
          startDate: format(date, 'yyyy-MM-dd'),
          endDate: format(date, 'yyyy-MM-dd'),
          mood: logForm.mood,
          pain: logForm.pain,
          symptoms: logForm.symptoms,
          notes: logForm.notes,
          isAdd: isLogged
        })
      });
    } catch (e) {
      console.log('Saving locally in offline mode');
    }
  };

  const togglePeriodDay = (date) => {
    const idx = periodDays.findIndex(d => isSameDay(d, date));
    let newDays;
    if (idx >= 0) {
      newDays = periodDays.filter((_, i) => i !== idx);
      toast.success(language === 'hi' ? 'पीरियड हटाया गया!' : language === 'kn' ? 'ಋತುಚಕ್ರ ದಿನವನ್ನು ತೆಗೆದುಹಾಕಲಾಗಿದೆ!' : 'Period day removed!');
    } else {
      newDays = [...periodDays, date];
      toast.success(language === 'hi' ? 'पीरियड लॉग किया गया! 🩸' : language === 'kn' ? 'ಋತುಚಕ್ರ ದಿನವನ್ನು ಸೇರಿಸಲಾಗಿದೆ! 🩸' : 'Period day logged! 🩸');
    }
    setPeriodDays(newDays);
    localStorage.setItem('sakhi-period-days', JSON.stringify(newDays));
    syncPeriodToBackend(date, idx < 0);
  };

  const saveLog = () => {
    const dateKey = format(selectedDate, 'yyyy-MM-dd');
    const newLogs = { ...logs, [dateKey]: { ...logForm, date: dateKey } };
    setLogs(newLogs);
    localStorage.setItem('sakhi-logs', JSON.stringify(newLogs));
    setShowLogForm(false);
    toast.success(language === 'hi' ? 'लॉग सेव किया गया! 🌸' : language === 'kn' ? 'ಡೈಲಿ ಲಾಗ್ ಉಳಿಸಲಾಗಿದೆ! 🌸' : 'Log saved! 🌸');
    syncPeriodToBackend(selectedDate, true);
  };

  const toggleSymptom = (sym) => {
    setLogForm(prev => ({
      ...prev,
      symptoms: prev.symptoms.includes(sym) ? prev.symptoms.filter(s => s !== sym) : [...prev.symptoms, sym]
    }));
  };

  const selectedLog = logs[format(selectedDate, 'yyyy-MM-dd')];

  // Dynamic advice system based on phase
  const phaseInsights = useMemo(() => {
    const dictionary = {
      en: {
        Menstrual: {
          title: 'Menstrual Phase 🩸',
          desc: 'Your hormones are at their lowest. You may experience cramps, fatigue, and low physical energy.',
          hydration: 'Drink 2.5–3L water. Drink warm ginger or chamomile teas to soothe uterine cramps.',
          nutrition: 'Eat iron-rich foods (spinach, lentils, beans, beetroot, jaggery) to replenish blood loss. Vitamin C aids absorption.',
          exercise: 'Focus on light stretching, slow walking, and deep breathing. Avoid heavy gym workouts.',
          mood: 'Prioritize rest and boundary setting. It is totally okay to feel slow and sleep longer.'
        },
        Follicular: {
          title: 'Follicular Phase 🌱',
          desc: 'Estrogen and FSH levels rise, generating a boost in mental focus, clarity, and stamina.',
          hydration: 'Maintain steady hydration. Fruit-infused waters (cucumber/lemon) support detoxification.',
          nutrition: 'Incorporate fresh foods, sprouts, complex carbs, and high-quality protein to support ovarian follicle maturation.',
          exercise: 'Brilliant time for active gym workouts, jogging, high intensity intervals, or dancing.',
          mood: 'Your brain is highly analytical and social! Perfect phase to study, plan projects, or socialise.'
        },
        Ovulation: {
          title: 'Ovulation Phase 🌟',
          desc: 'Estrogen peaks, releasing an egg. Your body temperature rises slightly, and physical strength peaks.',
          hydration: 'Super important to hydrate fully before and after physically taxing exercises.',
          nutrition: 'Support hormone clearance in the liver with fiber, broccoli, almonds, whole grains, and citrus fruits.',
          exercise: 'You are at your peak strength! Ideal for personal best lifts, strenuous cardio, or running.',
          mood: 'Highest confidence and communication levels. You will feel highly outgoing, attractive, and vocal.'
        },
        Luteal: {
          title: 'Luteal Phase 🍂',
          desc: 'Progesterone climbs, slowing digestions and turning physical energy inwards.',
          hydration: 'Drink plenty of water and warm soups to reduce fluid retention and puffiness.',
          nutrition: 'Magnesium-rich foods (bananas, pumpkin seeds, walnuts, dark chocolate) help curb sugar cravings.',
          exercise: 'Shift down to moderate exercises like brisk walking, yoga flows, swimming, or pilates.',
          mood: 'You might feel more reflective or introspective. Prioritize quiet environments and solo work.'
        },
        PMS: {
          title: 'PMS Phase ⛈️',
          desc: 'Estrogen falls sharply, which can trigger bloating, headaches, cramps, and sudden mood swings.',
          hydration: 'Drink warm water and eliminate sodium to curb bloating. Dandelion tea helps flush fluids.',
          nutrition: 'Focus on warm, cooked oats, sweet potatoes, and low glycemic carbs to keep blood sugar stable. Avoid caffeine.',
          exercise: 'Gentle stretches, light walks, or Pranayama (breathing) to ease cramps and reduce cortisol.',
          mood: 'Allow yourself to experience emotions without judgment. Ground yourself with deep breaths or warm baths.'
        }
      },
      hi: {
        Menstrual: {
          title: 'मासिक धर्म चरण 🩸',
          desc: 'आपके हार्मोन सबसे निचले स्तर पर हैं। आपको पेट में ऐंठन, थकान और कम ऊर्जा महसूस हो सकती है।',
          hydration: 'कम से कम २.५-३ लीटर पानी पिएं। पेट की ऐंठन को कम करने के लिए गर्म अदरक या कैमोमाइल चाय का सेवन करें।',
          nutrition: 'आयरन से भरपूर खाद्य पदार्थ (पालक, दाल, चुकंदर, गुड़) खाएं। विटामिन सी युक्त फल आयरन को सोखने में मदद करते हैं।',
          exercise: 'हल्की स्ट्रेचिंग, धीमी सैर और गहरी सांस लेने के व्यायाम करें। भारी व्यायाम से बचें।',
          mood: 'आराम को प्राथमिकता दें। इस समय सुस्त महसूस करना और अधिक सोना पूरी तरह से सामान्य है।'
        },
        Follicular: {
          title: 'फॉलिक्यूलर चरण 🌱',
          desc: 'एस्ट्रोजन का स्तर बढ़ रहा है, जिससे मानसिक ध्यान, ऊर्जा और शारीरिक सहनशक्ति में सुधार होता है।',
          hydration: 'नियमित पानी पिएं। खीरे और नींबू का पानी शरीर की अशुद्धियों को साफ करने में मदद करता है।',
          nutrition: 'अंकुरित अनाज, ताजे फल, दालें और प्रोटीन युक्त आहार लें जो शरीर के लिए लाभदायक हैं।',
          exercise: 'दौड़ने, जिम जाने, नृत्य करने या सक्रिय योग अभ्यास करने का यह सबसे अच्छा समय है।',
          mood: 'आपका दिमाग सक्रिय और सामाजिक है। नए काम शुरू करने या पढ़ाई के लिए यह समय बहुत अनुकूल है।'
        },
        Ovulation: {
          title: 'ओव्यूलेशन चरण 🌟',
          desc: 'एस्ट्रोजन अपने चरम पर है, अंडा निकलता है। शारीरिक शक्ति और आत्मविश्वास अपने उच्चतम स्तर पर होते हैं।',
          hydration: 'शारीरिक व्यायाम के दौरान और बाद में भरपूर पानी पिएं।',
          nutrition: 'फाइबर युक्त हरी सब्जियां, नींबू, संतरे और बादाम खाएं जो हार्मोन को संतुलित रखने में मदद करते हैं।',
          exercise: 'आपकी शारीरिक क्षमता चरम पर है। कार्डियो, रनिंग या स्ट्रेंथ ट्रेनिंग के लिए यह सबसे बेहतरीन दिन है।',
          mood: 'आत्मविश्वास और संवाद क्षमता चरम पर है। आप अधिक सामाजिक और मुखर महसूस करेंगी।'
        },
        Luteal: {
          title: 'ल्यूटियल चरण 🍂',
          desc: 'प्रोजेस्टेरोन हार्मोन बढ़ता है, जिससे पाचन धीमा होता है और शरीर आराम की ओर बढ़ता है।',
          hydration: 'गर्म सूप और गुनगुना पानी पिएं ताकि शरीर में पानी जमा (bloating) न हो।',
          nutrition: 'मैग्नीशियम से भरपूर चीजें खाएं (केला, कद्दू के बीज, अखरोट, डार्क चॉकलेट) जिससे मीठे की क्रेविंग कम हो।',
          exercise: 'मध्यम स्तर का व्यायाम करें जैसे तेज चलना, तैराकी या पिलेट्स। शरीर को अधिक न थकाएं।',
          mood: 'आप खुद में रहना पसंद कर सकती हैं। शांत वातावरण और रचनात्मक कार्यों के लिए समय निकालें।'
        },
        PMS: {
          title: 'PMS चरण ⛈️',
          desc: 'एस्ट्रोजन तेजी से गिरता है, जिससे शरीर में भारीपन, सिरदर्द, ऐंठन और चिड़चिड़ापन हो सकता है।',
          hydration: 'गुनगुना पानी पिएं, नमक कम खाएं। सौंफ़ या जीरे का पानी गैस और सूजन को कम करने में मदद करता है।',
          nutrition: 'पके हुए ओट्स, शकरकंद और खिचड़ी खाएं। चाय, कॉफी और चीनी से परहेज करें जो एंग्जायटी बढ़ाती हैं।',
          exercise: 'हल्की स्ट्रेचिंग, प्राणायाम और ध्यान करें ताकि मन शांत रहे और ऐंठन से राहत मिले।',
          mood: 'भावुक होना सामान्य है। गहरी सांसें लें, गर्म पानी से स्नान करें और पूरी नींद लें।'
        }
      },
      kn: {
        Menstrual: {
          title: 'ಋತುಚಕ್ರ ಹಂತ 🩸',
          desc: 'ಹಾರ್ಮೋನುಗಳು ಅತ್ಯಂತ ಕಡಿಮೆ ಮಟ್ಟದಲ್ಲಿರುತ್ತವೆ. ಹೊಟ್ಟೆ ನೋವು, ಆಯಾಸ ಮತ್ತು ಕಡಿಮೆ ಶಕ್ತಿ ಇರುತ್ತದೆ.',
          hydration: 'ಕನಿಷ್ಠ 2.5-3 ಲೀಟರ್ ನೀರು ಕುಡಿಯಿರಿ. ಬಿಸಿ ಶುಂಠಿ ಟೀ ಕುಡಿಯುವುದರಿಂದ ಹೊಟ್ಟೆ ನೋವು ನಿವಾರಣೆಯಾಗುತ್ತದೆ.',
          nutrition: 'ಕಬ್ಬಿಣಾಂಶ ಹೆಚ್ಚಿರುವ ಆಹಾರ ಸೇವಿಸಿ (ಪಾಲಕ್, ಬೇಳೆಕಾಳುಗಳು, ಬೀಟ್ರೂಟ್, ಬೆಲ್ಲ). ವಿಟಮಿನ್ ಸಿ ಹಣ್ಣುಗಳು ಸಹಾಯ ಮಾಡುತ್ತವೆ.',
          exercise: 'ಹಗುರವಾದ ಯೋಗಾಸನಗಳನ್ನು ಮಾಡಿ. ಹೆಚ್ಚು ದಣಿಯುವ ವ್ಯಾಯಾಮ ಮಾಡಬೇಡಿ.',
          mood: 'ವಿಶ್ರಾಂತಿಗೆ ಆದ್ಯತೆ ನೀಡಿ. ಹೆಚ್ಚು ನಿದ್ರೆ ಮಾಡುವುದು ಈ ಹಂತದಲ್ಲಿ ಸಾಮಾನ್ಯ ಮತ್ತು ಅವಶ್ಯಕ.'
        },
        Follicular: {
          title: 'ಫೋಲಿಕ್ಯುಲರ್ ಹಂತ 🌱',
          desc: 'ಹಾರ್ಮೋನುಗಳು ಹೆಚ್ಚಾಗುತ್ತಿದ್ದು, ಉತ್ಸಾಹ, ಏಕಾಗ್ರತೆ ಮತ್ತು ದೈಹಿಕ ಶಕ್ತಿ ಹೆಚ್ಚಾಗುತ್ತದೆ.',
          hydration: 'ಸಾಕಷ್ಟು ನೀರು ಕುಡಿಯಿರಿ. ಹಣ್ಣುಗಳ ರಸ ಅಥವಾ ಲಿಂಬು ನೀರು ಶಕ್ತಿಯನ್ನು ನೀಡುತ್ತದೆ.',
          nutrition: 'ಮೊಳಕೆ ಬಂದ ಕಾಳುಗಳು, ತಾಜಾ ಹಣ್ಣುಗಳು, ಬೇಳೆಗಳನ್ನು ಹೆಚ್ಚಾಗಿ ತಿನ್ನಿರಿ.',
          exercise: 'ಜಾಗಿಂಗ್, ಜಿಮ್ ವ್ಯಾಯಾಮ ಅಥವಾ ಓಟಕ್ಕೆ ಇದು ಅತ್ಯುತ್ತಮ ಸಮಯ.',
          mood: 'ಬುದ್ಧಿಶಕ್ತಿ ತೀಕ್ಷ್ಣವಾಗಿರುತ್ತದೆ. ಹೊಸ ವಿಷಯಗಳನ್ನು ಕಲಿಯಲು ಮತ್ತು ಅಧ್ಯಯನಕ್ಕೆ ಉತ್ತಮ ಸಮಯ.'
        },
        Ovulation: {
          title: 'ಅಂಡೋತ್ಪತ್ತಿ ಹಂತ 🌟',
          desc: 'ಅಂಡೋತ್ಪತ್ತಿ ದಿನ. ದೈಹಿಕ ಶಕ್ತಿ ಮತ್ತು ಆತ್ಮವಿಶ್ವಾಸ ಅತ್ಯುನ್ನತ ಮಟ್ಟದಲ್ಲಿರುತ್ತದೆ.',
          hydration: 'ವ್ಯಾಯಾಮದ ಸಮಯದಲ್ಲಿ ಸಾಕಷ್ಟು ನೀರು ಕುಡಿಯಲು ಮರೆಯಬೇಡಿ.',
          nutrition: 'ಹಸಿರು ತರಕಾರಿಗಳು, ಬಾದಾಮಿ ಮತ್ತು ಹಣ್ಣುಗಳನ್ನು ಸೇವಿಸಿ.',
          exercise: 'ದೈಹಿಕ ಶಕ್ತಿ ಹೆಚ್ಚಿರುತ್ತದೆ. ಕಠಿಣ ವ್ಯಾಯಾಮ ಅಥವಾ ಓಟಕ್ಕೆ ಇದು ಸೂಕ್ತ ದಿನ.',
          mood: 'ಆತ್ಮವಿಶ್ವಾಸ ಹೆಚ್ಚಿರುತ್ತದೆ. ಸಮಾಜದಲ್ಲಿ ಎಲ್ಲರೊಂದಿಗೆ ಬೆರೆಯಲು ಉತ್ತಮ ಮೂಡ್ ಇರುತ್ತದೆ.'
        },
        Luteal: {
          title: 'ಲ್ಯೂಟಿಯಲ್ ಹಂತ 🍂',
          desc: 'ದೇಹವು ವಿಶ್ರಾಂತಿಯ ಹಂತಕ್ಕೆ ಸಾಗುತ್ತದೆ. ಜೀರ್ಣಕ್ರಿಯೆ ನಿಧಾನವಾಗುತ್ತದೆ.',
          hydration: 'ಬಿಸಿ ನೀರು ಅಥವಾ ಬಿಸಿ ಸೂಪ್ ಸೇವಿಸುವುದರಿಂದ ಹೊಟ್ಟೆಯುಬ್ಬರ ಕಡಿಮೆಯಾಗುತ್ತದೆ.',
          nutrition: 'ಮ್ಯಾಗ್ನೀಷಿಯಂ ಸಮೃದ್ಧ ಆಹಾರಗಳನ್ನು ತಿನ್ನಿ (ಬಾಳೆಹಣ್ಣು, ಕಡಲೆಕಾಯಿ, ಬಾದಾಮಿ, ಕಪ್ಪು ಚಾಕೊಲೇಟ್).',
          exercise: 'ವೇಗವಾಗಿ ನಡೆಯುವುದು, ಯೋಗ ಅಥವಾ ಹಗುರವಾದ ಈಜು ಸೂಕ್ತ.',
          mood: 'ಏಕಾಂತ ಬಯಸುತ್ತೀರಿ. ಒಂಟಿಯಾಗಿ ಚಿತ್ರಕಲೆ, ಬರೆಯುವುದು ಅಥವಾ ಸೃಜನಶೀಲ ಕೆಲಸ ಮಾಡಲು ಉತ್ತಮ ಸಮಯ.'
        },
        PMS: {
          title: 'PMS ಹಂತ ⛈️',
          desc: 'ಹಾರ್ಮೋನ್ ಕುಸಿತದಿಂದಾಗಿ ಕೋಪ, ಹೊಟ್ಟೆಯುಬ್ಬರ, ತಲೆನೋವು ಕಾಣಿಸಿಕೊಳ್ಳಬಹುದು.',
          hydration: 'ಸಾಕಷ್ಟು ನೀರು ಕುಡಿಯಿರಿ, ಉಪ್ಪಿನ ಪ್ರಮಾಣ ಕಡಿಮೆ ಮಾಡಿ.',
          nutrition: 'ಬಿಸಿ ಓಟ್ಸ್, ಗೆಣಸು ಅಥವಾ ಬಿಸಿ ಅಡುಗೆ ಸೇವಿಸಿ. ಕಾಫಿ ಮತ್ತು ಚಹಾವನ್ನು ಕಡಿಮೆ ಮಾಡಿ.',
          exercise: 'ಪ್ರಾಣಾಯಾಮ ಮತ್ತು ಧ್ಯಾನ ಮಾಡುವುದರಿಂದ ಮನಸ್ಸು ಶಾಂತವಾಗುತ್ತದೆ ಮತ್ತು ಹೊಟ್ಟೆನೋವು ಕಡಿಮೆಯಾಗುತ್ತದೆ.',
          mood: 'ಕೋಪ ಅಥವಾ ದುಃಖ ಸಹಜ. ಆಳವಾದ ಉಸಿರಾಟ ಮಾಡಿ, ವಿಶ್ರಾಂತಿ ಪಡೆದುಕೊಳ್ಳಿ.'
        }
      }
    };

    const activeLang = dictionary[language] ? language : 'en';
    return dictionary[activeLang][activePhase] || dictionary[activeLang]['Menstrual'];
  }, [activePhase, language]);

  return (
    <div style={{ minHeight: '100vh', paddingBottom: 90, background: 'linear-gradient(160deg, #fff0f6 0%, #fce7f3 50%, #ede9fe 100%)' }}>
      {/* Header */}
      <div style={{ padding: '20px 24px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 900, color: '#4c1d95' }}>📅 {t('periodTracker')}</h1>
          <p style={{ color: '#9d174d', fontSize: 13, marginTop: 2, fontWeight: 600 }}>🌸 Predictive Healthcare Companion</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button
            onClick={() => setShowSettings(p => !p)}
            style={{
              background: 'rgba(255,255,255,0.7)',
              border: '1px solid rgba(236,72,153,0.25)',
              borderRadius: 12,
              width: 38,
              height: 38,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#4c1d95',
              cursor: 'pointer'
            }}
          >
            <Settings size={18} />
          </button>
          <button
            onClick={() => { setSelectedDate(today); setShowLogForm(true); }}
            className="btn-primary"
            style={{ padding: '8px 16px', fontSize: 13, display: 'flex', alignItems: 'center', gap: 6 }}
          >
            <Plus size={16} /> Log Today
          </button>
        </div>
      </div>

      <div style={{ padding: '0 24px' }}>
        {/* Settings Panel */}
        <AnimatePresence>
          {showSettings && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="glass-card"
              style={{ padding: 20, marginBottom: 20, border: '1px solid rgba(236,72,153,0.3)', overflow: 'hidden' }}
            >
              <h3 style={{ fontSize: 15, fontWeight: 800, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8, color: '#4c1d95' }}>
                ⚙️ {language === 'hi' ? 'चक्र सेटिंग्स' : language === 'kn' ? 'ಋತುಚಕ್ರ ಸಂಯೋಜನೆಗಳು' : 'Cycle Settings'}
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
                <div>
                  <label style={{ fontSize: 12, color: '#9d174d', display: 'block', marginBottom: 6, fontWeight: 600 }}>
                    Avg Cycle (days)
                  </label>
                  <input
                    type="number"
                    min={15}
                    max={45}
                    value={userCycleLength}
                    onChange={e => setUserCycleLength(Number(e.target.value))}
                    className="input-field"
                    style={{ padding: '8px 12px', fontSize: 14 }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: 12, color: '#9d174d', display: 'block', marginBottom: 6, fontWeight: 600 }}>
                    Avg Period (days)
                  </label>
                  <input
                    type="number"
                    min={2}
                    max={12}
                    value={userPeriodDuration}
                    onChange={e => setUserPeriodDuration(Number(e.target.value))}
                    className="input-field"
                    style={{ padding: '8px 12px', fontSize: 14 }}
                  />
                </div>
              </div>
              <button
                onClick={saveSettings}
                className="btn-primary"
                style={{ width: '100%', padding: '10px', fontSize: 13, fontWeight: 700 }}
              >
                Save Preferences
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Dynamic Irregular Alert */}
        {isIrregular && (
          <div
            className="glass-card"
            style={{
              padding: '12px 16px',
              marginBottom: 16,
              background: 'rgba(245,158,11,0.08)',
              border: '1px solid rgba(245,158,11,0.25)',
              borderRadius: 14,
              display: 'flex',
              gap: 12,
              alignItems: 'center'
            }}
          >
            <AlertTriangle size={24} style={{ color: '#f59e0b', flexShrink: 0 }} />
            <div style={{ fontSize: 12, lineHeight: 1.5, color: '#b45309' }}>
              <strong>
                {language === 'hi' ? 'अनियमित चक्र पैटर्न पाया गया' : language === 'kn' ? 'ಅನಿಯಮಿತ ಋತುಚಕ್ರ ಗುರುತಿಸಲಾಗಿದೆ' : 'Irregular Cycle Pattern Detected'}
              </strong>
              <p style={{ color: '#9d174d', marginTop: 2, fontWeight: 500 }}>
                {language === 'hi' ? 'आपकी मासिक अवधि में ७ दिनों से अधिक का अंतर पाया गया है। चिकित्सक से परामर्श लें।' : language === 'kn' ? 'ಋತುಚಕ್ರದ ಅವಧಿಯಲ್ಲಿ ವ್ಯತ್ಯಾಸವಿದೆ. ವೈದ್ಯರನ್ನು ಸಂಪರ್ಕಿಸಲು ಸೂಚಿಸಲಾಗುತ್ತದೆ.' : 'Calculated cycle gaps vary by more than 7 days. Tracking regularly is recommended, consult a healthcare provider if it persists.'}
              </p>
            </div>
          </div>
        )}

        {/* Predictions Stats Summary Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10, marginBottom: 20 }}>
          {[
            {
              label: t('nextPeriod'),
              value: format(nextPeriodDate, 'dd MMM'),
              sub: daysUntilNext >= 0 ? `${daysUntilNext}d away` : 'Overdue',
              icon: '🩸',
              color: '#f43f5e'
            },
            {
              label: language === 'hi' ? 'सक्रिय चरण' : language === 'kn' ? 'ಪ್ರಸ್ತುತ ಹಂತ' : 'Current Phase',
              value: activePhase,
              sub: `Day ${cycleDay} of ${cycleLength}`,
              icon: '🔄',
              color: '#a855f7'
            },
            {
              label: 'Ovulation Day',
              value: format(ovulationDay, 'dd MMM'),
              sub: isSameDay(today, ovulationDay) ? 'Today! ⭐' : `${differenceInDays(ovulationDay, today)}d away`,
              icon: '🌟',
              color: '#f59e0b'
            },
          ].map(card => (
            <div key={card.label} className="glass-card" style={{ padding: '12px 10px', textAlign: 'center', border: `1px solid ${card.color}25` }}>
              <div style={{ fontSize: 18, marginBottom: 4 }}>{card.icon}</div>
              <div style={{ fontSize: 13, fontWeight: 800, color: card.color, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{card.value}</div>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#1e1b4b', marginTop: 2 }}>{card.sub}</div>
              <div style={{ fontSize: 9, color: '#9d174d', marginTop: 2, textTransform: 'uppercase', letterSpacing: 0.5, fontWeight: 600 }}>{card.label}</div>
            </div>
          ))}
        </div>

        {/* Visual Calendar */}
        <div className="glass-card" style={{ padding: 20, marginBottom: 20 }}>
          {/* Month Navigation */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <button onClick={() => setCurrentMonth(subMonths(currentMonth, 1))} style={{ background: 'rgba(255,255,255,0.7)', border: '1px solid rgba(236,72,153,0.15)', borderRadius: '50%', width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#4c1d95', cursor: 'pointer' }}>
              <ChevronLeft size={18} />
            </button>
            <span style={{ fontWeight: 800, fontSize: 16, color: '#4c1d95' }}>{format(currentMonth, 'MMMM yyyy')}</span>
            <button onClick={() => setCurrentMonth(addMonths(currentMonth, 1))} style={{ background: 'rgba(255,255,255,0.7)', border: '1px solid rgba(236,72,153,0.15)', borderRadius: '50%', width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#4c1d95', cursor: 'pointer' }}>
              <ChevronRight size={18} />
            </button>
          </div>

          {/* Weekday headers */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 4, marginBottom: 8 }}>
            {['S','M','T','W','T','F','S'].map((d, i) => (
              <div key={i} style={{ textAlign: 'center', fontSize: 11, color: '#9d174d', fontWeight: 700 }}>{d}</div>
            ))}
          </div>

          {/* Days grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 4 }}>
            {Array.from({ length: firstDayOfWeek }).map((_, i) => <div key={`empty-${i}`} />)}
            {monthDays.map(day => {
              const type = getDayType(day);
              const isToday = isSameDay(day, today);
              const isSelected = isSameDay(day, selectedDate);
              const hasLog = logs[format(day, 'yyyy-MM-dd')];

              // Color mappings based on dynamic cycle phases
              let background = 'transparent';
              let border = '2px solid transparent';
              let color = '#1e1b4b';
              
              if (type === 'period') {
                background = 'linear-gradient(135deg,#f43f5e,#ec4899)';
                color = 'white';
              } else if (type === 'predicted-period') {
                background = 'rgba(244,63,94,0.08)';
                border = '2px dashed #f43f5e';
                color = '#f43f5e';
              } else if (type === 'ovulation') {
                background = 'rgba(245,158,11,0.22)';
                border = '1px solid #f59e0b';
                color = '#b45309';
              } else if (type === 'fertile') {
                background = 'rgba(168,85,247,0.15)';
                border = '1px solid rgba(168,85,247,0.25)';
                color = '#7c3aed';
              } else if (type === 'pms') {
                background = 'rgba(236,72,153,0.08)';
                border = '1px dotted #ec4899';
                color = '#db2777';
              } else if (type === 'follicular') {
                background = 'rgba(59,130,246,0.04)';
              }

              if (isSelected) {
                border = '2px solid #4c1d95';
              } else if (isToday) {
                border = '2px solid rgba(76,29,149,0.5)';
              }

              return (
                <motion.button
                  key={day.toISOString()}
                  whileTap={{ scale: 0.85 }}
                  onClick={() => { setSelectedDate(day); togglePeriodDay(day); }}
                  className="period-day"
                  style={{
                    margin: '0 auto',
                    background,
                    border,
                    color,
                    position: 'relative',
                  }}
                >
                  {day.getDate()}
                  {hasLog && <div style={{ position: 'absolute', bottom: 2, width: 4, height: 4, borderRadius: '50%', background: '#10b981' }} />}
                </motion.button>
              );
            })}
          </div>

          {/* Color-Coded Legends */}
          <div style={{ display: 'flex', gap: '10px 14px', marginTop: 18, flexWrap: 'wrap', borderTop: '1px solid rgba(236,72,153,0.1)', paddingTop: 14 }}>
            {[
              { label: language === 'hi' ? 'लॉग किया गया' : language === 'kn' ? 'ದಾಖಲಿಸಲಾಗಿದೆ' : 'Logged Period', bg: 'linear-gradient(135deg,#f43f5e,#ec4899)', border: 'none' },
              { label: language === 'hi' ? 'भविष्यवाणी' : language === 'kn' ? 'ಊಹಿಸಲಾಗಿದೆ' : 'Predicted Period', bg: 'rgba(244,63,94,0.08)', border: '2px dashed #f43f5e' },
              { label: 'Ovulation', bg: 'rgba(245,158,11,0.22)', border: '1px solid #f59e0b' },
              { label: 'Fertile Window', bg: 'rgba(168,85,247,0.15)', border: '1px solid rgba(168,85,247,0.25)' },
              { label: 'PMS', bg: 'rgba(236,72,153,0.08)', border: '1px dotted #ec4899' },
            ].map(l => (
              <div key={l.label} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 10, color: '#1e1b4b', fontWeight: 600 }}>
                <div style={{ width: 14, height: 14, borderRadius: 4, background: l.bg, border: l.border, flexShrink: 0 }} />
                <span>{l.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Selected Day Logs Panel */}
        <div className="glass-card" style={{ padding: 20, marginBottom: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <div>
              <h3 style={{ fontSize: 14, fontWeight: 800, color: '#4c1d95' }}>{format(selectedDate, 'EEEE, dd MMMM')}</h3>
              <span style={{ fontSize: 11, color: '#f43f5e', fontWeight: 700, display: 'block', marginTop: 2 }}>
                {getDayLabel(getDayType(selectedDate))}
              </span>
            </div>
            <button
              onClick={() => setShowLogForm(true)}
              style={{ background: 'rgba(244,63,94,0.1)', border: '1px solid rgba(244,63,94,0.25)', borderRadius: 10, padding: '6px 12px', color: '#f43f5e', fontSize: 12, cursor: 'pointer', fontWeight: 700 }}
            >
              + Log Symptoms
            </button>
          </div>
          {selectedLog ? (
            <div>
              <div style={{ display: 'flex', gap: 20, marginBottom: 10 }}>
                <div><span style={{ fontSize: 24 }}>{selectedLog.mood}</span> <span style={{ fontSize: 12, color: '#9d174d', marginLeft: 4, fontWeight: 500 }}>Mood</span></div>
                <div>
                  <span style={{ fontSize: 18, fontWeight: 700, color: '#f43f5e' }}>{selectedLog.pain}/10</span>
                  <span style={{ fontSize: 12, color: '#9d174d', marginLeft: 4, fontWeight: 500 }}>Pain Level</span>
                </div>
              </div>
              {selectedLog.symptoms.length > 0 && (
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
                  {selectedLog.symptoms.map(s => (
                    <span key={s} style={{ padding: '3px 10px', background: 'rgba(244,63,94,0.1)', borderRadius: 12, fontSize: 11, color: '#ec4899', fontWeight: 700 }}>{s}</span>
                  ))}
                </div>
              )}
              {selectedLog.notes && <p style={{ color: '#1e1b4b', fontSize: 13, background: 'rgba(255,255,255,0.4)', padding: 10, borderRadius: 8, borderLeft: '3px solid #f43f5e', fontWeight: 500 }}>{selectedLog.notes}</p>}
            </div>
          ) : (
            <p style={{ color: '#9d174d', fontSize: 12, fontWeight: 500 }}>
              {language === 'hi' ? 'इस दिन कोई लॉग नहीं है। लक्षण या मूड जोड़ने के लिए बटन दबाएं।' : language === 'kn' ? 'ಈ ದಿನ ಯಾವುದೇ ಲಾಗ್ ದಾಖಲಾಗಿಲ್ಲ. ಲಾಗ್ ಮಾಡಲು ಕ್ಲಿಕ್ ಮಾಡಿ.' : 'No symptom logs recorded for this date. Tap "+ Log Symptoms" to record how you are feeling.'}
            </p>
          )}
        </div>

        {/* High-Fidelity Phase-Specific Health Insights */}
        <div className="glass-card" style={{ padding: 20, background: 'rgba(168,85,247,0.05)', border: '1px solid rgba(168,85,247,0.2)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: 'rgba(168,85,247,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>💡</div>
            <div>
              <div style={{ fontWeight: 800, fontSize: 14, color: '#7c3aed' }}>{phaseInsights.title}</div>
              <div style={{ fontSize: 11, color: '#9d174d', fontWeight: 600 }}>Entitled Health Recommendations</div>
            </div>
          </div>
          <p style={{ fontSize: 13, color: '#1e1b4b', lineHeight: 1.6, marginBottom: 12, fontWeight: 500 }}>{phaseInsights.desc}</p>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, borderTop: '1px solid rgba(236,72,153,0.1)', paddingTop: 12 }}>
            <div style={{ fontSize: 12 }}><span style={{ color: '#0891b2', fontWeight: 800 }}>💧 Hydration:</span> <span style={{ color: '#1e1b4b', fontWeight: 500 }}>{phaseInsights.hydration}</span></div>
            <div style={{ fontSize: 12 }}><span style={{ color: '#16a34a', fontWeight: 800 }}>🌾 Nutrition:</span> <span style={{ color: '#1e1b4b', fontWeight: 500 }}>{phaseInsights.nutrition}</span></div>
            <div style={{ fontSize: 12 }}><span style={{ color: '#db2777', fontWeight: 800 }}>🏃‍♀️ Exercise:</span> <span style={{ color: '#1e1b4b', fontWeight: 500 }}>{phaseInsights.exercise}</span></div>
            <div style={{ fontSize: 12 }}><span style={{ color: '#dc2626', fontWeight: 800 }}>🧠 Emotional Well-being:</span> <span style={{ color: '#1e1b4b', fontWeight: 500 }}>{phaseInsights.mood}</span></div>
          </div>
        </div>
      </div>

      {/* Log Form Modal */}
      <AnimatePresence>
        {showLogForm && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ position: 'fixed', inset: 0, background: 'rgba(76,29,149,0.3)', zIndex: 200, display: 'flex', alignItems: 'flex-end' }}
            onClick={(e) => e.target === e.currentTarget && setShowLogForm(false)}
          >
            <motion.div
              initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', damping: 25 }}
              style={{ width: '100%', background: 'linear-gradient(to top,#fff0f6,#fce7f3)', borderRadius: '24px 24px 0 0', padding: 28, maxHeight: '85vh', overflowY: 'auto', borderTop: '1px solid rgba(236,72,153,0.3)', color: '#1e1b4b' }}
            >
              <div style={{ width: 40, height: 4, borderRadius: 2, background: 'rgba(236,72,153,0.3)', margin: '0 auto 20px' }} />
              <h3 style={{ fontSize: 16, fontWeight: 800, marginBottom: 20, color: '#4c1d95' }}>📝 Log Details: {format(selectedDate, 'dd MMMM yyyy')}</h3>

              {/* Mood */}
              <div style={{ marginBottom: 20 }}>
                <label style={{ fontSize: 13, color: '#9d174d', marginBottom: 10, display: 'block', fontWeight: 600 }}>{t('moodToday')}</label>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  {moods.map(m => (
                    <button key={m} onClick={() => setLogForm(p => ({ ...p, mood: m }))} style={{ fontSize: 28, background: logForm.mood === m ? 'rgba(244,63,94,0.15)' : 'transparent', border: `2px solid ${logForm.mood === m ? '#f43f5e' : 'transparent'}`, borderRadius: 12, padding: 6, cursor: 'pointer', transition: 'all 0.2s' }}>{m}</button>
                  ))}
                </div>
              </div>

              {/* Pain */}
              <div style={{ marginBottom: 20 }}>
                <label style={{ fontSize: 13, color: '#9d174d', marginBottom: 10, display: 'block', fontWeight: 600 }}>{t('painLevel')}: <strong style={{ color: '#f43f5e' }}>{logForm.pain}/10</strong></label>
                <input type="range" min={0} max={10} value={logForm.pain} onChange={e => setLogForm(p => ({ ...p, pain: Number(e.target.value) }))} style={{ width: '100%', accentColor: '#f43f5e' }} />
              </div>

              {/* Symptoms */}
              <div style={{ marginBottom: 20 }}>
                <label style={{ fontSize: 13, color: '#9d174d', marginBottom: 10, display: 'block', fontWeight: 600 }}>{t('symptoms')}</label>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {symptoms.map(s => (
                    <button key={s} onClick={() => toggleSymptom(s)} style={{ padding: '6px 14px', borderRadius: 20, border: `1px solid ${logForm.symptoms.includes(s) ? '#f43f5e' : 'rgba(236,72,153,0.3)'}`, background: logForm.symptoms.includes(s) ? 'rgba(244,63,94,0.15)' : 'rgba(255,255,255,0.7)', color: logForm.symptoms.includes(s) ? '#f43f5e' : '#1e1b4b', fontSize: 12, cursor: 'pointer', fontWeight: 600 }}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              {/* Notes */}
              <div style={{ marginBottom: 24 }}>
                <label style={{ fontSize: 13, color: '#9d174d', marginBottom: 8, display: 'block', fontWeight: 600 }}>{t('notes')}</label>
                <textarea value={logForm.notes} onChange={e => setLogForm(p => ({ ...p, notes: e.target.value }))} placeholder="How are you feeling today?" rows={3} style={{ width: '100%', background: 'rgba(255,255,255,0.85)', border: '1px solid rgba(236,72,153,0.25)', borderRadius: 12, padding: '10px 14px', color: '#1e1b4b', outline: 'none', resize: 'none', fontFamily: 'inherit', fontSize: 14, fontWeight: 500 }} />
              </div>

              <button onClick={saveLog} className="btn-primary" style={{ width: '100%', fontSize: 16, padding: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                <Save size={18} /> Save Log
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <BottomNav />
    </div>
  );
}
