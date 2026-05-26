import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Phone, WifiOff, ChevronRight, ArrowRight, RefreshCw, Send, AlertTriangle } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import BottomNav from '../components/BottomNav';
import toast from 'react-hot-toast';
import api from '../utils/api';

// --- Static offline fallbacks in case the backend server is unreachable ---
const OFFLINE_USSD_FLOWS = {
  main: {
    message: 'Welcome to Sakhi Seva 🌸\nMenstrual Health Support\n\n1. Period Tracking\n2. Health Tips\n3. Emergency SOS\n4. Ask Anonymously\n5. School Report\n0. Language/भाषा/ಭಾಷೆ',
  },
  '1': {
    message: 'PERIOD TRACKER 📅\n\n1. Log Period Start Today\n2. Log Period End\n3. Get Next Period Date\n4. Check Cycle Day\n\n0. Back to Main Menu',
  },
  '1*1': { message: 'Period start logged for today.\n\nYour next predicted period:\n→ June 8, 2025 (in ~28 days)\n\nReply 0 for main menu' },
  '1*3': { message: 'Based on your last log:\n\nNext Period Expected:\n📅 June 8, 2025\n⏰ In approximately 14 days\n\nFertile Window: May 25-31\n\nReply 0 for main menu' },
  '2': {
    message: 'HEALTH TIPS 💊\n\n"Change your pad every 4-6 hours to prevent infections. Wash hands before and after changing."\n\n1. Next Tip\n2. Nutrition Tips\n3. Exercise Tips\n4. Myth of the Day\n\n0. Back',
  },
  '2*4': { message: 'MYTH BUSTER 🔬\n\nMYTH: Girls cannot go to school during periods.\n\nFACT: Periods are normal! Girls SHOULD attend school. Bring extra supplies and inform a female teacher if needed.\n\nReply 0 for main menu' },
  '3': {
    message: '🆘 EMERGENCY HELP\n\nCritical numbers:\n📞 Women Helpline: 181\n📞 Child Helpline: 1098\n\n1. Alert my teacher now\n2. Alert NGO helpline\n\n0. Back to main menu',
  },
  '3*1': { message: '✅ ALERT SENT!\n\nYour teacher has been notified.\n- School: GPS Hubli\n- Time: Now\n\nStay calm. Help is coming.\n\nReply 0 for main menu' },
  '4': {
    message: 'ANONYMOUS HELP 🛡️\n\nYour identity is protected.\nAsk any health question:\n\n1. Why are my periods irregular?\n2. How to manage cramps?\n3. What is PCOS?\n\n0. Back',
  },
  '4*2': { message: 'CRAMP RELIEF TIPS 💊\n\n• Apply warm compress to abdomen\n• Walk gently for 10-15 mins\n• Drink warm water or ginger tea\n\nIf pain is severe (>7/10), see doctor!\n\nReply 0 for main menu' },
  '5': {
    message: 'SCHOOL HYGIENE REPORT 🏫\n\nWhat issue do you want to report?\n\n1. No water in toilets\n2. No sanitary pads\n3. Dirty/broken toilets\n\n0. Back to main menu',
  },
  '5*1': { message: '✅ REPORT RECEIVED\n\nWater shortage report submitted for your school.\n\nReport ID: #RPT2847\nStatus: Forwarded to NGO\n\nReply 0 for main menu' },
  '0': {
    message: 'LANGUAGE / भाषा / ಭಾಷೆ\n\n1. English\n2. हिंदी (Hindi)\n3. ಕನ್ನಡ (Kannada)\n\n0. Back to main menu',
  },
};

