import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Mic, MicOff, Volume2, VolumeX, RefreshCw, Shield, ChevronDown } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import BottomNav from '../components/BottomNav';
import api from '../utils/api';

// Built-in AI responses for offline/demo mode
const offlineResponses = {
  period: "Your menstrual cycle is a natural, healthy process. A typical cycle is 21–35 days. During your period, it's important to: 1) Stay hydrated 💧 2) Use clean pads/cloths and change every 4-6 hours 3) Rest if needed but gentle exercise like walking helps with cramps 4) Eat iron-rich foods like spinach and lentils. Remember: periods are completely normal and nothing to be ashamed of! 🌸",
  cramp: "Period cramps (dysmenorrhea) are very common! Here are natural remedies: 🔥 Apply a warm compress to your lower abdomen 🚶 Light walking and gentle yoga stretches help 💧 Stay well-hydrated — warm water or herbal tea works great 🥗 Eat anti-inflammatory foods: ginger, turmeric, leafy greens ⚕️ If cramps are severe, consult a doctor. You are strong and capable — cramps do not mean you have to miss school! 💪",
  school: "Yes! Girls absolutely can and SHOULD go to school during their periods. 🎓 Periods are a normal biological process. In fact, staying active and attending school actually helps reduce cramp discomfort. Make sure to: ✅ Carry an extra pad/cloth ✅ Use the school restroom to change regularly ✅ Inform a female teacher if you need support ✅ Know your school's hygiene facilities. Your education is important! 📚",
  hygiene: "Menstrual hygiene is very important for your health! Key tips: 1️⃣ Change pads/cloths every 4-6 hours 2️⃣ Wash your hands before and after changing 3️⃣ Dispose of used pads properly (wrap in paper, place in bin — never flush!) 4️⃣ Wash your intimate area with clean water only — no soap inside 5️⃣ If pads are not available at school, report it using our Hygiene Report feature. Your health matters! 🌺",
  nutrition: "Good nutrition during periods helps a lot! 🥗 EAT MORE: Iron-rich foods (spinach, dal, jaggery, sesame seeds), Calcium (milk, curd, ragi), Vitamin C (amla, oranges) to absorb iron, Magnesium (bananas, nuts) for cramps. ❌ AVOID: Excess salt (causes bloating), Caffeine (worsens cramps), Very cold or raw foods (may increase discomfort). Small, frequent meals work better than large ones! 🌸",
  myth: "Let me bust some common myths! 🔬\n❌ MYTH: Periods are impure/dirty\n✅ FACT: Menstruation is a healthy biological process!\n\n❌ MYTH: Don't exercise during periods\n✅ FACT: Light exercise reduces cramps!\n\n❌ MYTH: Don't eat certain foods\n✅ FACT: Eat nutritious food — avoid only very salty/spicy foods.\n\n❌ MYTH: Periods mean you are unwell\n✅ FACT: Periods show your reproductive system is healthy! 💪",
  irregular: "Irregular periods are common, especially in teenage years. Causes include: stress, sudden weight changes, over-exercising, poor nutrition, thyroid issues, or PCOS. What you can do: 📝 Track your cycle using Sakhi Seva's tracker 🏃 Maintain a healthy routine with balanced diet and exercise 😴 Get adequate sleep (7-8 hours) 🧘 Manage stress with breathing exercises. If irregularity continues for 3+ months, please see a doctor. ⚕️ You are not alone in this!",
  sos: "If you are in an emergency situation:\n🆘 Use the SOS button in Sakhi Seva to alert your teacher or NGO immediately.\n📞 National Women Helpline: 181\n📞 Child Helpline: 1098\n📞 Police: 100\n\nRemember: You are never alone. There are people who care about you and want to help. Your safety is the priority! 💕",
  default: "Hello! I am Sakhi, your menstrual health assistant. 🌸 I am here to help you with:\n\n📅 Period tracking and predictions\n💊 Managing cramps and discomfort\n🏫 School hygiene support\n📚 Health education and myth busting\n🆘 Emergency guidance\n\nYou can ask me anything about menstrual health — this is a completely safe and anonymous space. What would you like to know? 💬",
};

