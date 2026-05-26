import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff, User, Lock, Mail, Phone, School, MapPin, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import LanguageSelector from '../components/LanguageSelector';
import toast from 'react-hot-toast';
import api from '../utils/api';

const roles = [
  { value: 'student', label: '👩‍🎓 Student', desc: 'Track my health' },
  { value: 'ngo', label: '🏢 NGO Worker', desc: 'Monitor schools' },
];

const inputStyle = {
  width: '100%',
  padding: '10px 13px',
  borderRadius: 11,
  border: '1.5px solid rgba(236,72,153,0.2)',
  background: 'rgba(255,240,245,0.85)',
  color: '#4c1d95',
  fontSize: 13,
  fontWeight: 500,
  outline: 'none',
  boxSizing: 'border-box',
  fontFamily: 'inherit',
};

const labelStyle = {
  display: 'block',
  marginBottom: 5,
  fontSize: 11,
  color: '#9d174d',
  fontWeight: 700,
};

const Field = ({ label, icon: Icon, ...props }) => (
  <div style={{ marginBottom: 13 }}>
    <label style={labelStyle}>
      {Icon && <Icon size={11} style={{ display: 'inline', marginRight: 5, verticalAlign: 'middle' }} />}{label}
    </label>
    <input style={inputStyle} {...props} />
  </div>
);