export default function USSDInfo() {
  const { t, language } = useLanguage();

  // Dial states
  const [phoneNumber, setPhoneNumber] = useState('+91 9876543211');
  const [sessionActive, setSessionActive] = useState(false);
  const [sessionId, setSessionId] = useState('');
  const [ussdInput, setUssdInput] = useState('*1212#');
  
  // Accumulative inputs sequence matching Africa's Talking format (e.g. '1*3*0')
  const [accumulatedInput, setAccumulatedInput] = useState([]);
  
  // Display text on the simulated basic phone screen
  const [screenText, setScreenText] = useState('Enter *1212# and click Dial\n\n(कोशिश करें: *1212# डायल करें)');
  const [inputVal, setInputVal] = useState('');
  const [loading, setLoading] = useState(false);
  const [isOfflineMode, setIsOfflineMode] = useState(false);

  // Auto-fill dialing
  const handleKeypadPress = (char) => {
    if (!sessionActive) {
      // Typing dial code on main phone interface
      if (char === 'clear') {
        setUssdInput('');
      } else if (char === 'dial') {
        handleDial();
      } else {
        setUssdInput(prev => prev + char);
      }
    } else {
      // Session active — typing selection choice
      if (char === 'clear') {
        setInputVal('');
      } else if (char === 'dial' || char === '#') {
        if (inputVal.trim()) handleSendSelection(inputVal.trim());
      } else {
        setInputVal(prev => prev + char);
      }
    }
  };

  // 📞 Dial *1212# or *12122#
  const handleDial = async () => {
    const trimmedInput = ussdInput.trim();
    if (trimmedInput !== '*123#' && trimmedInput !== '*1212#' && trimmedInput !== '*12122#') {
      return toast.error('Dial *1212# or *12122# to access Sakhi Seva USSD!');
    }

    setLoading(true);
    const newSessionId = 'ussd_' + Date.now();
    setSessionId(newSessionId);
    setAccumulatedInput([]);
    setInputVal('');

    try {
      // Call stateful backend USSD route
      const res = await api.post('/ussd', {
        sessionId: newSessionId,
        serviceCode: trimmedInput,
        phoneNumber: phoneNumber,
        text: trimmedInput === '*12122#' ? '*12122#' : '' // Direct emergency code
      });

      // Strip CON/END telecom prefixes for clean display
      let text = res.data;
      if (text.startsWith('CON ')) text = text.substring(4);
      if (text.startsWith('END ')) text = text.substring(4);

      setScreenText(text);
      setSessionActive(true);
      setIsOfflineMode(false);
      toast.success('USSD Session Connected 📡');
    } catch (e) {
      console.log('Backend USSD unavailable, running offline simulation model', e);
      setIsOfflineMode(true);
      setSessionActive(true);
      if (trimmedInput === '*12122#') {
        setScreenText(`🚨 EMERGENCY PANIC DIALED!\nOffline Mode - Direct Call Simulated\n\nCalling Guardian: Priya's Mother (+91 9876543211)\nNGO Helpline: +91 9876543210\nWomen Safety: 181\n\nStay calm, help is coming! 💕`);
      } else {
        setScreenText(getOfflineMenu('main'));
      }
      toast.success('Connected (Offline Sandbox Mode) 📡');
    }
    setLoading(false);
  };

  // ✉️ Send Option Selection
  const handleSendSelection = async (selection) => {
    if (!selection) return;
    setLoading(true);

    // Build next accumulative path, e.g. ['1', '3']
    const nextInputs = [...accumulatedInput, selection];
    
    // In USSD standard, '0' goes back, but here if the path has '0' as back at root, we reset or pop
    // Let's check if the last entered selection is '0' and we are not in language menu
    let updatedInputs = [...nextInputs];
    if (selection === '0' && accumulatedInput.length > 0) {
      // Simple go back by removing last two items (the previous action + the '0' back choice)
      updatedInputs = accumulatedInput.slice(0, -1);
    }

    setAccumulatedInput(updatedInputs);
    const pathText = updatedInputs.join('*');

    if (isOfflineMode) {
      // Serve offline static screens
      const resultText = getOfflineMenu(pathText || 'main');
      setScreenText(resultText);
      setInputVal('');
      
      // If menu response doesn't start with CON (implied) or has END or session resets
      if (resultText.toLowerCase().includes('thank you') || resultText.toLowerCase().includes('healthy')) {
        setTimeout(() => {
          toast.success('Session completed.');
          handleHangUp();
        }, 3000);
      }
    } else {
      try {
        const res = await api.post('/ussd', {
          sessionId: sessionId,
          serviceCode: '*123#',
          phoneNumber: phoneNumber,
          text: pathText
        });

        let text = res.data;
        
        // Check if session ended
        const isEnd = text.startsWith('END');
        
        if (text.startsWith('CON ')) text = text.substring(4);
        if (text.startsWith('END ')) text = text.substring(4);

        setScreenText(text);
        setInputVal('');

        if (isEnd) {
          toast.success('Session completed.');
          setTimeout(() => {
            handleHangUp();
          }, 3500);
        }
      } catch (err) {
        toast.error('Session connection interrupted.');
        handleHangUp();
      }
    }
    setLoading(false);
  };

  const handleHangUp = () => {
    setSessionActive(false);
    setAccumulatedInput([]);
    setUssdInput('*1212#');
    setInputVal('');
    setScreenText('Enter *1212# and click Dial\n\n(कोशिश करें: *1212# डायल करें)');
  };

  const getOfflineMenu = (path) => {
    // English / Fallback menus
    const menu = OFFLINE_USSD_FLOWS[path];
    if (menu) return menu.message;
    
    // Parse to show generic option screen if not mapped
    const parts = path.split('*');
    const lastChoice = parts[parts.length - 1];
    return `Option ${lastChoice} selected.\n\nProcessing health inquiry details...\n\nReply 0 to go back.`;
  };

  return (
    <div style={{ minHeight: '100vh', paddingBottom: 90 }}>
      {/* Header */}
      <div style={{ padding: '20px 24px 12px' }}>
        <h1 style={{ fontSize: 22, fontWeight: 900, display: 'flex', alignItems: 'center', gap: 8 }}>
          📱 <span className="gradient-text">USSD Telecom Simulator</span>
        </h1>
        <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: 12, marginTop: 2 }}>
          Dial *1212# or *12122# to run rural offline healthcare services
        </p>
      </div>

      <div style={{ padding: '0 20px', display: 'flex', flexDirection: 'column', gap: 16 }}>
        {/* Connection Mode Bar */}
        <div 
          className="glass-card" 
          style={{ 
            padding: '12px 14px', 
            background: sessionActive ? 'rgba(16,185,129,0.08)' : 'rgba(255,255,255,0.04)', 
            border: `1px solid ${sessionActive ? 'rgba(16,185,129,0.25)' : 'rgba(255,255,255,0.1)'}`,
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'space-between'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 16 }}>📶</span>
            <div>
              <div style={{ fontSize: 12, fontWeight: 700 }}>
                {sessionActive ? 'Session Active (सिम्युलेटर सक्रिय)' : 'Ready to Dial (डायल करने के लिए तैयार)'}
              </div>
              <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.4)' }}>
                {isOfflineMode ? 'Running in Offline Sandbox Mode' : 'Connected directly to Express Stateful APIs'}
              </div>
            </div>
          </div>
          {sessionActive && (
            <span style={{ padding: '2px 8px', borderRadius: 10, background: '#10b981', color: 'white', fontSize: 10, fontWeight: 800 }}>
              ONLINE
            </span>
          )}
        </div>

        {/* Dynamic Simulator Row */}
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          {/* Phone body */}
          <div 
            style={{ 
              background: '#151525', 
              border: '4px solid rgba(255,255,255,0.15)', 
              borderRadius: 32, 
              padding: '24px 20px', 
              fontFamily: 'monospace', 
              width: '100%', 
              maxWidth: 328,
              boxShadow: '0 12px 40px rgba(0,0,0,0.5)'
            }}
          >
            {/* Speaker */}
            <div style={{ width: 60, height: 6, background: 'rgba(255,255,255,0.2)', borderRadius: 3, margin: '0 auto 16px' }} />

            {/* Screen */}
            <div 
              style={{ 
                background: '#1f2e22', 
                border: '2px solid #000', 
                borderRadius: 14, 
                padding: '14px', 
                minHeight: 190, 
                display: 'flex', 
                flexDirection: 'column', 
                justifyContent: 'space-between',
                boxShadow: 'inset 0 0 15px rgba(0,0,0,0.8)'
              }}
            >
              <div style={{ color: '#4ade80', fontSize: 9, display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(74,222,128,0.2)', paddingBottom: 4, marginBottom: 8 }}>
                <span>📶 Sakhi-Net</span>
                <span>*123#</span>
              </div>
              <div style={{ color: '#86efac', fontSize: 12, lineHeight: 1.6, whiteSpace: 'pre-line', flexGrow: 1 }}>
                {screenText}
              </div>
              {loading && (
                <div style={{ color: '#f59e0b', fontSize: 10, textAlign: 'center', marginTop: 4, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                  <RefreshCw size={10} className="animate-spin" /> Processing selection...
                </div>
              )}
            </div>

            {/* Inputs & Send Row */}
            <div style={{ display: 'flex', gap: 8, margin: '14px 0' }}>
              <input
                type="text"
                value={sessionActive ? inputVal : ussdInput}
                onChange={e => sessionActive ? setInputVal(e.target.value) : setUssdInput(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter') {
                    if (sessionActive) {
                      if (inputVal.trim()) handleSendSelection(inputVal.trim());
                    } else {
                      handleDial();
                    }
                  }
                }}
                placeholder={sessionActive ? "Enter reply choice..." : "Dial *1212#"}
                style={{
                  flex: 1,
                  background: 'rgba(0,0,0,0.4)',
                  border: '1px solid rgba(255,255,255,0.2)',
                  borderRadius: 10,
                  padding: '10px 12px',
                  color: '#86efac',
                  fontFamily: 'monospace',
                  fontSize: 13,
                  outline: 'none',
                  textAlign: 'center'
                }}
              />
              <button
                onClick={() => {
                  if (sessionActive) {
                    if (inputVal.trim()) handleSendSelection(inputVal.trim());
                  } else {
                    handleDial();
                  }
                }}
                style={{
                  background: 'linear-gradient(135deg,#10b981,#059669)',
                  border: 'none',
                  borderRadius: 10,
                  padding: '0 14px',
                  color: 'white',
                  cursor: 'pointer',
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <Send size={14} />
              </button>
            </div>

            {/* Retro Numeric Keypad */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 8 }}>
              {['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'].map(k => (
                <motion.button
                  key={k}
                  whileTap={{ scale: 0.88 }}
                  onClick={() => handleKeypadPress(k)}
                  style={{
                    background: 'rgba(255,255,255,0.06)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: 12,
                    padding: '12px 0',
                    color: '#86efac',
                    fontFamily: 'monospace',
                    fontSize: 16,
                    fontWeight: 700,
                    cursor: 'pointer',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.2)'
                  }}
                >
                  {k}
                </motion.button>
              ))}
            </div>

            {/* Call / End Session buttons */}
            <div style={{ display: 'flex', gap: 10, marginTop: 12 }}>
              {!sessionActive ? (
                <button
                  onClick={handleDial}
                  style={{
                    flex: 1,
                    padding: '10px',
                    borderRadius: 12,
                    border: 'none',
                    background: 'linear-gradient(135deg,#10b981,#3b82f6)',
                    color: 'white',
                    fontSize: 11,
                    fontWeight: 800,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 6
                  }}
                >
                  📞 Dial (डायल)
                </button>
              ) : (
                <button
                  onClick={handleHangUp}
                  style={{
                    flex: 1,
                    padding: '10px',
                    borderRadius: 12,
                    border: 'none',
                    background: 'linear-gradient(135deg,#ef4444,#b91c1c)',
                    color: 'white',
                    fontSize: 11,
                    fontWeight: 800,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 6
                  }}
                >
                  🔴 Hang Up (रद्द करें)
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Direct USSD Menu Reference Guide */}
        <div className="glass-card" style={{ padding: 18, marginBottom: 12 }}>
          <h3 style={{ fontSize: 14, fontWeight: 800, marginBottom: 10, color: 'rgba(255,255,255,0.8)' }}>
            📟 Interactive USSD Map (English, हिंदी, ಕನ್ನಡ)
          </h3>
          <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', marginBottom: 12, lineHeight: 1.4 }}>
            In compliance with telecom standards, you can dial combinations to traverse branches instantly. Try typing:
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 12, fontFamily: 'monospace' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 8px', borderRadius: 6, background: 'rgba(255,255,255,0.03)' }}>
              <span style={{ color: '#86efac' }}>*1212#</span>
              <span style={{ color: 'rgba(255,255,255,0.6)' }}>Initialize main menu</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 8px', borderRadius: 6, background: 'rgba(255,255,255,0.03)' }}>
              <span style={{ color: '#ef4444' }}>*12122#</span>
              <span style={{ color: 'rgba(255,255,255,0.6)' }}>Dial SOS helpline immediately</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 8px', borderRadius: 6, background: 'rgba(255,255,255,0.03)' }}>
              <span style={{ color: '#86efac' }}>1</span>
              <span style={{ color: 'rgba(255,255,255,0.6)' }}>Period Tracker options</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 8px', borderRadius: 6, background: 'rgba(255,255,255,0.03)' }}>
              <span style={{ color: '#86efac' }}>2*5</span>
              <span style={{ color: 'rgba(255,255,255,0.6)' }}>Quick Myth Buster Tip</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 8px', borderRadius: 6, background: 'rgba(255,255,255,0.03)' }}>
              <span style={{ color: '#86efac' }}>3*1</span>
              <span style={{ color: 'rgba(255,255,255,0.6)' }}>Dispatch SOS Alert to Teacher</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 8px', borderRadius: 6, background: 'rgba(255,255,255,0.03)' }}>
              <span style={{ color: '#86efac' }}>5*1</span>
              <span style={{ color: 'rgba(255,255,255,0.6)' }}>File Anonymous Water Shortage</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 8px', borderRadius: 6, background: 'rgba(255,255,255,0.03)' }}>
              <span style={{ color: '#86efac' }}>6*4</span>
              <span style={{ color: 'rgba(255,255,255,0.6)' }}>Government Welfare Eligibility</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 8px', borderRadius: 6, background: 'rgba(255,255,255,0.03)' }}>
              <span style={{ color: '#c084fc' }}>0*2</span>
              <span style={{ color: 'rgba(255,255,255,0.6)' }}>Switch Menu Language to HINDI</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 8px', borderRadius: 6, background: 'rgba(255,255,255,0.03)' }}>
              <span style={{ color: '#c084fc' }}>0*3</span>
              <span style={{ color: 'rgba(255,255,255,0.6)' }}>Switch Menu Language to KANNADA</span>
            </div>
          </div>
        </div>
      </div>

      <BottomNav />
    </div>
  );
}
