import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Mic, MicOff, Volume2, VolumeX, RefreshCw, Shield, Sparkles, PhoneOff, ArrowLeft, Radio, Play, Square } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import BottomNav from '../components/BottomNav';
import api from '../utils/api';
import toast from 'react-hot-toast';

const offlineResponses = {
  period: "Your menstrual cycle is a natural, healthy process. A typical cycle is 21–35 days. During your period, it's important to: 1) Stay hydrated 💧 2) Use clean pads/cloths and change every 4-6 hours 3) Rest if needed but gentle exercise like walking helps with cramps 4) Eat iron-rich foods like spinach and lentils. Remember: periods are completely normal and nothing to be ashamed of! 🌸",
  cramp: "Period cramps (dysmenorrhea) are very common! Here are natural remedies: 🔥 Apply a warm compress to your lower abdomen 🚶 Light walking and gentle yoga stretches help 💧 Stay well-hydrated — warm water or herbal tea works great 🥗 Eat anti-inflammatory foods: ginger, turmeric, leafy greens ⚕️ If cramps are severe, consult a doctor. You are strong and capable — cramps do not mean you have to miss school! 💪",
  school: "Yes! Girls absolutely can and SHOULD go to school during their periods. 🎓 Periods are a normal biological process. In fact, staying active and attending school actually helps reduce cramp discomfort. Make sure to: ✅ Carry an extra pad/cloth ✅ Use the school restroom to change regularly ✅ Inform a female teacher if you need support ✅ Know your school's hygiene facilities. Your education is important! 📚",
  hygiene: "Menstrual hygiene is very important for your health! Key tips: 1️⃣ Change pads/cloths every 4-6 hours 2️⃣ Wash your hands before and after changing 3️⃣ Dispose of used pads properly (wrap in paper, place in bin — never flush!) 4️⃣ Wash your intimate area with clean water only — no soap inside 5️⃣ If pads are not available at school, report it using our Hygiene Report feature. Your health matters! 🌺",
  nutrition: "Good nutrition during periods helps a lot! 🥗 EAT MORE: Iron-rich foods (spinach, dal, jaggery, sesame seeds), Calcium (milk, curd, ragi), Vitamin C (amla, oranges) to absorb iron, Magnesium (bananas, nuts) for cramps. ❌ AVOID: Excess salt (causes bloating), Caffeine (worsens cramps), Very cold or raw foods. Small, frequent meals work better than large ones! 🌸",
  myth: "Let me bust some common myths! 🔬\n❌ MYTH: Periods are impure/dirty\n✅ FACT: Menstruation is a healthy biological process!\n\n❌ MYTH: Don't exercise during periods\n✅ FACT: Light exercise reduces cramps!\n\n❌ MYTH: Don't eat certain foods\n✅ FACT: Eat nutritious food — avoid only very salty/spicy foods.\n\n❌ MYTH: Periods mean you are unwell\n✅ FACT: Periods show your reproductive system is healthy! 💪",
  irregular: "Irregular periods are common, especially in teenage years. Causes include: stress, sudden weight changes, over-exercising, poor nutrition, thyroid issues, or PCOS. What you can do: 📝 Track your cycle using Sakhi Seva's tracker 🏃 Maintain a healthy routine 😴 Get adequate sleep (7-8 hours) 🧘 Manage stress with breathing exercises. If irregularity continues for 3+ months, please see a doctor. ⚕️",
  sos: "If you are in an emergency situation:\n🆘 Use the SOS button in Sakhi Seva to alert your teacher or NGO immediately.\n📞 National Women Helpline: 181\n📞 Child Helpline: 1098\n📞 Police: 100\n\nRemember: You are never alone. There are people who care about you and want to help. Your safety is the priority! 💕",
  default: "Hello! I am Sakhi, your menstrual health assistant. 🌸 I am here to help you with:\n\n📅 Period tracking and predictions\n💊 Managing cramps and discomfort\n🏫 School hygiene support\n📚 Health education and myth busting\n🆘 Emergency guidance\n\nYou can ask me anything about menstrual health — this is a completely safe and anonymous space. What would you like to know? 💬",
};

