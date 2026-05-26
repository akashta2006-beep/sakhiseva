import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BarChart2, AlertTriangle, Droplets, Package, School, TrendingUp, TrendingDown, Bell, CheckCircle, Clock, Activity } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
import { useLanguage } from '../context/LanguageContext';
import BottomNav from '../components/BottomNav';

const schoolData = [
  { name: 'GPS Hubli', hygiene: 82, water: true, pads: false, toilet: true, complaints: 3, district: 'Dharwad', risk: 'medium', attendance: 78 },
  { name: 'GHS Gadag', hygiene: 45, water: false, pads: false, toilet: false, complaints: 8, district: 'Gadag', risk: 'high', attendance: 62 },
  { name: 'ZPHS Davangere', hygiene: 91, water: true, pads: true, toilet: true, complaints: 1, district: 'Davangere', risk: 'low', attendance: 91 },
  { name: 'GHS Bijapur', hygiene: 58, water: true, pads: false, toilet: true, complaints: 5, district: 'Bijapur', risk: 'medium', attendance: 74 },
  { name: 'GPS Bellary', hygiene: 34, water: false, pads: false, toilet: false, complaints: 12, district: 'Bellary', risk: 'high', attendance: 55 },
  { name: 'GHS Kalaburagi', hygiene: 76, water: true, pads: true, toilet: true, complaints: 2, district: 'Kalaburagi', risk: 'low', attendance: 88 },
];

const monthlyData = [
  { month: 'Jan', reports: 12, resolved: 8 },
  { month: 'Feb', reports: 18, resolved: 14 },
  { month: 'Mar', reports: 15, resolved: 12 },
  { month: 'Apr', reports: 22, resolved: 17 },
  { month: 'May', reports: 31, resolved: 24 },
];

const pieData = [
  { name: 'Water Issues', value: 35, color: '#3b82f6' },
  { name: 'Pad Shortage', value: 40, color: '#f43f5e' },
  { name: 'Toilet Issues', value: 25, color: '#f59e0b' },
];

const riskColor = { low: '#10b981', medium: '#f59e0b', high: '#ef4444' };
const riskBg = { low: 'rgba(16,185,129,0.15)', medium: 'rgba(245,158,11,0.15)', high: 'rgba(239,68,68,0.15)' };