export default function Register() {
  const [form, setForm] = useState({
    name: '', email: '', password: '', phone: '',
    school: '', village: '', post: '', taluk: '', district: '', state: '', landmark: '', pinCode: '',
    age: '', role: 'student'
  });
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);
  const { login } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const handleStep1Next = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return toast.error('Full name is required.');
    if (!form.email.trim()) return toast.error('Email address is required.');
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(form.email.trim())) return toast.error('Please enter a valid email address.');
    if (!form.password) return toast.error('Password is required.');
    if (form.password.length < 6) return toast.error('Password must be at least 6 characters long.');
    setStep(2);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.age || isNaN(form.age) || parseInt(form.age) <= 0) return toast.error('Valid age is required.');
    if (!form.village.trim()) return toast.error('Village name is required.');
    if (!form.post.trim()) return toast.error('Post office is required.');
    if (!form.taluk.trim()) return toast.error('Taluk name is required.');
    if (!form.district.trim()) return toast.error('District name is required.');
    if (!form.state.trim()) return toast.error('State is required.');
    if (!form.pinCode.trim()) return toast.error('PIN Code is required.');

    setLoading(true);
    try {
      const res = await api.post('/auth/register', {
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        password: form.password,
        phone: form.phone.trim(),
        school: form.school.trim(),
        village: form.village.trim(),
        post: form.post.trim(),
        taluk: form.taluk.trim(),
        district: form.district.trim(),
        state: form.state.trim(),
        landmark: form.landmark.trim(),
        pinCode: form.pinCode.trim(),
        age: parseInt(form.age) || 15,
        role: form.role
      });
      login(res.data.user, res.data.token);
      toast.success('Account registered! Welcome 🌸');
      navigate(res.data.user.role === 'admin' || res.data.user.role === 'ngo' ? '/admin' : '/dashboard');
    } catch (err) {
      if (err.response?.data?.error) return toast.error(err.response.data.error);
      const demoUser = {
        id: 'u_' + Date.now(),
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        phone: form.phone.trim() || '+91 9876543211',
        school: form.school.trim() || 'GPS Hubli',
        village: form.village.trim(),
        post: form.post.trim() || 'Ramapura Post',
        taluk: form.taluk.trim() || 'Hubli',
        district: form.district.trim(),
        state: form.state.trim() || 'Karnataka',
        landmark: form.landmark.trim() || 'Near Temple',
        pinCode: form.pinCode.trim() || '580001',
        age: parseInt(form.age) || 15,
        role: form.role
      };
      login(demoUser, 'demo-token-' + Date.now());
      toast.success('Account created (Offline Sandbox)! Welcome 🌸');
      navigate(form.role === 'ngo' ? '/admin' : '/dashboard');
    } finally {
      setLoading(false);
    }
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
      <div style={{ position: 'absolute', top: '10%', right: '8%', width: 280, height: 280, borderRadius: '50%', background: 'radial-gradient(circle, rgba(244,63,94,0.13), transparent)', filter: 'blur(50px)', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', bottom: '10%', left: '6%', width: 220, height: 220, borderRadius: '50%', background: 'radial-gradient(circle, rgba(168,85,247,0.11), transparent)', filter: 'blur(40px)', pointerEvents: 'none' }} />

      <motion.div
        initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }}
        className="glass-card-light"
        style={{ width: '100%', maxWidth: 470, padding: '36px 30px', borderRadius: 24 }}
      >
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 22 }}>
          <div style={{ fontSize: 44, marginBottom: 8 }}>🌸</div>
          <h1 style={{ fontSize: 24, fontWeight: 900, marginBottom: 4, color: '#4c1d95' }}>
            Join{' '}
            <span style={{ background: 'linear-gradient(135deg, #f43f5e, #a855f7)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              {t('appName')}
            </span>
          </h1>
          <p style={{ color: '#9d174d', fontSize: 13, fontWeight: 500 }}>Create your health companion account</p>

          {/* Step progress */}
          <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 14 }}>
            {[1, 2].map(s => (
              <div key={s} style={{
                flex: 1,
                maxWidth: 70,
                height: 5,
                borderRadius: 4,
                background: step >= s ? 'linear-gradient(90deg, #f43f5e, #a855f7)' : 'rgba(236,72,153,0.15)',
                transition: 'all 0.3s',
              }} />
            ))}
          </div>
          <p style={{ fontSize: 11, color: '#c084fc', marginTop: 6, fontWeight: 600 }}>
            Step {step} of 2 — {step === 1 ? 'Account Basics' : 'Location Details'}
          </p>
        </div>

        <form onSubmit={step === 1 ? handleStep1Next : handleSubmit}>
          {step === 1 && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
              <Field label={t('name')} icon={User} type="text" placeholder="e.g. Priya Devi" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
              <Field label={t('email')} icon={Mail} type="email" placeholder="yourname@gmail.com" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />

              {/* Password with eye toggle */}
              <div style={{ marginBottom: 13 }}>
                <label style={labelStyle}>
                  <Lock size={11} style={{ display: 'inline', marginRight: 5, verticalAlign: 'middle' }} />{t('password')}
                </label>
                <div style={{ position: 'relative' }}>
                  <input
                    type={showPwd ? 'text' : 'password'}
                    style={{ ...inputStyle, paddingRight: 44 }}
                    placeholder="Min 6 characters"
                    value={form.password}
                    onChange={e => setForm({ ...form, password: e.target.value })}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPwd(!showPwd)}
                    style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#c084fc', cursor: 'pointer' }}
                  >
                    {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <Field label={t('phone')} icon={Phone} type="tel" placeholder="e.g. +91 9876543210" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />

              {/* Role selection */}
              <div style={{ marginBottom: 18 }}>
                <label style={labelStyle}>I am registering as a...</label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  {roles.map(r => (
                    <button
                      key={r.value}
                      type="button"
                      onClick={() => setForm({ ...form, role: r.value })}
                      style={{
                        padding: '11px 12px',
                        borderRadius: 13,
                        textAlign: 'left',
                        border: `1.5px solid ${form.role === r.value ? 'rgba(244,63,94,0.5)' : 'rgba(236,72,153,0.15)'}`,
                        background: form.role === r.value ? 'rgba(244,63,94,0.08)' : 'rgba(255,240,245,0.6)',
                        cursor: 'pointer',
                        transition: 'all 0.2s',
                      }}
                    >
                      <div style={{ fontSize: 13, fontWeight: 700, color: '#4c1d95' }}>{r.label}</div>
                      <div style={{ fontSize: 10, color: '#9d174d', marginTop: 2 }}>{r.desc}</div>
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <Field label="Age * (उम्र)" type="number" placeholder="e.g. 16" value={form.age} onChange={e => setForm({ ...form, age: e.target.value })} />
                <Field label={t('school')} icon={School} type="text" placeholder="GHS Hubli" value={form.school} onChange={e => setForm({ ...form, school: e.target.value })} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <Field label="Village * (गांव)" icon={MapPin} type="text" placeholder="Ramapura" value={form.village} onChange={e => setForm({ ...form, village: e.target.value })} />
                <Field label="Post * (पोस्ट)" icon={MapPin} type="text" placeholder="Ramapura Post" value={form.post} onChange={e => setForm({ ...form, post: e.target.value })} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <Field label="Taluk * (तालुक)" icon={MapPin} type="text" placeholder="Hubli" value={form.taluk} onChange={e => setForm({ ...form, taluk: e.target.value })} />
                <Field label="District * (जिला)" icon={MapPin} type="text" placeholder="Dharwad" value={form.district} onChange={e => setForm({ ...form, district: e.target.value })} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <Field label="State * (राज्य)" icon={MapPin} type="text" placeholder="Karnataka" value={form.state} onChange={e => setForm({ ...form, state: e.target.value })} />
                <Field label="PIN Code * (पिन कोड)" type="text" placeholder="580023" value={form.pinCode} onChange={e => setForm({ ...form, pinCode: e.target.value })} />
              </div>
              <Field label="Landmark (सीमाचिह्न)" type="text" placeholder="Near Primary School" value={form.landmark} onChange={e => setForm({ ...form, landmark: e.target.value })} />

              <button
                type="button"
                onClick={() => setStep(1)}
                style={{ background: 'none', border: 'none', color: '#f43f5e', cursor: 'pointer', marginBottom: 12, fontSize: 12, fontWeight: 700 }}
              >
                ← Back to step 1
              </button>
            </motion.div>
          )}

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
            {loading ? 'Processing...' : step === 1 ? <>Next Step <ArrowRight size={16} /></> : <>Register Account <ArrowRight size={16} /></>}
          </motion.button>
        </form>

        <div style={{ textAlign: 'center', marginTop: 18 }}>
          <p style={{ color: '#9d174d', fontSize: 13 }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: '#f43f5e', textDecoration: 'none', fontWeight: 800 }}>{t('login')}</Link>
          </p>
        </div>
        <div style={{ textAlign: 'center', marginTop: 10 }}>
          <Link to="/" style={{ color: '#c084fc', fontSize: 12, textDecoration: 'none' }}>← {t('backToHome')}</Link>
        </div>
      </motion.div>
    </div>
  );
}
