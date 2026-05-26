import React, { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, Shield, Wifi, Globe, Mic, Star, ArrowRight, Phone, BookOpen, AlertCircle } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import LanguageSelector from '../components/LanguageSelector';

const features = [
  { icon: '🤖', title: 'AI Health Assistant', desc: 'Get instant answers to health questions in your language', color: '#f43f5e' },
  { icon: '📅', title: 'Period Tracker', desc: 'Track cycles, predict dates, and monitor health', color: '#a855f7' },
  { icon: '🏫', title: 'School Hygiene Reports', desc: 'Report and track school sanitation issues', color: '#3b82f6' },
  { icon: '📱', title: 'USSD Support', desc: 'Works on basic phones without internet via *123#', color: '#10b981' },
  { icon: '🆘', title: 'SOS Emergency', desc: 'One-tap emergency alerts to teachers and NGOs', color: '#ef4444' },
  { icon: '💬', title: 'Anonymous Help', desc: 'Ask sensitive questions safely and anonymously', color: '#f59e0b' },
];

const stats = [
  { value: '50K+', label: 'Girls Supported' },
  { value: '200+', label: 'Schools Covered' },
  { value: '15+', label: 'Districts Reached' },
  { value: '3', label: 'Languages' },
];

const myths = [
  { myth: 'Girls should not go to school during periods', fact: 'Periods are normal! Girls can and should attend school during menstruation.' },
  { myth: 'You cannot exercise during your period', fact: 'Light exercise can actually reduce cramps and improve mood.' },
  { myth: 'Period blood is dirty or impure', fact: 'Menstrual blood is a healthy, normal biological process — not impure.' },
];

