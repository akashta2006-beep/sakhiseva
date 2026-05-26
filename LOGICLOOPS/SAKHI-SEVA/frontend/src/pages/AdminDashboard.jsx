import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BarChart2, AlertTriangle, Droplets, Package, School, TrendingUp, Bell, CheckCircle, Clock, Activity, ShieldAlert, Sparkles, RefreshCw, Check } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { useLanguage } from '../context/LanguageContext';
import BottomNav from '../components/BottomNav';
import api from '../utils/api';
import toast from 'react-hot-toast';

const riskColor = { low: '#10b981', medium: '#f59e0b', high: '#ef4444' };
const riskBg = { low: 'rgba(16,185,129,0.12)', medium: 'rgba(245,158,11,0.12)', high: 'rgba(239,68,68,0.12)' };

export default function AdminDashboard() {
  const { t, language } = useLanguage();
  const [activeTab, setActiveTab] = useState('tickets');
  const [loading, setLoading] = useState(false);
  
  // Real dynamic states
  const [reports, setReports] = useState([]);
  const [analytics, setAnalytics] = useState({
    totalUnresolved: 0,
    issueBreakdown: { water: 0, pads: 0, toilets: 0 },
    villages: [],
    mostAffectedVillages: [],
    cleanlinessAlerts: []
  });

  const fetchHygieneData = async () => {
    setLoading(true);
    try {
      // Fetch all reports
      const repRes = await api.get('/hygiene');
      setReports(repRes.data || []);

      // Fetch cleanliness analytics
      const analRes = await api.get('/hygiene/analytics');
      if (analRes.data) {
        setAnalytics(analRes.data);
      }
    } catch (e) {
      console.log('Failed to fetch dynamic cleanliness stats:', e);
      // Generate offline/mock indicators based on local storage reports if available
      const localReports = JSON.parse(localStorage.getItem('sakhi-pending-reports') || '[]');
      setReports(localReports.reverse());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHygieneData();
  }, []);

  const handleResolve = async (id) => {
    try {
      await api.post(`/hygiene/resolve/${id}`);
      toast.success(language === 'hi' ? 'तैयार! शिकायत का समाधान हो गया 🧹' : 'Excellent! Complaint marked as resolved 🧹');
      fetchHygieneData(); // Refresh scores dynamically
    } catch {
      toast.error('Could not connect. Resolution saved locally.');
      // Handle local state resolution
      setReports(prev => prev.map(r => r.id === id ? { ...r, status: 'resolved' } : r));
    }
  };

  // Compile Chart Data
  const pieData = [
    { name: 'Water Deficits', value: analytics.issueBreakdown.water || 1, color: '#3b82f6' },
    { name: 'Pad Disposers', value: analytics.issueBreakdown.pads || 1, color: '#f43f5e' },
    { name: 'Toilet Hygiene', value: analytics.issueBreakdown.toilets || 1, color: '#f59e0b' },
  ];

  const barData = analytics.villages.map(v => ({
    name: v.name,
    score: v.hygieneScore
  })).slice(0, 6);

  return (
    <div style={{ minHeight: '100vh', paddingBottom: 90, background: 'linear-gradient(160deg, #fff0f6 0%, #fce7f3 50%, #ede9fe 100%)' }}>
      {/* HEADER HUD */}
      <div className="p-5 flex justify-between items-center bg-white/60 backdrop-blur-md border-b border-pink-100 sticky top-0 z-50 shadow-sm">
        <div>
          <h1 className="text-lg font-black tracking-tight flex items-center gap-1.5 text-indigo-950">
            📊 <span className="gradient-text">{t('adminDashboard')}</span>
          </h1>
          <p className="text-2xs text-gray-500">NGO, ASHA & Administrator Portal</p>
        </div>
        <button
          onClick={() => { fetchHygieneData(); toast.success('Stats refreshed!'); }}
          className="w-9 h-9 rounded-full bg-pink-50 border border-pink-200 flex items-center justify-center text-pink-600 cursor-pointer hover:bg-pink-100 transition-all"
        >
          <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
        </button>
      </div>

      <div className="max-w-6xl mx-auto p-5 flex flex-col gap-6 w-full">

        {/* Dynamic Critical Warnings Banner */}
        {analytics.cleanlinessAlerts.length > 0 && (
          <div className="glass-card p-4 border-l-4 border-l-rose-500 bg-rose-500/5 flex flex-col gap-2.5">
            <h4 className="text-2xs font-bold text-rose-400 uppercase tracking-widest flex items-center gap-1.5 animate-pulse">
              <AlertTriangle size={14} /> Critical Sanitation Warnings
            </h4>
            <div className="flex flex-col gap-1.5">
              {analytics.cleanlinessAlerts.map(alert => (
                <div key={alert.id} className="text-xs text-gray-700 leading-relaxed font-semibold">
                  {language === 'kn' ? alert.message_kn : language === 'hi' ? alert.message_hi : alert.message}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Core dynamic metrics dashboard card */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
          <div className="glass-card p-4 hover:border-rose-500/30 transition-all duration-300">
            <span className="text-3xl">📋</span>
            <h3 className="text-2xl font-black text-rose-400 mt-2">{analytics.totalUnresolved}</h3>
            <p className="text-3xs text-gray-500 font-bold uppercase tracking-wider mt-1">Open Reports</p>
          </div>
          <div className="glass-card p-4 hover:border-blue-500/30 transition-all duration-300">
            <span className="text-3xl">💧</span>
            <h3 className="text-2xl font-black text-blue-400 mt-2">{analytics.issueBreakdown.water}</h3>
            <p className="text-3xs text-gray-500 font-bold uppercase tracking-wider mt-1">Water Crises</p>
          </div>
          <div className="glass-card p-4 hover:border-amber-500/30 transition-all duration-300">
            <span className="text-3xl">📦</span>
            <h3 className="text-2xl font-black text-amber-500 mt-2">{analytics.issueBreakdown.pads}</h3>
            <p className="text-3xs text-gray-500 font-bold uppercase tracking-wider mt-1">Pad Shortages</p>
          </div>
          <div className="glass-card p-4 hover:border-emerald-500/30 transition-all duration-300">
            <span className="text-3xl">✨</span>
            <h3 className="text-2xl font-black text-emerald-400 mt-2">
              {analytics.villages.length > 0 
                ? `${Math.round(analytics.villages.reduce((a, b) => a + b.hygieneScore, 0) / analytics.villages.length)}%` 
                : '100%'}
            </h3>
            <p className="text-3xs text-gray-500 font-bold uppercase tracking-wider mt-1">Average Hygiene</p>
          </div>
        </div>

        {/* NAVIGATION TABS */}
        <div className="flex gap-2 bg-white/60 p-1.5 rounded-2xl border border-pink-100">
          {[
            { id: 'tickets', label: '🎟️ Active Tickets' },
            { id: 'villages', label: '🏡 Village Ranks' },
            { id: 'charts', label: '📈 Issue Charts' }
          ].map(t => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`flex-1 py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
                activeTab === t.id 
                  ? 'bg-gradient-to-r from-rose-500 to-purple-600 text-white shadow-md' 
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* ACTIVE TICKETS TAB */}
        {activeTab === 'tickets' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full animate-fade-in">
            {reports.length === 0 ? (
              <div className="glass-card p-8 text-center text-gray-400 col-span-full">
                <CheckCircle size={32} className="mx-auto mb-3 opacity-30 text-emerald-400 animate-pulse" />
                <p className="text-xs font-bold">No active complaints logged!</p>
                <p className="text-3xs mt-1">All village sanitation facilities are functioning perfectly.</p>
              </div>
            ) : (
              reports.map(report => (
                <div 
                  key={report.id} 
                  className={`glass-card p-5 border-l-4 transition-all hover:border-pink-200 hover:scale-[1.01] duration-300 ${
                    report.status === 'resolved' 
                      ? 'border-l-emerald-500 opacity-60' 
                      : report.urgency === 'high' 
                      ? 'border-l-rose-500 shadow-lg shadow-rose-950/10' 
                      : 'border-l-amber-500 shadow-lg shadow-amber-950/5'
                  }`}
                >
                  <div className="flex justify-between items-start gap-4">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-black text-indigo-950">🏫 {report.schoolName}</span>
                        <span 
                          className="text-3xs font-black uppercase px-2 py-0.5 rounded-full"
                          style={{ background: riskBg[report.urgency || 'medium'], color: riskColor[report.urgency || 'medium'] }}
                        >
                          {report.urgency?.toUpperCase()}
                        </span>
                      </div>
                      <span className="text-3xs text-gray-400 font-bold block mt-1">Village: {report.village} • District: {report.district}</span>
                    </div>
                    {report.status === 'resolved' ? (
                      <span className="text-3xs font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full flex items-center gap-1 uppercase">
                        <CheckCircle size={10} /> Resolved
                      </span>
                    ) : (
                      <span className="text-3xs font-bold text-rose-400 bg-rose-500/10 px-2.5 py-1 rounded-full flex items-center gap-1 uppercase">
                        <Clock size={10} /> Pending
                      </span>
                    )}
                  </div>

                  <div className="mt-3 bg-white/70 border border-pink-100 p-3 rounded-xl">
                    <span className="text-3xs text-purple-400 font-bold uppercase tracking-wider block mb-1">Complaint: {report.category?.replace('_', ' ')}</span>
                    <p className="text-xs text-gray-700 leading-relaxed font-medium">"{report.description || 'No description provided.'}"</p>
                  </div>

                  {report.status !== 'resolved' && (
                    <button
                      onClick={() => handleResolve(report.id)}
                      className="mt-4 w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-xs font-black flex items-center justify-center gap-1.5 text-white cursor-pointer shadow-md shadow-emerald-950/20 transition-all duration-300"
                    >
                      <Check size={14} /> Resolve Ticket
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {/* VILLAGES RANKING TAB */}
        {activeTab === 'villages' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 w-full animate-fade-in">
            {analytics.villages.length === 0 ? (
              <div className="glass-card p-6 text-center text-gray-400 text-xs font-bold col-span-full">No village data loaded.</div>
            ) : (
              analytics.villages.map(v => (
                <div key={v.name} className="glass-card p-4 flex flex-col gap-3 hover:border-pink-200 duration-200">
                  <div className="flex justify-between items-center">
                    <div>
                      <h4 className="text-sm font-black text-indigo-950">🏡 {v.name}</h4>
                      <span className="text-3xs text-gray-400 block mt-0.5">District: {v.district} • {v.totalReports} total logs</span>
                    </div>
                    <div className="text-right">
                      <span className="text-xs text-gray-500 block">Hygiene Score</span>
                      <span className={`text-lg font-black ${
                        v.hygieneScore > 80 ? 'text-emerald-400' : v.hygieneScore > 50 ? 'text-amber-400' : 'text-rose-400'
                      }`}>{v.hygieneScore}%</span>
                    </div>
                  </div>

                  {/* Progress Score Bar */}
                  <div className="w-full bg-pink-100 rounded-full h-2">
                    <div 
                      className={`h-full rounded-full transition-all duration-500`}
                      style={{ 
                        width: `${v.hygieneScore}%`, 
                        background: v.hygieneScore > 80 ? 'linear-gradient(90deg,#10b981,#34d399)' : v.hygieneScore > 50 ? 'linear-gradient(90deg,#f59e0b,#fbbf24)' : 'linear-gradient(90deg,#ef4444,#f87171)'
                      }}
                    />
                  </div>

                  <div className="flex gap-4 flex-wrap mt-1">
                    {[
                      { label: 'Water Deficit', val: v.hasWaterShortage, icon: '💧' },
                      { label: 'Pad Deficit', val: v.hasPadShortage, icon: '📦' },
                      { label: 'Dirty Toilet', val: v.dirtyToiletsCount > 0, icon: '🚽' },
                    ].map(f => (
                      <div key={f.label} className="flex items-center gap-1.5 text-2xs font-medium">
                        <span>{f.icon}</span>
                        <span className={f.val ? 'text-rose-400 font-bold' : 'text-emerald-400 font-bold'}>{f.val ? '❌' : '✅'}</span>
                        <span className="text-gray-400">{f.label}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* ISSUE CHARTS TAB */}
        {activeTab === 'charts' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full items-stretch animate-fade-in">
            <div className="glass-card p-5">
              <h3 className="text-xs font-bold text-purple-400 uppercase tracking-wider mb-4">📊 Issue Type Breakdown</h3>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" outerRadius={70} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false} fontSize={10} stroke="rgba(255,255,255,0.9)" strokeWidth={2}>
                    {pieData.map((entry, index) => <Cell key={index} fill={entry.color} />)}
                  </Pie>
                  <Tooltip contentStyle={{ background: 'rgba(255,255,255,0.95)', border: '1px solid rgba(236,72,153,0.2)', borderRadius: 12, color: '#1e1b4b', fontSize: 11 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="glass-card p-5">
              <h3 className="text-xs font-bold text-purple-400 uppercase tracking-wider mb-4">🏆 Village Hygiene Standings</h3>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={barData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(236,72,153,0.1)" />
                  <XAxis type="number" domain={[0, 100]} tick={{ fill: 'rgba(100,30,60,0.5)', fontSize: 10 }} />
                  <YAxis dataKey="name" type="category" tick={{ fill: 'rgba(100,30,60,0.5)', fontSize: 10 }} width={70} />
                  <Tooltip contentStyle={{ background: 'rgba(255,255,255,0.95)', border: '1px solid rgba(236,72,153,0.2)', borderRadius: 12, color: '#1e1b4b', fontSize: 11 }} />
                  <Bar dataKey="score" fill="#f43f5e" radius={4} name="Hygiene Score">
                    {barData.map((entry, index) => (
                      <Cell key={index} fill={entry.score > 80 ? '#10b981' : entry.score > 50 ? '#f59e0b' : '#ef4444'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

      </div>
      <BottomNav />
    </div>
  );
}
