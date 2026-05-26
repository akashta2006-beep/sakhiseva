import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, RadarChart,
  Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid
} from 'recharts';
import {
  Search, Filter, TrendingUp, AlertTriangle, CheckCircle,
  Users, Heart, Droplets, Package, MapPin, Phone, ChevronDown, ChevronUp,
  Sparkles, Plus, Send, Activity, BarChart2, Volume2, RefreshCw,
  Award, Zap, Eye, FileText, ClipboardList
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import BottomNav from '../components/BottomNav';
import toast from 'react-hot-toast';
import api from '../utils/api';

const RISK = {
  critical: { color: '#ef4444', bg: 'rgba(239,68,68,0.12)', label: '🔴 Critical' },
  high:     { color: '#f97316', bg: 'rgba(249,115,22,0.12)', label: '🧡 High' },
  medium:   { color: '#eab308', bg: 'rgba(234,179,8,0.12)',  label: '💛 Medium' },
  low:      { color: '#10b981', bg: 'rgba(16,185,129,0.12)', label: '💚 Low' },
};

const PIE_COLORS = ['#ef4444', '#f97316', '#eab308', '#10b981'];

// ─── AI Resource Prediction helper ───────────────────────────
function predictResources(v) {
  const shortage = Math.max(0, v.resources.padsNeeded - v.resources.padsDistributed);
  const alerts = [];
  if (shortage > 0) alerts.push(`Pad shortage: ${shortage} units`);
  if (v.hygiene.score < 50) alerts.push('Critical hygiene — infra support needed');
  if (v.health.highRiskCases > 5) alerts.push(`${v.health.highRiskCases} high-risk cases need urgent care`);
  if (v.awareness.campaignsThisYear === 0) alerts.push('No awareness campaign this year');
  if (!v.hygiene.waterAvailable) alerts.push('No clean water access');

  const monthlyPads = Math.ceil(v.adolescentGirls * 1.2) || 10;
  const ironTablets = Math.ceil(v.totalWomen * 0.3) || 15;
  const nutritionKits = Math.ceil(v.adolescentGirls * 0.4) || 5;

  return {
    monthlyPads,
    shortage,
    ironTablets,
    nutritionKits,
    budget: shortage * 12 + ironTablets * 3 + nutritionKits * 80,
    alerts,
    message: shortage > 10
      ? `This village needs ${monthlyPads} sanitary kits next month and urgent infrastructure support.`
      : `Regular supply of ${monthlyPads} kits/month should be maintained for ${v.name}.`,
  };
}

// ─── Score Ring ───────────────────────────────────────────────
function ScoreRing({ score, color, size = 72, label }) {
  const r = (size / 2) - 7;
  const circ = 2 * Math.PI * r;
  const dash = (score / 100) * circ;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgba(236,72,153,0.15)" strokeWidth={6} />
        <motion.circle
          cx={size/2} cy={size/2} r={r} fill="none"
          stroke={color} strokeWidth={6} strokeLinecap="round"
          initial={{ strokeDasharray: `0 ${circ}` }}
          animate={{ strokeDasharray: `${dash} ${circ}` }}
          transition={{ duration: 1.2, ease: 'easeOut' }}
        />
        <text x={size/2} y={size/2} textAnchor="middle" dominantBaseline="central"
          style={{ fill: '#4c1d95', fontSize: 15, fontWeight: 800, transform: 'rotate(90deg)', transformOrigin: `${size/2}px ${size/2}px` }}>
          {score}
        </text>
      </svg>
      {label && <span style={{ fontSize: 11, color: '#9d174d', fontWeight: 700 }}>{label}</span>}
    </div>
  );
}