export default function Landing() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const mythRef = useRef(0);

  return (
    <div style={{ minHeight: '100vh', overflowX: 'hidden' }}>
      {/* Header */}
      <header style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '16px 24px',
        background: 'rgba(26,10,46,0.85)',
        backdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(255,255,255,0.08)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 28 }}>🌸</span>
          <span style={{ fontSize: 20, fontWeight: 800, background: 'linear-gradient(135deg,#f43f5e,#a855f7)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            {t('appName')}
          </span>
        </div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <LanguageSelector compact />
          <button onClick={() => navigate('/login')} className="btn-secondary" style={{ padding: '8px 20px', fontSize: 14 }}>{t('login')}</button>
          <button onClick={() => navigate('/register')} className="btn-primary" style={{ padding: '8px 20px', fontSize: 14 }}>{t('register')}</button>
        </div>
      </header>

      {/* Hero Section */}
      <section style={{
        minHeight: '100vh', display: 'flex', alignItems: 'center',
        padding: '100px 24px 60px',
        background: 'radial-gradient(ellipse at 20% 50%, rgba(244,63,94,0.15) 0%, transparent 60%), radial-gradient(ellipse at 80% 20%, rgba(168,85,247,0.15) 0%, transparent 60%)',
        position: 'relative', overflow: 'hidden',
      }}>
        {/* Floating orbs */}
        <div style={{ position: 'absolute', top: '15%', right: '8%', width: 300, height: 300, borderRadius: '50%', background: 'radial-gradient(circle,rgba(168,85,247,0.2),transparent)', filter: 'blur(40px)', animation: 'float 6s ease-in-out infinite' }} />
        <div style={{ position: 'absolute', bottom: '20%', left: '5%', width: 200, height: 200, borderRadius: '50%', background: 'radial-gradient(circle,rgba(244,63,94,0.2),transparent)', filter: 'blur(30px)', animation: 'float 4s ease-in-out infinite reverse' }} />

        <div style={{ maxWidth: 1100, margin: '0 auto', width: '100%' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 60, alignItems: 'center' }}>
            {/* Left content */}
            <motion.div initial={{ opacity: 0, x: -40 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.8 }}>
              <div style={{
                display: 'inline-flex', alignItems: 'center', gap: 8,
                background: 'rgba(244,63,94,0.15)', border: '1px solid rgba(244,63,94,0.3)',
                borderRadius: 20, padding: '6px 16px', marginBottom: 24, fontSize: 13, color: '#f9a8d4',
              }}>
                <Star size={14} fill="#f9a8d4" /> Hackathon 2025 · Social Impact Award
              </div>
              <h1 style={{ fontSize: 56, fontWeight: 900, lineHeight: 1.15, marginBottom: 20 }}>
                <span style={{ background: 'linear-gradient(135deg,#f43f5e,#a855f7,#ec4899)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                  {t('appName')}
                </span>
                <br />
                <span style={{ color: 'white' }}>{t('tagline')}</span>
              </h1>
              <p style={{ fontSize: 17, color: 'rgba(255,255,255,0.7)', lineHeight: 1.7, marginBottom: 36 }}>
                {t('subtitle')}
              </p>
              <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
                <motion.button
                  whileHover={{ scale: 1.04, y: -2 }} whileTap={{ scale: 0.97 }}
                  onClick={() => navigate('/register')}
                  className="btn-primary"
                  style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 16, padding: '14px 32px' }}
                >
                  {t('getStarted')} <ArrowRight size={18} />
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.04, y: -2 }} whileTap={{ scale: 0.97 }}
                  onClick={() => navigate('/ussd')}
                  className="btn-secondary"
                  style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 16, padding: '14px 32px' }}
                >
                  <Phone size={18} /> USSD *123#
                </motion.button>
              </div>
              {/* Trust badges */}
              <div style={{ display: 'flex', gap: 20, marginTop: 36, flexWrap: 'wrap' }}>
                {[
                  { icon: <Shield size={14} />, label: 'Safe & Anonymous' },
                  { icon: <Wifi size={14} />, label: 'Offline Ready' },
                  { icon: <Globe size={14} />, label: '3 Languages' },
                ].map(({ icon, label }) => (
                  <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'rgba(255,255,255,0.6)', fontSize: 13 }}>
                    <span style={{ color: '#f43f5e' }}>{icon}</span> {label}
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Right: Animated app mockup */}
            <motion.div
              initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.8, delay: 0.2 }}
              className="float-anim"
              style={{ display: 'flex', justifyContent: 'center' }}
            >
              <div style={{
                background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.12)',
                borderRadius: 30, padding: 28, width: 340, backdropFilter: 'blur(20px)',
                boxShadow: '0 40px 80px rgba(0,0,0,0.4)',
              }}>
                {/* Mock phone UI */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
                  <span style={{ fontSize: 24 }}>🌸</span>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 15 }}>Sakhi Seva</div>
                    <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)' }}>Your health companion</div>
                  </div>
                </div>
                {/* Stat cards */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
                  {[
                    { label: 'Next Period', value: '8 days', icon: '📅', color: '#f43f5e' },
                    { label: 'Cycle Day', value: '14', icon: '🔄', color: '#a855f7' },
                    { label: 'Health Score', value: '87%', icon: '💚', color: '#10b981' },
                    { label: 'Streak', value: '12 days', icon: '🔥', color: '#f59e0b' },
                  ].map(card => (
                    <div key={card.label} style={{ background: 'rgba(255,255,255,0.07)', borderRadius: 14, padding: 14, border: `1px solid ${card.color}30` }}>
                      <div style={{ fontSize: 20, marginBottom: 4 }}>{card.icon}</div>
                      <div style={{ fontSize: 16, fontWeight: 700, color: card.color }}>{card.value}</div>
                      <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.5)' }}>{card.label}</div>
                    </div>
                  ))}
                </div>
                {/* AI chat preview */}
                <div style={{ background: 'rgba(255,255,255,0.05)', borderRadius: 14, padding: 14 }}>
                  <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)', marginBottom: 10 }}>🤖 AI Assistant</div>
                  <div style={{ background: 'rgba(244,63,94,0.15)', borderRadius: '12px 12px 12px 4px', padding: '10px 14px', fontSize: 13, marginBottom: 8 }}>
                    क्या पीरियड के दौरान स्कूल जाना सही है?
                  </div>
                  <div style={{ background: 'rgba(168,85,247,0.15)', borderRadius: '12px 12px 4px 12px', padding: '10px 14px', fontSize: 13, marginLeft: 20 }}>
                    हाँ! यह बिल्कुल सामान्य है और स्कूल जाना चाहिए 🌸
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section style={{ padding: '60px 24px', background: 'rgba(255,255,255,0.03)', borderTop: '1px solid rgba(255,255,255,0.06)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        <div style={{ maxWidth: 900, margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 24, textAlign: 'center' }}>
          {stats.map((s, i) => (
            <motion.div key={s.label} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} viewport={{ once: true }}>
              <div style={{ fontSize: 44, fontWeight: 900, background: 'linear-gradient(135deg,#f43f5e,#a855f7)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{s.value}</div>
              <div style={{ color: 'rgba(255,255,255,0.6)', fontSize: 15, marginTop: 4 }}>{s.label}</div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Features Grid */}
      <section style={{ padding: '80px 24px' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} style={{ textAlign: 'center', marginBottom: 56 }}>
            <h2 style={{ fontSize: 40, fontWeight: 800, marginBottom: 14 }}>
              Everything you need for <span style={{ background: 'linear-gradient(135deg,#f43f5e,#a855f7)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>menstrual health</span>
            </h2>
            <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: 18 }}>Designed for rural India. Works everywhere — with or without internet.</p>
          </motion.div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(300px,1fr))', gap: 24 }}>
            {features.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} viewport={{ once: true }}
                whileHover={{ y: -6, scale: 1.02 }}
                className="glass-card"
                style={{ padding: 28, cursor: 'default' }}
              >
                <div style={{ fontSize: 36, marginBottom: 14 }}>{f.icon}</div>
                <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 8, color: f.color }}>{f.title}</h3>
                <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: 14, lineHeight: 1.6 }}>{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Myth Busters */}
      <section style={{ padding: '80px 24px', background: 'rgba(168,85,247,0.05)' }}>
        <div style={{ maxWidth: 900, margin: '0 auto' }}>
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} style={{ textAlign: 'center', marginBottom: 48 }}>
            <h2 style={{ fontSize: 38, fontWeight: 800, marginBottom: 12 }}>🔬 Myth Busters</h2>
            <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: 16 }}>Breaking taboos with science and facts</p>
          </motion.div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {myths.map((m, i) => (
              <motion.div
                key={i} initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.15 }} viewport={{ once: true }}
                className="glass-card" style={{ padding: 24 }}
              >
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
                  <div>
                    <div style={{ display: 'inline-block', background: 'rgba(239,68,68,0.2)', color: '#fca5a5', padding: '2px 12px', borderRadius: 20, fontSize: 12, fontWeight: 600, marginBottom: 10 }}>❌ MYTH</div>
                    <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: 14 }}>{m.myth}</p>
                  </div>
                  <div>
                    <div style={{ display: 'inline-block', background: 'rgba(34,197,94,0.2)', color: '#86efac', padding: '2px 12px', borderRadius: 20, fontSize: 12, fontWeight: 600, marginBottom: 10 }}>✅ FACT</div>
                    <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: 14, fontWeight: 500 }}>{m.fact}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* USSD Section */}
      <section style={{ padding: '80px 24px' }}>
        <div style={{ maxWidth: 900, margin: '0 auto', textAlign: 'center' }}>
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <div style={{ fontSize: 60, marginBottom: 20 }}>📱</div>
            <h2 style={{ fontSize: 38, fontWeight: 800, marginBottom: 16 }}>No smartphone? No problem!</h2>
            <p style={{ fontSize: 17, color: 'rgba(255,255,255,0.7)', marginBottom: 32 }}>
              Dial <strong style={{ color: '#10b981', fontSize: 22 }}>*123#</strong> from any basic phone to access period tracking, health tips, and emergency help — <strong>completely offline!</strong>
            </p>
            <div className="glass-card" style={{ padding: 32, display: 'inline-block', fontFamily: 'monospace', fontSize: 15, textAlign: 'left' }}>
              <div style={{ color: '#10b981', marginBottom: 16, fontSize: 18 }}>📟 USSD Menu (*123#)</div>
              {['1. Period Tracking', '2. Health Tips', '3. Emergency SOS', '4. Ask Anonymously', '5. School Report'].map((item, i) => (
                <div key={i} style={{ padding: '6px 0', color: 'rgba(255,255,255,0.8)', borderBottom: i < 4 ? '1px solid rgba(255,255,255,0.05)' : 'none' }}>
                  {item}
                </div>
              ))}
            </div>
            <div style={{ marginTop: 32 }}>
              <button onClick={() => navigate('/ussd')} className="btn-primary" style={{ fontSize: 16, padding: '14px 36px' }}>
                Learn More About USSD
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* CTA */}
      <section style={{ padding: '80px 24px', background: 'linear-gradient(135deg,rgba(244,63,94,0.15),rgba(168,85,247,0.15))' }}>
        <div style={{ maxWidth: 700, margin: '0 auto', textAlign: 'center' }}>
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <h2 style={{ fontSize: 40, fontWeight: 800, marginBottom: 16 }}>Join the movement 🌸</h2>
            <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: 17, marginBottom: 32 }}>
              Help us ensure every girl in rural India has access to menstrual health support.
            </p>
            <button onClick={() => navigate('/register')} className="btn-primary" style={{ fontSize: 18, padding: '16px 48px' }}>
              Get Started Free
            </button>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ padding: '32px 24px', borderTop: '1px solid rgba(255,255,255,0.08)', textAlign: 'center', color: 'rgba(255,255,255,0.4)', fontSize: 13 }}>
        🌸 Sakhi Seva — Built with ❤️ for rural India | Hackathon 2025
      </footer>
    </div>
  );
}
