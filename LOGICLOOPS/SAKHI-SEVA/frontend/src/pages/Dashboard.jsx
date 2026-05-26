import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Calendar, Heart, AlertTriangle, BookOpen, MessageCircle, FileText, BarChart2, LogOut, Droplets } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import LanguageSelector from '../components/LanguageSelector';
import BottomNav from '../components/BottomNav';
import NotificationPanel from '../components/NotificationPanel';
import toast from 'react-hot-toast';
import api from '../utils/api';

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

  const [periodData, setPeriodData] = useState({
    nextPeriod: '--',
    cycleDay: '--',
    cycleLength: 28,
    lastPeriod: '',
    mood: '😊',
    painLevel: 2,
    activePhase: 'Menstrual',
  });
  const [nutritionData, setNutritionData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.id) {
      // Trigger Smart AI Reminder compile on mount
      api.post(`/notifications/generate/${user.id}`).catch(err => {
        console.warn('AI Reminders generator failed:', err.message);
      });

      // Fetch Period Analytics
      api.get(`/period/${user.id}`)
        .then(res => {
          if (res.data && res.data.analytics) {
            const ana = res.data.analytics;
            // Calculate days to next period
            const today = new Date();
            const nextDate = new Date(ana.nextPeriodDate);
            const diffTime = nextDate.getTime() - today.getTime();
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            
            // Get last logged period details if available from logs
            let mood = '😊';
            let painLevel = 0;
            if (res.data.logs && res.data.logs.length > 0) {
              const sortedLogs = [...res.data.logs].sort((a, b) => new Date(b.startDate || b.createdAt) - new Date(a.startDate || a.createdAt));
              const latestLog = sortedLogs[0];
              mood = latestLog.mood || '😊';
              painLevel = latestLog.pain !== undefined ? latestLog.pain : 0;
            }

            setPeriodData({
              nextPeriod: diffDays > 0 ? diffDays : 0,
              cycleDay: ana.cycleDay || '--',
              cycleLength: ana.cycleLength || 28,
              lastPeriod: ana.lastPeriodStart || '',
              mood,
              painLevel,
              activePhase: ana.activePhase || 'Menstrual',
            });
          }
        })
        .catch(err => console.warn('Failed to fetch period analytics:', err));

      // Fetch Nutrition history to display AI Hemoglobin/Nutrition scores
      api.get(`/nutrition/history/${user.id}`)
        .then(res => {
          if (res.data && res.data.logs && res.data.logs.length > 0) {
            // Latest logged entry
            const latestLog = res.data.logs[0];
            setNutritionData(latestLog.aiPrediction);
          }
        })
        .catch(err => console.warn('Failed to fetch nutrition history:', err))
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [user?.id]);

  const quickActions = [
    { icon: '📅', label: t('periodTracker'), to: '/tracker', color: '#f43f5e', desc: periodData.nextPeriod !== '--' ? `${periodData.nextPeriod} days left` : 'Track cycles' },
    { icon: '🥗', label: t('nutrition') || 'Nutrition', to: '/nutrition', color: '#10b981', desc: nutritionData ? `Well: ${100 - nutritionData.malnutritionScore}%` : 'AI diet tracker' },
    { icon: '🧘‍♀️', label: 'Yoga Care', to: '/yoga', color: '#ec4899', desc: 'Pain relief' },
    { icon: '🤖', label: t('chatbot'), to: '/chatbot', color: '#a855f7', desc: 'Ask anything' },
    { icon: '🏫', label: t('reportIssue'), to: '/report', color: '#3b82f6', desc: 'School hygiene' },
    { icon: '📚', label: t('awarenessHub'), to: '/awareness', color: '#10b981', desc: 'Learn & grow' },
    { icon: '🏘️', label: t('village') || 'Villages', to: '/villages', color: '#a855f7', desc: 'Healthcare stats' },
    { icon: '🆘', label: t('sos') || 'SOS', to: '/sos', color: '#ef4444', desc: 'Emergency help' },
    { icon: '📱', label: t('ussdMenu') || 'USSD', to: '/ussd', color: '#f59e0b', desc: '*123# access' },
  ];

  const recentActivity = [
    { icon: '📅', text: periodData.lastPeriod ? `Period logged on ${periodData.lastPeriod}` : 'No periods logged yet', time: 'Latest activity', color: '#f43f5e' },
    { icon: '🥗', text: nutritionData ? `Daily diet analyzed (${nutritionData.anemiaRisk} Anemia Risk)` : 'No diet logged today', time: 'Nutrition update', color: '#10b981' },
    { icon: '🤖', text: 'Sakhi AI is ready to help you', time: 'Active now', color: '#a855f7' },
  ];

  return (
    <div style={{ minHeight: '100vh', paddingBottom: 80, background: 'linear-gradient(160deg, #fff0f6 0%, #fce7f3 50%, #ede9fe 100%)' }}>
      {/* Header */}
      <div style={{
        padding: '20px 24px 0',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <div>
          <p style={{ color: 'rgba(100,30,60,0.5)', fontSize: 13 }}>{greeting.emoji} {greeting.text}</p>
          <h1 style={{ fontSize: 22, fontWeight: 800, marginTop: 2, color: '#1e1b4b' }}>
            {t('welcome')}, <span style={{ background: 'linear-gradient(135deg,#f43f5e,#a855f7)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{user?.name?.split(' ')[0] || 'Sakhi'}</span> 🌸
          </h1>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <LanguageSelector compact />
          <NotificationPanel />
          <button onClick={() => { logout(); navigate('/'); }} style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: '50%', width: 40, height: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#ef4444' }}>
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
              <div style={{ fontSize: 13, color: 'rgba(100,30,60,0.5)', marginBottom: 4 }}>{t('nextPeriod')}</div>
              <div style={{ fontSize: 42, fontWeight: 900, color: '#f43f5e' }}>{periodData.nextPeriod}</div>
              <div style={{ fontSize: 14, color: 'rgba(100,30,60,0.5)' }}>{t('daysAway')}</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: 13, color: 'rgba(100,30,60,0.45)', marginBottom: 12 }}>Cycle Progress</div>
              <div style={{ display: 'flex', gap: 20 }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 20, fontWeight: 700, color: '#a855f7' }}>{periodData.cycleDay}</div>
                  <div style={{ fontSize: 11, color: 'rgba(100,30,60,0.4)' }}>Day</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 20, fontWeight: 700, color: '#10b981' }}>{periodData.cycleLength}</div>
                  <div style={{ fontSize: 11, color: 'rgba(100,30,60,0.4)' }}>Length</div>
                </div>
              </div>
            </div>
          </div>
          {/* Progress bar */}
          {periodData.cycleDay !== '--' && (
            <div style={{ marginTop: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: 12, color: 'rgba(100,30,60,0.45)' }}>
                <span>Cycle Day {periodData.cycleDay}</span>
                <span>{Math.round((Number(periodData.cycleDay) / periodData.cycleLength) * 100)}%</span>
              </div>
              <div style={{ background: 'rgba(236,72,153,0.1)', borderRadius: 4, height: 6, overflow: 'hidden' }}>
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${(Number(periodData.cycleDay) / periodData.cycleLength) * 100}%` }}
                  transition={{ duration: 1, delay: 0.3 }}
                  style={{ height: '100%', background: 'linear-gradient(90deg,#f43f5e,#a855f7)', borderRadius: 4 }}
                />
              </div>
            </div>
          )}
          <button onClick={() => navigate('/tracker')} style={{ marginTop: 16, background: 'rgba(244,63,94,0.2)', border: '1px solid rgba(244,63,94,0.3)', borderRadius: 10, padding: '8px 16px', color: '#f43f5e', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
            View Tracker →
          </button>
        </motion.div>

        {/* AI Health & Nutrition Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
          className="glass-card"
          style={{ 
            padding: 24, 
            marginBottom: 20, 
            background: 'linear-gradient(135deg,rgba(16,185,129,0.12),rgba(59,130,246,0.08))', 
            border: '1px solid rgba(16,185,129,0.2)' 
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h3 style={{ fontSize: 16, fontWeight: 800, color: '#10b981', display: 'flex', alignItems: 'center', gap: 6, margin: 0 }}>
              <span>🥗</span> AI Diet & Hemoglobin Monitor
            </h3>
            {nutritionData && (
              <span style={{ 
                fontSize: 11, 
                fontWeight: 700, 
                padding: '4px 8px', 
                borderRadius: 8, 
                background: nutritionData.needsUrgentSupport ? 'rgba(239,68,68,0.2)' : 'rgba(16,185,129,0.2)', 
                color: nutritionData.needsUrgentSupport ? '#ef4444' : '#10b981',
                border: `1px solid ${nutritionData.needsUrgentSupport ? 'rgba(239,68,68,0.3)' : 'rgba(16,185,129,0.3)'}`
              }}>
                {nutritionData.needsUrgentSupport ? 'Action Required' : 'Healthy Status'}
              </span>
            )}
          </div>

          {nutritionData ? (
            <div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 18 }}>
                {/* Hemoglobin Gauge */}
                <div style={{ background: 'rgba(239,68,68,0.05)', border: '1px solid rgba(239,68,68,0.12)', borderRadius: 16, padding: 14 }}>
                  <div style={{ fontSize: 11, color: 'rgba(100,30,60,0.5)', marginBottom: 4 }}>Hemoglobin Wellness</div>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 4 }}>
                    <span style={{ fontSize: 24, fontWeight: 900, color: '#ef4444' }}>{100 - nutritionData.anemiaScore}%</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 6 }}>
                    <span style={{ 
                      width: 6, height: 6, borderRadius: '50%', 
                      background: nutritionData.anemiaRisk === 'High' ? '#ef4444' : nutritionData.anemiaRisk === 'Medium' ? '#f59e0b' : '#10b981' 
                    }} />
                    <span style={{ fontSize: 11, color: 'rgba(100,30,60,0.65)' }}>{nutritionData.anemiaRisk} Risk</span>
                  </div>
                </div>

                {/* Nutrition Gauge */}
                <div style={{ background: 'rgba(16,185,129,0.05)', border: '1px solid rgba(16,185,129,0.12)', borderRadius: 16, padding: 14 }}>
                  <div style={{ fontSize: 11, color: 'rgba(100,30,60,0.5)', marginBottom: 4 }}>Dietary Wellness</div>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 4 }}>
                    <span style={{ fontSize: 24, fontWeight: 900, color: '#10b981' }}>{100 - nutritionData.malnutritionScore}%</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 6 }}>
                    <span style={{ 
                      width: 6, height: 6, borderRadius: '50%', 
                      background: nutritionData.malnutritionRisk === 'High' ? '#ef4444' : nutritionData.malnutritionRisk === 'Medium' ? '#f59e0b' : '#10b981' 
                    }} />
                    <span style={{ fontSize: 11, color: 'rgba(100,30,60,0.65)' }}>{nutritionData.malnutritionRisk} Risk</span>
                  </div>
                </div>
              </div>

              {/* Cycle Phase-Specific Advice */}
              {nutritionData.phaseAdvice && (
                <div style={{ background: 'rgba(168,85,247,0.06)', borderRadius: 14, padding: 14, marginBottom: 14, borderLeft: '3px solid #a855f7', border: '1px solid rgba(168,85,247,0.15)' }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: '#a855f7', textTransform: 'uppercase', marginBottom: 4 }}>🔬 Current Phase Diet</div>
                  <p style={{ fontSize: 12, color: 'rgba(100,30,60,0.8)', lineHeight: 1.4, margin: 0 }}>
                    {nutritionData.phaseAdvice.replace(/\*\*.*?\*\*/g, '').replace(/💡|🩸|🌱|✨|🍂/, '').trim()}
                  </p>
                </div>
              )}

              {/* PCOS Alert if applicable */}
              {nutritionData.pcosAdvice && (
                <div style={{ background: 'rgba(245,158,11,0.06)', borderRadius: 12, padding: 14, marginBottom: 14, borderLeft: '3px solid #f59e0b', border: '1px solid rgba(245,158,11,0.1)' }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: '#d97706', textTransform: 'uppercase', marginBottom: 4 }}>⚠️ Hormonal Guard Advice</div>
                  <p style={{ fontSize: 12, color: 'rgba(100,30,60,0.8)', lineHeight: 1.4, margin: 0 }}>
                    {nutritionData.pcosAdvice.replace(/\*\*.*?\*\*/g, '').replace(/⚠️/, '').trim()}
                  </p>
                </div>
              )}

              {/* Backyard Superfoods */}
              {nutritionData.recommendations && nutritionData.recommendations.length > 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 12 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: 'rgba(100,30,60,0.45)', textTransform: 'uppercase' }}>🌱 Affordable Superfoods Recommendation</div>
                  {nutritionData.recommendations.slice(0, 2).map((rec, idx) => (
                    <div key={idx} style={{ display: 'flex', gap: 8, alignItems: 'flex-start', fontSize: 12, color: 'rgba(100,30,60,0.75)' }}>
                      <span style={{ color: '#10b981' }}>✔</span>
                      <span>{rec.replace(/\*\*.*?\*\*/g, '').trim()}</span>
                    </div>
                  ))}
                </div>
              )}

              <button 
                onClick={() => navigate('/nutrition')} 
                style={{ 
                  marginTop: 16, width: '100%', 
                  background: 'rgba(16,185,129,0.15)', 
                  border: '1px solid rgba(16,185,129,0.3)', 
                  borderRadius: 10, padding: '10px', 
                  color: '#10b981', fontSize: 13, fontWeight: 700, 
                  cursor: 'pointer', transition: 'all 0.2s',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6
                }}
              >
                Log Today's Meals & Water 🥗
              </button>
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '10px 0' }}>
              <p style={{ fontSize: 13, color: 'rgba(100,30,60,0.6)', lineHeight: 1.5, marginBottom: 16 }}>
                You have not logged your diet and conditions today. Log now to let Sakhi AI analyze your Hemoglobin Wellness and nutrition indices!
              </p>
              <button 
                onClick={() => navigate('/nutrition')} 
                style={{ 
                  background: 'linear-gradient(135deg,#10b981,#3b82f6)', 
                  border: 'none', 
                  borderRadius: 12, padding: '12px 24px', 
                  color: 'white', fontSize: 13, fontWeight: 700, 
                  cursor: 'pointer', boxShadow: '0 4px 12px rgba(16,185,129,0.3)'
                }}
              >
                🥗 Start AI Diet Tracker
              </button>
            </div>
          )}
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
            <div style={{ fontSize: 13, color: 'rgba(100,30,60,0.75)', lineHeight: 1.5 }}>{tip.tip}</div>
          </div>
        </motion.div>

        {/* Quick Actions */}
        <div style={{ marginBottom: 24 }}>
          <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 14, color: '#4c1d95' }}>{t('quickActions')}</h2>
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
                  cursor: 'pointer', color: '#1e1b4b',
                }}
              >
                <div style={{ fontSize: 28 }}>{action.icon}</div>
                <div style={{ fontSize: 11, fontWeight: 700, color: action.color }}>{action.label}</div>
                <div style={{ fontSize: 10, color: 'rgba(100,30,60,0.45)' }}>{action.desc}</div>
              </motion.button>
            ))}
          </div>
        </div>

        {/* Recent Activity */}
        <div>
          <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 14, color: '#4c1d95' }}>{t('recentActivity')}</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {recentActivity.map((item, i) => (
              <motion.div
                key={i} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 + i * 0.1 }}
                className="glass-card"
                style={{ padding: '14px 18px', display: 'flex', alignItems: 'center', gap: 14 }}
              >
                <div style={{ fontSize: 22 }}>{item.icon}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, color: 'rgba(100,30,60,0.8)' }}>{item.text}</div>
                  <div style={{ fontSize: 11, color: 'rgba(100,30,60,0.4)', marginTop: 2 }}>{item.time}</div>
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