const getOfflineResponse = (message) => {
  const m = message.toLowerCase();
  if (m.includes('cramp') || m.includes('pain') || m.includes('दर्द')) return offlineResponses.cramp;
  if (m.includes('school') || m.includes('स्कूल') || m.includes('ಶಾಲೆ')) return offlineResponses.school;
  if (m.includes('hygiene') || m.includes('pad') || m.includes('स्वच्छ') || m.includes('clean')) return offlineResponses.hygiene;
  if (m.includes('myth') || m.includes('मिथक') || m.includes('ಮಿಥ್')) return offlineResponses.myth;
  if (m.includes('irregular') || m.includes('late') || m.includes('अनियमित')) return offlineResponses.irregular;
  if (m.includes('sos') || m.includes('emergency') || m.includes('help') || m.includes('मदद')) return offlineResponses.sos;
  if (m.includes('nutrition') || m.includes('food') || m.includes('eat') || m.includes('खाना')) return offlineResponses.nutrition;
  if (m.includes('period') || m.includes('cycle') || m.includes('menstrual') || m.includes('पीरियड')) return offlineResponses.period;
  return offlineResponses.default;
};

const quickSuggestions = [
  'Can I go to school during my period?',
  'How to reduce cramps naturally?',
  'My period is irregular, why?',
  'What foods to eat during period?',
  'Bust a common menstrual myth',
];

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
  const messagesEndRef = useRef(null);
  const recognitionRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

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
      // Offline AI fallback
      await new Promise(r => setTimeout(r, 800 + Math.random() * 600));
      const aiText = getOfflineResponse(text);
      const aiMsg = { id: Date.now() + 1, role: 'ai', text: aiText, timestamp: new Date() };
      setMessages(prev => [...prev, aiMsg]);
      if (ttsEnabled) speak(aiText);
    } finally {
      setLoading(false);
    }
  };

  const speak = (text) => {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text.slice(0, 200));
    utterance.lang = language === 'hi' ? 'hi-IN' : language === 'kn' ? 'kn-IN' : 'en-IN';
    utterance.rate = 0.9;
    utterance.pitch = 1.1;
    window.speechSynthesis.speak(utterance);
  };

  const startListening = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return alert('Voice input not supported on this device');
    const recognition = new SpeechRecognition();
    recognition.lang = language === 'hi' ? 'hi-IN' : language === 'kn' ? 'kn-IN' : 'en-IN';
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.onresult = (e) => { setInput(e.results[0][0].transcript); setListening(false); };
    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);
    recognitionRef.current = recognition;
    recognition.start();
    setListening(true);
  };

  const stopListening = () => {
    recognitionRef.current?.stop();
    setListening(false);
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', paddingBottom: 80 }}>
      {/* Header */}
      <div style={{
        padding: '20px 24px 16px',
        background: 'rgba(168,85,247,0.1)',
        borderBottom: '1px solid rgba(255,255,255,0.08)',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 44, height: 44, borderRadius: '50%', background: 'linear-gradient(135deg,#a855f7,#f43f5e)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>🤖</div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 16 }}>Sakhi AI Assistant</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#10b981' }}>
              <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#10b981' }} />
              Online • Menstrual Health Expert
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          {/* Anonymous toggle */}
          <button
            onClick={() => setAnonymous(!anonymous)}
            style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 12px', borderRadius: 20, border: `1px solid ${anonymous ? 'rgba(34,197,94,0.4)' : 'rgba(255,255,255,0.2)'}`, background: anonymous ? 'rgba(34,197,94,0.1)' : 'rgba(255,255,255,0.05)', color: anonymous ? '#86efac' : 'rgba(255,255,255,0.5)', fontSize: 12, cursor: 'pointer' }}
          >
            <Shield size={12} /> {anonymous ? 'Anonymous' : 'Named'}
          </button>
          <button onClick={() => setTtsEnabled(!ttsEnabled)} style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '50%', width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center', color: ttsEnabled ? '#a855f7' : 'rgba(255,255,255,0.4)', cursor: 'pointer' }}>
            {ttsEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
          </button>
          <button onClick={() => setMessages([{ id: 1, role: 'ai', text: offlineResponses.default, timestamp: new Date() }])} style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '50%', width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgba(255,255,255,0.6)', cursor: 'pointer' }}>
            <RefreshCw size={16} />
          </button>
        </div>
      </div>

      {/* Quick Suggestions */}
      <div style={{ padding: '12px 16px 0', display: 'flex', gap: 8, overflowX: 'auto', scrollbarWidth: 'none' }}>
        {quickSuggestions.map(s => (
          <button key={s} onClick={() => sendMessage(s)} style={{ whiteSpace: 'nowrap', padding: '6px 14px', background: 'rgba(168,85,247,0.1)', border: '1px solid rgba(168,85,247,0.25)', borderRadius: 20, color: 'rgba(255,255,255,0.7)', fontSize: 12, cursor: 'pointer', flexShrink: 0 }}>
            {s}
          </button>
        ))}
      </div>

      {/* Messages */}
      <div style={{ flex: 1, padding: '16px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 16 }}>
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
                <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'linear-gradient(135deg,#a855f7,#f43f5e)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, flexShrink: 0 }}>🤖</div>
              )}
              <div className={msg.role === 'user' ? 'chat-bubble-user' : 'chat-bubble-ai'} style={{ padding: '12px 16px', fontSize: 14, lineHeight: 1.6, whiteSpace: 'pre-line' }}>
                {msg.text}
                <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.3)', marginTop: 4, textAlign: msg.role === 'user' ? 'right' : 'left' }}>
                  {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {loading && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ display: 'flex', gap: 10, alignItems: 'flex-end' }}>
            <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'linear-gradient(135deg,#a855f7,#f43f5e)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14 }}>🤖</div>
            <div className="chat-bubble-ai" style={{ padding: '16px 20px' }}>
              <div style={{ display: 'flex', gap: 4 }}>
                {[0, 0.2, 0.4].map(d => (
                  <motion.div key={d} animate={{ y: [0, -6, 0] }} transition={{ duration: 0.6, delay: d, repeat: Infinity }} style={{ width: 6, height: 6, borderRadius: '50%', background: '#a855f7' }} />
                ))}
              </div>
            </div>
          </motion.div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Disclaimer */}
      <div style={{ padding: '0 16px 8px', fontSize: 11, color: 'rgba(255,255,255,0.3)', textAlign: 'center' }}>
        ⚕️ This AI provides general health information only. Always consult a qualified doctor for medical advice.
      </div>

      {/* Input area */}
      <div style={{ padding: '12px 16px', borderTop: '1px solid rgba(255,255,255,0.08)', background: 'rgba(26,10,46,0.95)' }}>
        <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end' }}>
          <div style={{ flex: 1, position: 'relative' }}>
            <textarea
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
              placeholder={anonymous ? `${t('safeToAsk')} (${t('anonymous')})` : t('askQuestion')}
              rows={1}
              style={{
                width: '100%', background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)',
                borderRadius: 16, padding: '12px 16px', color: 'white', outline: 'none', resize: 'none',
                fontFamily: 'inherit', fontSize: 14, lineHeight: 1.5, maxHeight: 120,
              }}
            />
          </div>
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={listening ? stopListening : startListening}
            style={{
              width: 44, height: 44, borderRadius: '50%', border: 'none', cursor: 'pointer',
              background: listening ? 'rgba(239,68,68,0.3)' : 'rgba(255,255,255,0.1)',
              color: listening ? '#ef4444' : 'rgba(255,255,255,0.6)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
          >
            {listening ? <MicOff size={18} /> : <Mic size={18} />}
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.9 }}
            onClick={() => sendMessage()}
            disabled={!input.trim() || loading}
            style={{
              width: 44, height: 44, borderRadius: '50%', border: 'none', cursor: 'pointer',
              background: input.trim() ? 'linear-gradient(135deg,#f43f5e,#a855f7)' : 'rgba(255,255,255,0.1)',
              color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: input.trim() ? '0 4px 20px rgba(244,63,94,0.4)' : 'none',
            }}
          >
            <Send size={18} />
          </motion.button>
        </div>
        {listening && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ textAlign: 'center', marginTop: 8, fontSize: 12, color: '#ef4444', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
            <motion.div animate={{ scale: [1, 1.3, 1] }} transition={{ repeat: Infinity, duration: 0.8 }} style={{ width: 8, height: 8, borderRadius: '50%', background: '#ef4444' }} />
            {t('listening')}
          </motion.div>
        )}
      </div>
      <BottomNav />
    </div>
  );
}
