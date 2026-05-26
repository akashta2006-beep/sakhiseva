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

const Field = ({ label, icon: Icon, ...props }) => (
  <div style={{ marginBottom: 14 }}>
    <label style={{ display: 'block', marginBottom: 6, fontSize: 12, color: 'rgba(255,255,255,0.7)', fontWeight: 600 }}>
      {Icon && <Icon size={13} style={{ display: 'inline', marginRight: 6, verticalAlign: 'middle' }} />}{label}
    </label>
    <input className="input-field" {...props} style={{ fontSize: 13, padding: '10px 12px' }} />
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
    if (!form.name.trim()) {
      return toast.error('Full name is required.');
    }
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
    setStep(2);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Secondary validation
    if (!form.age || isNaN(form.age) || parseInt(form.age) <= 0) {
      return toast.error('Valid age is required.');
    }
    if (!form.village.trim()) {
      return toast.error('Village name is required.');
    }
    if (!form.post.trim()) {
      return toast.error('Post office is required.');
    }
    if (!form.taluk.trim()) {
      return toast.error('Taluk name is required.');
    }
    if (!form.district.trim()) {
      return toast.error('District name is required.');
    }
    if (!form.state.trim()) {
      return toast.error('State is required.');
    }
    if (!form.pinCode.trim()) {
      return toast.error('PIN Code is required.');
    }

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
      console.log('Registration call failed, running offline sandbox seeder', err);
      if (err.response && err.response.data && err.response.data.error) {
        return toast.error(err.response.data.error);
      }
      // Fallback local seeder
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
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24, position: 'relative' }}>
      <div style={{ position: 'absolute', top: 20, right: 24 }}><LanguageSelector /></div>
      <div style={{ position: 'absolute', top: '10%', right: '10%', width: 300, height: 300, borderRadius: '50%', background: 'radial-gradient(circle,rgba(244,63,94,0.1),transparent)', filter: 'blur(50px)' }} />

      <motion.div
        initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }}
        className="glass-card"
        style={{ width: '100%', maxWidth: 460, padding: '36px 30px' }}
      >
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <div style={{ fontSize: 44, marginBottom: 10 }}>🌸</div>
          <h1 style={{ fontSize: 24, fontWeight: 900, marginBottom: 4 }}>
            Join <span style={{ background: 'linear-gradient(135deg,#f43f5e,#a855f7)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{t('appName')}</span>
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: 13 }}>Create your health companion account</p>
          {/* Progress */}
          <div style={{ display: 'flex', gap: 6, justifyContent: 'center', marginTop: 14 }}>
            {[1, 2].map(s => (
              <div key={s} style={{ width: 40, height: 4, borderRadius: 2, background: step >= s ? 'linear-gradient(90deg,#f43f5e,#a855f7)' : 'rgba(255,255,255,0.15)', transition: 'all 0.3s' }} />
            ))}
          </div>
        </div>

        <form onSubmit={step === 1 ? handleStep1Next : handleSubmit}>
          {step === 1 && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
              <Field label={t('name')} icon={User} type="text" placeholder="e.g. Priya Devi" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
              <Field label={t('email')} icon={Mail} type="email" placeholder="yourname@gmail.com" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
              
              <div style={{ marginBottom: 14 }}>
                <label style={{ display: 'block', marginBottom: 6, fontSize: 12, color: 'rgba(255,255,255,0.7)', fontWeight: 600 }}>
                  <Lock size={13} style={{ display: 'inline', marginRight: 6, verticalAlign: 'middle' }} />{t('password')}
                </label>
                <div style={{ position: 'relative' }}>
                  <input 
                    type={showPwd ? 'text' : 'password'} 
                    className="input-field" 
                    placeholder="Min 6 characters" 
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

              <Field label={t('phone')} icon={Phone} type="tel" placeholder="e.g. +91 9876543210" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
              
              {/* Role Selection */}
              <div style={{ marginBottom: 20 }}>
                <label style={{ display: 'block', marginBottom: 8, fontSize: 12, color: 'rgba(255,255,255,0.7)', fontWeight: 600 }}>I am registering as a...</label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  {roles.map(r => (
                    <button
                      key={r.value} 
                      type="button"
                      onClick={() => setForm({ ...form, role: r.value })}
                      style={{
                        padding: '10px 12px', 
                        borderRadius: 12, 
                        textAlign: 'left',
                        border: `1px solid ${form.role === r.value ? 'rgba(244,63,94,0.6)' : 'rgba(255,255,255,0.12)'}`,
                        background: form.role === r.value ? 'rgba(244,63,94,0.12)' : 'rgba(255,255,255,0.04)',
                        color: 'white', 
                        cursor: 'pointer', 
                        transition: 'all 0.2s',
                      }}
                    >
                      <div style={{ fontSize: 13, fontWeight: 700 }}>{r.label}</div>
                      <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.4)', marginTop: 2 }}>{r.desc}</div>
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
                <Field label={t('school')} icon={School} type="text" placeholder="School (e.g. GHS Hubli)" value={form.school} onChange={e => setForm({ ...form, school: e.target.value })} />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <Field label="Village Name * (गांव का नाम)" icon={MapPin} type="text" placeholder="e.g. Ramapura" value={form.village} onChange={e => setForm({ ...form, village: e.target.value })} />
                <Field label="Post * (पोस्ट)" icon={MapPin} type="text" placeholder="e.g. Ramapura Post" value={form.post} onChange={e => setForm({ ...form, post: e.target.value })} />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <Field label="Taluk * (तालुक)" icon={MapPin} type="text" placeholder="e.g. Hubli" value={form.taluk} onChange={e => setForm({ ...form, taluk: e.target.value })} />
                <Field label="District * (जिला)" icon={MapPin} type="text" placeholder="e.g. Dharwad" value={form.district} onChange={e => setForm({ ...form, district: e.target.value })} />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <Field label="State * (राज्य)" icon={MapPin} type="text" placeholder="e.g. Karnataka" value={form.state} onChange={e => setForm({ ...form, state: e.target.value })} />
                <Field label="PIN Code * (पिन कोड)" type="text" placeholder="e.g. 580023" value={form.pinCode} onChange={e => setForm({ ...form, pinCode: e.target.value })} />
              </div>

              <Field label="Landmark (सीमाचिह्न)" type="text" placeholder="e.g. Near Primary School" value={form.landmark} onChange={e => setForm({ ...form, landmark: e.target.value })} />

              <button 
                type="button" 
                onClick={() => setStep(1)} 
                style={{ background: 'none', border: 'none', color: '#f43f5e', cursor: 'pointer', marginBottom: 14, fontSize: 12, fontWeight: 700 }}
              >
                ← Back to step 1
              </button>
            </motion.div>
          )}

          <motion.button
            type="submit" 
            whileHover={{ scale: 1.01 }} 
            whileTap={{ scale: 0.98 }}
            className="btn-primary" 
            disabled={loading}
            style={{ width: '100%', fontSize: 14, padding: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: 12 }}
          >
            {loading ? 'Processing...' : step === 1 ? <>Next Step <ArrowRight size={16} /></> : <>Register Account <ArrowRight size={16} /></>}
          </motion.button>
        </form>

        <div style={{ textAlign: 'center', marginTop: 20 }}>
          <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 13 }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: '#f43f5e', textDecoration: 'none', fontWeight: 700 }}>{t('login')}</Link>
          </p>
        </div>
        <div style={{ textAlign: 'center', marginTop: 12 }}>
          <Link to="/" style={{ color: 'rgba(255,255,255,0.4)', fontSize: 12, textDecoration: 'none' }}>← {t('backToHome')}</Link>
        </div>
      </motion.div>
    </div>
  );
}
