import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, RadarChart,
  Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid
} from 'recharts';
import {
  Search, Filter, TrendingUp, TrendingDown, AlertTriangle, CheckCircle,
  Users, Heart, Droplets, Package, MapPin, Phone, ChevronDown, ChevronUp,
  Sparkles, Plus, Send, Activity, BarChart2, Mic, Volume2, RefreshCw,
  Award, Zap, Eye, FileText, ClipboardList
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import BottomNav from '../components/BottomNav';
import toast from 'react-hot-toast';
import api from '../utils/api';

// ─── Static village data (mirrors backend seed) ──────────────
const VILLAGES = [
  {
    id: 'v001', name: 'Ramapura', district: 'Dharwad', taluk: 'Hubli',
    population: 3200, totalWomen: 850, adolescentGirls: 240, schoolGoingGirls: 180,
    healthWorker: 'Savita Devi', workerPhone: '+91 9876543200',
    hygiene: { score: 62, waterAvailable: false, padsAvailable: false, toiletCoverage: 45, handwashingStations: 2 },
    awareness: { score: 48, lastCampaign: '2025-03-10', campaignsThisYear: 2, womenTrained: 120 },
    health: { menstrualIssuesReported: 28, infectionsReported: 6, highRiskCases: 4, doctorVisits: 15 },
    resources: { padsDistributed: 180, padsNeeded: 240, ironTablets: 150, nutritionKits: 60 },
    risk: 'high', complaints: 8,
  },
  {
    id: 'v002', name: 'Kodigehalli', district: 'Gadag', taluk: 'Gadag',
    population: 2100, totalWomen: 560, adolescentGirls: 165, schoolGoingGirls: 130,
    healthWorker: 'Rekha Patil', workerPhone: '+91 9876543201',
    hygiene: { score: 41, waterAvailable: false, padsAvailable: false, toiletCoverage: 30, handwashingStations: 1 },
    awareness: { score: 32, lastCampaign: '2025-01-20', campaignsThisYear: 1, womenTrained: 45 },
    health: { menstrualIssuesReported: 42, infectionsReported: 11, highRiskCases: 7, doctorVisits: 8 },
    resources: { padsDistributed: 90, padsNeeded: 165, ironTablets: 80, nutritionKits: 30 },
    risk: 'high', complaints: 12,
  },
  {
    id: 'v003', name: 'Shirol', district: 'Davangere', taluk: 'Davangere',
    population: 4800, totalWomen: 1280, adolescentGirls: 380, schoolGoingGirls: 310,
    healthWorker: 'Usha Bai', workerPhone: '+91 9876543202',
    hygiene: { score: 84, waterAvailable: true, padsAvailable: true, toiletCoverage: 78, handwashingStations: 6 },
    awareness: { score: 76, lastCampaign: '2025-04-28', campaignsThisYear: 5, womenTrained: 320 },
    health: { menstrualIssuesReported: 8, infectionsReported: 2, highRiskCases: 1, doctorVisits: 42 },
    resources: { padsDistributed: 380, padsNeeded: 380, ironTablets: 290, nutritionKits: 140 },
    risk: 'low', complaints: 1,
  },
  {
    id: 'v004', name: 'Kamalapura', district: 'Bellary', taluk: 'Bellary',
    population: 1800, totalWomen: 490, adolescentGirls: 140, schoolGoingGirls: 95,
    healthWorker: 'Lakshmi Reddy', workerPhone: '+91 9876543203',
    hygiene: { score: 35, waterAvailable: false, padsAvailable: false, toiletCoverage: 22, handwashingStations: 0 },
    awareness: { score: 25, lastCampaign: '2024-11-05', campaignsThisYear: 0, womenTrained: 20 },
    health: { menstrualIssuesReported: 58, infectionsReported: 14, highRiskCases: 11, doctorVisits: 5 },
    resources: { padsDistributed: 60, padsNeeded: 140, ironTablets: 40, nutritionKits: 10 },
    risk: 'critical', complaints: 15,
  },
  {
    id: 'v005', name: 'Neeralagi', district: 'Bijapur', taluk: 'Bijapur',
    population: 2700, totalWomen: 720, adolescentGirls: 210, schoolGoingGirls: 168,
    healthWorker: 'Anjali Kulkarni', workerPhone: '+91 9876543204',
    hygiene: { score: 68, waterAvailable: true, padsAvailable: false, toiletCoverage: 60, handwashingStations: 3 },
    awareness: { score: 55, lastCampaign: '2025-04-01', campaignsThisYear: 3, womenTrained: 190 },
    health: { menstrualIssuesReported: 18, infectionsReported: 4, highRiskCases: 3, doctorVisits: 24 },
    resources: { padsDistributed: 150, padsNeeded: 210, ironTablets: 180, nutritionKits: 80 },
    risk: 'medium', complaints: 4,
  },
  {
    id: 'v006', name: 'Hadagali', district: 'Vijayanagara', taluk: 'Hadagali',
    population: 3600, totalWomen: 950, adolescentGirls: 280, schoolGoingGirls: 230,
    healthWorker: 'Meena Naik', workerPhone: '+91 9876543205',
    hygiene: { score: 72, waterAvailable: true, padsAvailable: true, toiletCoverage: 65, handwashingStations: 4 },
    awareness: { score: 63, lastCampaign: '2025-04-15', campaignsThisYear: 4, womenTrained: 240 },
    health: { menstrualIssuesReported: 12, infectionsReported: 3, highRiskCases: 2, doctorVisits: 31 },
    resources: { padsDistributed: 260, padsNeeded: 280, ironTablets: 220, nutritionKits: 110 },
    risk: 'medium', complaints: 3,
  },
];

const RISK = {
  critical: { color: '#dc2626', bg: 'rgba(220,38,38,0.15)', label: '🔴 Critical' },
  high:     { color: '#ef4444', bg: 'rgba(239,68,68,0.12)',  label: '🟠 High' },
  medium:   { color: '#f59e0b', bg: 'rgba(245,158,11,0.12)', label: '🟡 Medium' },
  low:      { color: '#10b981', bg: 'rgba(16,185,129,0.12)', label: '🟢 Low' },
};

const PIE_COLORS = ['#dc2626','#ef4444','#f59e0b','#10b981'];
const TREND = [
  { month: 'Jan', hygiene: 52, awareness: 38, issues: 24 },
  { month: 'Feb', hygiene: 55, awareness: 42, issues: 20 },
  { month: 'Mar', hygiene: 58, awareness: 47, issues: 18 },
  { month: 'Apr', hygiene: 61, awareness: 52, issues: 15 },
  { month: 'May', hygiene: 62, awareness: 55, issues: 12 },
];

// ─── AI Resource Prediction ───────────────────────────────────
function predictResources(v) {
  const shortage = v.resources.padsNeeded - v.resources.padsDistributed;
  const alerts = [];
  if (shortage > 0) alerts.push(`Pad shortage: ${shortage} units`);
  if (v.hygiene.score < 50) alerts.push('Critical hygiene — infra support needed');
  if (v.health.highRiskCases > 5) alerts.push(`${v.health.highRiskCases} high-risk cases need urgent care`);
  if (v.awareness.campaignsThisYear === 0) alerts.push('No awareness campaign this year');
  if (!v.hygiene.waterAvailable) alerts.push('No clean water access');
  return {
    monthlyPads: Math.ceil(v.adolescentGirls * 1.2),
    shortage,
    ironTablets: Math.ceil(v.totalWomen * 0.3),
    nutritionKits: Math.ceil(v.adolescentGirls * 0.4),
    budget: shortage * 12 + Math.ceil(v.totalWomen * 0.3) * 3 + Math.ceil(v.adolescentGirls * 0.4) * 80,
    alerts,
    message: shortage > 50
      ? `This village needs ${Math.ceil(v.adolescentGirls * 1.2)} sanitary kits next month and urgent infrastructure support.`
      : `Regular supply of ${Math.ceil(v.adolescentGirls * 1.2)} kits/month should be maintained for ${v.name}.`,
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
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={6} />
        <motion.circle
          cx={size/2} cy={size/2} r={r} fill="none"
          stroke={color} strokeWidth={6} strokeLinecap="round"
          initial={{ strokeDasharray: `0 ${circ}` }}
          animate={{ strokeDasharray: `${dash} ${circ}` }}
          transition={{ duration: 1.2, ease: 'easeOut' }}
        />
        <text x={size/2} y={size/2} textAnchor="middle" dominantBaseline="central"
          style={{ fill: 'white', fontSize: 15, fontWeight: 800, transform: 'rotate(90deg)', transformOrigin: `${size/2}px ${size/2}px` }}>
          {score}
        </text>
      </svg>
      {label && <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.5)' }}>{label}</span>}
    </div>
  );
}

// ─── Village Card ─────────────────────────────────────────────
function VillageCard({ v, expanded, onToggle, onSelect }) {
  const risk = RISK[v.risk] || RISK.medium;
  const pred = predictResources(v);

  return (
    <motion.div layout initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
      className="glass-card" style={{ overflow: 'hidden', border: `1px solid ${risk.color}20` }}>

      {/* Header row */}
      <div onClick={onToggle} style={{ padding: '16px 18px', cursor: 'pointer' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
              <span style={{ fontSize: 16, fontWeight: 800 }}>🏘️ {v.name}</span>
              <span style={{ padding: '2px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700, background: risk.bg, color: risk.color }}>
                {risk.label}
              </span>
            </div>
            <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.45)' }}>
              📍 {v.district} · 👷 {v.healthWorker}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <button onClick={e => { e.stopPropagation(); onSelect(v); }}
              style={{ padding: '6px 12px', borderRadius: 10, background: 'rgba(244,63,94,0.15)', border: '1px solid rgba(244,63,94,0.3)', color: '#f43f5e', fontSize: 11, fontWeight: 700, cursor: 'pointer' }}>
              Details
            </button>
            {expanded ? <ChevronUp size={16} style={{ color: risk.color }} /> : <ChevronDown size={16} style={{ color: 'rgba(255,255,255,0.3)' }} />}
          </div>
        </div>

        {/* Stat pills */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {[
            { icon: '👩', val: v.totalWomen.toLocaleString(), label: 'Women', color: '#f43f5e' },
            { icon: '👧', val: v.adolescentGirls, label: 'Adolescent', color: '#a855f7' },
            { icon: '🏫', val: v.schoolGoingGirls, label: 'In School', color: '#3b82f6' },
            { icon: '🚨', val: v.health.highRiskCases, label: 'High Risk', color: '#ef4444' },
          ].map(s => (
            <div key={s.label} style={{ display: 'flex', items: 'center', gap: 4, padding: '4px 10px', borderRadius: 10, background: `${s.color}12` }}>
              <span style={{ fontSize: 12 }}>{s.icon}</span>
              <span style={{ fontSize: 12, fontWeight: 700, color: s.color }}>{s.val}</span>
              <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.4)' }}>{s.label}</span>
            </div>
          ))}
        </div>

        {/* Hygiene bar */}
        <div style={{ marginTop: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'rgba(255,255,255,0.5)', marginBottom: 4 }}>
            <span>Hygiene Score</span>
            <span style={{ color: risk.color, fontWeight: 700 }}>{v.hygiene.score}%</span>
          </div>
          <div style={{ background: 'rgba(255,255,255,0.08)', borderRadius: 4, height: 5 }}>
            <motion.div initial={{ width: 0 }} animate={{ width: `${v.hygiene.score}%` }} transition={{ duration: 1 }}
              style={{ height: '100%', borderRadius: 4, background: `linear-gradient(90deg,${risk.color},${risk.color}99)` }} />
          </div>
        </div>
      </div>

      {/* Expanded detail */}
      <AnimatePresence>
        {expanded && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
            <div style={{ padding: '0 18px 18px', borderTop: '1px solid rgba(255,255,255,0.07)' }}>
              {/* Score rings */}
              <div style={{ display: 'flex', justifyContent: 'space-around', padding: '16px 0' }}>
                <ScoreRing score={v.hygiene.score} color="#f43f5e" label="Hygiene" />
                <ScoreRing score={v.awareness.score} color="#a855f7" label="Awareness" />
                <ScoreRing score={Math.round(100 - v.health.highRiskCases * 5)} color="#10b981" label="Health" />
              </div>

              {/* Facilities */}
              <div style={{ marginBottom: 14 }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: 'rgba(255,255,255,0.4)', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 8 }}>Facilities</div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {[
                    { label: 'Water', ok: v.hygiene.waterAvailable },
                    { label: 'Pads', ok: v.hygiene.padsAvailable },
                    { label: `Toilets ${v.hygiene.toiletCoverage}%`, ok: v.hygiene.toiletCoverage > 50 },
                    { label: `${v.hygiene.handwashingStations} Handwash`, ok: v.hygiene.handwashingStations > 0 },
                  ].map(f => (
                    <div key={f.label} style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '5px 10px', borderRadius: 10, background: f.ok ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)', fontSize: 12 }}>
                      {f.ok ? <CheckCircle size={11} color="#10b981" /> : <AlertTriangle size={11} color="#ef4444" />}
                      <span style={{ color: f.ok ? '#86efac' : '#fca5a5' }}>{f.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* AI prediction box */}
              {pred.shortage > 0 && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  style={{ padding: '12px 14px', background: 'rgba(168,85,247,0.1)', border: '1px solid rgba(168,85,247,0.25)', borderRadius: 12, marginBottom: 12 }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: '#d8b4fe', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Sparkles size={13} /> AI Prediction
                  </div>
                  <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.7)', lineHeight: 1.6 }}>{pred.message}</p>
                  <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
                    <div style={{ fontSize: 11, color: '#f43f5e' }}>📦 {pred.monthlyPads} pads/mo</div>
                    <div style={{ fontSize: 11, color: '#10b981' }}>💊 {pred.ironTablets} iron tabs</div>
                    <div style={{ fontSize: 11, color: '#f59e0b' }}>₹{pred.budget.toLocaleString()} budget</div>
                  </div>
                </motion.div>
              )}

              {/* Action buttons */}
              <div style={{ display: 'flex', gap: 8 }}>
                <a href={`tel:${v.workerPhone}`} style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, padding: '9px', borderRadius: 10, background: 'rgba(16,185,129,0.12)', border: '1px solid rgba(16,185,129,0.25)', color: '#10b981', textDecoration: 'none', fontSize: 12, fontWeight: 600 }}>
                  <Phone size={13} /> Call Worker
                </a>
                <button onClick={() => { toast.success(`Support request sent for ${v.name}`); }}
                  style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, padding: '9px', borderRadius: 10, background: 'rgba(244,63,94,0.12)', border: '1px solid rgba(244,63,94,0.25)', color: '#f43f5e', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>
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
    { metric: 'Resources', value: Math.round((village.resources.padsDistributed / village.resources.padsNeeded) * 100) },
    { metric: 'Health', value: Math.max(0, 100 - village.health.highRiskCases * 8) },
    { metric: 'Toilet', value: village.hygiene.toiletCoverage },
    { metric: 'Training', value: Math.min(100, Math.round((village.awareness.womenTrained / village.totalWomen) * 100)) },
  ];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', zIndex: 100, overflowY: 'auto', backdropFilter: 'blur(8px)' }}
      onClick={onClose}>
      <motion.div initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
        onClick={e => e.stopPropagation()}
        style={{ margin: '20px 16px 100px', background: 'rgba(20,8,36,0.98)', border: '1px solid rgba(244,63,94,0.2)', borderRadius: 24, overflow: 'hidden' }}>

        {/* Modal header */}
        <div style={{ padding: '20px 20px 16px', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <h2 style={{ fontSize: 20, fontWeight: 900, marginBottom: 4 }}>🏘️ {village.name}</h2>
              <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.5)' }}>📍 {village.district}, {village.taluk} · Pop: {village.population.toLocaleString()}</div>
            </div>
            <button onClick={onClose} style={{ background: 'rgba(255,255,255,0.08)', border: 'none', borderRadius: '50%', width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgba(255,255,255,0.6)', cursor: 'pointer', fontSize: 18 }}>×</button>
          </div>
        </div>

        <div style={{ padding: '16px 20px' }}>
          {/* Demographics */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10, marginBottom: 18 }}>
            {[
              { icon: '👩', val: village.totalWomen.toLocaleString(), label: 'Total Women', color: '#f43f5e' },
              { icon: '👧', val: village.adolescentGirls, label: 'Adolescent Girls', color: '#a855f7' },
              { icon: '🏫', val: village.schoolGoingGirls, label: 'School Girls', color: '#3b82f6' },
              { icon: '🩺', val: village.health.menstrualIssuesReported, label: 'Issues Reported', color: '#ef4444' },
              { icon: '🚨', val: village.health.highRiskCases, label: 'High Risk Cases', color: '#dc2626' },
              { icon: '🏥', val: village.health.doctorVisits, label: 'Doctor Visits', color: '#10b981' },
            ].map(s => (
              <div key={s.label} style={{ padding: '12px 10px', borderRadius: 14, background: `${s.color}12`, textAlign: 'center', border: `1px solid ${s.color}20` }}>
                <div style={{ fontSize: 20 }}>{s.icon}</div>
                <div style={{ fontSize: 20, fontWeight: 800, color: s.color }}>{s.val}</div>
                <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.45)', lineHeight: 1.3 }}>{s.label}</div>
              </div>
            ))}
          </div>

          {/* Radar chart */}
          <div style={{ marginBottom: 18 }}>
            <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 10 }}>📊 Village Health Radar</div>
            <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: 16, padding: '10px 0' }}>
              <ResponsiveContainer width="100%" height={200}>
                <RadarChart data={radarData}>
                  <PolarGrid stroke="rgba(255,255,255,0.08)" />
                  <PolarAngleAxis dataKey="metric" tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 11 }} />
                  <Radar dataKey="value" stroke="#f43f5e" fill="rgba(244,63,94,0.2)" strokeWidth={2} />
                  <Tooltip contentStyle={{ background: '#1a0a2e', border: '1px solid rgba(255,255,255,0.15)', borderRadius: 8, color: 'white', fontSize: 12 }} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Awareness & Resources */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 18 }}>
            <div style={{ padding: 14, borderRadius: 14, background: 'rgba(168,85,247,0.08)', border: '1px solid rgba(168,85,247,0.2)' }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#d8b4fe', marginBottom: 8 }}>📢 Awareness</div>
              <div style={{ fontSize: 22, fontWeight: 800, color: '#a855f7' }}>{village.awareness.score}%</div>
              <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.5)', marginTop: 2 }}>{village.awareness.womenTrained} women trained</div>
              <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.5)' }}>{village.awareness.campaignsThisYear} campaigns this year</div>
            </div>
            <div style={{ padding: 14, borderRadius: 14, background: 'rgba(244,63,94,0.08)', border: '1px solid rgba(244,63,94,0.2)' }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#f9a8d4', marginBottom: 8 }}>📦 Resources</div>
              <div style={{ fontSize: 22, fontWeight: 800, color: '#f43f5e' }}>{village.resources.padsDistributed}/{village.resources.padsNeeded}</div>
              <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.5)', marginTop: 2 }}>Pads distributed/needed</div>
              <div style={{ fontSize: 11, color: pred.shortage > 0 ? '#ef4444' : '#10b981' }}>
                {pred.shortage > 0 ? `⚠️ ${pred.shortage} unit shortage` : '✅ Fully stocked'}
              </div>
            </div>
          </div>

          {/* AI Prediction panel */}
          <div style={{ padding: 16, borderRadius: 16, background: 'linear-gradient(135deg,rgba(168,85,247,0.12),rgba(244,63,94,0.08))', border: '1px solid rgba(168,85,247,0.25)', marginBottom: 16 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#d8b4fe', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6 }}>
              <Sparkles size={15} /> AI Resource Prediction
            </div>
            <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.8)', lineHeight: 1.7, marginBottom: 12 }}>{pred.message}</p>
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
                  <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.4)' }}>{item.label}</div>
                </div>
              ))}
            </div>
            {pred.alerts.length > 0 && (
              <div style={{ marginTop: 12 }}>
                {pred.alerts.map((a, i) => (
                  <div key={i} style={{ fontSize: 12, color: '#fca5a5', padding: '4px 0', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', gap: 6 }}>
                    <AlertTriangle size={11} /> {a}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Health worker info */}
          <div style={{ padding: '12px 14px', borderRadius: 12, background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: 13, fontWeight: 700 }}>👩‍⚕️ {village.healthWorker}</div>
              <div style={{ fontSize: 12, color: '#10b981' }}>Community Health Worker</div>
            </div>
            <a href={`tel:${village.workerPhone}`} style={{ padding: '8px 16px', borderRadius: 10, background: 'rgba(16,185,129,0.2)', border: '1px solid rgba(16,185,129,0.4)', color: '#10b981', textDecoration: 'none', fontSize: 12, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}>
              <Phone size={13} /> Call
            </a>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ─── Register Village Form ────────────────────────────────────
function RegisterVillage({ onClose, onSuccess }) {
  const [form, setForm] = useState({ name: '', district: '', taluk: '', population: '', totalWomen: '', adolescentGirls: '', schoolGoingGirls: '', healthWorker: '', workerPhone: '', waterAvailable: false, padsAvailable: false, toiletCoverage: 50, awarenessScore: 40 });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.district || !form.totalWomen) return toast.error('Name, district & women count required');
    setLoading(true);
    try {
      await api.post('/villages', {
        ...form,
        population: Number(form.population), totalWomen: Number(form.totalWomen),
        adolescentGirls: Number(form.adolescentGirls), schoolGoingGirls: Number(form.schoolGoingGirls),
        hygiene: { score: 50, waterAvailable: form.waterAvailable, padsAvailable: form.padsAvailable, toiletCoverage: Number(form.toiletCoverage), handwashingStations: 1 },
        awareness: { score: Number(form.awarenessScore), lastCampaign: '', campaignsThisYear: 0, womenTrained: 0 },
        health: { menstrualIssuesReported: 0, infectionsReported: 0, highRiskCases: 0, doctorVisits: 0 },
        resources: { padsDistributed: 0, padsNeeded: Number(form.adolescentGirls), ironTablets: 0, nutritionKits: 0 },
      });
      toast.success(`Village ${form.name} registered! 🏘️`);
      if (onSuccess) onSuccess(); else onClose();
    } catch {
      const d = { ...form, id: `v${Date.now()}`, timestamp: new Date().toISOString() };
      const p = JSON.parse(localStorage.getItem('sakhi-pending-villages') || '[]');
      p.push(d);
      localStorage.setItem('sakhi-pending-villages', JSON.stringify(p));
      toast.success('Saved locally — will sync when online 📱');
      if (onSuccess) onSuccess(); else onClose();
    }
    setLoading(false);
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', zIndex: 100, overflowY: 'auto', backdropFilter: 'blur(8px)' }}
      onClick={onClose}>
      <motion.div initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} onClick={e => e.stopPropagation()}
        style={{ margin: '20px 16px 100px', background: 'rgba(20,8,36,0.98)', border: '1px solid rgba(16,185,129,0.2)', borderRadius: 24, overflow: 'hidden' }}>

        <div style={{ padding: '20px', borderBottom: '1px solid rgba(255,255,255,0.07)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h2 style={{ fontSize: 18, fontWeight: 800 }}>🏘️ Register Village</h2>
            <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)', marginTop: 2 }}>Community health worker data entry</p>
          </div>
          <button onClick={onClose} style={{ background: 'rgba(255,255,255,0.08)', border: 'none', borderRadius: '50%', width: 34, height: 34, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgba(255,255,255,0.6)', cursor: 'pointer', fontSize: 18 }}>×</button>
        </div>

        <form onSubmit={handleSubmit} style={{ padding: 20 }}>
          {/* Village info */}
          <div style={{ marginBottom: 16 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#10b981', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 10 }}>📍 Location</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              {[
                { key: 'name', label: 'Village Name *', placeholder: 'e.g. Ramapura' },
                { key: 'district', label: 'District *', placeholder: 'e.g. Dharwad' },
                { key: 'taluk', label: 'Taluk', placeholder: 'e.g. Hubli' },
                { key: 'population', label: 'Total Population', placeholder: 'e.g. 3200', type: 'number' },
              ].map(f => (
                <div key={f.key}>
                  <label style={{ fontSize: 11, color: 'rgba(255,255,255,0.5)', display: 'block', marginBottom: 5 }}>{f.label}</label>
                  <input className="input-field" style={{ fontSize: 13 }} type={f.type || 'text'} placeholder={f.placeholder} value={form[f.key]} onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))} />
                </div>
              ))}
            </div>
          </div>

          {/* Demographics */}
          <div style={{ marginBottom: 16 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#f43f5e', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 10 }}>👩 Women Demographics</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
              {[
                { key: 'totalWomen', label: 'Total Women *', placeholder: '850' },
                { key: 'adolescentGirls', label: 'Adolescent Girls', placeholder: '240' },
                { key: 'schoolGoingGirls', label: 'School Girls', placeholder: '180' },
              ].map(f => (
                <div key={f.key}>
                  <label style={{ fontSize: 11, color: 'rgba(255,255,255,0.5)', display: 'block', marginBottom: 5 }}>{f.label}</label>
                  <input className="input-field" style={{ fontSize: 13 }} type="number" placeholder={f.placeholder} value={form[f.key]} onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))} />
                </div>
              ))}
            </div>
          </div>

          {/* Health Worker */}
          <div style={{ marginBottom: 16 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#a855f7', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 10 }}>👩‍⚕️ Health Worker</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              {[
                { key: 'healthWorker', label: 'ASHA/Worker Name', placeholder: 'e.g. Savita Devi' },
                { key: 'workerPhone', label: 'Worker Phone', placeholder: '+91 9876543200' },
              ].map(f => (
                <div key={f.key}>
                  <label style={{ fontSize: 11, color: 'rgba(255,255,255,0.5)', display: 'block', marginBottom: 5 }}>{f.label}</label>
                  <input className="input-field" style={{ fontSize: 13 }} placeholder={f.placeholder} value={form[f.key]} onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))} />
                </div>
              ))}
            </div>
          </div>

          {/* Quick hygiene */}
          <div style={{ marginBottom: 20 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#f59e0b', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 10 }}>🚿 Current Hygiene Status</div>
            <div style={{ display: 'flex', gap: 16, marginBottom: 12 }}>
              {[
                { key: 'waterAvailable', label: '💧 Water Available' },
                { key: 'padsAvailable', label: '📦 Pads Available' },
              ].map(f => (
                <label key={f.key} style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 13 }}>
                  <input type="checkbox" checked={form[f.key]} onChange={e => setForm(p => ({ ...p, [f.key]: e.target.checked }))} style={{ accentColor: '#f59e0b', width: 16, height: 16 }} />
                  <span style={{ color: 'rgba(255,255,255,0.7)' }}>{f.label}</span>
                </label>
              ))}
            </div>
            <div>
              <label style={{ fontSize: 11, color: 'rgba(255,255,255,0.5)', display: 'block', marginBottom: 5 }}>Toilet Coverage: {form.toiletCoverage}%</label>
              <input type="range" min={0} max={100} value={form.toiletCoverage} onChange={e => setForm(p => ({ ...p, toiletCoverage: e.target.value }))} style={{ width: '100%', accentColor: '#f59e0b' }} />
            </div>
          </div>

          <motion.button type="submit" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }} disabled={loading}
            style={{ width: '100%', padding: '14px', borderRadius: 14, border: 'none', background: 'linear-gradient(135deg,#10b981,#3b82f6)', color: 'white', fontSize: 15, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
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
        <div style={{ padding: '14px 16px', background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.25)', borderRadius: 14, textAlign: 'center', marginBottom: 16 }}>
          <div style={{ fontSize: 28, fontWeight: 900, color: '#10b981', letterSpacing: 3 }}>*123#</div>
          <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.5)', marginTop: 4 }}>Dial from any basic phone</div>
        </div>
      </div>

      <div className="glass-card" style={{ padding: 18, fontFamily: 'monospace', marginBottom: 16 }}>
        <div style={{ color: '#10b981', fontWeight: 700, marginBottom: 14, fontSize: 14 }}>📟 USSD Village Data Menu</div>
        {[
          { key: '*123# → 7', desc: 'Village Data Collection' },
          { key: '→ 1', desc: 'Register Women Count', sub: 'Enter total women, adolescent girls' },
          { key: '→ 2', desc: 'Report Hygiene Issue', sub: 'Water/Pad/Toilet status' },
          { key: '→ 3', desc: 'Update Village Health Data', sub: 'High-risk cases, infections' },
          { key: '→ 4', desc: 'Awareness Campaign Status', sub: 'Campaigns done, women trained' },
          { key: '→ 5', desc: 'Resource Request', sub: 'Pads, iron tablets needed' },
          { key: '→ 0', desc: 'Back to Main Menu' },
        ].map((item, i) => (
          <div key={i} style={{ marginBottom: 10 }}>
            <div style={{ color: '#86efac', fontSize: 13 }}>{item.key} — {item.desc}</div>
            {item.sub && <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: 11, paddingLeft: 16, marginTop: 2 }}>({item.sub})</div>}
          </div>
        ))}
      </div>

      <div className="glass-card" style={{ padding: 18 }}>
        <div style={{ fontWeight: 700, marginBottom: 12 }}>📋 Sample USSD Session</div>
        <div style={{ fontFamily: 'monospace', fontSize: 12, lineHeight: 2, color: 'rgba(255,255,255,0.7)' }}>
          <div style={{ color: '#10b981' }}>Worker dials: *123#</div>
          <div>Screen: Main Menu → Press 7</div>
          <div style={{ color: '#10b981' }}>Press: 7</div>
          <div>Screen: Village Data → Press 1 for Women Count</div>
          <div style={{ color: '#10b981' }}>Press: 1</div>
          <div>Screen: Enter total women (type number)</div>
          <div style={{ color: '#10b981' }}>Type: 850</div>
          <div style={{ color: '#86efac' }}>✅ Data saved for Ramapura village</div>
        </div>
      </div>
    </div>
  );
}

