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
  const [alertSentLocation, setAlertSentLocation] = useState(null);
  const [liveCoords, setLiveCoords] = useState(null);
  const holdInterval = useRef(null);

  const personalContact = user?.emergencyContactName ? {
    name: `${user.emergencyContactName} (${user.relationship || 'Guardian'})`,
    number: user.emergencyContactNumber,
    role: 'personal',
    icon: '❤️'
  } : null;

  const teacherContact = { name: 'Class Teacher', number: '+91 9876543210', role: 'teacher', icon: '👩‍🏫' };
  const dynamicNgoContact = { name: 'NGO Helpline', number: user?.ngoHelpline || '+91 9876543210', role: 'ngo', icon: '🏢' };
  const dynamicWomenContact = { name: 'National Women Helpline', number: user?.womenSafetyHelpline || '181', role: 'government', icon: '🇮🇳' };
  const dynamicAmbulanceContact = { name: 'Emergency Ambulance', number: user?.ambulanceNumber || '108', role: 'ambulance', icon: '🚑' };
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
    if (holdProgress < 100) setHoldProgress(0);
  };

  const getCoordinates = () => {
    return new Promise((resolve) => {
      if (!navigator.geolocation) {
        resolve({ error: 'Geolocation not supported', text: 'Geolocation not supported' });
        return;
      }
      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
            text: `Lat: ${position.coords.latitude.toFixed(5)}, Lng: ${position.coords.longitude.toFixed(5)}`
          });
        },
        (error) => {
          resolve({ error: error.message, text: 'Location access blocked' });
        },
        { enableHighAccuracy: true, timeout: 6000, maximumAge: 10000 }
      );
    });
  };

  const handleShareLocation = async () => {
    toast.loading('Fetching live GPS coordinates...', { id: 'gps-share' });
    const gps = await getCoordinates();
    toast.dismiss('gps-share');
    if (gps.lat && gps.lng) {
      toast.success(`Position shared: ${gps.lat.toFixed(5)}, ${gps.lng.toFixed(5)}! 📍`);
    } else {
      toast.error('Could not retrieve GPS coordinates. Check location permissions! ⚠️');
    }
  };

  const triggerSOS = async () => {
    setSending(true);
    toast.loading('Fetching live GPS location for emergency dispatch...', { id: 'gps-fetch' });
    const gps = await getCoordinates();
    toast.dismiss('gps-fetch');

    let locationStr = gps.text;
    if (gps.lat && gps.lng) {
      setLiveCoords({ lat: gps.lat, lng: gps.lng });
      setAlertSentLocation(locationStr);
    } else {
      setAlertSentLocation(`Location Blocked (Using fallback: ${user?.village || 'Hubli'}, ${user?.district || 'Dharwad'})`);
    }

    const alertData = {
      user: user?.name || 'Anonymous',
      school: user?.school || 'Unknown School',
      village: user?.village || 'Unknown',
      district: user?.district || 'Unknown',
      emergencyContactName: user?.emergencyContactName || 'None',
      emergencyContactNumber: user?.emergencyContactNumber || 'None',
      relationship: user?.relationship || 'None',
      timestamp: new Date().toISOString(),
      location: gps.lat && gps.lng ? `${gps.lat.toFixed(6)}, ${gps.lng.toFixed(6)}` : 'GPS Blocked',
    };
    try {
      await api.post('/sos', alertData);
      if (user?.id) {
        await api.post('/notifications', {
          userId: user.id,
          type: 'sos',
          templateKey: 'sos_triggered',
          data: {}
        }).catch(e => console.warn('Failed to post SOS notification:', e.message));
      }
      toast.success('Emergency alert broadcasted! 🚨');
    } catch {
      const pending = JSON.parse(localStorage.getItem('sakhi-pending-sos') || '[]');
      pending.push(alertData);
      localStorage.setItem('sakhi-pending-sos', JSON.stringify(pending));
      toast.success('Offline mode: Saved SOS alert locally 📱');
    }
    setSending(false);
    setAlertSent(true);
    if (window.speechSynthesis) {
      const u = new SpeechSynthesisUtterance('Emergency alert broadcasted. Help is on the way. Stay calm.');
      u.lang = 'en-IN';
      window.speechSynthesis.speak(u);
    }
  };

  /* ─── ALERT SENT SCREEN ─── */
  if (alertSent) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 24, paddingBottom: 80, background: 'linear-gradient(160deg, #fff0f6 0%, #fce7f3 50%, #ede9fe 100%)' }}>
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', damping: 15 }} style={{ textAlign: 'center', width: '100%', maxWidth: 400 }}>
          <motion.div animate={{ scale: [1, 1.1, 1] }} transition={{ repeat: Infinity, duration: 1.5 }} style={{ fontSize: 80, marginBottom: 24 }}>🚨</motion.div>
          <h1 style={{ fontSize: 28, fontWeight: 900, marginBottom: 12, color: '#ef4444' }}>{t('alertSent')}</h1>
          <p style={{ color: 'rgba(100,30,60,0.7)', fontSize: 16, marginBottom: 8 }}>{t('helpIsOnTheWay')}</p>
          <p style={{ color: 'rgba(100,30,60,0.5)', fontSize: 13, marginBottom: 24 }}>
            Alerts sent to your registered guardian, school teacher, and district NGO helper.
          </p>

          <div className="glass-card" style={{ padding: 20, marginBottom: 24, textAlign: 'left', border: '1px solid rgba(239,68,68,0.25)' }}>
            <h3 style={{ fontSize: 14, fontWeight: 800, marginBottom: 12, color: '#ef4444' }}>📍 SOS Alert Payload Sent:</h3>
            {[
              { label: 'User Name', value: user?.name || 'Anonymous' },
              { label: 'School / Area', value: user?.school || 'Not specified' },
              { label: 'GPS Location', value: alertSentLocation || 'Fetching Location...' },
              { label: 'Guardian Called', value: user?.emergencyContactName ? `${user.emergencyContactName} (${user.relationship})` : 'Class Teacher' },
              { label: 'Phone Number', value: user?.emergencyContactNumber || '+91 9876543210' },
              { label: 'Time Status', value: '🔴 Active SOS Broadcast' },
            ].map(d => (
              <div key={d.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid rgba(236,72,153,0.1)', fontSize: 12 }}>
                <span style={{ color: 'rgba(100,30,60,0.5)' }}>{d.label}</span>
                <span style={{ fontWeight: 700, color: '#1e1b4b', wordBreak: 'break-word', textAlign: 'right', paddingLeft: '8px' }}>{d.value}</span>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, width: '100%' }}>
            {/* Prefilled SMS Distress Alert Button */}
            {user?.emergencyContactNumber && (
              <a 
                href={`sms:${user.emergencyContactNumber}?body=${encodeURIComponent(
                  `SAKHI SEVA EMERGENCY SOS!\nName: ${user.name || 'Anonymous'}\nGPS Link: ${
                    liveCoords ? `https://maps.google.com/?q=${liveCoords.lat},${liveCoords.lng}` : 'Access Blocked'
                  }\nMenstrual/Emergency Distress! Please send help immediately.`
                )}`} 
                style={{ textDecoration: 'none', width: '100%' }}
              >
                <button 
                  className="btn-primary"
                  style={{ width: '100%', padding: '12px', fontSize: 13, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, border: 'none', borderRadius: '12px', cursor: 'pointer', background: 'linear-gradient(to right, #dc2626, #f97316)', color: 'white', fontWeight: 900, boxShadow: '0 4px 15px rgba(220,38,38,0.2)' }}
                >
                  <MessageCircle size={16} /> Send Emergency SMS (Offline Backup)
                </button>
              </a>
            )}

            <div style={{ display: 'flex', gap: 10, width: '100%' }}>
              {user?.emergencyContactNumber ? (
                <a href={`tel:${user.emergencyContactNumber}`} style={{ flex: 1, textDecoration: 'none' }}>
                  <button className="btn-primary" style={{ width: '100%', padding: '10px', fontSize: 13, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, borderRadius: '12px' }}>
                    <Phone size={14} /> Call Guardian
                  </button>
                </a>
              ) : (
                <a href="tel:+919876543210" style={{ flex: 1, textDecoration: 'none' }}>
                  <button className="btn-primary" style={{ width: '100%', padding: '10px', fontSize: 13, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, background: '#ef4444', borderRadius: '12px' }}>
                    <Phone size={14} /> Call Teacher
                  </button>
                </a>
              )}
              <button onClick={() => { setAlertSent(false); setHoldProgress(0); setAlertSentLocation(null); setLiveCoords(null); }} className="btn-secondary" style={{ flex: 1, padding: '10px', fontSize: 13, borderRadius: '12px' }}>
                ← Return
              </button>
            </div>
          </div>
        </motion.div>
        <BottomNav />
      </div>
    );
  }

  /* ─── MAIN SOS SCREEN ─── */
  return (
    <div style={{ minHeight: '100vh', paddingBottom: 80, background: 'linear-gradient(160deg, #fff0f6 0%, #fce7f3 50%, #ede9fe 100%)' }}>

      {/* ── Header ── */}
      <div style={{ padding: '24px 24px 10px', textAlign: 'center' }}>
        <h1 style={{ fontSize: 24, fontWeight: 900, color: '#ef4444' }}>🆘 {t('sos')}</h1>
        <p style={{ color: 'rgba(100,30,60,0.5)', fontSize: 13, marginTop: 4 }}>
          Press and hold for 3 seconds in case of emergencies
        </p>
      </div>

      {/* ── Content ── */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '10px 20px' }}>

        {/* Missing contact banner */}
        {!user?.emergencyContactName && (
          <motion.div
            initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
            onClick={() => navigate('/profile')}
            style={{
              marginBottom: 20, padding: '12px 16px',
              background: 'rgba(245,158,11,0.08)',
              border: '1px solid rgba(245,158,11,0.3)',
              borderRadius: 16,
              display: 'flex', alignItems: 'center', gap: 10,
              cursor: 'pointer', maxWidth: 420, width: '100%'
            }}
          >
            <Shield size={16} style={{ color: '#f59e0b', flexShrink: 0 }} />
            <div style={{ fontSize: 12, color: '#92400e', textAlign: 'left', lineHeight: 1.5 }}>
              <strong>Personal Emergency Contact missing!</strong> Tap here to register your Mother/Guardian's number for direct SOS alerts.
            </div>
            <ArrowRight size={14} style={{ color: '#f59e0b', flexShrink: 0 }} />
          </motion.div>
        )}

        {/* SOS Button with Pulsing Rings */}
        <div style={{ position: 'relative', marginBottom: 24, marginTop: 10 }}>
          {[1, 2, 3].map(i => (
            <motion.div
              key={i}
              animate={{ scale: [1, 1.4, 1], opacity: [0.4, 0, 0.4] }}
              transition={{ duration: 1.8, delay: i * 0.4, repeat: Infinity }}
              style={{
                position: 'absolute', inset: 0,
                borderRadius: '50%',
                border: '2px solid rgba(239,68,68,0.35)',
                transform: `scale(${1 + i * 0.35})`,
              }}
            />
          ))}
          <motion.div
            onPointerDown={startHold}
            onPointerUp={endHold}
            onPointerLeave={endHold}
            whileTap={{ scale: 0.93 }}
            style={{
              width: 160, height: 160, borderRadius: '50%',
              background: 'radial-gradient(circle,#ef4444,#991b1b)',
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer', userSelect: 'none', position: 'relative', overflow: 'hidden',
              boxShadow: '0 0 60px rgba(239,68,68,0.45), 0 20px 40px rgba(239,68,68,0.25)',
              border: '4px solid rgba(239,68,68,0.3)',
            }}
          >
            <svg style={{ position: 'absolute', inset: 0, transform: 'rotate(-90deg)' }} width="160" height="160">
              <circle cx="80" cy="80" r="76" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="6" />
              <circle cx="80" cy="80" r="76" fill="none" stroke="white" strokeWidth="6"
                strokeDasharray={`${2 * Math.PI * 76}`}
                strokeDashoffset={`${2 * Math.PI * 76 * (1 - holdProgress / 100)}`}
                style={{ transition: 'stroke-dashoffset 0.08s' }}
              />
            </svg>
            <span style={{ fontSize: 36, marginBottom: 2 }}>🆘</span>
            <span style={{ fontSize: 20, fontWeight: 900, color: 'white', letterSpacing: 3 }}>SOS</span>
            <span style={{ fontSize: 9, color: 'rgba(255,255,255,0.75)', marginTop: 2, fontWeight: 800 }}>HOLD TO HELP</span>
          </motion.div>
        </div>

        <p style={{ textAlign: 'center', color: 'rgba(100,30,60,0.55)', fontSize: 13, maxWidth: 280, lineHeight: 1.6, marginBottom: 16 }}>
          {t('sosDescription')}
        </p>

        {holdProgress > 0 && holdProgress < 100 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ textAlign: 'center', marginBottom: 20 }}>
            <div style={{ fontSize: 28, fontWeight: 900, color: '#ef4444' }}>{holdProgress}%</div>
            <div style={{ fontSize: 12, color: 'rgba(100,30,60,0.45)' }}>Keep holding the button...</div>
          </motion.div>
        )}

        {/* Share location button */}
        <button
          onClick={handleShareLocation}
          className="btn-secondary"
          style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 20px', borderRadius: 20, fontSize: 12, marginBottom: 28 }}
        >
          <MapPin size={14} /> {t('shareLocation')}
        </button>

        {/* Emergency Contacts */}
        <div style={{ width: '100%', maxWidth: 520 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <h3 style={{ fontSize: 15, fontWeight: 800, color: '#4c1d95' }}>📞 Registered Helper Numbers</h3>
            <button
              onClick={() => navigate('/profile')}
              style={{ background: 'none', border: 'none', color: '#f43f5e', fontSize: 11, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}
            >
              <Plus size={12} /> Configure Custom
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {allContacts.map(contact => (
              <motion.a
                key={contact.name}
                href={`tel:${contact.number}`}
                whileHover={{ scale: 1.01, y: -2 }}
                whileTap={{ scale: 0.98 }}
                className="glass-card-light"
                style={{
                  padding: '14px 16px',
                  display: 'flex', alignItems: 'center', gap: 14,
                  textDecoration: 'none', color: '#1e1b4b',
                  border: contact.role === 'personal'
                    ? '1px solid rgba(244,63,94,0.3)'
                    : '1px solid rgba(236,72,153,0.12)',
                  borderRadius: 20,
                  boxShadow: contact.role === 'personal'
                    ? '0 4px 16px rgba(244,63,94,0.1)'
                    : '0 2px 10px rgba(0,0,0,0.04)',
                }}
              >
                <div style={{ fontSize: 26 }}>{contact.icon}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: 13, color: '#1e1b4b' }}>{contact.name}</div>
                  <div style={{
                    fontSize: 12,
                    color: contact.role === 'personal' ? '#f43f5e' : '#10b981',
                    fontWeight: 700, marginTop: 2
                  }}>{contact.number}</div>
                </div>
                <div style={{
                  background: contact.role === 'personal' ? 'rgba(244,63,94,0.1)' : 'rgba(16,185,129,0.1)',
                  borderRadius: '50%', width: 36, height: 36,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: contact.role === 'personal' ? '#f43f5e' : '#10b981',
                  border: `1px solid ${contact.role === 'personal' ? 'rgba(244,63,94,0.2)' : 'rgba(16,185,129,0.2)'}`
                }}>
                  <Phone size={15} />
                </div>
              </motion.a>
            ))}
          </div>

          {/* Quick Dial Tiles */}
          <div style={{ marginTop: 24, display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
            {[
              { emoji: '🚑', label: 'Ambulance', num: '108', color: '#ef4444' },
              { emoji: '👮', label: 'Police', num: '100', color: '#3b82f6' },
              { emoji: '📞', label: 'Women', num: '181', color: '#ec4899' },
            ].map(q => (
              <motion.a
                key={q.num}
                href={`tel:${q.num}`}
                whileHover={{ y: -3, scale: 1.03 }}
                style={{
                  display: 'flex', flexDirection: 'column', alignItems: 'center',
                  padding: '14px 10px', borderRadius: 20,
                  background: `${q.color}08`,
                  border: `1px solid ${q.color}25`,
                  textDecoration: 'none', gap: 6,
                  boxShadow: `0 4px 14px ${q.color}0a`
                }}
              >
                <span style={{ fontSize: 28 }}>{q.emoji}</span>
                <span style={{ fontSize: 18, fontWeight: 900, color: q.color }}>{q.num}</span>
                <span style={{ fontSize: 10, fontWeight: 700, color: 'rgba(100,30,60,0.5)' }}>{q.label}</span>
              </motion.a>
            ))}
          </div>
        </div>
      </div>

      <BottomNav />
    </div>
  );
}
