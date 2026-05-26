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

  // Forgot password modal
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotInput, setForgotInput] = useState('');
  const [forgotStep, setForgotStep] = useState(1); // 1 = input, 2 = OTP sent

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
    if (!forgotInput.trim()) {
      return toast.error('Please enter email or phone number');
    }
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
    
    // --- Frontend Validation Checks ---
    if (!form.email.trim()) {
      return toast.error('Email address is required.');
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(form.email.trim())) {
      return toast.error('Please enter a valid email address.');
    }
    if (!form.password) {
      return toast.error('Password is required.');
    }
    if (form.password.length < 6) {
      return toast.error('Password must be at least 6 characters long.');
    }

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
      console.log('Login request failed, fallback to local hackathon seed', err);
      if (err.response && err.response.data && err.response.data.error) {
        return toast.error(err.response.data.error);
      }
      
      // Fallback matching mock database values
      const lowerEmail = form.email.trim().toLowerCase();
      if (lowerEmail === 'admin@sakhi.in' && form.password === 'admin123') {
        const adminUser = { id: '1', name: 'Admin User', email: 'admin@sakhi.in', role: 'admin', school: 'GPS Hubli', village: 'Hubli', district: 'Dharwad' };
        login(adminUser, 'demo-token-admin');
        toast.success('NGO Admin login successful! 🌸');
        navigate('/admin');
      } else if (lowerEmail === 'priya@sakhi.in' && form.password === 'student123') {
        const studentUser = { id: '2', name: 'Priya Devi', email: 'priya@sakhi.in', role: 'student', school: 'GPS Hubli', village: 'Hubli', district: 'Dharwad', phone: '+91 9876543211' };
        login(studentUser, 'demo-token-student');
        toast.success('Student login successful! 🌸');
        navigate('/dashboard');
      } else {
        toast.error('Invalid email or password. Use demo credentials below.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24, position: 'relative' }}>
      <div style={{ position: 'absolute', top: 20, right: 24 }}><LanguageSelector /></div>

      <div style={{ position: 'absolute', top: '10%', left: '10%', width: 300, height: 300, borderRadius: '50%', background: 'radial-gradient(circle,rgba(244,63,94,0.12),transparent)', filter: 'blur(50px)' }} />
      <div style={{ position: 'absolute', bottom: '15%', right: '10%', width: 250, height: 250, borderRadius: '50%', background: 'radial-gradient(circle,rgba(168,85,247,0.12),transparent)', filter: 'blur(40px)' }} />

      <motion.div
        initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
        className="glass-card"
        style={{ width: '100%', maxWidth: 440, padding: '36px 30px' }}
      >
        <div style={{ textAlign: 'center', marginBottom: 30 }}>
          <div style={{ fontSize: 44, marginBottom: 10 }}>🌸</div>
          <h1 style={{ fontSize: 24, fontWeight: 900, marginBottom: 6 }}>
            <span style={{ background: 'linear-gradient(135deg,#f43f5e,#a855f7)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              {t('appName')}
            </span>
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: 13 }}>Sign in to your health portal</p>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Email field */}
          <div style={{ marginBottom: 14 }}>
            <label style={{ display: 'block', marginBottom: 6, fontSize: 12, color: 'rgba(255,255,255,0.7)', fontWeight: 600 }}>
              <Mail size={13} style={{ display: 'inline', marginRight: 6, verticalAlign: 'middle' }} />{t('email')}
            </label>
            <input
              type="email" 
              className="input-field" 
              placeholder="e.g. priya@sakhi.in"
              value={form.email} 
              onChange={e => setForm({ ...form, email: e.target.value })}
              style={{ fontSize: 13, padding: '10px 12px' }}
            />
          </div>

          {/* Password field */}
          <div style={{ marginBottom: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
              <label style={{ fontSize: 12, color: 'rgba(255,255,255,0.7)', fontWeight: 600 }}>
                <Lock size={13} style={{ display: 'inline', marginRight: 6, verticalAlign: 'middle' }} />{t('password')}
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
                className="input-field" 
                placeholder="••••••••"
                value={form.password} 
                onChange={e => setForm({ ...form, password: e.target.value })}
                style={{ paddingRight: 44, fontSize: 13, padding: '10px 12px' }}
              />
              <button 
                type="button" 
                onClick={() => setShowPwd(!showPwd)}
                style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'rgba(255,255,255,0.4)', cursor: 'pointer' }}
              >
                {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {/* Remember me option checkbox */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
            <input
              type="checkbox"
              id="remember"
              checked={rememberMe}
              onChange={handleRememberToggle}
              style={{ accentColor: '#f43f5e', width: 15, height: 15, cursor: 'pointer' }}
            />
            <label htmlFor="remember" style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)', cursor: 'pointer', userSelect: 'none' }}>
              Remember me on this device
            </label>
          </div>

          <motion.button
            type="submit" 
            whileHover={{ scale: 1.01 }} 
            whileTap={{ scale: 0.98 }}
            className="btn-primary" 
            disabled={loading}
            style={{ width: '100%', fontSize: 14, padding: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: 12 }}
          >
            {loading ? 'Authenticating...' : <>{t('login')} <ArrowRight size={16} /></>}
          </motion.button>
        </form>

        <div style={{ textAlign: 'center', marginTop: 20 }}>
          <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 13 }}>
            Don't have an account?{' '}
            <Link to="/register" style={{ color: '#f43f5e', textDecoration: 'none', fontWeight: 700 }}>
              {t('register')}
            </Link>
          </p>
        </div>

        {/* Demo credentials hint box */}
        <div className="glass-card" style={{ marginTop: 20, padding: '10px 14px', border: '1px solid rgba(168,85,247,0.25)', background: 'rgba(168,85,247,0.06)' }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: '#d8b4fe', marginBottom: 4, display: 'flex', alignItems: 'center', gap: 4 }}>
            <Sparkles size={11} /> Hackathon Sandbox Demo Logins:
          </div>
          <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.5)', lineHeight: 1.5 }}>
            • Student: <span style={{ color: '#a855f7' }}>priya@sakhi.in</span> / <span style={{ color: '#a855f7' }}>student123</span><br />
            • NGO Admin: <span style={{ color: '#f43f5e' }}>admin@sakhi.in</span> / <span style={{ color: '#f43f5e' }}>admin123</span>
          </div>
        </div>

        <div style={{ textAlign: 'center', marginTop: 16 }}>
          <Link to="/" style={{ color: 'rgba(255,255,255,0.4)', fontSize: 12, textDecoration: 'none' }}>← {t('backToHome')}</Link>
        </div>
      </motion.div>

      {/* --- FORGOT PASSWORD MODAL --- */}
      <AnimatePresence>
        {showForgotModal && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16, backdropFilter: 'blur(8px)' }}
            onClick={() => setShowForgotModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }}
              onClick={e => e.stopPropagation()}
              className="glass-card-light"
              style={{ width: '100%', maxWidth: 360, padding: 24, borderRadius: 20 }}
            >
              <h3 style={{ fontSize: 16, fontWeight: 900, color: '#1a0a2e', marginBottom: 4 }}>🔑 Recover Password</h3>
              <p style={{ fontSize: 11, color: 'rgba(0,0,0,0.5)', marginBottom: 16 }}>Retrieve access via SMS/Email</p>

              {forgotStep === 1 ? (
                <form onSubmit={handleForgotSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div>
                    <label style={{ fontSize: 11, color: 'rgba(0,0,0,0.6)', display: 'block', marginBottom: 4 }}>Registered Email / Phone</label>
                    <input
                      type="text"
                      className="input-field"
                      placeholder="e.g. priya@sakhi.in or +91 98..."
                      value={forgotInput}
                      onChange={e => setForgotInput(e.target.value)}
                      style={{ fontSize: 13, background: 'rgba(0,0,0,0.05)', color: '#1a0a2e', border: '1px solid rgba(0,0,0,0.15)' }}
                    />
                  </div>

                  <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
                    <button type="button" onClick={() => setShowForgotModal(false)} className="btn-secondary" style={{ flex: 1, padding: '8px', fontSize: 12, color: '#1a0a2e', border: '1px solid rgba(0,0,0,0.15)' }}>Cancel</button>
                    <button type="submit" className="btn-primary" style={{ flex: 1, padding: '8px', fontSize: 12 }}>Request OTP</button>
                  </div>
                </form>
              ) : (
                <form onSubmit={handleVerifyOtp} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div>
                    <label style={{ fontSize: 11, color: 'rgba(0,0,0,0.6)', display: 'block', marginBottom: 4 }}>Enter 4-Digit OTP (सत्यापन कोड)</label>
                    <input
                      type="text"
                      maxLength={4}
                      className="input-field"
                      placeholder="e.g. 1234"
                      style={{ fontSize: 14, fontWeight: 800, letterSpacing: 6, textAlign: 'center', background: 'rgba(0,0,0,0.05)', color: '#1a0a2e', border: '1px solid rgba(0,0,0,0.15)' }}
                    />
                    <span style={{ fontSize: 10, color: 'rgba(0,0,0,0.4)', marginTop: 4, display: 'block', textAlign: 'center' }}>
                      Demonstration code sent! Type any 4 digits.
                    </span>
                  </div>

                  <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
                    <button type="button" onClick={() => setForgotStep(1)} className="btn-secondary" style={{ flex: 1, padding: '8px', fontSize: 12, color: '#1a0a2e', border: '1px solid rgba(0,0,0,0.15)' }}>Back</button>
                    <button type="submit" className="btn-primary" style={{ flex: 1, padding: '8px', fontSize: 12 }}>Verify & Reset</button>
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