const getOfflineResponse = (message) => {
  const m = message.toLowerCase();
  if (m.includes('cramp') || m.includes('pain') || m.includes('दर्द')) return offlineResponses.cramp;
  if (m.includes('school') || m.includes('स्कूल') || m.includes('ಶಾಲೆ')) return offlineResponses.school;
  if (m.includes('hygiene') || m.includes('pad') || m.includes('clean')) return offlineResponses.hygiene;
  if (m.includes('myth') || m.includes('मिथक')) return offlineResponses.myth;
  if (m.includes('irregular') || m.includes('late') || m.includes('अनियमित')) return offlineResponses.irregular;
  if (m.includes('sos') || m.includes('emergency') || m.includes('help') || m.includes('मदद')) return offlineResponses.sos;
  if (m.includes('nutrition') || m.includes('food') || m.includes('eat') || m.includes('खाना')) return offlineResponses.nutrition;
  if (m.includes('period') || m.includes('cycle') || m.includes('menstrual') || m.includes('पीरियड')) return offlineResponses.period;
  return offlineResponses.default;
};

const quickSuggestions = [
  { label: 'Can I go to school? 🏫', q: 'Can I go to school during my period?' },
  { label: 'Reduce cramps 💊', q: 'How to reduce cramps naturally?' },
  { label: 'Irregular cycle 📅', q: 'My period is irregular, why?' },
  { label: 'Period foods 🥗', q: 'What foods to eat during period?' },
  { label: 'Bust a myth 🔬', q: 'Bust a common menstrual myth' },
];

const LIVE_GREETINGS = {
  en: "Hello sister! Tap the orb and start talking. I am Sakhi Live.",
  hi: "नमस्ते बहन! इस चक्र को दबाएं और बात करना शुरू करें। मैं सखी लाइव हूँ।",
  kn: "ನಮಸ್ತೆ ಸಹೋದರಿ! ಈ ವೃತ್ತವನ್ನು ಒತ್ತಿ ಮಾತನಾಡಲು ಪ್ರಾರಂಭಿಸಿ. ನಾನು ಸಖಿ ಲೈವ್.",
  te: "నమస్తే సోదరి! ఈ వృత్తాన్ని నొక్కి మాట్లాడటం ప్రారంభించండి. నేను సఖి లైవ్.",
  ta: "வணக்கம் சகோதரி! இந்த வட்டத்தை அழுத்தி பேசத் தொடங்குங்கள். நான் சகி லைவ்.",
  ml: "നമസ്തേ സഹോദരി! ഈ വൃത്തം അമർത്തി സംസാരിച്ചു തുടങ്ങൂ. ഞാൻ സഖി ലൈവ്.",
  mr: "नमस्ते बहीण! या वर्तुळाला स्पर्श करा आणि बोलायला सुरुवात करा. मी सखी लाईव्ह आहे।"
};

