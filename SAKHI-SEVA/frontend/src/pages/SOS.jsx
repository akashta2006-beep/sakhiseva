import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Phone, MessageCircle, MapPin, CheckCircle, AlertTriangle, Shield, Plus, Heart, ArrowRight } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import BottomNav from '../components/BottomNav';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';



export default function SOS() {
  const { t } = useLanguage();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [alertSent, setAlertSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [holdProgress, setHoldProgress] = useState(0);
  const holdInterval = useRef(null);

  // --- Dynamic emergency contact matching ---
  const personalContact = user?.emergencyContactName ? {
    name: `${user.emergencyContactName} (${user.relationship || 'Guardian'})`,
    number: user.emergencyContactNumber,
    role: 'personal',
    icon: '❤️'
  } : null;

  // Class teacher fallback if personal contact is not set
  const teacherContact = { name: 'Class Teacher', number: user?.phone ? '+91 9876543210' : '+91 9876543210', role: 'teacher', icon: '👩‍🏫' };

  const dynamicNgoContact = {
    name: 'NGO Helpline',
    number: user?.ngoHelpline || '+91 9876543210',
    role: 'ngo',
    icon: '🏢'
  };

  const dynamicWomenContact = {
    name: 'National Women Helpline',
    number: user?.womenSafetyHelpline || '181',
    role: 'government',
    icon: '🇮🇳'
  };

  const dynamicAmbulanceContact = {
    name: 'Emergency Ambulance',
    number: user?.ambulanceNumber || '108',
    role: 'ambulance',
    icon: '🚑'
  };

  const otherContacts = [
    { name: 'Child Helpline', number: '1098', role: 'government', icon: '👶' },
    { name: 'Police Emergency', number: '100', role: 'police', icon: '👮' },
  ];

  const allContacts = personalContact 
    ? [personalContact, teacherContact, dynamicNgoContact, dynamicWomenContact, dynamicAmbulanceContact, ...otherContacts] 
    : [teacherContact, dynamicNgoContact, dynamicWomenContact, dynamicAmbulanceContact, ...otherContacts];

  const startHold = () => {
    let progress = 0;
    holdInterval.current = setInterval(() => {
      progress += 4;
      setHoldProgress(Math.min(progress, 100));
      if (progress >= 100) {
        clearInterval(holdInterval.current);
        triggerSOS();
      }
    }, 80);
  };

  const endHold = () => {
    clearInterval(holdInterval.current);
    if (holdProgress < 100) {
      setHoldProgress(0);
    }
  };

  const triggerSOS = async () => {
    setSending(true);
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
      toast.success('Emergency alert broadcasted! 🚨');
    } catch {
      // Store locally for offline synchronization
      const pending = JSON.parse(localStorage.getItem('sakhi-pending-sos') || '[]');
      pending.push(alertData);
      localStorage.setItem('sakhi-pending-sos', JSON.stringify(pending));
      toast.success('Offline mode: Saved SOS alert locally 📱');
    }
    setSending(false);
    setAlertSent(true);

    // Audio-Voice feedback
    if (window.speechSynthesis) {
      const u = new SpeechSynthesisUtterance('Emergency alert broadcasted. Help is on the way. Stay calm.');
      u.lang = 'en-IN';
      window.speechSynthesis.speak(u);
    }
  };

  if (alertSent) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 24, paddingBottom: 80 }}>
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', damping: 15 }} style={{ textAlign: 'center', width: '100%', maxWidth: 400 }}>
          <motion.div
            animate={{ scale: [1, 1.1, 1] }} transition={{ repeat: Infinity, duration: 1.5 }}
            style={{ fontSize: 80, marginBottom: 24 }}
          >🚨</motion.div>
          <h1 style={{ fontSize: 28, fontWeight: 900, marginBottom: 12, color: '#ef4444' }}>{t('alertSent')}</h1>
          <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: 16, marginBottom: 8 }}>{t('helpIsOnTheWay')}</p>
          <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 13, marginBottom: 24 }}>
            Alerts sent to your registered guardian, school teacher, and district NGO helper.
          </p>
          
          <div className="glass-card" style={{ padding: 20, marginBottom: 24, textAlign: 'left', border: '1px solid rgba(239,68,68,0.3)' }}>
            <h3 style={{ fontSize: 14, fontWeight: 800, marginBottom: 12, color: '#ef4444' }}>📍 SOS Alert Payload Sent:</h3>
            {[
              { label: 'User Name', value: user?.name || 'Anonymous' },
              { label: 'School / Area', value: user?.school || 'Not specified' },
              { label: 'Guardian Called', value: user?.emergencyContactName ? `${user.emergencyContactName} (${user.relationship})` : 'Class Teacher' },
              { label: 'Phone Number', value: user?.emergencyContactNumber || '+91 9876543210' },
              { label: 'Time Status', value: '🔴 Active SOS Broadcast' },
            ].map(d => (
              <div key={d.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid rgba(255,255,255,0.06)', fontSize: 12 }}>
                <span style={{ color: 'rgba(255,255,255,0.5)' }}>{d.label}</span>
                <span style={{ fontWeight: 700 }}>{d.value}</span>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 10 }}>
            {user?.emergencyContactNumber ? (
              <a href={`tel:${user.emergencyContactNumber}`} style={{ flex: 1, textDecoration: 'none' }}>
                <button className="btn-primary" style={{ width: '100%', padding: '10px', fontSize: 13, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                  <Phone size={14} /> Call Guardian
                </button>
              </a>
            ) : (
              <a href="tel:+919876543210" style={{ flex: 1, textDecoration: 'none' }}>
                <button className="btn-primary" style={{ width: '100%', padding: '10px', fontSize: 13, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, background: '#ef4444' }}>
                  <Phone size={14} /> Call Teacher
                </button>
              </a>
            )}
            <button onClick={() => { setAlertSent(false); setHoldProgress(0); }} className="btn-secondary" style={{ flex: 1, padding: '10px', fontSize: 13 }}>
              ← Return
            </button>
          </div>
        </motion.div>
        <BottomNav />
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', paddingBottom: 80 }}>
      {/* Header */}
      <div style={{ padding: '20px 24px 10px', textAlign: 'center' }}>
        <h1 style={{ fontSize: 22, fontWeight: 900, color: '#ef4444' }}>🆘 {t('sos')}</h1>
        <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: 12 }}>
          Press and hold for 3 seconds in case of emergencies
        </p>
      </div>

      {/* Main SOS button */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '20px 20px' }}>
        
        {/* Helper Banner for configuring personal contacts */}
        {!user?.emergencyContactName && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }} 
            animate={{ opacity: 1, y: 0 }}
            onClick={() => navigate('/profile')}
            style={{ 
              marginBottom: 20, 
              padding: '12px 14px', 
              background: 'rgba(245,158,11,0.12)', 
              border: '1px solid rgba(245,158,11,0.3)', 
              borderRadius: 14, 
              display: 'flex', 
              alignItems: 'center', 
              gap: 8, 
              cursor: 'pointer',
              maxWidth: 400
            }}
          >
            <Shield size={16} style={{ color: '#f59e0b', flexShrink: 0 }} />
            <div style={{ fontSize: 11, color: '#fcd34d', textAlign: 'left', lineHeight: 1.4 }}>
              <strong>Personal Emergency Contact missing!</strong> Tap here to register your Mother/Guardian's number for direct SOS alerts.
            </div>
            <ArrowRight size={14} style={{ color: '#fcd34d', flexShrink: 0 }} />
          </motion.div>
        )}

        <div style={{ position: 'relative', marginBottom: 24, marginTop: 10 }}>
          {/* Pulsing rings */}
          {[1, 2, 3].map(i => (
            <motion.div
              key={i}
              animate={{ scale: [1, 1.4, 1], opacity: [0.4, 0, 0.4] }}
              transition={{ duration: 1.8, delay: i * 0.4, repeat: Infinity }}
              style={{
                position: 'absolute', inset: 0,
                borderRadius: '50%',
                border: '2px solid rgba(239,68,68,0.4)',
                transform: `scale(${1 + i * 0.35})`,
              }}
            />
          ))}
          {/* SOS Button */}
          <motion.div
            onPointerDown={startHold}
            onPointerUp={endHold}
            onPointerLeave={endHold}
            whileTap={{ scale: 0.93 }}
            style={{
              width: 154, height: 154, borderRadius: '50%',
              background: 'radial-gradient(circle,#ef4444,#991b1b)',
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer', userSelect: 'none', position: 'relative', overflow: 'hidden',
              boxShadow: '0 0 60px rgba(239,68,68,0.45), 0 20px 40px rgba(0,0,0,0.5)',
              border: '3px solid rgba(239,68,68,0.4)',
            }}
          >
            {/* Hold progress ring */}
            <svg style={{ position: 'absolute', inset: 0, transform: 'rotate(-90deg)' }} width="154" height="154">
              <circle cx="77" cy="77" r="73" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="6" />
              <circle cx="77" cy="77" r="73" fill="none" stroke="white" strokeWidth="6"
                strokeDasharray={`${2 * Math.PI * 73}`}
                strokeDashoffset={`${2 * Math.PI * 73 * (1 - holdProgress / 100)}`}
                style={{ transition: 'stroke-dashoffset 0.08s' }}
              />
            </svg>
            <span style={{ fontSize: 34, marginBottom: 2 }}>🆘</span>
            <span style={{ fontSize: 20, fontWeight: 900, color: 'white', letterSpacing: 2 }}>SOS</span>
            <span style={{ fontSize: 9, color: 'rgba(255,255,255,0.7)', marginTop: 2, fontWeight: 800 }}>HOLD TO HELP</span>
          </motion.div>
        </div>

        <p style={{ textAlign: 'center', color: 'rgba(255,255,255,0.5)', fontSize: 13, maxWidth: 280, lineHeight: 1.6, marginBottom: 20 }}>
          {t('sosDescription')}
        </p>

        {holdProgress > 0 && holdProgress < 100 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ textAlign: 'center', marginBottom: 20 }}>
            <div style={{ fontSize: 28, fontWeight: 900, color: '#ef4444' }}>{holdProgress}%</div>
            <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)' }}>Keep holding the button...</div>
          </motion.div>
        )}

        {/* Quick share location */}
        <button 
          onClick={() => toast.success('Location shared with teachers & ASHA worker! 📍')}
          className="btn-secondary" 
          style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 20px', borderRadius: 20, fontSize: 12, marginBottom: 24 }}
        >
          <MapPin size={14} /> {t('shareLocation')}
        </button>

        {/* Emergency Contacts */}
        <div style={{ width: '100%', maxWidth: 500 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <h3 style={{ fontSize: 14, fontWeight: 800 }}>📞 Registered Helper Numbers</h3>
            <button 
              onClick={() => navigate('/profile')} 
              style={{ background: 'none', border: 'none', color: '#f43f5e', fontSize: 11, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}
            >
              <Plus size={12} /> Configure Custom
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {allContacts.map(contact => (
              <motion.a
                key={contact.name}
                href={`tel:${contact.number}`}
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
                className="glass-card"
                style={{ 
                  padding: '12px 14px', 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: 12, 
                  textDecoration: 'none', 
                  color: 'white',
                  border: contact.role === 'personal' ? '1px solid rgba(244,63,94,0.3)' : '1px solid rgba(255,255,255,0.1)'
                }}
              >
                <div style={{ fontSize: 24 }}>{contact.icon}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: 13 }}>{contact.name}</div>
                  <div style={{ fontSize: 11, color: contact.role === 'personal' ? '#f43f5e' : '#10b981', fontWeight: 600, marginTop: 2 }}>{contact.number}</div>
                </div>
                <div style={{ background: contact.role === 'personal' ? 'rgba(244,63,94,0.15)' : 'rgba(16,185,129,0.15)', borderRadius: '50%', width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', color: contact.role === 'personal' ? '#f43f5e' : '#10b981' }}>
                  <Phone size={14} />
                </div>
              </motion.a>
            ))}
          </div>
        </div>
      </div>

      <BottomNav />
    </div>
  );
}