export default function AdminDashboard() {
  const { t } = useLanguage();
  const [selectedSchool, setSelectedSchool] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');

  const stats = {
    total: schoolData.length,
    high: schoolData.filter(s => s.risk === 'high').length,
    padShortage: schoolData.filter(s => !s.pads).length,
    waterShortage: schoolData.filter(s => !s.water).length,
    complaints: schoolData.reduce((a, s) => a + s.complaints, 0),
    avgHygiene: Math.round(schoolData.reduce((a, s) => a + s.hygiene, 0) / schoolData.length),
  };

  return (
    <div style={{ minHeight: '100vh', paddingBottom: 80 }}>
      <div style={{ padding: '20px 24px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 800 }}>📊 {t('adminDashboard')}</h1>
          <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 13 }}>NGO & Administrator View</p>
        </div>
        <div style={{ position: 'relative' }}>
          <button style={{ background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: '50%', width: 40, height: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#f87171', cursor: 'pointer' }}>
            <Bell size={18} />
          </button>
          <div style={{ position: 'absolute', top: -4, right: -4, background: '#ef4444', borderRadius: '50%', width: 18, height: 18, fontSize: 10, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{stats.high}</div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ padding: '0 24px', marginBottom: 16, display: 'flex', gap: 8 }}>
        {['overview', 'schools', 'analytics'].map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)} style={{ flex: 1, padding: '10px', borderRadius: 12, border: `1px solid ${activeTab === tab ? 'rgba(244,63,94,0.5)' : 'rgba(255,255,255,0.12)'}`, background: activeTab === tab ? 'rgba(244,63,94,0.15)' : 'rgba(255,255,255,0.05)', color: activeTab === tab ? '#f43f5e' : 'rgba(255,255,255,0.5)', fontSize: 13, fontWeight: activeTab === tab ? 700 : 400, cursor: 'pointer', textTransform: 'capitalize' }}>
            {tab}
          </button>
        ))}
      </div>

      {activeTab === 'overview' && (
        <div style={{ padding: '0 24px' }}>
          {/* Stats grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 20 }}>
            {[
              { label: t('totalSchools'), value: stats.total, icon: '🏫', color: '#3b82f6' },
              { label: 'Critical Alerts', value: stats.high, icon: '🔴', color: '#ef4444', highlight: true },
              { label: t('padShortage'), value: stats.padShortage, icon: '📦', color: '#f59e0b' },
              { label: t('waterShortage'), value: stats.waterShortage, icon: '💧', color: '#06b6d4' },
              { label: t('activeComplaints'), value: stats.complaints, icon: '📋', color: '#a855f7' },
              { label: 'Avg Hygiene', value: `${stats.avgHygiene}%`, icon: '✨', color: '#10b981' },
            ].map(s => (
              <motion.div key={s.label} whileHover={{ scale: 1.03 }} className="glass-card" style={{ padding: '16px', border: s.highlight ? '1px solid rgba(239,68,68,0.3)' : '1px solid rgba(255,255,255,0.08)' }}>
                <div style={{ fontSize: 24, marginBottom: 8 }}>{s.icon}</div>
                <div style={{ fontSize: 28, fontWeight: 800, color: s.color }}>{s.value}</div>
                <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)', marginTop: 2 }}>{s.label}</div>
              </motion.div>
            ))}
          </div>

          {/* Critical alerts */}
          <div className="glass-card" style={{ padding: 20, marginBottom: 20, border: '1px solid rgba(239,68,68,0.2)' }}>
            <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 14, color: '#f87171', display: 'flex', alignItems: 'center', gap: 8 }}>
              <AlertTriangle size={16} /> Critical Schools Needing Support
            </h3>
            {schoolData.filter(s => s.risk === 'high').map(school => (
              <div key={school.name} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{school.name}</div>
                  <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)' }}>{school.district} • {school.complaints} complaints</div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
                  <span style={{ padding: '2px 10px', background: 'rgba(239,68,68,0.2)', color: '#f87171', borderRadius: 20, fontSize: 12, fontWeight: 600 }}>HIGH RISK</span>
                  <span style={{ fontSize: 12, color: '#ef4444' }}>Hygiene: {school.hygiene}%</span>
                </div>
              </div>
            ))}
          </div>

          {/* Issue breakdown pie */}
          <div className="glass-card" style={{ padding: 20 }}>
            <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16 }}>📊 Issue Breakdown</h3>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false} fontSize={11}>
                  {pieData.map((entry, index) => <Cell key={index} fill={entry.color} />)}
                </Pie>
                <Tooltip contentStyle={{ background: '#1a0a2e', border: '1px solid rgba(255,255,255,0.15)', borderRadius: 8 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {activeTab === 'schools' && (
        <div style={{ padding: '0 24px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {schoolData.sort((a, b) => a.hygiene - b.hygiene).map(school => (
              <motion.div
                key={school.name} whileHover={{ scale: 1.01 }}
                className="glass-card"
                style={{ padding: 18, cursor: 'pointer', border: `1px solid ${riskColor[school.risk]}20` }}
                onClick={() => setSelectedSchool(school === selectedSchool ? null : school)}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                      <span style={{ fontWeight: 700, fontSize: 15 }}>🏫 {school.name}</span>
                      <span style={{ padding: '2px 10px', background: riskBg[school.risk], color: riskColor[school.risk], borderRadius: 20, fontSize: 11, fontWeight: 600 }}>{school.risk.toUpperCase()}</span>
                    </div>
                    <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)', marginBottom: 10 }}>{school.district}</div>
                    {/* Hygiene bar */}
                    <div style={{ marginBottom: 4 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'rgba(255,255,255,0.5)', marginBottom: 4 }}>
                        <span>Hygiene Score</span><span style={{ color: riskColor[school.risk], fontWeight: 600 }}>{school.hygiene}%</span>
                      </div>
                      <div style={{ background: 'rgba(255,255,255,0.1)', borderRadius: 4, height: 6 }}>
                        <div style={{ width: `${school.hygiene}%`, height: '100%', background: `linear-gradient(90deg,${riskColor[school.risk]},${riskColor[school.risk]}99)`, borderRadius: 4 }} />
                      </div>
                    </div>
                  </div>
                </div>
                {/* Facilities */}
                <div style={{ display: 'flex', gap: 12, marginTop: 10 }}>
                  {[
                    { label: 'Water', ok: school.water, icon: '💧' },
                    { label: 'Pads', ok: school.pads, icon: '📦' },
                    { label: 'Toilet', ok: school.toilet, icon: '🚿' },
                  ].map(f => (
                    <div key={f.label} style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12 }}>
                      <span>{f.icon}</span>
                      <span style={{ color: f.ok ? '#86efac' : '#fca5a5' }}>{f.ok ? '✅' : '❌'}</span>
                      <span style={{ color: 'rgba(255,255,255,0.4)' }}>{f.label}</span>
                    </div>
                  ))}
                  <div style={{ marginLeft: 'auto', fontSize: 12, color: '#f59e0b' }}>📋 {school.complaints} reports</div>
                </div>

                {selectedSchool === school && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} style={{ marginTop: 14, paddingTop: 14, borderTop: '1px solid rgba(255,255,255,0.08)' }}>
                    <div style={{ display: 'flex', gap: 16 }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)', marginBottom: 4 }}>Attendance Impact</div>
                        <div style={{ fontSize: 22, fontWeight: 700, color: '#a855f7' }}>{school.attendance}%</div>
                      </div>
                      <button className="btn-primary" style={{ padding: '8px 16px', fontSize: 12 }}>Send Support 🚀</button>
                    </div>
                  </motion.div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'analytics' && (
        <div style={{ padding: '0 24px' }}>
          <div className="glass-card" style={{ padding: 20, marginBottom: 20 }}>
            <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16 }}>📈 Monthly Reports vs Resolved</h3>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="month" tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 12 }} />
                <YAxis tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 12 }} />
                <Tooltip contentStyle={{ background: '#1a0a2e', border: '1px solid rgba(255,255,255,0.15)', borderRadius: 8, color: 'white' }} />
                <Bar dataKey="reports" fill="#f43f5e" radius={4} name="Reports" />
                <Bar dataKey="resolved" fill="#10b981" radius={4} name="Resolved" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="glass-card" style={{ padding: 20 }}>
            <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16 }}>🏫 School Hygiene Scores</h3>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={schoolData.map(s => ({ name: s.name.split(' ')[1] || s.name, score: s.hygiene }))} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis type="number" domain={[0, 100]} tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 11 }} />
                <YAxis dataKey="name" type="category" tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 11 }} width={60} />
                <Tooltip contentStyle={{ background: '#1a0a2e', border: '1px solid rgba(255,255,255,0.15)', borderRadius: 8, color: 'white' }} />
                <Bar dataKey="score" fill="url(#colorScore)" radius={4}>
                  {schoolData.map((s, i) => <Cell key={i} fill={riskColor[s.risk]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      <BottomNav />
    </div>
  );
}
