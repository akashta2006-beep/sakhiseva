import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail, ArrowRight, Shield, Phone, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import LanguageSelector from '../components/LanguageSelector';
import toast from 'react-hot-toast';
import api from '../utils/api';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState(() => {
    return localStorage.getItem('sakhi-remember') === 'true';
  });

  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotInput, setForgotInput] = useState('');
  const [forgotStep, setForgotStep] = useState(1);

  const { login } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const handleRememberToggle = () => {
    const next = !rememberMe;
    setRememberMe(next);
    localStorage.setItem('sakhi-remember', String(next));
  };

  const handleForgotSubmit = (e) => {
    e.preventDefault();
    if (!forgotInput.trim()) return toast.error('Please enter email or phone number');
    setForgotStep(2);
    toast.success('Mock OTP sent to registered number/email! 📱');
  };

  const handleVerifyOtp = (e) => {
    e.preventDefault();
    toast.success('Password temporarily reset to: sakhi123 🌸');
    setForm({ email: forgotInput.includes('@') ? forgotInput : 'student@sakhi.in', password: 'sakhi123' });
    setShowForgotModal(false);
    setForgotStep(1);
    setForgotInput('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email.trim()) return toast.error('Email address is required.');
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(form.email.trim())) return toast.error('Please enter a valid email address.');
    if (!form.password) return toast.error('Password is required.');
    if (form.password.length < 6) return toast.error('Password must be at least 6 characters long.');

    setLoading(true);
    try {
      const res = await api.post('/auth/login', {
        email: form.email.trim().toLowerCase(),
        password: form.password
      });
      login(res.data.user, res.data.token);
      toast.success('Welcome back! 🌸');
      navigate(res.data.user.role === 'admin' || res.data.user.role === 'ngo' ? '/admin' : '/dashboard');
    } catch (err) {
      const lowerEmail = form.email.trim().toLowerCase();
      if (err.response?.data?.error) return toast.error(err.response.data.error);
      if (lowerEmail === 'admin@sakhi.in' && form.password === 'admin123') {
        login({ id: '1', name: 'Admin User', email: 'admin@sakhi.in', role: 'admin', school: 'GPS Hubli', village: 'Hubli', district: 'Dharwad' }, 'demo-token-admin');
        toast.success('NGO Admin login successful! 🌸');
        navigate('/admin');
      } else if (lowerEmail === 'priya@sakhi.in' && form.password === 'student123') {
        login({ id: '2', name: 'Priya Devi', email: 'priya@sakhi.in', role: 'student', school: 'GPS Hubli', village: 'Hubli', district: 'Dharwad', phone: '+91 9876543211' }, 'demo-token-student');
        toast.success('Student login successful! 🌸');
        navigate('/dashboard');
      } else {
        toast.error('Invalid email or password. Use demo credentials below.');
      }
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    width: '100%',
    padding: '11px 14px',
    borderRadius: 12,
    border: '1.5px solid rgba(236,72,153,0.2)',
    background: 'rgba(255,240,245,0.8)',
    color: '#4c1d95',
    fontSize: 13,
    fontWeight: 500,
    outline: 'none',
    boxSizing: 'border-box',
    fontFamily: 'inherit',
  };

  const labelStyle = {
    display: 'block',
    marginBottom: 6,
    fontSize: 12,
    color: '#9d174d',
    fontWeight: 700,
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 24,
      position: 'relative',
      background: 'linear-gradient(135deg, #fff0f6 0%, #fce7f3 40%, #ede9fe 100%)',
    }}>
      <div style={{ position: 'absolute', top: 20, right: 24 }}><LanguageSelector /></div>

      {/* Decorative blobs */}
      <div style={{ position: 'absolute', top: '8%', left: '8%', width: 280, height: 280, borderRadius: '50%', background: 'radial-gradient(circle, rgba(244,63,94,0.15), transparent)', filter: 'blur(50px)', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', bottom: '12%', right: '8%', width: 220, height: 220, borderRadius: '50%', background: 'radial-gradient(circle, rgba(168,85,247,0.12), transparent)', filter: 'blur(40px)', pointerEvents: 'none' }} />

      <motion.div
        initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
        className="glass-card-light"
        style={{ width: '100%', maxWidth: 440, padding: '36px 30px', borderRadius: 24 }}
      >
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <div style={{ fontSize: 48, marginBottom: 10 }}>🌸</div>
          <h1 style={{ fontSize: 26, fontWeight: 900, marginBottom: 6, color: '#4c1d95' }}>
            <span style={{ background: 'linear-gradient(135deg, #f43f5e, #a855f7)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              {t('appName')}
            </span>
          </h1>
          <p style={{ color: '#9d174d', fontSize: 13, fontWeight: 500 }}>Sign in to your health portal</p>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Email */}
          <div style={{ marginBottom: 16 }}>
            <label style={labelStyle}>
              <Mail size={12} style={{ display: 'inline', marginRight: 5, verticalAlign: 'middle' }} />
              {t('email')}
            </label>
            <input
              type="email"
              style={inputStyle}
              placeholder="e.g. priya@sakhi.in"
              value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })}
            />
          </div>

          {/* Password */}
          <div style={{ marginBottom: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
              <label style={{ ...labelStyle, marginBottom: 0 }}>
                <Lock size={12} style={{ display: 'inline', marginRight: 5, verticalAlign: 'middle' }} />
                {t('password')}
              </label>
              <button
                type="button"
                onClick={() => setShowForgotModal(true)}
                style={{ background: 'none', border: 'none', color: '#f43f5e', fontSize: 11, fontWeight: 700, cursor: 'pointer' }}
              >
                Forgot Password?
              </button>
            </div>
            <div style={{ position: 'relative' }}>
              <input
                type={showPwd ? 'text' : 'password'}
                style={{ ...inputStyle, paddingRight: 44 }}
                placeholder="••••••••"
                value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
              />
              <button
                type="button"
                onClick={() => setShowPwd(!showPwd)}
                style={{ position: 'absolute', right: 13, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#c084fc', cursor: 'pointer' }}
              >
                {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {/* Remember Me */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 22 }}>
            <input
              type="checkbox"
              id="remember"
              checked={rememberMe}
              onChange={handleRememberToggle}
              style={{ accentColor: '#f43f5e', width: 15, height: 15, cursor: 'pointer' }}
            />
            <label htmlFor="remember" style={{ fontSize: 12, color: '#9d174d', cursor: 'pointer', userSelect: 'none', fontWeight: 500 }}>
              Remember me on this device
            </label>
          </div>

          <motion.button
            type="submit"
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            disabled={loading}
            style={{
              width: '100%',
              padding: '13px',
              borderRadius: 14,
              border: 'none',
              background: 'linear-gradient(135deg, #f43f5e, #a855f7)',
              color: 'white',
              fontSize: 14,
              fontWeight: 700,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              boxShadow: '0 8px 24px rgba(244,63,94,0.28)',
            }}
          >
            {loading ? 'Authenticating...' : <>{t('login')} <ArrowRight size={16} /></>}
          </motion.button>
        </form>

        <div style={{ textAlign: 'center', marginTop: 18 }}>
          <p style={{ color: '#9d174d', fontSize: 13 }}>
            Don't have an account?{' '}
            <Link to="/register" style={{ color: '#f43f5e', textDecoration: 'none', fontWeight: 800 }}>
              {t('register')}
            </Link>
          </p>
        </div>

        {/* Demo credentials */}
        <div style={{
          marginTop: 18,
          padding: '12px 16px',
          borderRadius: 14,
          background: 'rgba(168,85,247,0.06)',
          border: '1.5px solid rgba(168,85,247,0.2)',
        }}>
          <div style={{ fontSize: 11, fontWeight: 800, color: '#7c3aed', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 5 }}>
            <Sparkles size={11} /> Hackathon Sandbox Demo Logins:
          </div>
          <div style={{ fontSize: 10.5, color: '#6b21a8', lineHeight: 1.8 }}>
            • Student: <span style={{ color: '#a855f7', fontWeight: 700 }}>priya@sakhi.in</span> / <span style={{ color: '#a855f7', fontWeight: 700 }}>student123</span><br />
            • NGO Admin: <span style={{ color: '#f43f5e', fontWeight: 700 }}>admin@sakhi.in</span> / <span style={{ color: '#f43f5e', fontWeight: 700 }}>admin123</span>
          </div>
        </div>

        <div style={{ textAlign: 'center', marginTop: 16 }}>
          <Link to="/" style={{ color: '#c084fc', fontSize: 12, textDecoration: 'none' }}>← {t('backToHome')}</Link>
        </div>
      </motion.div>

      {/* FORGOT PASSWORD MODAL */}
      <AnimatePresence>
        {showForgotModal && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ position: 'fixed', inset: 0, background: 'rgba(76,29,149,0.18)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16, backdropFilter: 'blur(8px)' }}
            onClick={() => setShowForgotModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }}
              onClick={e => e.stopPropagation()}
              className="glass-card-light"
              style={{ width: '100%', maxWidth: 360, padding: 24, borderRadius: 20 }}
            >
              <h3 style={{ fontSize: 16, fontWeight: 900, color: '#4c1d95', marginBottom: 4 }}>🔑 Recover Password</h3>
              <p style={{ fontSize: 11, color: '#9d174d', marginBottom: 16, fontWeight: 500 }}>Retrieve access via SMS/Email</p>

              {forgotStep === 1 ? (
                <form onSubmit={handleForgotSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div>
                    <label style={{ ...labelStyle }}>Registered Email / Phone</label>
                    <input
                      type="text"
                      style={inputStyle}
                      placeholder="e.g. priya@sakhi.in or +91 98..."
                      value={forgotInput}
                      onChange={e => setForgotInput(e.target.value)}
                    />
                  </div>
                  <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
                    <button type="button" onClick={() => setShowForgotModal(false)} style={{ flex: 1, padding: '9px', borderRadius: 10, background: 'rgba(236,72,153,0.08)', border: '1.5px solid rgba(236,72,153,0.2)', color: '#9d174d', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>Cancel</button>
                    <button type="submit" style={{ flex: 1, padding: '9px', borderRadius: 10, background: 'linear-gradient(135deg,#f43f5e,#a855f7)', border: 'none', color: 'white', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>Request OTP</button>
                  </div>
                </form>
              ) : (
                <form onSubmit={handleVerifyOtp} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div>
                    <label style={labelStyle}>Enter 4-Digit OTP (सत्यापन कोड)</label>
                    <input
                      type="text"
                      maxLength={4}
                      style={{ ...inputStyle, fontSize: 18, fontWeight: 800, letterSpacing: 8, textAlign: 'center' }}
                      placeholder="1 2 3 4"
                    />
                    <span style={{ fontSize: 10, color: '#c084fc', marginTop: 6, display: 'block', textAlign: 'center', fontWeight: 500 }}>
                      Demonstration code sent! Type any 4 digits.
                    </span>
                  </div>
                  <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
                    <button type="button" onClick={() => setForgotStep(1)} style={{ flex: 1, padding: '9px', borderRadius: 10, background: 'rgba(236,72,153,0.08)', border: '1.5px solid rgba(236,72,153,0.2)', color: '#9d174d', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>Back</button>
                    <button type="submit" style={{ flex: 1, padding: '9px', borderRadius: 10, background: 'linear-gradient(135deg,#f43f5e,#a855f7)', border: 'none', color: 'white', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>Verify & Reset</button>
                  </div>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
