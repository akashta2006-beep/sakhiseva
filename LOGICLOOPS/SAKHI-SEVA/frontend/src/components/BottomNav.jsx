import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Home, MessageCircle, Calendar, AlertTriangle, BarChart2,
  BookOpen, FileText, Landmark, MoreHorizontal, X, Apple, MapPin, User, Heart
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const primaryItems = [
  { to: '/dashboard', icon: Home, label: 'Home' },
  { to: '/chatbot', icon: MessageCircle, label: 'Sakhi AI' },
  { to: '/sos', icon: AlertTriangle, label: 'SOS', danger: true },
  { to: '/tracker', icon: Calendar, label: 'Tracker' },
  { to: '/schemes', icon: Landmark, label: 'Schemes', special: true },
];

const moreItems = [
  { to: '/awareness', icon: BookOpen, label: 'Awareness' },
  { to: '/report', icon: FileText, label: 'Report' },
  { to: '/nutrition', icon: Apple, label: 'Nutrition' },
  { to: '/villages', icon: MapPin, label: 'Villages' },
  { to: '/profile', icon: User, label: 'Profile' },
  { to: '/admin', icon: BarChart2, label: 'Admin' },
  { to: '/yoga', icon: Heart, label: 'Yoga' },
  { to: '/ussd', icon: MessageCircle, label: 'USSD' },
];

export default function BottomNav() {
  const { t } = useLanguage();
  const [moreOpen, setMoreOpen] = useState(false);

  const getTranslatedLabel = (lbl) => {
    const mappings = {
      'Home': t('dashboard') || 'Home',
      'Sakhi AI': t('chatbot') || 'Sakhi AI',
      'SOS': t('sos') || 'SOS',
      'Tracker': t('periodTracker') || 'Tracker',
      'Schemes': t('govtSchemes') || 'Schemes',
      'Awareness': t('awarenessHub') || 'Awareness',
      'Report': t('reportIssue') || 'Report',
      'Nutrition': t('nutrition') || 'Nutrition',
      'Villages': t('village') || 'Villages',
      'Profile': t('profile') || 'Profile',
      'Admin': t('adminDashboard') || 'Admin',
      'USSD': t('ussdMenu') || 'USSD',
      'Yoga': t('exercise') || 'Yoga',
      'More Features': t('quickActions') || 'More Features',
      'More': t('more') || 'More'
    };
    return mappings[lbl] || lbl;
  };

  return (
    <>
      {/* More menu overlay */}
      <AnimatePresence>
        {moreOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setMoreOpen(false)}
              style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 49, backdropFilter: 'blur(4px)' }}
            />
            <motion.div
              initial={{ opacity: 0, y: 60 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 60 }}
              style={{
                position: 'fixed', bottom: 72, left: 16, right: 16, zIndex: 50,
                background: 'rgba(255, 255, 255, 0.95)', border: '1px solid rgba(236, 72, 153, 0.25)',
                borderRadius: 24, padding: '20px 16px', backdropFilter: 'blur(24px)',
                boxShadow: '0 20px 40px -15px rgba(236,72,153,0.18)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <span style={{ fontSize: 14, fontWeight: 700, color: '#1e1b4b' }}>{getTranslatedLabel('More Features')}</span>
                <button onClick={() => setMoreOpen(false)} style={{ background: 'rgba(236,72,153,0.1)', border: 'none', borderRadius: '50%', width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#4c1d95', cursor: 'pointer' }}>
                  <X size={14} />
                </button>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                {moreItems.map(({ to, icon: Icon, label }) => (
                  <NavLink
                    key={to} to={to}
                    onClick={() => setMoreOpen(false)}
                    style={({ isActive }) => ({
                      display: 'flex', alignItems: 'center', gap: 12, padding: '14px 16px',
                      borderRadius: 16, textDecoration: 'none',
                      background: isActive ? 'rgba(244,63,94,0.1)' : 'rgba(255,255,255,0.7)',
                      border: `1px solid ${isActive ? 'rgba(244,63,94,0.3)' : 'rgba(236,72,153,0.12)'}`,
                      color: isActive ? '#f43f5e' : '#1e1b4b',
                    })}
                  >
                    <Icon size={20} />
                    <span style={{ fontSize: 13, fontWeight: 600 }}>{getTranslatedLabel(label)}</span>
                  </NavLink>
                ))}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Main nav bar */}
      <nav className="bottom-nav">
        <div style={{ display: 'flex', justifyContent: 'space-around', alignItems: 'center' }}>
          {primaryItems.map(({ to, icon: Icon, label, danger, special }) => (
            <NavLink
              key={to} to={to}
              style={({ isActive }) => ({
                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3,
                padding: '4px 8px', borderRadius: 12, textDecoration: 'none',
                color: isActive
                  ? danger ? '#ef4444' : special ? '#f59e0b' : '#f43f5e'
                  : 'rgba(30, 27, 75, 0.55)',
                transition: 'all 0.2s', fontSize: 9, fontWeight: isActive ? 700 : 400,
                minWidth: 50,
              })}
            >
              {({ isActive }) => (
                <>
                  <motion.div whileTap={{ scale: 0.82 }} style={{ position: 'relative' }}>
                    {/* SOS glow pulse */}
                    {danger && (
                      <motion.div
                        animate={{ scale: [1, 1.5, 1], opacity: [0.6, 0, 0.6] }}
                        transition={{ repeat: Infinity, duration: 2 }}
                        style={{ position: 'absolute', inset: -6, borderRadius: '50%', background: 'rgba(239,68,68,0.2)' }}
                      />
                    )}
                    <Icon size={21} strokeWidth={isActive ? 2.5 : 1.8} />
                    {isActive && (
                      <motion.div
                        layoutId="nav-dot"
                        style={{
                          position: 'absolute', bottom: -6, left: '50%',
                          transform: 'translateX(-50%)',
                          width: 4, height: 4, borderRadius: '50%',
                          background: danger ? '#ef4444' : special ? '#f59e0b' : '#f43f5e',
                        }}
                      />
                    )}
                  </motion.div>
                  <span style={{ fontSize: 9 }}>{getTranslatedLabel(label)}</span>
                </>
              )}
            </NavLink>
          ))}

          {/* More button */}
          <button
            onClick={() => setMoreOpen(v => !v)}
            style={{
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3,
              padding: '4px 8px', borderRadius: 12, border: 'none', background: 'none',
              color: moreOpen ? '#f43f5e' : 'rgba(30, 27, 75, 0.55)',
              cursor: 'pointer', fontSize: 9, fontWeight: moreOpen ? 700 : 400, minWidth: 50,
            }}
          >
            <motion.div whileTap={{ scale: 0.82 }} animate={{ rotate: moreOpen ? 90 : 0 }}>
              <MoreHorizontal size={21} strokeWidth={moreOpen ? 2.5 : 1.8} />
            </motion.div>
            <span style={{ fontSize: 9 }}>{getTranslatedLabel('More')}</span>
          </button>
        </div>
      </nav>
    </>
  );
}