// ─── MAIN PAGE ────────────────────────────────────────────────
export default function VillageAnalytics() {
  const { language } = useLanguage();
  const [activeTab, setActiveTab] = useState('overview');
  const [search, setSearch] = useState('');
  const [riskFilter, setRiskFilter] = useState('all');
  const [expandedId, setExpandedId] = useState(null);
  const [selectedVillage, setSelectedVillage] = useState(null);
  const [showRegister, setShowRegister] = useState(false);
  const [workerMode, setWorkerMode] = useState(false);

  // Dynamic states
  const [villages, setVillages] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchVillages = async () => {
    try {
      const res = await api.get('/villages');
      setVillages(res.data.villages || []);
    } catch (err) {
      console.log('Failed to fetch dynamic villages from backend, using fallbacks', err);
      setVillages(VILLAGES);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVillages();
  }, []);

  // Summary stats
  const totalWomen = villages.reduce((a, v) => a + v.totalWomen, 0);
  const totalAdolescent = villages.reduce((a, v) => a + v.adolescentGirls, 0);
  const totalHighRisk = villages.reduce((a, v) => a + v.health.highRiskCases, 0);
  const avgHygiene = villages.length > 0 ? Math.round(villages.reduce((a, v) => a + v.hygiene.score, 0) / villages.length) : 0;
  const avgAwareness = villages.length > 0 ? Math.round(villages.reduce((a, v) => a + v.awareness.score, 0) / villages.length) : 0;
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
    if (search.trim()) { const q = search.toLowerCase(); list = list.filter(v => v.name.toLowerCase().includes(q) || v.district.toLowerCase().includes(q)); }
    return list;
  }, [riskFilter, search, villages]);

  const villageBarData = villages.map(v => ({ name: v.name.slice(0, 6), hygiene: v.hygiene.score, awareness: v.awareness.score, women: v.totalWomen }));

  const CUSTOM_TOOLTIP = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
      <div style={{ background: '#1a0a2e', border: '1px solid rgba(255,255,255,0.15)', borderRadius: 10, padding: '10px 14px' }}>
        <div style={{ fontWeight: 700, marginBottom: 4 }}>{label}</div>
        {payload.map(p => <div key={p.name} style={{ fontSize: 12, color: p.color }}>{p.name}: {p.value}</div>)}
      </div>
    );
  };

  return (
    <div style={{ minHeight: '100vh', paddingBottom: 90 }}>
      {/* Modals */}
      <AnimatePresence>
        {selectedVillage && <VillageDetail village={selectedVillage} onClose={() => setSelectedVillage(null)} />}
        {showRegister && <RegisterVillage onClose={() => setShowRegister(false)} onSuccess={() => { fetchVillages(); setShowRegister(false); }} />}
      </AnimatePresence>

      {/* ── Header ── */}
      <div style={{ padding: '20px 24px 0' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h1 style={{ fontSize: 20, fontWeight: 900 }}>🏘️ Village Analytics</h1>
            <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.45)', marginTop: 2 }}>Rural Women Healthcare Intelligence</p>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={() => setWorkerMode(m => !m)}
              style={{ padding: '8px 12px', borderRadius: 10, border: `1px solid ${workerMode ? '#10b981' : 'rgba(255,255,255,0.15)'}`, background: workerMode ? 'rgba(16,185,129,0.15)' : 'rgba(255,255,255,0.05)', color: workerMode ? '#10b981' : 'rgba(255,255,255,0.6)', fontSize: 11, fontWeight: 700, cursor: 'pointer' }}>
              👩‍⚕️ {workerMode ? 'Worker ON' : 'Worker'}
            </button>
            <motion.button whileTap={{ scale: 0.92 }} onClick={() => setShowRegister(true)}
              style={{ padding: '8px 12px', borderRadius: 10, background: 'linear-gradient(135deg,#10b981,#3b82f6)', border: 'none', color: 'white', fontSize: 11, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}>
              <Plus size={14} /> Add
            </motion.button>
          </div>
        </div>

        {/* Worker mode banner */}
        <AnimatePresence>
          {workerMode && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
              style={{ marginTop: 12, padding: '10px 14px', background: 'rgba(16,185,129,0.12)', border: '1px solid rgba(16,185,129,0.3)', borderRadius: 12, display: 'flex', alignItems: 'center', gap: 10 }}>
              <Activity size={16} style={{ color: '#10b981' }} />
              <div style={{ fontSize: 12, color: '#86efac' }}>
                <strong>Health Worker Mode Active</strong> — You can register village data, update hygiene reports, and track awareness campaigns.
              </div>
            </motion.div>
          )}
        </AnimatePresence>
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
          <button key={tab.id} onClick={() => setActiveTab(tab.id)} style={{ whiteSpace: 'nowrap', padding: '9px 14px', borderRadius: 12, fontSize: 12, fontWeight: activeTab === tab.id ? 700 : 400, cursor: 'pointer', border: `1px solid ${activeTab === tab.id ? 'rgba(244,63,94,0.5)' : 'rgba(255,255,255,0.1)'}`, background: activeTab === tab.id ? 'rgba(244,63,94,0.15)' : 'rgba(255,255,255,0.04)', color: activeTab === tab.id ? '#f43f5e' : 'rgba(255,255,255,0.5)' }}>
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
              { label: 'Total Women Tracked', value: totalWomen.toLocaleString(), icon: '👩', color: '#f43f5e', sub: `${VILLAGES.length} villages` },
              { label: 'Adolescent Girls', value: totalAdolescent.toLocaleString(), icon: '👧', color: '#a855f7', sub: 'Ages 10–19' },
              { label: 'High-Risk Cases', value: totalHighRisk, icon: '🚨', color: '#ef4444', sub: 'Need urgent care', alert: totalHighRisk > 5 },
              { label: 'Pad Shortage', value: `${totalPadShortage} units`, icon: '📦', color: '#f59e0b', sub: 'Across all villages' },
              { label: 'Avg Hygiene Score', value: `${avgHygiene}%`, icon: '🧼', color: '#10b981', sub: 'All villages' },
              { label: 'Avg Awareness', value: `${avgAwareness}%`, icon: '📢', color: '#3b82f6', sub: 'Women trained' },
            ].map(s => (
              <motion.div key={s.label} whileHover={{ scale: 1.02 }} className="glass-card"
                style={{ padding: '14px 16px', border: `1px solid ${s.alert ? 'rgba(239,68,68,0.4)' : `${s.color}20`}`, position: 'relative', overflow: 'hidden' }}>
                {s.alert && <motion.div animate={{ opacity: [0.3, 0.7, 0.3] }} transition={{ repeat: Infinity, duration: 2 }} style={{ position: 'absolute', inset: 0, background: 'rgba(239,68,68,0.05)' }} />}
                <div style={{ fontSize: 22, marginBottom: 6 }}>{s.icon}</div>
                <div style={{ fontSize: 24, fontWeight: 900, color: s.color }}>{s.value}</div>
                <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.5)', marginTop: 2 }}>{s.label}</div>
                <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.3)' }}>{s.sub}</div>
              </motion.div>
            ))}
          </div>

          {/* Risk pie + score rings */}
          <div className="glass-card" style={{ padding: 18, marginBottom: 16 }}>
            <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 14 }}>⚠️ Village Risk Distribution</div>
            <div style={{ display: 'flex', gap: 20, alignItems: 'center' }}>
              <ResponsiveContainer width={140} height={140}>
                <PieChart>
                  <Pie data={riskPie} cx="50%" cy="50%" innerRadius={38} outerRadius={62} dataKey="value">
                    {riskPie.map((_, i) => <Cell key={i} fill={PIE_COLORS[i]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ background: '#1a0a2e', border: '1px solid rgba(255,255,255,0.15)', borderRadius: 8, color: 'white', fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ flex: 1 }}>
                {riskPie.map((r, i) => (
                  <div key={r.name} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '5px 0', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ width: 10, height: 10, borderRadius: 3, background: PIE_COLORS[i] }} />
                      <span style={{ fontSize: 13 }}>{r.name}</span>
                    </div>
                    <span style={{ fontWeight: 700, color: PIE_COLORS[i], fontSize: 15 }}>{r.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Critical villages quick view */}
          <div className="glass-card" style={{ padding: 18, border: '1px solid rgba(220,38,38,0.2)' }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: '#f87171', marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
              <AlertTriangle size={15} /> Villages Needing Urgent Support
            </div>
            {villages.filter(v => v.risk === 'critical' || v.risk === 'high').map(v => (
              <div key={v.id} onClick={() => setSelectedVillage(v)} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid rgba(255,255,255,0.06)', cursor: 'pointer' }}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 14 }}>🏘️ {v.name}</div>
                  <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)' }}>{v.district} · {v.health.highRiskCases} high-risk cases</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ padding: '2px 10px', borderRadius: 20, background: RISK[v.risk].bg, color: RISK[v.risk].color, fontSize: 11, fontWeight: 700 }}>{RISK[v.risk].label}</div>
                  <div style={{ fontSize: 11, color: '#ef4444', marginTop: 2 }}>Hygiene: {v.hygiene.score}%</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── VILLAGES TAB ── */}
      {activeTab === 'villages' && (
        <div style={{ padding: '16px 24px' }}>
          {/* Search & filter */}
          <div style={{ position: 'relative', marginBottom: 12 }}>
            <Search size={15} style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.35)' }} />
            <input className="input-field" style={{ paddingLeft: 38, fontSize: 13 }} placeholder="Search village or district..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <div style={{ display: 'flex', gap: 8, marginBottom: 16, overflowX: 'auto', scrollbarWidth: 'none' }}>
            {['all', 'critical', 'high', 'medium', 'low'].map(r => (
              <button key={r} onClick={() => setRiskFilter(r)} style={{ whiteSpace: 'nowrap', padding: '6px 14px', borderRadius: 20, fontSize: 12, fontWeight: riskFilter === r ? 700 : 400, cursor: 'pointer', border: `1px solid ${riskFilter === r ? (RISK[r]?.color || '#f43f5e') : 'rgba(255,255,255,0.1)'}`, background: riskFilter === r ? `${RISK[r]?.color || '#f43f5e'}20` : 'rgba(255,255,255,0.04)', color: riskFilter === r ? (RISK[r]?.color || '#f43f5e') : 'rgba(255,255,255,0.5)' }}>
                {r === 'all' ? '🌐 All' : RISK[r]?.label || r}
              </button>
            ))}
          </div>
          <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.3)', marginBottom: 12 }}>{filtered.length} village{filtered.length !== 1 ? 's' : ''}</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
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
            <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 14 }}>📈 Monthly Health Trends</div>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={TREND}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="month" tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 11 }} />
                <YAxis tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 11 }} />
                <Tooltip content={<CUSTOM_TOOLTIP />} />
                <Line type="monotone" dataKey="hygiene" stroke="#f43f5e" strokeWidth={2} dot={{ fill: '#f43f5e', r: 3 }} name="Hygiene %" />
                <Line type="monotone" dataKey="awareness" stroke="#a855f7" strokeWidth={2} dot={{ fill: '#a855f7', r: 3 }} name="Awareness %" />
                <Line type="monotone" dataKey="issues" stroke="#f59e0b" strokeWidth={2} strokeDasharray="4 2" dot={{ fill: '#f59e0b', r: 3 }} name="Issues" />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Village comparison bar chart */}
          <div className="glass-card" style={{ padding: 18, marginBottom: 16 }}>
            <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 14 }}>🏘️ Village Hygiene vs Awareness</div>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={villageBarData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="name" tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 10 }} />
                <YAxis domain={[0, 100]} tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 10 }} />
                <Tooltip content={<CUSTOM_TOOLTIP />} />
                <Bar dataKey="hygiene" fill="#f43f5e" radius={[4, 4, 0, 0]} name="Hygiene" />
                <Bar dataKey="awareness" fill="#a855f7" radius={[4, 4, 0, 0]} name="Awareness" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* District comparison table */}
          <div className="glass-card" style={{ padding: 18 }}>
            <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 14 }}>📋 District-Wise Summary</div>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
                <thead>
                  <tr>
                    {['District', 'Women', 'Adolescent', 'Hygiene', 'Awareness', 'Risk'].map(h => (
                      <th key={h} style={{ textAlign: 'left', padding: '6px 8px', color: 'rgba(255,255,255,0.4)', fontWeight: 600, borderBottom: '1px solid rgba(255,255,255,0.08)', whiteSpace: 'nowrap' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {villages.map(v => (
                    <tr key={v.id} onClick={() => setSelectedVillage(v)} style={{ cursor: 'pointer', transition: 'background 0.2s' }}
                      onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.04)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                      <td style={{ padding: '8px 8px', fontWeight: 600 }}>{v.name}</td>
                      <td style={{ padding: '8px 8px', color: '#f43f5e', fontWeight: 600 }}>{v.totalWomen}</td>
                      <td style={{ padding: '8px 8px', color: '#a855f7' }}>{v.adolescentGirls}</td>
                      <td style={{ padding: '8px 8px', color: v.hygiene.score < 50 ? '#ef4444' : v.hygiene.score < 70 ? '#f59e0b' : '#10b981', fontWeight: 700 }}>{v.hygiene.score}%</td>
                      <td style={{ padding: '8px 8px', color: 'rgba(255,255,255,0.7)' }}>{v.awareness.score}%</td>
                      <td style={{ padding: '8px 8px' }}>
                        <span style={{ padding: '2px 8px', borderRadius: 10, background: RISK[v.risk]?.bg, color: RISK[v.risk]?.color, fontSize: 10, fontWeight: 700 }}>{v.risk}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ── AI PREDICT TAB ── */}
      {activeTab === 'predict' && (
        <div style={{ padding: '16px 24px' }}>
          <div style={{ marginBottom: 16, padding: '14px 16px', background: 'linear-gradient(135deg,rgba(168,85,247,0.15),rgba(244,63,94,0.1))', border: '1px solid rgba(168,85,247,0.3)', borderRadius: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
              <Sparkles size={20} style={{ color: '#d8b4fe' }} />
              <div style={{ fontSize: 15, fontWeight: 700 }}>AI Resource Intelligence</div>
            </div>
            <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.65)', lineHeight: 1.6 }}>
              Powered by demographic data analysis. Predictions update automatically as village data is collected.
            </p>
          </div>

          {/* Prediction cards sorted by severity */}
          {[...villages].sort((a, b) => {
            const orderMap = { critical: 0, high: 1, medium: 2, low: 3 };
            return orderMap[a.risk] - orderMap[b.risk];
          }).map((v, i) => {
            const pred = predictResources(v);
            const risk = RISK[v.risk];
            return (
              <motion.div key={v.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
                className="glass-card" style={{ padding: 18, marginBottom: 12, border: `1px solid ${risk.color}22` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                  <div>
                    <div style={{ fontWeight: 800, fontSize: 15 }}>🏘️ {v.name}</div>
                    <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)' }}>{v.district} · {v.adolescentGirls} adolescent girls</div>
                  </div>
                  <span style={{ padding: '3px 12px', borderRadius: 20, background: risk.bg, color: risk.color, fontSize: 11, fontWeight: 700 }}>{risk.label}</span>
                </div>

                <div style={{ padding: '12px 14px', background: 'rgba(255,255,255,0.04)', borderRadius: 12, marginBottom: 12 }}>
                  <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.8)', lineHeight: 1.6 }}>💡 {pred.message}</p>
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
                      <div style={{ fontSize: 9, color: 'rgba(255,255,255,0.35)' }}>{item.label}</div>
                    </div>
                  ))}
                </div>

                {pred.alerts.length > 0 && (
                  <div>
                    {pred.alerts.map((a, idx) => (
                      <div key={idx} style={{ fontSize: 11, color: '#fca5a5', padding: '3px 0', display: 'flex', alignItems: 'center', gap: 5 }}>
                        <AlertTriangle size={10} /> {a}
                      </div>
                    ))}
                  </div>
                )}

                <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                  <button onClick={() => { toast.success(`Resource allocation request sent for ${v.name} 📦`); }}
                    style={{ flex: 1, padding: '9px', borderRadius: 10, border: 'none', background: `${risk.color}20`, color: risk.color, fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>
                    📤 Allocate Resources
                  </button>
                  <button onClick={() => setSelectedVillage(v)}
                    style={{ flex: 1, padding: '9px', borderRadius: 10, border: '1px solid rgba(255,255,255,0.12)', background: 'rgba(255,255,255,0.05)', color: 'rgba(255,255,255,0.7)', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>
                    👁 View Details
                  </button>
                </div>
              </motion.div>
            );
          })}

          {/* Total budget summary */}
          <div className="glass-card" style={{ padding: 18, background: 'rgba(59,130,246,0.08)', border: '1px solid rgba(59,130,246,0.25)' }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: '#93c5fd', marginBottom: 10 }}>💰 Total Resource Budget (All Villages)</div>
            {[
              { label: 'Total Pads Needed/Month', val: `${villages.reduce((a, v) => a + predictResources(v).monthlyPads, 0).toLocaleString()} units`, icon: '📦' },
              { label: 'Total Pad Shortage', val: `${totalPadShortage} units`, icon: '⚠️' },
              { label: 'Estimated Monthly Budget', val: `₹${(villages.reduce((a, v) => a + predictResources(v).budget, 0) / 1000).toFixed(0)}K`, icon: '💰' },
              { label: 'Villages Needing Campaigns', val: `${villages.filter(v => v.awareness.campaignsThisYear === 0).length} villages`, icon: '📢' },
            ].map(item => (
              <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid rgba(255,255,255,0.06)', fontSize: 13 }}>
                <span style={{ color: 'rgba(255,255,255,0.6)' }}>{item.icon} {item.label}</span>
                <span style={{ fontWeight: 700, color: '#93c5fd' }}>{item.val}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── USSD TAB ── */}
      {activeTab === 'ussd' && <UssdDataGuide />}

      <BottomNav />
    </div>
  );
}
