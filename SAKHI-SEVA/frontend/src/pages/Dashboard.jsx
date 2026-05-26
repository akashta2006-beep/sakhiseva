import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Calendar, Heart, AlertTriangle, BookOpen, MessageCircle, FileText, BarChart2, LogOut, Bell, Droplets } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import LanguageSelector from '../components/LanguageSelector';
import BottomNav from '../components/BottomNav';
import toast from 'react-hot-toast';

const getGreeting = () => {
  const h = new Date().getHours();
  if (h < 12) return { text: 'Good Morning', emoji: '🌅' };
  if (h < 17) return { text: 'Good Afternoon', emoji: '☀️' };
  return { text: 'Good Evening', emoji: '🌙' };
};

const healthTips = [
  { tip: 'Stay hydrated! Drink at least 8 glasses of water today.', icon: '💧', color: '#3b82f6' },
  { tip: 'Light exercise like walking can reduce period cramps by 40%.', icon: '🚶‍♀️', color: '#10b981' },
  { tip: 'Eating iron-rich foods helps replenish blood loss during periods.', icon: '🥬', color: '#84cc16' },
  { tip: 'Track your mood daily — it helps predict your cycle better.', icon: '😊', color: '#f59e0b' },
  { tip: 'Change your pad every 4-6 hours to prevent infections.', icon: '🌸', color: '#f43f5e' },
];

