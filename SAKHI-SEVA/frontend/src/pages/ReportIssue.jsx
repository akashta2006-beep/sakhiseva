import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle, XCircle, AlertTriangle, School, Droplets, Package, Trash2, Star, Send } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import BottomNav from '../components/BottomNav';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import toast from 'react-hot-toast';

const urgencyLevels = [
  { value: 'low', label: '🟢 Low - Minor Issue', color: '#10b981' },
  { value: 'medium', label: '🟡 Medium - Needs Attention', color: '#f59e0b' },
  { value: 'high', label: '🔴 High - Urgent Help Needed', color: '#ef4444' },
];

export default function ReportIssue() {
  const { t } = useLanguage();
  const { user } = useAuth();
  const [form, setForm] = useState({
    schoolName: user?.school || '',
    village: user?.village || '',
    district: user?.district || '',
    waterAvailable: null,
    padsAvailable: null,
    toiletClean: null,
    urgency: 'medium',
    description: '',
    anonymous: false,
  });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.schoolName) return toast.error('School name is required');
    setLoading(true);
    try {
      await api.post('/hygiene', form);
    } catch {
      // Save locally for offline sync
      const pending = JSON.parse(localStorage.getItem('sakhi-pending-reports') || '[]');
      pending.push({ ...form, timestamp: new Date().toISOString() });
      localStorage.setItem('sakhi-pending-reports', JSON.stringify(pending));
    } finally {
      setLoading(false);
      setSubmitted(true);
    }
  };

  const TriStatus = ({ label, icon: Icon, field }) => (
    <div style={{ marginBottom: 20 }}>
      <label style={{ display: 'block', fontSize: 14, color: 'rgba(255,255,255,0.8)', fontWeight: 500, marginBottom: 10 }}>
        <Icon size={16} style={{ display: 'inline', marginRight: 6 }} />{label}
      </label>
      <div style={{ display: 'flex', gap: 10 }}>
        {[
          { val: true, label: 'Yes ✅', color: '#10b981' },
          { val: false, label: 'No ❌', color: '#ef4444' },
          { val: null, label: 'Unknown', color: '#6b7280' },
        ].map(opt => (
          <button
            key={String(opt.val)} type="button"
            onClick={() => setForm(p => ({ ...p, [field]: opt.val }))}
            style={{
              flex: 1, padding: '10px 6px', borderRadius: 12, fontSize: 13, cursor: 'pointer',
              border: `1px solid ${form[field] === opt.val ? opt.color : 'rgba(255,255,255,0.12)'}`,
              background: form[field] === opt.val ? `${opt.color}20` : 'rgba(255,255,255,0.04)',
              color: form[field] === opt.val ? opt.color : 'rgba(255,255,255,0.5)',
              fontWeight: form[field] === opt.val ? 600 : 400, transition: 'all 0.2s',
            }}
          >{opt.label}</button>
        ))}
      </div>
    </div>
  );

  if (submitted) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24, paddingBottom: 80 }}>
        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="glass-card" style={{ padding: 40, textAlign: 'center', maxWidth: 400 }}>
          <motion.div animate={{ rotate: [0, 10, -10, 0] }} transition={{ duration: 0.6 }} style={{ fontSize: 64, marginBottom: 20 }}>✅</motion.div>
          <h2 style={{ fontSize: 24, fontWeight: 800, marginBottom: 12, color: '#10b981' }}>Report Submitted!</h2>
          <p style={{ color: 'rgba(255,255,255,0.6)', marginBottom: 24, lineHeight: 1.6 }}>
            Your hygiene report has been sent to the NGO and school administration. They will take action within 48 hours.
          </p>
          <div style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)', borderRadius: 12, padding: '12px 16px', marginBottom: 24, fontSize: 13, color: '#86efac' }}>
            📱 Report ID: <strong>#{Math.random().toString(36).substr(2, 8).toUpperCase()}</strong>
          </div>
          <button onClick={() => setSubmitted(false)} className="btn-primary" style={{ width: '100%' }}>Submit Another Report</button>
        </motion.div>
        <BottomNav />
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', paddingBottom: 80 }}>
      <div style={{ padding: '20px 24px 0' }}>
        <h1 style={{ fontSize: 22, fontWeight: 800 }}>🏫 {t('hygieneReport')}</h1>
        <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 13, marginTop: 4 }}>Help improve sanitation in your school</p>
      </div>

      <form onSubmit={handleSubmit} style={{ padding: '20px 24px' }}>
        {/* School Details */}
        <div className="glass-card" style={{ padding: 20, marginBottom: 20 }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16 }}>📍 School Information</h3>
          {[
            { field: 'schoolName', label: 'School Name', placeholder: 'Enter school name', required: true },
            { field: 'village', label: 'Village', placeholder: 'Village name' },
            { field: 'district', label: 'District', placeholder: 'District name' },
          ].map(f => (
            <div key={f.field} style={{ marginBottom: 14 }}>
              <label style={{ display: 'block', fontSize: 13, color: 'rgba(255,255,255,0.7)', marginBottom: 6 }}>{f.label}{f.required && ' *'}</label>
              <input className="input-field" placeholder={f.placeholder} value={form[f.field]} onChange={e => setForm(p => ({ ...p, [f.field]: e.target.value }))} required={f.required} />
            </div>
          ))}
        </div>

        {/* Facility Status */}
        <div className="glass-card" style={{ padding: 20, marginBottom: 20 }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16 }}>🚿 Facility Status</h3>
          <TriStatus label={t('waterAvailable')} icon={Droplets} field="waterAvailable" />
          <TriStatus label={t('padsAvailable')} icon={Package} field="padsAvailable" />
          <TriStatus label={t('toiletClean')} icon={Trash2} field="toiletClean" />
        </div>

        {/* Urgency */}
        <div className="glass-card" style={{ padding: 20, marginBottom: 20 }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16 }}>⚠️ {t('urgencyLevel')}</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {urgencyLevels.map(u => (
              <button
                key={u.value} type="button"
                onClick={() => setForm(p => ({ ...p, urgency: u.value }))}
                style={{
                  padding: '12px 16px', borderRadius: 12, textAlign: 'left', cursor: 'pointer',
                  border: `1px solid ${form.urgency === u.value ? u.color : 'rgba(255,255,255,0.12)'}`,
                  background: form.urgency === u.value ? `${u.color}15` : 'rgba(255,255,255,0.04)',
                  color: form.urgency === u.value ? u.color : 'rgba(255,255,255,0.6)',
                  fontWeight: form.urgency === u.value ? 600 : 400, fontSize: 14, transition: 'all 0.2s',
                }}
              >{u.label}</button>
            ))}
          </div>
        </div>

        {/* Description */}
        <div className="glass-card" style={{ padding: 20, marginBottom: 20 }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 12 }}>📝 Description</h3>
          <textarea
            value={form.description}
            onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
            placeholder="Describe the issue in detail... (e.g., 'Toilet has no water for 3 days. Girls are missing school.')"
            rows={4}
            style={{ width: '100%', background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: 12, padding: '12px 14px', color: 'white', outline: 'none', resize: 'none', fontFamily: 'inherit', fontSize: 14 }}
          />
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 12 }}>
            <input type="checkbox" id="anon" checked={form.anonymous} onChange={e => setForm(p => ({ ...p, anonymous: e.target.checked }))} style={{ accentColor: '#f43f5e', width: 16, height: 16 }} />
            <label htmlFor="anon" style={{ fontSize: 13, color: 'rgba(255,255,255,0.6)', cursor: 'pointer' }}>Submit anonymously</label>
          </div>
        </div>

        <motion.button
          type="submit" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
          disabled={loading}
          className="btn-primary"
          style={{ width: '100%', fontSize: 16, padding: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
        >
          <Send size={18} /> {loading ? 'Submitting...' : t('submitReport')}
        </motion.button>
      </form>
      <BottomNav />
    </div>
  );
}