// ─── Village Card ─────────────────────────────────────────────
function VillageCard({ v, expanded, onToggle, onSelect }) {
  const risk = RISK[v.risk] || RISK.medium;
  const pred = predictResources(v);

  return (
    <motion.div layout initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
      className="glass-card" style={{ overflow: 'hidden', border: `1px solid ${risk.color}20`, marginBottom: 12 }}>

      {/* Header row */}
      <div onClick={onToggle} style={{ padding: '16px 18px', cursor: 'pointer' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
              <span style={{ fontSize: 16, fontWeight: 800, color: '#4c1d95' }}>🏘️ {v.name}</span>
              <span style={{ padding: '2px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700, background: risk.bg, color: risk.color }}>
                {risk.label}
              </span>
            </div>
            <div style={{ fontSize: 12, color: '#1e1b4b', fontWeight: 500 }}>
              📍 District: {v.district} · Worker: {v.healthWorker}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <button onClick={e => { e.stopPropagation(); onSelect(v); }}
              style={{ padding: '6px 12px', borderRadius: 10, background: 'rgba(244,63,94,0.1)', border: '1px solid rgba(244,63,94,0.25)', color: '#f43f5e', fontSize: 11, fontWeight: 700, cursor: 'pointer' }}>
              Details
            </button>
            {expanded ? <ChevronUp size={16} style={{ color: risk.color }} /> : <ChevronDown size={16} style={{ color: 'rgba(236,72,153,0.4)' }} />}
          </div>
        </div>

        {/* Stat pills */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {[
            { icon: '👩', val: v.totalWomen, label: 'Women', color: '#f43f5e' },
            { icon: '👧', val: v.teenageGirls, label: 'Teens', color: '#a855f7' },
            { icon: '👶', val: v.childGirls, label: 'Child', color: '#3b82f6' },
            { icon: '👵', val: v.grandmothers, label: 'Seniors', color: '#ec4899' },
          ].map(s => (
            <div key={s.label} style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '4px 10px', borderRadius: 10, background: `${s.color}12` }}>
              <span style={{ fontSize: 12 }}>{s.icon}</span>
              <span style={{ fontSize: 12, fontWeight: 700, color: s.color }}>{s.val}</span>
              <span style={{ fontSize: 10, color: '#9d174d', fontWeight: 600 }}>{s.label}</span>
            </div>
          ))}
        </div>

        {/* Hygiene bar */}
        <div style={{ marginTop: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#9d174d', marginBottom: 4, fontWeight: 600 }}>
            <span>Hygiene Score</span>
            <span style={{ color: risk.color, fontWeight: 800 }}>{v.hygiene.score}%</span>
          </div>
          <div style={{ background: 'rgba(236,72,153,0.1)', borderRadius: 4, height: 5 }}>
            <motion.div initial={{ width: 0 }} animate={{ width: `${v.hygiene.score}%` }} transition={{ duration: 1 }}
              style={{ height: '100%', borderRadius: 4, background: `linear-gradient(90deg,${risk.color},${risk.color}99)` }} />
          </div>
        </div>
      </div>

      {/* Expanded detail */}
      <AnimatePresence>
        {expanded && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
            <div style={{ padding: '0 18px 18px', borderTop: '1px solid rgba(236,72,153,0.15)' }}>
              {/* Score rings */}
              <div style={{ display: 'flex', justifyContent: 'space-around', padding: '16px 0' }}>
                <ScoreRing score={v.hygiene.score} color="#f43f5e" label="Hygiene" />
                <ScoreRing score={v.awareness.score} color="#a855f7" label="Awareness" />
                <ScoreRing score={Math.round(Math.max(20, 100 - v.health.highRiskCases * 12))} color="#10b981" label="Health Index" />
              </div>

              {/* Village Category Breakdown */}
              <div style={{ marginBottom: 14 }}>
                <div style={{ fontSize: 11, fontWeight: 800, color: '#9d174d', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 8 }}>Populations by Category</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 6 }}>
                  {[
                    { label: 'Child', val: v.childGirls, color: '#3b82f6', icon: '👶' },
                    { label: 'Teens', val: v.teenageGirls, color: '#a855f7', icon: '👧' },
                    { label: 'Adults', val: v.adultWomen, color: '#10b981', icon: '👩' },
                    { label: 'Middle', val: v.middleAgedWomen, color: '#f59e0b', icon: '👵' },
                    { label: 'Seniors', val: v.grandmothers, color: '#ec4899', icon: '👵' }
                  ].map(c => (
                    <div key={c.label} style={{ padding: '6px 4px', borderRadius: 10, background: `${c.color}08`, border: `1px solid ${c.color}15`, textAlign: 'center' }}>
                      <span style={{ fontSize: 12 }}>{c.icon}</span>
                      <div style={{ fontSize: 13, fontWeight: 800, color: c.color, margin: '2px 0' }}>{c.val}</div>
                      <div style={{ fontSize: 9, color: '#1e1b4b', fontWeight: 600 }}>{c.label}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Facilities */}
              <div style={{ marginBottom: 14 }}>
                <div style={{ fontSize: 11, fontWeight: 800, color: '#9d174d', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 8 }}>Facilities</div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {[
                    { label: 'Clean Water', ok: v.hygiene.waterAvailable },
                    { label: 'Sanitary Pads', ok: v.hygiene.padsAvailable },
                    { label: `Toilets ${v.hygiene.toiletCoverage}%`, ok: v.hygiene.toiletCoverage > 50 },
                    { label: `${v.hygiene.handwashingStations} Handwash`, ok: v.hygiene.handwashingStations > 0 },
                  ].map(f => (
                    <div key={f.label} style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '5px 10px', borderRadius: 10, background: f.ok ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)', fontSize: 12 }}>
                      {f.ok ? <CheckCircle size={11} color="#10b981" /> : <AlertTriangle size={11} color="#ef4444" />}
                      <span style={{ color: f.ok ? '#16a34a' : '#ef4444', fontWeight: 600 }}>{f.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* AI prediction box */}
              {pred.shortage >= 0 && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  style={{ padding: '12px 14px', background: 'rgba(168,85,247,0.06)', border: '1px solid rgba(168,85,247,0.25)', borderRadius: 12, marginBottom: 12 }}>
                  <div style={{ fontSize: 12, fontWeight: 800, color: '#7c3aed', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Sparkles size={13} /> AI Resource Prediction
                  </div>
                  <p style={{ fontSize: 12, color: '#1e1b4b', lineHeight: 1.6, fontWeight: 500 }}>{pred.message}</p>
                  <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
                    <div style={{ fontSize: 11, color: '#f43f5e', fontWeight: 700 }}>📦 {pred.monthlyPads} pads/mo</div>
                    <div style={{ fontSize: 11, color: '#10b981', fontWeight: 700 }}>💊 {pred.ironTablets} iron tabs</div>
                    <div style={{ fontSize: 11, color: '#f59e0b', fontWeight: 700 }}>₹{pred.budget.toLocaleString()} budget</div>
                  </div>
                </motion.div>
              )}

              {/* Action buttons */}
              <div style={{ display: 'flex', gap: 8 }}>
                <a href={`tel:${v.workerPhone}`} style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, padding: '9px', borderRadius: 10, background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.25)', color: '#16a34a', textDecoration: 'none', fontSize: 12, fontWeight: 700 }}>
                  <Phone size={13} /> Call Worker
                </a>
                <button onClick={() => { toast.success(`Support request sent for ${v.name}`); }}
                  style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, padding: '9px', borderRadius: 10, background: 'rgba(244,63,94,0.1)', border: '1px solid rgba(244,63,94,0.25)', color: '#f43f5e', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>
                  <Send size={13} /> Send Support
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ─── Village Detail Modal ─────────────────────────────────────
function VillageDetail({ village, onClose }) {
  const pred = predictResources(village);
  const radarData = [
    { metric: 'Hygiene', value: village.hygiene.score },
    { metric: 'Awareness', value: village.awareness.score },
    { metric: 'Resources', value: Math.round((village.resources.padsDistributed / village.resources.padsNeeded) * 100) || 80 },
    { metric: 'Health Index', value: Math.max(20, 100 - village.health.highRiskCases * 12) },
    { metric: 'Toilet %', value: village.hygiene.toiletCoverage },
    { metric: 'Adolescents', value: Math.min(100, Math.round((village.teenageGirls / village.totalWomen) * 100)) || 30 },
  ];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      style={{ position: 'fixed', inset: 0, background: 'rgba(76,29,149,0.3)', zIndex: 100, overflowY: 'auto', backdropFilter: 'blur(8px)' }}
      onClick={onClose}>
      <motion.div initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
        onClick={e => e.stopPropagation()}
        style={{ margin: '20px 16px 100px', background: 'linear-gradient(135deg, #fff0f6 0%, #fce7f3 100%)', border: '1px solid rgba(236,72,153,0.3)', borderRadius: 24, overflow: 'hidden', color: '#1e1b4b' }}>

        {/* Modal header */}
        <div style={{ padding: '20px 20px 16px', borderBottom: '1px solid rgba(236,72,153,0.15)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <h2 style={{ fontSize: 20, fontWeight: 900, marginBottom: 4, color: '#4c1d95' }}>🏘️ {village.name}</h2>
              <div style={{ fontSize: 13, color: '#9d174d', fontWeight: 500 }}>📍 District: {village.district}, Taluk: {village.taluk} · State: {village.state}</div>
            </div>
            <button onClick={onClose} style={{ background: 'rgba(236,72,153,0.1)', border: 'none', borderRadius: '50%', width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#4c1d95', cursor: 'pointer', fontSize: 18, fontWeight: 800 }}>×</button>
          </div>
        </div>

        <div style={{ padding: '16px 20px' }}>
          {/* Category breakdown grids */}
          <div style={{ marginBottom: 20 }}>
            <h3 style={{ fontSize: 13, fontWeight: 800, marginBottom: 10, color: '#4c1d95' }}>🏘️ Age Category Populations inside {village.name}</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 6 }}>
              {[
                { label: 'Child', val: village.childGirls, color: '#3b82f6', icon: '👶' },
                { label: 'Teens', val: village.teenageGirls, color: '#a855f7', icon: '👧' },
                { label: 'Adults', val: village.adultWomen, color: '#10b981', icon: '👩' },
                { label: 'Middle', val: village.middleAgedWomen, color: '#f59e0b', icon: '👵' },
                { label: 'Seniors', val: village.grandmothers, color: '#ec4899', icon: '👵' }
              ].map(c => (
                <div key={c.label} style={{ padding: '8px 4px', borderRadius: 10, background: `${c.color}08`, border: `1px solid ${c.color}15`, textAlign: 'center' }}>
                  <span style={{ fontSize: 14 }}>{c.icon}</span>
                  <div style={{ fontSize: 14, fontWeight: 800, color: c.color, margin: '2px 0' }}>{c.val}</div>
                  <div style={{ fontSize: 9, color: '#1e1b4b', whiteSpace: 'nowrap', fontWeight: 600 }}>{c.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Demographics */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10, marginBottom: 18 }}>
            {[
              { icon: '👩', val: village.totalWomen, label: 'Total Women', color: '#f43f5e' },
              { icon: '👧', val: village.adolescentGirls, label: 'Adolescents', color: '#a855f7' },
              { icon: '🏫', val: village.schoolGoingGirls, label: 'School Girls', color: '#3b82f6' },
              { icon: '🩺', val: village.health.menstrualIssuesReported, label: 'Issues Logged', color: '#ef4444' },
              { icon: '🚨', val: village.health.highRiskCases, label: 'High Risk Cases', color: '#dc2626' },
              { icon: '🏥', val: village.health.doctorVisits, label: 'Doctor Visits', color: '#10b981' },
            ].map(s => (
              <div key={s.label} style={{ padding: '12px 10px', borderRadius: 14, background: `${s.color}12`, textAlign: 'center', border: `1px solid ${s.color}20` }}>
                <div style={{ fontSize: 20 }}>{s.icon}</div>
                <div style={{ fontSize: 20, fontWeight: 800, color: s.color }}>{s.val}</div>
                <div style={{ fontSize: 10, color: '#1e1b4b', lineHeight: 1.3, fontWeight: 600 }}>{s.label}</div>
              </div>
            ))}
          </div>

          {/* Radar chart */}
          <div style={{ marginBottom: 18 }}>
            <div style={{ fontSize: 13, fontWeight: 800, color: '#4c1d95', marginBottom: 10 }}>📊 Village Health Radar</div>
            <div style={{ background: 'rgba(255,255,255,0.7)', border: '1px solid rgba(236,72,153,0.15)', borderRadius: 16, padding: '10px 0' }}>
              <ResponsiveContainer width="100%" height={200}>
                <RadarChart data={radarData}>
                  <PolarGrid stroke="rgba(236,72,153,0.15)" />
                  <PolarAngleAxis dataKey="metric" tick={{ fill: '#1e1b4b', fontSize: 11, fontWeight: 600 }} />
                  <Radar dataKey="value" stroke="#f43f5e" fill="rgba(244,63,94,0.2)" strokeWidth={2} />
                  <Tooltip contentStyle={{ background: '#fff0f6', border: '1px solid rgba(236,72,153,0.2)', borderRadius: 8, color: '#1e1b4b', fontSize: 12, fontWeight: 600 }} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* AI Prediction panel */}
          <div style={{ padding: 16, borderRadius: 16, background: 'linear-gradient(135deg,rgba(168,85,247,0.08),rgba(244,63,94,0.06))', border: '1px solid rgba(168,85,247,0.25)', marginBottom: 16 }}>
            <div style={{ fontSize: 13, fontWeight: 800, color: '#7c3aed', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6 }}>
              <Sparkles size={15} /> AI Resource Prediction
            </div>
            <p style={{ fontSize: 13, color: '#1e1b4b', lineHeight: 1.7, marginBottom: 12, fontWeight: 500 }}>{pred.message}</p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              {[
                { label: 'Monthly Pads', val: `${pred.monthlyPads} units`, color: '#f43f5e', icon: '📦' },
                { label: 'Iron Tablets', val: `${pred.ironTablets} units`, color: '#10b981', icon: '💊' },
                { label: 'Nutrition Kits', val: `${pred.nutritionKits} kits`, color: '#f59e0b', icon: '🥗' },
                { label: 'Est. Budget', val: `₹${pred.budget.toLocaleString()}`, color: '#3b82f6', icon: '💰' },
              ].map(item => (
                <div key={item.label} style={{ padding: '10px 12px', borderRadius: 12, background: `${item.color}12`, border: `1px solid ${item.color}20` }}>
                  <div style={{ fontSize: 16 }}>{item.icon}</div>
                  <div style={{ fontSize: 16, fontWeight: 800, color: item.color }}>{item.val}</div>
                  <div style={{ fontSize: 10, color: '#9d174d', fontWeight: 600 }}>{item.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ─── Register Village Form ────────────────────────────────────
function RegisterVillage({ onClose, onSuccess }) {
  const [form, setForm] = useState({ name: '', district: '', taluk: '', state: 'Karnataka', adolescentGirls: 0, schoolGoingGirls: 0 });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.district) return toast.error('Name & district required');
    setLoading(true);
    try {
      await api.post('/villages', form);
      toast.success(`Village ${form.name} registered dynamically! 🏘️`);
      onSuccess();
    } catch (e) {
      toast.error('Data seeder failed');
    }
    setLoading(false);
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      style={{ position: 'fixed', inset: 0, background: 'rgba(76,29,149,0.3)', zIndex: 100, overflowY: 'auto', backdropFilter: 'blur(8px)' }}
      onClick={onClose}>
      <motion.div initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} onClick={e => e.stopPropagation()}
        style={{ margin: '20px 16px 100px', background: 'linear-gradient(135deg,#fff0f6 0%,#fce7f3 100%)', border: '1px solid rgba(236,72,153,0.3)', borderRadius: 24, overflow: 'hidden', color: '#1e1b4b' }}>

        <div style={{ padding: '20px', borderBottom: '1px solid rgba(236,72,153,0.15)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h2 style={{ fontSize: 18, fontWeight: 900, color: '#4c1d95' }}>🏘️ Seed Village Profile</h2>
            <p style={{ fontSize: 12, color: '#9d174d', marginTop: 2, fontWeight: 500 }}>NGO Dynamic Village Registration</p>
          </div>
          <button onClick={onClose} style={{ background: 'rgba(236,72,153,0.1)', border: 'none', borderRadius: '50%', width: 34, height: 34, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#4c1d95', cursor: 'pointer', fontSize: 18, fontWeight: 800 }}>×</button>
        </div>

        <form onSubmit={handleSubmit} style={{ padding: 20 }}>
          <div style={{ marginBottom: 16 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              {[
                { key: 'name', label: 'Village Name *', placeholder: 'e.g. Ramapura' },
                { key: 'district', label: 'District *', placeholder: 'e.g. Dharwad' },
                { key: 'taluk', label: 'Taluk', placeholder: 'e.g. Hubli' },
                { key: 'state', label: 'State', placeholder: 'Karnataka' },
              ].map(f => (
                <div key={f.key}>
                  <label style={{ fontSize: 11, color: '#9d174d', display: 'block', marginBottom: 5, fontWeight: 600 }}>{f.label}</label>
                  <input className="input-field" style={{ fontSize: 13 }} placeholder={f.placeholder} value={form[f.key]} onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))} />
                </div>
              ))}
            </div>
          </div>

          <div style={{ marginBottom: 16 }}>
            <label style={{ fontSize: 11, color: '#4c1d95', display: 'block', marginBottom: 5, fontWeight: 800 }}>Seed Teenagers Count (for School Hygiene & Pads simulation)</label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div>
                <label style={{ fontSize: 10, color: '#9d174d', display: 'block', marginBottom: 4, fontWeight: 600 }}>Adolescents count</label>
                <input className="input-field" type="number" placeholder="2" value={form.adolescentGirls} onChange={e => setForm(p => ({ ...p, adolescentGirls: Number(e.target.value) }))} />
              </div>
              <div>
                <label style={{ fontSize: 10, color: '#9d174d', display: 'block', marginBottom: 4, fontWeight: 600 }}>School-going count</label>
                <input className="input-field" type="number" placeholder="1" value={form.schoolGoingGirls} onChange={e => setForm(p => ({ ...p, schoolGoingGirls: Number(e.target.value) }))} />
              </div>
            </div>
          </div>

          <motion.button type="submit" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }} disabled={loading}
            style={{ width: '100%', padding: '14px', borderRadius: 14, border: 'none', background: 'linear-gradient(135deg,#ec4899,#8b5cf6)', color: 'white', fontSize: 15, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
            <Plus size={18} /> {loading ? 'Registering...' : 'Register Village'}
          </motion.button>
        </form>
      </motion.div>
    </motion.div>
  );
}

// ─── USSD Data Guide ──────────────────────────────────────────
function UssdDataGuide() {
  return (
    <div style={{ padding: '0 24px' }}>
      <div style={{ marginBottom: 16 }}>
        <div style={{ padding: '14px 16px', background: 'rgba(236,72,153,0.1)', border: '1px solid rgba(236,72,153,0.25)', borderRadius: 14, textAlign: 'center', marginBottom: 16 }}>
          <div style={{ fontSize: 28, fontWeight: 900, color: '#ec4899', letterSpacing: 3 }}>*1212#</div>
          <div style={{ fontSize: 13, color: '#9d174d', marginTop: 4, fontWeight: 600 }}>Dial from any basic phone simulator</div>
        </div>
      </div>

      <div className="glass-card" style={{ padding: 18, fontFamily: 'monospace', marginBottom: 16 }}>
        <div style={{ color: '#4c1d95', fontWeight: 800, marginBottom: 14, fontSize: 14 }}>📟 USSD Village Data Menu</div>
        {[
          { key: '*1212# → 7', desc: 'Village Data Collection' },
          { key: '→ 1', desc: 'Register Women Count', sub: 'Enter total women, adolescent girls' },
          { key: '→ 2', desc: 'Report Hygiene Issue', sub: 'Water/Pad/Toilet status' },
          { key: '→ 3', desc: 'Update Village Health Data', sub: 'High-risk cases, infections' },
          { key: '→ 4', desc: 'Awareness Campaign Status', sub: 'Campaigns done, women trained' },
          { key: '→ 5', desc: 'Resource Request', sub: 'Pads, iron tablets needed' },
          { key: '→ 0', desc: 'Back to Main Menu' },
        ].map((item, i) => (
          <div key={i} style={{ marginBottom: 10 }}>
            <div style={{ color: '#ec4899', fontSize: 13, fontWeight: 700 }}>{item.key} — {item.desc}</div>
            {item.sub && <div style={{ color: '#1e1b4b', fontSize: 11, paddingLeft: 16, marginTop: 2, fontWeight: 500 }}>({item.sub})</div>}
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── MAIN PAGE ────────────────────────────────────────────────
export default function VillageAnalytics() {
  const { language, t } = useLanguage();
  const [activeTab, setActiveTab] = useState('overview');
  const [search, setSearch] = useState('');
  const [riskFilter, setRiskFilter] = useState('all');
  const [expandedId, setExpandedId] = useState(null);
  const [selectedVillage, setSelectedVillage] = useState(null);
  const [showRegister, setShowRegister] = useState(false);
  const [workerMode, setWorkerMode] = useState(false);

  // Dynamic states
  const [villages, setVillages] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchVillages = async () => {
    try {
      const res = await api.get('/villages');
      setVillages(res.data.villages || []);
      const analyticsRes = await api.get('/villages/analytics');
      setAnalytics(analyticsRes.data);
    } catch (err) {
      console.log('Failed to fetch dynamic villages from backend:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVillages();
  }, []);

  // Summary stats (derived directly from real users!)
  const totalWomen = villages.reduce((a, v) => a + v.totalWomen, 0);
  const totalAdolescent = villages.reduce((a, v) => a + v.adolescentGirls, 0);
  const totalHighRisk = villages.reduce((a, v) => a + v.health.highRiskCases, 0);
  const avgHygiene = villages.length > 0 ? Math.round(villages.reduce((a, v) => a + v.hygiene.score, 0) / villages.length) : 75;
  const avgAwareness = villages.length > 0 ? Math.round(villages.reduce((a, v) => a + v.awareness.score, 0) / villages.length) : 65;
  const totalPadShortage = villages.reduce((a, v) => a + Math.max(0, v.resources.padsNeeded - v.resources.padsDistributed), 0);

  const riskPie = [
    { name: 'Critical', value: villages.filter(v => v.risk === 'critical').length },
    { name: 'High', value: villages.filter(v => v.risk === 'high').length },
    { name: 'Medium', value: villages.filter(v => v.risk === 'medium').length },
    { name: 'Low', value: villages.filter(v => v.risk === 'low').length },
  ];

  const filtered = useMemo(() => {
    let list = [...villages];
    if (riskFilter !== 'all') list = list.filter(v => v.risk === riskFilter);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(v => v.name.toLowerCase().includes(q) || v.district.toLowerCase().includes(q));
    }
    return list;
  }, [riskFilter, search, villages]);

  const villageBarData = villages.map(v => ({ name: v.name.slice(0, 6), hygiene: v.hygiene.score, awareness: v.awareness.score, women: v.totalWomen }));

  const CUSTOM_TOOLTIP = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
      <div style={{ background: '#fff0f6', border: '1px solid rgba(236,72,153,0.25)', borderRadius: 10, padding: '10px 14px', color: '#1e1b4b', fontWeight: 600 }}>
        <div style={{ fontWeight: 800, marginBottom: 4, color: '#4c1d95' }}>{label}</div>
        {payload.map(p => <div key={p.name} style={{ fontSize: 12, color: p.color }}>{p.name}: {p.value}</div>)}
      </div>
    );
  };

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(160deg, #fff0f6 0%, #fce7f3 50%, #ede9fe 100%)' }}>
        <div style={{ textAlign: 'center' }}>
          <RefreshCw className="animate-spin" size={32} style={{ color: '#f43f5e', marginBottom: 12 }} />
          <p style={{ color: '#9d174d', fontWeight: 600 }}>Loading Dynamic Rural Analytics...</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', paddingBottom: 90, background: 'linear-gradient(160deg, #fff0f6 0%, #fce7f3 50%, #ede9fe 100%)' }}>
      {/* Modals */}
      <AnimatePresence>
        {selectedVillage && <VillageDetail village={selectedVillage} onClose={() => setSelectedVillage(null)} />}
        {showRegister && <RegisterVillage onClose={() => setShowRegister(false)} onSuccess={() => { fetchVillages(); setShowRegister(false); }} />}
      </AnimatePresence>

      {/* ── Header ── */}
      <div style={{ padding: '20px 24px 0' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h1 style={{ fontSize: 20, fontWeight: 900, color: '#4c1d95' }}>🏘️ Village Analytics</h1>
            <p style={{ fontSize: 12, color: '#9d174d', marginTop: 2, fontWeight: 500 }}>Real-World Demographic Insights</p>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={() => setWorkerMode(m => !m)}
              style={{ padding: '8px 12px', borderRadius: 10, border: `1px solid ${workerMode ? '#10b981' : 'rgba(236,72,153,0.25)'}`, background: workerMode ? 'rgba(16,185,129,0.15)' : 'rgba(255,255,255,0.7)', color: workerMode ? '#10b981' : '#4c1d95', fontSize: 11, fontWeight: 700, cursor: 'pointer' }}>
              👩‍⚕️ {workerMode ? 'Worker ON' : 'Worker'}
            </button>
            <motion.button whileTap={{ scale: 0.92 }} onClick={() => setShowRegister(true)}
              style={{ padding: '8px 12px', borderRadius: 10, background: 'linear-gradient(135deg,#ec4899,#8b5cf6)', border: 'none', color: 'white', fontSize: 11, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}>
              <Plus size={14} /> Add
            </motion.button>
          </div>
        </div>
      </div>

      {/* ── Tabs ── */}
      <div style={{ padding: '14px 24px 0', display: 'flex', gap: 6, overflowX: 'auto', scrollbarWidth: 'none' }}>
        {[
          { id: 'overview', label: '📊 Overview' },
          { id: 'villages', label: '🏘️ Villages' },
          { id: 'analytics', label: '📈 Analytics' },
          { id: 'predict', label: '🤖 AI Predict' },
          { id: 'ussd', label: '📱 USSD' },
        ].map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)} style={{ whiteSpace: 'nowrap', padding: '9px 14px', borderRadius: 12, fontSize: 12, fontWeight: activeTab === tab.id ? 700 : 600, cursor: 'pointer', border: `1px solid ${activeTab === tab.id ? 'rgba(244,63,94,0.5)' : 'rgba(236,72,153,0.15)'}`, background: activeTab === tab.id ? 'rgba(244,63,94,0.15)' : 'rgba(255,255,255,0.7)', color: activeTab === tab.id ? '#f43f5e' : '#1e1b4b' }}>
            {tab.label}
          </button>
        ))}
      </div>

      {/* ── OVERVIEW TAB ── */}
      {activeTab === 'overview' && (
        <div style={{ padding: '16px 24px' }}>
          {/* KPI grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 20 }}>
            {[
              { label: 'Total Women Tracked', value: totalWomen, icon: '👩', color: '#f43f5e', sub: `${villages.length} villages` },
              { label: 'Adolescent Girls', value: totalAdolescent, icon: '👧', color: '#a855f7', sub: 'Ages 13–19' },
              { label: 'High-Risk Cases', value: totalHighRisk, icon: '🚨', color: '#ef4444', sub: 'Anemia & Nutrition warnings', alert: totalHighRisk > 0 },
              { label: 'Est. Pad Shortage', value: `${totalPadShortage} units`, icon: '📦', color: '#f59e0b', sub: 'Need immediate supplies' },
              { label: 'Avg Hygiene Score', value: `${avgHygiene}%`, icon: '🧼', color: '#10b981', sub: 'Real computed scores' },
              { label: 'Avg Awareness', value: `${avgAwareness}%`, icon: '📢', color: '#3b82f6', sub: 'Educational sessions' },
            ].map(s => (
              <motion.div key={s.label} whileHover={{ scale: 1.02 }} className="glass-card"
                style={{ padding: '14px 16px', border: `1px solid ${s.alert ? 'rgba(239,68,68,0.4)' : `${s.color}20`}`, position: 'relative', overflow: 'hidden' }}>
                <div style={{ fontSize: 22, marginBottom: 6 }}>{s.icon}</div>
                <div style={{ fontSize: 24, fontWeight: 900, color: s.color }}>{s.value}</div>
                <div style={{ fontSize: 11, color: '#9d174d', marginTop: 2, fontWeight: 650 }}>{s.label}</div>
                <div style={{ fontSize: 10, color: '#1e1b4b', marginTop: 2, fontWeight: 500 }}>{s.sub}</div>
              </motion.div>
            ))}
          </div>

          {/* Age-Based Demographics Categories Overview */}
          {analytics?.categoryDistribution && (
            <div className="glass-card" style={{ padding: 20, marginBottom: 20 }}>
              <h3 style={{ fontSize: 14, fontWeight: 800, marginBottom: 16, color: '#f43f5e', display: 'flex', alignItems: 'center', gap: 6 }}>
                👩‍👧 Age-Based Demographics (Women Categories)
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 8 }}>
                {[
                  { label: 'Child Girls', sub: 'Ages 0-12', val: analytics.categoryDistribution.childGirls, color: '#3b82f6', icon: '👶' },
                  { label: 'Teenagers', sub: 'Ages 13-19', val: analytics.categoryDistribution.teenageGirls, color: '#a855f7', icon: '👧' },
                  { label: 'Adult Women', sub: 'Ages 20-40', val: analytics.categoryDistribution.adultWomen, color: '#10b981', icon: '👩' },
                  { label: 'Middle-aged', sub: 'Ages 41-60', val: analytics.categoryDistribution.middleAgedWomen, color: '#f59e0b', icon: '👵' },
                  { label: 'Seniors', sub: 'Ages 60+', val: analytics.categoryDistribution.grandmothers, color: '#ec4899', icon: '👵' }
                ].map(c => (
                  <div key={c.label} style={{ padding: '12px 6px', borderRadius: 14, background: `${c.color}10`, border: `1px solid ${c.color}20`, textAlign: 'center' }}>
                    <div style={{ fontSize: 20 }}>{c.icon}</div>
                    <div style={{ fontSize: 18, fontWeight: 900, color: c.color, margin: '4px 0' }}>{c.val}</div>
                    <div style={{ fontSize: 10, fontWeight: 700, color: '#1e1b4b', whiteSpace: 'nowrap' }}>{c.label}</div>
                    <div style={{ fontSize: 8, color: '#9d174d', marginTop: 2, fontWeight: 600 }}>{c.sub}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Category-Based Targeted Health Support Advice */}
          <div className="glass-card" style={{ padding: 20, marginBottom: 20 }}>
            <h3 style={{ fontSize: 14, fontWeight: 800, marginBottom: 16, color: '#10b981', display: 'flex', alignItems: 'center', gap: 6 }}>
              🩺 Targeted Health Support by Demography
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 12 }}>
              {[
                { title: 'Teenage Girls (Adolescents)', icon: '👧', color: '#a855f7', guidelines: ['🌸 Menstrual hygiene education campaigns', '🥗 Nutrition counseling (High-iron foods for anemia prevention)', '🧼 Subsidized pad supply and school toilet reviews'] },
                { title: 'Adult Women (Ages 20-40)', icon: '👩', color: '#10b981', guidelines: ['🤰 Reproductive health & maternal wellness tracking', '🥑 Balanced macro diets & folic acid tracking', '🩺 Routine anemia screening checkups'] },
                { title: 'Middle-aged Women (Ages 41-60)', icon: '👵', color: '#f59e0b', guidelines: ['🦋 Hormonal regulation & menopause transition support', '🦴 High calcium grain (Ragi) drives for bone mass', '🩸 Heavy bleeding & thyroid risk monitoring'] },
                { title: 'Grandmothers (Ages 60+)', icon: '👵', color: '#ec4899', guidelines: ['👵 Eldercare, joint mobility and soft diet kits', '💧 Dehydration alerts & digestive amla supplements', '🏥 Free primary healthcare center checkups'] }
              ].map(cat => (
                <div key={cat.title} style={{ padding: 14, borderRadius: 16, background: 'rgba(255,255,255,0.6)', border: '1px solid rgba(236,72,153,0.15)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                    <span style={{ fontSize: 18 }}>{cat.icon}</span>
                    <h4 style={{ fontSize: 13, fontWeight: 800, color: cat.color, margin: 0 }}>{cat.title}</h4>
                  </div>
                  <ul style={{ paddingLeft: 16, margin: 0, fontSize: 11, color: '#1e1b4b', lineHeight: 1.6, fontWeight: 500 }}>
                    {cat.guidelines.map((g, i) => <li key={i}>{g}</li>)}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          {/* Risk pie + score rings */}
          <div className="glass-card" style={{ padding: 18, marginBottom: 16 }}>
            <div style={{ fontSize: 14, fontWeight: 800, marginBottom: 14, color: '#4c1d95' }}>⚠️ Village Risk Distribution</div>
            <div style={{ display: 'flex', gap: 20, alignItems: 'center' }}>
              <ResponsiveContainer width={130} height={130}>
                <PieChart>
                  <Pie data={riskPie} cx="50%" cy="50%" innerRadius={35} outerRadius={55} dataKey="value">
                    {riskPie.map((_, i) => <Cell key={i} fill={PIE_COLORS[i]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ background: '#fff0f6', border: '1px solid rgba(236,72,153,0.25)', borderRadius: 8, color: '#1e1b4b', fontSize: 12, fontWeight: 600 }} />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ flex: 1 }}>
                {riskPie.map((r, i) => (
                  <div key={r.name} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '5px 0', borderBottom: '1px solid rgba(236,72,153,0.1)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ width: 10, height: 10, borderRadius: 3, background: PIE_COLORS[i] }} />
                      <span style={{ fontSize: 12, color: '#1e1b4b', fontWeight: 600 }}>{r.name}</span>
                    </div>
                    <span style={{ fontWeight: 800, color: PIE_COLORS[i], fontSize: 14 }}>{r.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── VILLAGES TAB ── */}
      {activeTab === 'villages' && (
        <div style={{ padding: '16px 24px' }}>
          <div style={{ position: 'relative', marginBottom: 12 }}>
            <Search size={15} style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)', color: '#9d174d' }} />
            <input className="input-field" style={{ paddingLeft: 38, fontSize: 13 }} placeholder="Search village or district..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <div style={{ display: 'flex', gap: 8, marginBottom: 16, overflowX: 'auto', scrollbarWidth: 'none' }}>
            {['all', 'critical', 'high', 'medium', 'low'].map(r => (
              <button key={r} onClick={() => setRiskFilter(r)} style={{ whiteSpace: 'nowrap', padding: '6px 14px', borderRadius: 20, fontSize: 12, fontWeight: riskFilter === r ? 700 : 600, cursor: 'pointer', border: `1px solid ${riskFilter === r ? (RISK[r]?.color || '#f43f5e') : 'rgba(236,72,153,0.25)'}`, background: riskFilter === r ? `${RISK[r]?.color || '#f43f5e'}20` : 'rgba(255,255,255,0.7)', color: riskFilter === r ? (RISK[r]?.color || '#f43f5e') : '#1e1b4b' }}>
                {r === 'all' ? '🌐 All' : RISK[r]?.label || r}
              </button>
            ))}
          </div>
          <div style={{ fontSize: 12, color: '#9d174d', marginBottom: 12, fontWeight: 600 }}>{filtered.length} village(s) registered</div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {filtered.map(v => (
              <VillageCard key={v.id} v={v} expanded={expandedId === v.id} onToggle={() => setExpandedId(expandedId === v.id ? null : v.id)} onSelect={setSelectedVillage} />
            ))}
          </div>
        </div>
      )}

      {/* ── ANALYTICS TAB ── */}
      {activeTab === 'analytics' && (
        <div style={{ padding: '16px 24px' }}>
          {/* Trend line chart */}
          <div className="glass-card" style={{ padding: 18, marginBottom: 16 }}>
            <div style={{ fontSize: 14, fontWeight: 800, marginBottom: 14, color: '#4c1d95' }}>📈 Monthly Health Trends</div>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={TREND}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(236,72,153,0.1)" />
                <XAxis dataKey="month" tick={{ fill: '#1e1b4b', fontSize: 11, fontWeight: 600 }} />
                <YAxis tick={{ fill: '#1e1b4b', fontSize: 11, fontWeight: 600 }} />
                <Tooltip content={<CUSTOM_TOOLTIP />} />
                <Line type="monotone" dataKey="hygiene" stroke="#f43f5e" strokeWidth={2} dot={{ fill: '#f43f5e', r: 3 }} name="Hygiene %" />
                <Line type="monotone" dataKey="awareness" stroke="#a855f7" strokeWidth={2} dot={{ fill: '#a855f7', r: 3 }} name="Awareness %" />
                <Line type="monotone" dataKey="issues" stroke="#f59e0b" strokeWidth={2} strokeDasharray="4 2" dot={{ fill: '#f59e0b', r: 3 }} name="Issues" />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* District breakdown table */}
          {analytics?.districtBreakdown && (
            <div className="glass-card" style={{ padding: 18, marginBottom: 16 }}>
              <div style={{ fontSize: 14, fontWeight: 800, marginBottom: 14, color: '#4c1d95' }}>📋 District-Wise Summary</div>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
                  <thead>
                    <tr>
                      {['District', 'Women Registered', 'Child', 'Teens', 'Adults', 'Middle-aged', 'Grandmothers'].map(h => (
                        <th key={h} style={{ textAlign: 'left', padding: '6px 8px', color: '#9d174d', fontWeight: 700, borderBottom: '1px solid rgba(236,72,153,0.15)', whiteSpace: 'nowrap' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {Object.values(analytics.districtBreakdown).map(d => (
                      <tr key={d.name}>
                        <td style={{ padding: '8px 8px', fontWeight: 800 }}>{d.name}</td>
                        <td style={{ padding: '8px 8px', color: '#f43f5e', fontWeight: 800 }}>{d.count}</td>
                        <td style={{ padding: '8px 8px', fontWeight: 500 }}>{d.childGirls}</td>
                        <td style={{ padding: '8px 8px', color: '#a855f7', fontWeight: 700 }}>{d.teenageGirls}</td>
                        <td style={{ padding: '8px 8px', fontWeight: 500 }}>{d.adultWomen}</td>
                        <td style={{ padding: '8px 8px', fontWeight: 500 }}>{d.middleAgedWomen}</td>
                        <td style={{ padding: '8px 8px', color: '#ec4899', fontWeight: 700 }}>{d.grandmothers}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Taluk breakdown table */}
          {analytics?.talukBreakdown && (
            <div className="glass-card" style={{ padding: 18, marginBottom: 16 }}>
              <div style={{ fontSize: 14, fontWeight: 800, marginBottom: 14, color: '#4c1d95' }}>🏘️ Taluk-Wise Demographics</div>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
                  <thead>
                    <tr>
                      {['Taluk', 'Women', 'Child Girls', 'Teenagers', 'Adults', 'Middle-Aged', 'Seniors'].map(h => (
                        <th key={h} style={{ textAlign: 'left', padding: '6px 8px', color: '#9d174d', fontWeight: 700, borderBottom: '1px solid rgba(236,72,153,0.15)', whiteSpace: 'nowrap' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {Object.values(analytics.talukBreakdown).map(t => (
                      <tr key={t.name}>
                        <td style={{ padding: '8px 8px', fontWeight: 800 }}>{t.name}</td>
                        <td style={{ padding: '8px 8px', color: '#f43f5e', fontWeight: 800 }}>{t.count}</td>
                        <td style={{ padding: '8px 8px', color: '#3b82f6', fontWeight: 500 }}>{t.childGirls}</td>
                        <td style={{ padding: '8px 8px', color: '#a855f7', fontWeight: 700 }}>{t.teenageGirls}</td>
                        <td style={{ padding: '8px 8px', color: '#10b981', fontWeight: 500 }}>{t.adultWomen}</td>
                        <td style={{ padding: '8px 8px', color: '#f59e0b', fontWeight: 500 }}>{t.middleAgedWomen}</td>
                        <td style={{ padding: '8px 8px', color: '#ec4899', fontWeight: 700 }}>{t.grandmothers}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* State breakdown table */}
          {analytics?.stateBreakdown && (
            <div className="glass-card" style={{ padding: 18 }}>
              <div style={{ fontSize: 14, fontWeight: 800, marginBottom: 14, color: '#4c1d95' }}>🏛️ State-Level Analytics</div>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
                  <thead>
                    <tr>
                      {['State', 'Women Registered', 'Child Girls', 'Teenagers', 'Adults', 'Middle-Aged', 'Seniors'].map(h => (
                        <th key={h} style={{ textAlign: 'left', padding: '6px 8px', color: '#9d174d', fontWeight: 700, borderBottom: '1px solid rgba(236,72,153,0.15)', whiteSpace: 'nowrap' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {Object.values(analytics.stateBreakdown).map(s => (
                      <tr key={s.name}>
                        <td style={{ padding: '8px 8px', fontWeight: 800 }}>{s.name}</td>
                        <td style={{ padding: '8px 8px', color: '#3b82f6', fontWeight: 800 }}>{s.count}</td>
                        <td style={{ padding: '8px 8px', fontWeight: 500 }}>{s.childGirls}</td>
                        <td style={{ padding: '8px 8px', color: '#a855f7', fontWeight: 700 }}>{s.teenageGirls}</td>
                        <td style={{ padding: '8px 8px', fontWeight: 500 }}>{s.adultWomen}</td>
                        <td style={{ padding: '8px 8px', fontWeight: 500 }}>{s.middleAgedWomen}</td>
                        <td style={{ padding: '8px 8px', fontWeight: 500 }}>{s.grandmothers}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── AI PREDICT TAB ── */}
      {activeTab === 'predict' && (
        <div style={{ padding: '16px 24px' }}>
          <div style={{ marginBottom: 16, padding: '14px 16px', background: 'linear-gradient(135deg,rgba(168,85,247,0.08),rgba(244,63,94,0.06))', border: '1px solid rgba(168,85,247,0.25)', borderRadius: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
              <Sparkles size={20} style={{ color: '#7c3aed' }} />
              <div style={{ fontSize: 15, fontWeight: 800, color: '#4c1d95' }}>AI Resource Intelligence</div>
            </div>
            <p style={{ fontSize: 13, color: '#1e1b4b', lineHeight: 1.6, fontWeight: 500 }}>
              Powered by registered demographic profiles. Resource predictions adapt dynamically as real women registers.
            </p>
          </div>

          {villages.map((v, i) => {
            const pred = predictResources(v);
            const risk = RISK[v.risk] || RISK.medium;
            return (
              <motion.div key={v.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
                className="glass-card" style={{ padding: 18, marginBottom: 12, border: `1px solid ${risk.color}22` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                  <div>
                    <div style={{ fontWeight: 900, fontSize: 15, color: '#4c1d95' }}>🏘️ {v.name}</div>
                    <div style={{ fontSize: 12, color: '#9d174d', fontWeight: 550, marginTop: 2 }}>{v.district} · {v.teenageGirls} teenagers tracked</div>
                  </div>
                  <span style={{ padding: '3px 12px', borderRadius: 20, background: risk.bg, color: risk.color, fontSize: 11, fontWeight: 700 }}>{risk.label}</span>
                </div>

                <div style={{ padding: '12px 14px', background: 'rgba(255,255,255,0.7)', border: '1px solid rgba(236,72,153,0.15)', borderRadius: 12, marginBottom: 12 }}>
                  <p style={{ fontSize: 13, color: '#1e1b4b', lineHeight: 1.6, fontWeight: 500 }}>💡 {pred.message}</p>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 8, marginBottom: 12 }}>
                  {[
                    { label: 'Pads/mo', val: pred.monthlyPads, color: '#f43f5e', icon: '📦' },
                    { label: 'Iron tabs', val: pred.ironTablets, color: '#10b981', icon: '💊' },
                    { label: 'Nutrition', val: pred.nutritionKits, color: '#f59e0b', icon: '🥗' },
                    { label: 'Budget ₹', val: (pred.budget / 1000).toFixed(1) + 'K', color: '#3b82f6', icon: '💰' },
                  ].map(item => (
                    <div key={item.label} style={{ padding: '8px', borderRadius: 10, background: `${item.color}12`, textAlign: 'center' }}>
                      <div style={{ fontSize: 14 }}>{item.icon}</div>
                      <div style={{ fontSize: 14, fontWeight: 800, color: item.color }}>{item.val}</div>
                      <div style={{ fontSize: 9, color: '#9d174d', fontWeight: 600 }}>{item.label}</div>
                    </div>
                  ))}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* ── USSD TAB ── */}
      {activeTab === 'ussd' && <UssdDataGuide />}

      <BottomNav />
    </div>
  );
}

const TREND = [
  { month: 'Jan', hygiene: 52, awareness: 38, issues: 24 },
  { month: 'Feb', hygiene: 55, awareness: 42, issues: 20 },
  { month: 'Mar', hygiene: 58, awareness: 47, issues: 18 },
  { month: 'Apr', hygiene: 61, awareness: 52, issues: 15 },
  { month: 'May', hygiene: 75, awareness: 68, issues: 2 },
];