export default function Dashboard() {
  const { user, logout } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const greeting = getGreeting();
  const [tip] = useState(healthTips[Math.floor(Math.random() * healthTips.length)]);
  const [notifications] = useState(2);

  // Mock period data
  const periodData = {
    nextPeriod: 8,
    cycleDay: 14,
    cycleLength: 28,
    lastPeriod: '2025-05-11',
    mood: '😊',
    painLevel: 2,
  };

  const quickActions = [
    { icon: '📅', label: t('periodTracker'), to: '/tracker', color: '#f43f5e', desc: `${periodData.nextPeriod} days to next` },
    { icon: '🥗', label: t('nutrition') || 'Nutrition', to: '/nutrition', color: '#10b981', desc: 'AI diet tracker' },
    { icon: '🤖', label: t('chatbot'), to: '/chatbot', color: '#a855f7', desc: 'Ask anything' },
    { icon: '🏫', label: t('reportIssue'), to: '/report', color: '#3b82f6', desc: 'School hygiene' },
    { icon: '📚', label: t('awarenessHub'), to: '/awareness', color: '#10b981', desc: 'Learn & grow' },
    { icon: '🏘️', label: t('village') || 'Villages', to: '/villages', color: '#a855f7', desc: 'Healthcare stats' },
    { icon: '🆘', label: t('sos') || 'SOS', to: '/sos', color: '#ef4444', desc: 'Emergency help' },
    { icon: '📱', label: t('ussdMenu') || 'USSD', to: '/ussd', color: '#f59e0b', desc: '*123# access' },
  ];

  const recentActivity = [
    { icon: '📅', text: 'Period logged on May 11', time: '14 days ago', color: '#f43f5e' },
    { icon: '🤖', text: 'Asked about cramp remedies', time: '2 days ago', color: '#a855f7' },
    { icon: '🏫', text: 'Reported water shortage at school', time: '5 days ago', color: '#3b82f6' },
  ];

  return (
    <div style={{ minHeight: '100vh', paddingBottom: 80 }}>
      {/* Header */}
      <div style={{
        padding: '20px 24px 0',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <div>
          <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 13 }}>{greeting.emoji} {greeting.text}</p>
          <h1 style={{ fontSize: 22, fontWeight: 800, marginTop: 2 }}>
            {t('welcome')}, <span style={{ background: 'linear-gradient(135deg,#f43f5e,#a855f7)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{user?.name?.split(' ')[0] || 'Sakhi'}</span> 🌸
          </h1>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <LanguageSelector compact />
          <div style={{ position: 'relative' }}>
            <button style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '50%', width: 40, height: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'white' }}>
              <Bell size={18} />
            </button>
            {notifications > 0 && (
              <div style={{ position: 'absolute', top: -4, right: -4, background: '#f43f5e', borderRadius: '50%', width: 18, height: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 700 }}>{notifications}</div>
            )}
          </div>
          <button onClick={() => { logout(); navigate('/'); }} style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '50%', width: 40, height: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'rgba(255,255,255,0.6)' }}>
            <LogOut size={16} />
          </button>
        </div>
      </div>

      <div style={{ padding: '20px 24px' }}>
        {/* Period Status Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="glass-card"
          style={{ padding: 24, marginBottom: 20, background: 'linear-gradient(135deg,rgba(244,63,94,0.15),rgba(168,85,247,0.1))', border: '1px solid rgba(244,63,94,0.2)' }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.6)', marginBottom: 4 }}>{t('nextPeriod')}</div>
              <div style={{ fontSize: 42, fontWeight: 900, color: '#f43f5e' }}>{periodData.nextPeriod}</div>
              <div style={{ fontSize: 14, color: 'rgba(255,255,255,0.6)' }}>{t('daysAway')}</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.5)', marginBottom: 12 }}>Cycle Progress</div>
              <div style={{ display: 'flex', gap: 20 }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 20, fontWeight: 700, color: '#a855f7' }}>{periodData.cycleDay}</div>
                  <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)' }}>Day</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 20, fontWeight: 700, color: '#10b981' }}>{periodData.cycleLength}</div>
                  <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)' }}>Length</div>
                </div>
              </div>
            </div>
          </div>
          {/* Progress bar */}
          <div style={{ marginTop: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: 12, color: 'rgba(255,255,255,0.4)' }}>
              <span>Cycle Day {periodData.cycleDay}</span>
              <span>{Math.round((periodData.cycleDay / periodData.cycleLength) * 100)}%</span>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.1)', borderRadius: 4, height: 6, overflow: 'hidden' }}>
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${(periodData.cycleDay / periodData.cycleLength) * 100}%` }}
                transition={{ duration: 1, delay: 0.3 }}
                style={{ height: '100%', background: 'linear-gradient(90deg,#f43f5e,#a855f7)', borderRadius: 4 }}
              />
            </div>
          </div>
          <button onClick={() => navigate('/tracker')} style={{ marginTop: 16, background: 'rgba(244,63,94,0.2)', border: '1px solid rgba(244,63,94,0.3)', borderRadius: 10, padding: '8px 16px', color: '#f43f5e', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
            View Tracker →
          </button>
        </motion.div>

        {/* Health Tip */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="glass-card"
          style={{ padding: 18, marginBottom: 20, display: 'flex', gap: 14, alignItems: 'center', border: `1px solid ${tip.color}30` }}
        >
          <div style={{ fontSize: 32 }}>{tip.icon}</div>
          <div>
            <div style={{ fontSize: 11, color: tip.color, fontWeight: 600, marginBottom: 4, textTransform: 'uppercase', letterSpacing: 1 }}>💡 Daily Health Tip</div>
            <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.8)', lineHeight: 1.5 }}>{tip.tip}</div>
          </div>
        </motion.div>

        {/* Quick Actions */}
        <div style={{ marginBottom: 24 }}>
          <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 14, color: 'rgba(255,255,255,0.8)' }}>{t('quickActions')}</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 12 }}>
            {quickActions.map((action, i) => (
              <motion.button
                key={action.label}
                initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.06 }}
                whileHover={{ scale: 1.05, y: -2 }} whileTap={{ scale: 0.95 }}
                onClick={() => navigate(action.to)}
                style={{
                  background: `${action.color}12`,
                  border: `1px solid ${action.color}30`,
                  borderRadius: 16, padding: '16px 10px',
                  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
                  cursor: 'pointer', color: 'white',
                }}
              >
                <div style={{ fontSize: 28 }}>{action.icon}</div>
                <div style={{ fontSize: 11, fontWeight: 700, color: action.color }}>{action.label}</div>
                <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.4)' }}>{action.desc}</div>
              </motion.button>
            ))}
          </div>
        </div>

        {/* Recent Activity */}
        <div>
          <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 14, color: 'rgba(255,255,255,0.8)' }}>{t('recentActivity')}</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {recentActivity.map((item, i) => (
              <motion.div
                key={i} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 + i * 0.1 }}
                className="glass-card"
                style={{ padding: '14px 18px', display: 'flex', alignItems: 'center', gap: 14 }}
              >
                <div style={{ fontSize: 22 }}>{item.icon}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.8)' }}>{item.text}</div>
                  <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', marginTop: 2 }}>{item.time}</div>
                </div>
                <div style={{ width: 6, height: 6, borderRadius: '50%', background: item.color }} />
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      <BottomNav />
    </div>
  );
}