const LIVE_DEFAULTS = {
  en: 'Hello sister! I am Sakhi. What would you like to know about your health today?',
  hi: 'नमस्ते बहन! मैं सखी हूँ। आज आप अपने स्वास्थ्य के बारे में क्या जानना चाहती हैं?',
  kn: 'ನಮಸ್ತೆ ಸಹೋದರಿ! ನಾನು ಸಖಿ. ಇಂದು ನಿಮ್ಮ ಆರೋಗ್ಯದ ಬಗ್ಗೆ ಏನು ತಿಳಿಯಲು ಬಯಸುತ್ತೀರಿ?',
  te: 'నమస్తే సోదరి! నేను సఖిని. ఈరోజు మీ ఆరోగ్యం గురించి ఏమి తెలుసుకోవాలనుకుంటున్నారు?',
  ta: 'வணக்கம் சகோதரி! நான் சகி. இன்று உங்கள் ஆரோக்கியத்தைப் பற்றி என்ன அறிய விரும்புகிறீர்கள்?',
  ml: 'നമസ്തേ സഹോദരി! ഞാൻ സഖി. ഇന്ന് നിങ്ങളുടെ ആരോഗ്യത്തെക്കുറിച്ച് എന്താണ് അറിയേണ്ടത്?',
  mr: 'नमस्ते बहीण! मी सखी आहे. आज तुम्हाला तुमच्या आरोग्याविषयी काय जाणून घ्यायला आवडेल?'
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

export default function Chatbot() {
  const { t, language } = useLanguage();
  const [messages, setMessages] = useState([
    { id: 1, role: 'ai', text: offlineResponses.default, timestamp: new Date() }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [ttsEnabled, setTtsEnabled] = useState(true);
  const [anonymous, setAnonymous] = useState(true);
  
  // --- Gemini Live Specific States ---
  const [isLiveMode, setIsLiveMode] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [liveTranscript, setLiveTranscript] = useState('');
  const [liveReplyText, setLiveReplyText] = useState('');

  const messagesEndRef = useRef(null);
  const recognitionRef = useRef(null);

  // Sync references to avoid stale closures in callbacks
  const isLiveModeRef = useRef(isLiveMode);
  const liveTranscriptRef = useRef(liveTranscript);

  useEffect(() => {
    isLiveModeRef.current = isLiveMode;
  }, [isLiveMode]);

  useEffect(() => {
    liveTranscriptRef.current = liveTranscript;
  }, [liveTranscript]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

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

  // Clean up Speech on unmount
  useEffect(() => {
    return () => {
      if (window.speechSynthesis) window.speechSynthesis.cancel();
      if (recognitionRef.current) {
        try { recognitionRef.current.stop(); } catch (e) {}
      }
    };
  }, []);

  // --- Normal Sending Mode ---
  const sendMessage = async (text = input) => {
    if (!text.trim()) return;
    const userMsg = { id: Date.now(), role: 'user', text, timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await api.post('/chatbot', { message: text, language, anonymous });
      const aiText = res.data.response;
      const aiMsg = { id: Date.now() + 1, role: 'ai', text: aiText, timestamp: new Date() };
      setMessages(prev => [...prev, aiMsg]);
      if (ttsEnabled) speak(aiText);
    } catch {
      await new Promise(r => setTimeout(r, 700 + Math.random() * 500));
      const aiText = getOfflineResponse(text);
      const aiMsg = { id: Date.now() + 1, role: 'ai', text: aiText, timestamp: new Date() };
      setMessages(prev => [...prev, aiMsg]);
      if (ttsEnabled) speak(aiText);
    } finally {
      setLoading(false);
    }
  };

  // --- Gemini Live Send (Voice-Only) Mode ---
  const sendLiveMessage = async (text) => {
    if (!text.trim()) return;
    const userMsg = { id: Date.now(), role: 'user', text, timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setLiveTranscript('');
    setLoading(true);

    try {
      const res = await api.post('/chatbot', { message: text, language, anonymous });
      const aiText = res.data.response;
      const aiMsg = { id: Date.now() + 1, role: 'ai', text: aiText, timestamp: new Date() };
      setMessages(prev => [...prev, aiMsg]);
      speak(aiText);
    } catch {
      await new Promise(r => setTimeout(r, 600));
      const aiText = getOfflineResponse(text);
      const aiMsg = { id: Date.now() + 1, role: 'ai', text: aiText, timestamp: new Date() };
      setMessages(prev => [...prev, aiMsg]);
      speak(aiText);
    } finally {
      setLoading(false);
    }
  };

  // --- Smart Vocalization ---
  const speak = (text) => {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    
    // Smooth text cleaning before speaking: strip hyperlinks, brackets, and markdown format
    const cleanText = text
      .replace(/\[([^\]]+)\]\([^\)]+\)/g, '$1') // replace markdown links with just link text
      .replace(/[*#_`~-]/g, '')                 // remove markdown syntax
      .replace(/\s+/g, ' ')                      // normalize spaces
      .trim();
      
    const utterance = new SpeechSynthesisUtterance(cleanText);
    
    const langMap = { en: 'en-IN', hi: 'hi-IN', kn: 'kn-IN', te: 'te-IN', ta: 'ta-IN', ml: 'ml-IN', mr: 'mr-IN' };
    utterance.lang = langMap[language] || 'en-IN';
    utterance.rate = 0.85; // legible pacing
    utterance.pitch = 1.1; // warm pitch
    
    // Assign best high-quality female regional voice if available
    const bestVoice = selectBestVoice(utterance.lang);
    if (bestVoice) {
      utterance.voice = bestVoice;
    }
    
    utterance.onstart = () => {
      setIsSpeaking(true);
      setLiveReplyText(cleanText);
      stopListening();
    };
    
    utterance.onend = () => {
      setIsSpeaking(false);
      // Turn-taking: start listening again if user is in Live Mode!
      if (isLiveModeRef.current) {
        startListeningLive();
      }
    };
    
    utterance.onerror = () => {
      setIsSpeaking(false);
      if (isLiveModeRef.current) {
        startListeningLive();
      }
    };
    
    window.speechSynthesis.speak(utterance);
  };

  // --- Normal Mode Speech recognition ---
  const startListening = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return alert('Voice input not supported on this device');
    
    const recognition = new SpeechRecognition();
    const langMap = { en: 'en-IN', hi: 'hi-IN', kn: 'kn-IN', te: 'te-IN', ta: 'ta-IN', ml: 'ml-IN', mr: 'mr-IN' };
    recognition.lang = langMap[language] || 'en-IN';
    recognition.continuous = false;
    recognition.interimResults = false;
    
    recognition.onresult = (e) => { 
      setInput(e.results[0][0].transcript); 
      setListening(false); 
    };
    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);
    recognitionRef.current = recognition;
    recognition.start();
    setListening(true);
  };

  // --- Live Mode Speech recognition ---
  const startListeningLive = () => {
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    setIsSpeaking(false);
    
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return;
    
    const recognition = new SpeechRecognition();
    const langMap = { en: 'en-IN', hi: 'hi-IN', kn: 'kn-IN', te: 'te-IN', ta: 'ta-IN', ml: 'ml-IN', mr: 'mr-IN' };
    recognition.lang = langMap[language] || 'en-IN';
    recognition.continuous = false;
    recognition.interimResults = true;
    
    recognition.onstart = () => {
      setListening(true);
      setLiveTranscript('');
    };
    
    recognition.onresult = (e) => {
      const current = Array.from(e.results).map(r => r[0].transcript).join('');
      setLiveTranscript(current);
    };
    
    recognition.onerror = (err) => {
      console.warn("Live STT error", err);
      setListening(false);
    };
    
    recognition.onend = () => {
      setListening(false);
      // Auto-submit spoken query
      if (isLiveModeRef.current && liveTranscriptRef.current.trim()) {
        sendLiveMessage(liveTranscriptRef.current.trim());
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
      try { recognitionRef.current.stop(); } catch (e) {}
    }
    setListening(false);
  };

  // --- Controls for toggling Live Mode ---
  const startLiveMode = () => {
    setIsLiveMode(true);
    setLiveTranscript('');
    const greetingText = LIVE_GREETINGS[language] || LIVE_GREETINGS.en;
    setLiveReplyText(greetingText);
    toast.success(language === 'hi' ? 'सखी लाइव में प्रवेश! 🤖🎙️' : language === 'kn' ? 'ಸಖಿ ಲೈವ್ ಪ್ರವೇಶ! 🤖🎙️' : 'Entering Sakhi Live! 🤖🎙️');
    
    // Announce Live mode greeting
    setTimeout(() => {
      speak(greetingText);
    }, 200);
  };

  const endLiveMode = () => {
    setIsLiveMode(false);
    setIsSpeaking(false);
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    stopListening();
    toast.success('Live Mode Ended.');
  };

  // Interrupt Speech Live
  const handleInterrupt = () => {
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    setIsSpeaking(false);
    startListeningLive();
    toast('Listening resumed...', { icon: '🎤' });
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', paddingBottom: 80 }} className="relative bg-gradient-to-br from-pink-50 via-purple-50 to-white text-gray-800">
      
      {/* ── IMMERSIVE GEMINI LIVE SCREEN OVERLAY ── */}
      <AnimatePresence>
        {isLiveMode && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="fixed inset-0 z-50 gemini-live-bg flex flex-col justify-between p-6 pb-10 text-white select-none overflow-hidden"
          >
            {/* Shifting Cosmic Glow Orbs */}
            <div className="gemini-live-orb" style={{ top: '15%', left: '5%' }} />
            <div className="gemini-live-orb" style={{ bottom: '20%', right: '5%', background: 'radial-gradient(circle, rgba(147, 51, 234, 0.45) 0%, rgba(59, 130, 246, 0.3) 50%, rgba(0,0,0,0) 70%)' }} />

            {/* Live Header */}
            <div className="flex justify-between items-center bg-white/5 border border-white/10 rounded-2xl p-4 backdrop-blur-xl relative z-10">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={endLiveMode}
                  className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 transition-all cursor-pointer"
                >
                  <ArrowLeft size={16} />
                </button>
                <div>
                  <h3 className="text-sm font-black flex items-center gap-1.5 uppercase tracking-wider">
                    <Radio size={14} className="text-rose-500 animate-pulse" /> Sakhi Live
                  </h3>
                  <p className="text-4xs text-emerald-400 font-bold uppercase tracking-wider">Turn-based Active Voice</p>
                </div>
              </div>
              <span className="text-3xs bg-rose-500/10 border border-rose-500/30 text-rose-300 font-black px-3 py-1 rounded-full uppercase tracking-wider">
                {language.toUpperCase()} MODE
              </span>
            </div>

            {/* Massive Gemini Orbit Visualizer Orb */}
            <div className="flex flex-col items-center justify-center relative z-10 flex-1 my-6 gap-6">
              
              {/* Outer rotating neon cosmic aura */}
              <div 
                className="relative w-48 h-48 rounded-full flex items-center justify-center cursor-pointer transition-all duration-500"
                style={{
                  background: isSpeaking 
                    ? 'radial-gradient(circle, rgba(236,72,153,0.3) 0%, rgba(139,92,246,0.15) 60%, rgba(0,0,0,0) 100%)' 
                    : listening 
                      ? 'radial-gradient(circle, rgba(16,185,129,0.2) 0%, rgba(59,130,246,0.1) 60%, rgba(0,0,0,0) 100%)'
                      : 'radial-gradient(circle, rgba(255,255,255,0.05) 0%, rgba(0,0,0,0) 100%)',
                }}
                onClick={listening ? stopListening : startListeningLive}
              >
                
                {/* Orbital glowing ring */}
                <motion.div
                  animate={isSpeaking ? { scale: [1, 1.15, 1], rotate: 360 } : loading ? { rotate: -360 } : { scale: 1 }}
                  transition={isSpeaking ? { repeat: Infinity, duration: 2.5 } : loading ? { repeat: Infinity, duration: 3, ease: "linear" } : {}}
                  className="absolute inset-0 rounded-full border-2 border-dashed transition-all"
                  style={{
                    borderColor: isSpeaking ? 'rgba(236,72,153,0.45)' : loading ? 'rgba(168,85,247,0.5)' : 'rgba(255,255,255,0.15)',
                  }}
                />

                {/* Central Visualizer Core Circle */}
                <div 
                  className="w-32 h-32 rounded-full flex items-center justify-center shadow-2xl relative transition-all duration-300"
                  style={{
                    background: isSpeaking 
                      ? 'linear-gradient(135deg, #ec4899, #8b5cf6)' 
                      : loading 
                        ? 'linear-gradient(135deg, #7c3aed, #a855f7)'
                        : listening 
                          ? 'linear-gradient(135deg, #10b981, #3b82f6)'
                          : 'linear-gradient(135deg, rgba(255,255,255,0.1), rgba(255,255,255,0.02))',
                    border: '1px solid rgba(255,255,255,0.2)'
                  }}
                >
                  {isSpeaking ? (
                    <Volume2 size={36} className="text-white animate-bounce" />
                  ) : loading ? (
                    <RefreshCw size={36} className="text-white animate-spin" />
                  ) : listening ? (
                    <div className="flex gap-1.5 items-center">
                      {[0.1, 0.4, 0.2, 0.6, 0.3].map((delay, i) => (
                        <motion.div
                          key={i}
                          animate={{ height: [6, 32, 6] }}
                          transition={{ repeat: Infinity, duration: 0.7, delay }}
                          className="w-1 bg-white rounded-full"
                        />
                      ))}
                    </div>
                  ) : (
                    <Mic size={36} className="text-white" />
                  )}
                </div>

              </div>

              {/* Status Labels */}
              <div className="text-center">
                <span className="text-4xs font-black uppercase tracking-widest text-pink-300 block mb-1">Status</span>
                <h4 className="text-lg font-black tracking-wide">
                  {isSpeaking ? 'Sakhi is speaking...' : loading ? 'Sakhi is thinking...' : listening ? 'Go ahead, I am listening' : 'Sakhi is Ready'}
                </h4>
              </div>

              {/* Real-time speech transcription capsule */}
              <div className="max-w-md w-full px-6 text-center">
                <div className="bg-white/5 border border-white/10 rounded-2xl py-4 px-5 backdrop-blur-xl shadow-inner min-h-[70px] flex items-center justify-center text-center">
                  <p className="text-xs font-semibold leading-relaxed text-indigo-100 italic">
                    {listening ? (liveTranscript ? `"${liveTranscript}"` : 'Listening to your voice...') : 'Press the orb to start speaking...'}
                  </p>
                </div>
              </div>

              {/* AI Response Display Box (Scrollable) */}
              <div className="max-w-md w-full px-6">
                <div className="bg-black/25 border border-pink-500/10 rounded-[28px] p-5 backdrop-blur-md max-h-[140px] overflow-y-auto shadow-inner">
                  <span className="text-4xs font-black text-rose-400 uppercase tracking-wider block mb-2">📜 Spoken Reply Text</span>
                  <p className="text-xs text-rose-100/90 leading-relaxed font-semibold">
                    {liveReplyText || (LIVE_DEFAULTS[language] || LIVE_DEFAULTS.en)}
                  </p>
                </div>
              </div>

            </div>

            {/* Dynamic visualizer wave strip */}
            <div className="w-full max-w-xs mx-auto py-2 flex items-center justify-center gap-1.5 relative z-10">
              {Array.from({ length: 15 }).map((_, i) => (
                <div
                  key={i}
                  className="w-0.5 rounded-full bg-gradient-to-t from-pink-500 to-purple-500"
                  style={{
                    height: isSpeaking ? '24px' : listening ? '16px' : '4px',
                    animation: isSpeaking 
                      ? `voice-wave-bar ${0.6 + i * 0.05}s ease-in-out infinite` 
                      : listening 
                        ? `voice-wave-bar ${0.9 + i * 0.05}s ease-in-out infinite` 
                        : 'none',
                    transformScaleY: isSpeaking || listening ? undefined : 1
                  }}
                />
              ))}
            </div>

            {/* Immersive Controls Bar */}
            <div className="flex justify-center items-center gap-6 mt-4 relative z-10">
              
              {/* Mic Toggle Button */}
              <button
                type="button"
                onClick={listening ? stopListening : startListeningLive}
                className="w-14 h-14 rounded-full flex items-center justify-center bg-white/5 border border-white/10 hover:bg-white/10 text-white cursor-pointer transition-all"
                title="Toggle Mic"
              >
                {listening ? <Mic size={20} className="text-emerald-400" /> : <MicOff size={20} />}
              </button>

              {/* End Call Button */}
              <button
                type="button"
                onClick={endLiveMode}
                className="w-16 h-16 rounded-full flex items-center justify-center bg-red-600 hover:bg-red-500 text-white cursor-pointer shadow-lg shadow-red-600/30 transition-all border-none"
                title="End Live Mode"
              >
                <PhoneOff size={24} />
              </button>

              {/* Interrupt / Next Button */}
              <button
                type="button"
                onClick={handleInterrupt}
                className="w-14 h-14 rounded-full flex items-center justify-center bg-white/5 border border-white/10 hover:bg-white/10 text-white cursor-pointer transition-all"
                title="Interrupt Speech"
              >
                <Square size={18} />
              </button>

            </div>

          </motion.div>
        )}
      </AnimatePresence>

      {/* ── STANDARD BUBBLE CHAT SCREEN ── */}
      {/* Header */}
      <div style={{
        padding: '16px 20px',
        background: 'rgba(255,255,255,0.85)',
        backdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(236,72,153,0.12)',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        boxShadow: '0 4px 20px rgba(236,72,153,0.07)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{
            width: 46, height: 46, borderRadius: '50%',
            background: 'linear-gradient(135deg,#a855f7,#f43f5e)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 22, boxShadow: '0 4px 14px rgba(168,85,247,0.35)'
          }}>🤖</div>
          <div>
            <div style={{ fontWeight: 800, fontSize: 16, color: '#1e1b4b' }}>Sakhi AI Assistant</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: '#10b981', fontWeight: 600 }}>
              <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#10b981' }} />
              Online • Menstrual Health Expert
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          
          {/* GEMINI LIVE MODE TOGGLE BUTTON */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={startLiveMode}
            className="flex items-center gap-1.5 py-1.5 px-3 rounded-full border border-pink-300 text-xs font-black bg-pink-100 text-pink-600 cursor-pointer shadow-sm animate-pulse hover:shadow-pink-200"
          >
            <Radio size={12} className="text-pink-600" /> Go Live
          </motion.button>

          {/* Anonymous toggle */}
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={() => setAnonymous(!anonymous)}
            style={{
              display: 'flex', alignItems: 'center', gap: 6,
              padding: '6px 12px', borderRadius: 20, cursor: 'pointer',
              border: `1px solid ${anonymous ? 'rgba(34,197,94,0.4)' : 'rgba(236,72,153,0.2)'}`,
              background: anonymous ? 'rgba(34,197,94,0.08)' : 'rgba(255,255,255,0.8)',
              color: anonymous ? '#16a34a' : 'rgba(100,30,60,0.5)',
              fontSize: 12, fontWeight: 700,
            }}
          >
            <Shield size={12} /> {anonymous ? 'Anonymous' : 'Named'}
          </motion.button>

          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => setTtsEnabled(!ttsEnabled)}
            style={{
              background: ttsEnabled ? 'rgba(168,85,247,0.1)' : 'rgba(236,72,153,0.06)',
              border: `1px solid ${ttsEnabled ? 'rgba(168,85,247,0.3)' : 'rgba(236,72,153,0.15)'}`,
              borderRadius: '50%', width: 36, height: 36,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: ttsEnabled ? '#a855f7' : 'rgba(100,30,60,0.4)', cursor: 'pointer',
            }}
          >
            {ttsEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
          </motion.button>

          <motion.button
            whileTap={{ scale: 0.9, rotate: 180 }}
            onClick={() => setMessages([{ id: 1, role: 'ai', text: offlineResponses.default, timestamp: new Date() }])}
            style={{
              background: 'rgba(236,72,153,0.06)', border: '1px solid rgba(236,72,153,0.15)',
              borderRadius: '50%', width: 36, height: 36,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: 'rgba(100,30,60,0.4)', cursor: 'pointer',
            }}
          >
            <RefreshCw size={15} />
          </motion.button>
        </div>
      </div>

      {/* Quick Suggestion Chips */}
      <div style={{
        padding: '10px 16px',
        background: 'rgba(255,255,255,0.7)',
        borderBottom: '1px solid rgba(236,72,153,0.08)',
        display: 'flex', gap: 8, overflowX: 'auto', scrollbarWidth: 'none',
      }}>
        {quickSuggestions.map(s => (
          <motion.button
            key={s.q}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => sendMessage(s.q)}
            style={{
              whiteSpace: 'nowrap', padding: '7px 14px',
              background: 'rgba(168,85,247,0.08)',
              border: '1px solid rgba(168,85,247,0.2)',
              borderRadius: 20, color: '#7c3aed',
              fontSize: 12, cursor: 'pointer', fontWeight: 600, flexShrink: 0,
            }}
          >
            {s.label}
          </motion.button>
        ))}
      </div>

      {/* Message Area */}
      <div style={{
        flex: 1, padding: '20px 16px',
        overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 18,
        background: 'rgba(255,241,242,0.3)',
      }}>
        <AnimatePresence>
          {messages.map(msg => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 15, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.3 }}
              style={{ display: 'flex', flexDirection: msg.role === 'user' ? 'row-reverse' : 'row', gap: 10, alignItems: 'flex-end' }}
            >
              {msg.role === 'ai' && (
                <div style={{
                  width: 34, height: 34, borderRadius: '50%',
                  background: 'linear-gradient(135deg,#a855f7,#f43f5e)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 15, flexShrink: 0,
                  boxShadow: '0 4px 12px rgba(168,85,247,0.3)'
                }}>🤖</div>
              )}
              <div
                className={msg.role === 'user' ? 'chat-bubble-user' : 'chat-bubble-ai'}
                style={{ padding: '13px 17px', fontSize: 13.5, lineHeight: 1.65, whiteSpace: 'pre-line' }}
              >
                {msg.text}
                <div style={{
                  fontSize: 10,
                  color: msg.role === 'user' ? 'rgba(255,255,255,0.5)' : 'rgba(100,30,60,0.35)',
                  marginTop: 5,
                  textAlign: msg.role === 'user' ? 'right' : 'left'
                }}>
                  {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Typing indicator */}
        {loading && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ display: 'flex', gap: 10, alignItems: 'flex-end' }}>
            <div style={{
              width: 34, height: 34, borderRadius: '50%',
              background: 'linear-gradient(135deg,#a855f7,#f43f5e)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 15, boxShadow: '0 4px 12px rgba(168,85,247,0.3)'
            }}>🤖</div>
            <div className="chat-bubble-ai" style={{ padding: '16px 20px' }}>
              <div style={{ display: 'flex', gap: 5, alignItems: 'center' }}>
                {[0, 0.2, 0.4].map(d => (
                  <motion.div
                    key={d}
                    animate={{ y: [0, -7, 0] }}
                    transition={{ duration: 0.6, delay: d, repeat: Infinity }}
                    style={{ width: 7, height: 7, borderRadius: '50%', background: '#a855f7' }}
                  />
                ))}
              </div>
            </div>
          </motion.div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Disclaimer */}
      <div style={{
        padding: '6px 16px',
        fontSize: 11,
        color: 'rgba(100,30,60,0.35)',
        textAlign: 'center',
        background: 'rgba(255,255,255,0.8)',
        borderTop: '1px solid rgba(236,72,153,0.08)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4
      }}>
        <Sparkles size={10} style={{ color: '#a855f7' }} />
        This AI provides general health information only. Always consult a qualified doctor for medical advice.
      </div>

      {/* Input Area */}
      <div style={{
        padding: '10px 16px 12px',
        borderTop: '1px solid rgba(236,72,153,0.12)',
        background: 'rgba(255,255,255,0.95)',
        backdropFilter: 'blur(20px)',
      }}>
        <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end' }}>
          <div style={{ flex: 1, position: 'relative' }}>
            <textarea
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
              placeholder={anonymous ? `${t('safeToAsk')} (${t('anonymous')})` : t('askQuestion')}
              rows={1}
              style={{
                width: '100%',
                background: 'rgba(255,241,242,0.8)',
                border: '1px solid rgba(236,72,153,0.25)',
                borderRadius: 18,
                padding: '12px 16px',
                color: '#1e1b4b',
                outline: 'none',
                resize: 'none',
                fontFamily: 'inherit',
                fontSize: 14,
                lineHeight: 1.5,
                maxHeight: 120,
                transition: 'border-color 0.2s, box-shadow 0.2s',
              }}
              onFocus={e => { e.target.style.borderColor = '#ec4899'; e.target.style.boxShadow = '0 0 0 3px rgba(236,72,153,0.12)'; }}
              onBlur={e => { e.target.style.borderColor = 'rgba(236,72,153,0.25)'; e.target.style.boxShadow = 'none'; }}
            />
          </div>

          {/* Mic button */}
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={listening ? stopListening : startListening}
            style={{
              width: 44, height: 44, borderRadius: '50%', border: 'none', cursor: 'pointer',
              background: listening ? 'rgba(239,68,68,0.12)' : 'rgba(236,72,153,0.08)',
              border: `1px solid ${listening ? 'rgba(239,68,68,0.3)' : 'rgba(236,72,153,0.2)'}`,
              color: listening ? '#ef4444' : '#ec4899',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
          >
            {listening ? <MicOff size={18} /> : <Mic size={18} />}
          </motion.button>

          {/* Send button */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => sendMessage()}
            disabled={!input.trim() || loading}
            style={{
              width: 44, height: 44, borderRadius: '50%', border: 'none', cursor: 'pointer',
              background: input.trim()
                ? 'linear-gradient(135deg,#f43f5e,#a855f7)'
                : 'rgba(236,72,153,0.1)',
              color: input.trim() ? 'white' : 'rgba(100,30,60,0.3)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: input.trim() ? '0 4px 20px rgba(244,63,94,0.4)' : 'none',
              transition: 'all 0.25s',
            }}
          >
            <Send size={18} />
          </motion.button>
        </div>

        {listening && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            style={{ textAlign: 'center', marginTop: 8, fontSize: 12, color: '#ef4444', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, fontWeight: 600 }}
          >
            <motion.div
              animate={{ scale: [1, 1.3, 1] }}
              transition={{ repeat: Infinity, duration: 0.8 }}
              style={{ width: 8, height: 8, borderRadius: '50%', background: '#ef4444' }}
            />
            {t('listening')}
          </motion.div>
        )}
      </div>

      <BottomNav />
    </div>
  );
}

