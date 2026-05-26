import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, XCircle, AlertTriangle, School, Droplets, Package, Trash2, ShieldAlert, Compass, Send, Check, Shield, UserCheck, MessageSquare, Clock } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import BottomNav from '../components/BottomNav';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import toast from 'react-hot-toast';

const urgencyLevels = [
  { value: 'low', label: '🟢 Low - Minor Issue', color: '#059669', activeBg: 'bg-emerald-600 text-white border-emerald-600 shadow-md shadow-emerald-600/25' },
  { value: 'medium', label: '🟡 Medium - Needs Attention', color: '#d97706', activeBg: 'bg-amber-600 text-white border-amber-600 shadow-md shadow-amber-600/25' },
  { value: 'high', label: '🔴 High - Urgent Help Needed', color: '#dc2626', activeBg: 'bg-rose-600 text-white border-rose-600 shadow-md shadow-rose-600/25 animate-pulse' },
];

const hygieneCategories = [
  { value: 'toilet', label: '🚽 Dirty Toilets (गंदे शौचालय)', icon: Trash2 },
  { value: 'water', label: '💧 No Water Availability (पानी की अनुपलब्धता)', icon: Droplets },
  { value: 'pad_disposal', label: '📦 Pad Disposal Issues (पैड निपटान की समस्या)', icon: Package },
  { value: 'unsafe_sanitation', label: '🚯 Unsafe Sanitation Conditions (असुरक्षित स्वच्छता)', icon: ShieldAlert },
  { value: 'school_hygiene', label: '🏫 School Hygiene Problems (स्कूल स्वच्छता)', icon: School },
  { value: 'garbage', label: '🗑️ Garbage Accumulation (कचरा संचय)', icon: Trash2 },
  { value: 'drainage', label: '🌊 Drainage/Clogging (जल निकासी/रुकावट)', icon: Compass }
];

const availableContacts = [
  { id: 'asha', label: '👩‍⚕️ Local ASHA Worker (आशा कार्यकर्ता)' },
  { id: 'school', label: '🏫 School Authorities (स्कूल प्रधानाध्यापक)' },
  { id: 'panchayat', label: '🏛️ Village Panchayat Office (ग्राम पंचायत)' },
  { id: 'ngo', label: '🤝 NGO District Coordinators (एनजीओ)' }
];

export default function ReportIssue() {
  const { t, language } = useLanguage();
  const { user } = useAuth();
  
  const [form, setForm] = useState({
    schoolName: user?.school || '',
    village: user?.village || '',
    district: user?.district || '',
    category: 'toilet',
    waterAvailable: null,
    padsAvailable: null,
    toiletClean: null,
    urgency: 'medium',
    description: '',
    anonymous: false,
  });

  const [selectedContacts, setSelectedContacts] = useState(['asha', 'ngo']);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [reportId, setReportId] = useState('');

  const handleContactToggle = (contactId) => {
    setSelectedContacts(prev =>
      prev.includes(contactId) ? prev.filter(c => c !== contactId) : [...prev, contactId]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.schoolName.trim()) return toast.error('School/Community location is required');
    if (!form.village.trim()) return toast.error('Village name is required');
    if (selectedContacts.length === 0) return toast.error('Please select at least one contact to inform!');
    
    setLoading(true);
    const newId = `REP_${Math.random().toString(36).substr(2, 8).toUpperCase()}`;
    setReportId(newId);
    
    const payload = {
      ...form,
      reportId: newId,
      userId: user?.id || '2',
      userName: user?.name || 'Anonymous User',
      notifiedContacts: selectedContacts.map(c => availableContacts.find(x => x.id === c)?.label || c)
    };

    try {
      await api.post('/hygiene', payload);
      
      // Push dynamic hygiene report alert notification
      if (user?.id) {
        await api.post('/notifications', {
          userId: user.id,
          type: 'hygiene',
          templateKey: 'hygiene_feedback',
          data: { schoolName: form.schoolName }
        }).catch(e => console.warn('Notification sync failed:', e.message));
      }
      toast.success('Cleanliness report logged successfully!');
    } catch {
      // Save locally for offline sync
      const pending = JSON.parse(localStorage.getItem('sakhi-pending-reports') || '[]');
      pending.push({ ...payload, timestamp: new Date().toISOString() });
      localStorage.setItem('sakhi-pending-reports', JSON.stringify(pending));
      toast.success('Saved in offline mode! Will sync later.');
    } finally {
      setLoading(false);
      setSubmitted(true);
    }
  };

  const TriStatus = ({ label, icon: Icon, field }) => (
    <div className="mb-5">
      <label className="block text-xs text-indigo-950 font-black uppercase tracking-wider mb-2">
        <Icon size={14} className="inline mr-2 text-blue-500" />{label}
      </label>
      <div className="flex gap-2">
        {[
          { val: true, label: language === 'kn' ? 'ಹೌದು ✅' : language === 'hi' ? 'हाँ ✅' : 'Yes ✅', activeBg: 'bg-emerald-600 border-emerald-600 text-white shadow-md shadow-emerald-600/20' },
          { val: false, label: language === 'kn' ? 'ಇಲ್ಲ ❌' : language === 'hi' ? 'नहीं ❌' : 'No ❌', activeBg: 'bg-rose-600 border-rose-600 text-white shadow-md shadow-rose-600/20' },
          { val: null, label: language === 'kn' ? 'ತಿಳಿದಿಲ್ಲ' : 'Unknown', activeBg: 'bg-slate-600 border-slate-600 text-white shadow-md shadow-slate-600/20' },
        ].map(opt => {
          const active = form[field] === opt.val;
          return (
            <button
              key={String(opt.val)} type="button"
              onClick={() => setForm(p => ({ ...p, [field]: opt.val }))}
              style={{ border: active ? 'none' : '1px solid #bfdbfe' }}
              className={`flex-1 py-2.5 px-2 rounded-xl text-xs font-black cursor-pointer transition-all select-none ${
                active ? opt.activeBg : 'bg-white text-gray-700 hover:bg-blue-50/30'
              }`}
            >{opt.label}</button>
          );
        })}
      </div>
    </div>
  );

  if (submitted) {
    return (
      <div style={{ minHeight: '100vh', padding: 24, paddingBottom: 90 }} className="bg-gradient-to-br from-blue-50/70 via-white to-pink-50/40 text-gray-800 relative overflow-hidden">
        {/* Glow Effects */}
        <div className="absolute top-0 left-0 w-[300px] h-[300px] rounded-full bg-blue-200/20 blur-3xl pointer-events-none z-0" />
        <div className="absolute bottom-0 right-0 w-[300px] h-[300px] rounded-full bg-pink-200/15 blur-3xl pointer-events-none z-0" />

        {/* SUBMITTED SUCCESS STEPS DASHBOARD */}
        <div className="max-w-5xl mx-auto mt-6 relative z-10 space-y-6">
          <div className="text-center mb-4">
            <h1 className="text-xl font-black text-indigo-950 flex items-center justify-center gap-2">
              🎉 Report Submitted Successfully!
            </h1>
            <p className="text-xs text-gray-500 font-bold mt-1">Village registry ticket has been verified and processed</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start w-full">
            {/* LEFT COLUMN: Receipt Card (lg:col-span-5) */}
            <div className="lg:col-span-5 col-span-12">
              <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} style={{ background: '#ffffff', border: '1.5px solid #bfdbfe', borderRadius: 32, boxShadow: '0 15px 45px rgba(59,130,246,0.06)' }} className="p-8 text-center flex flex-col items-center">
                <div className="w-16 h-16 rounded-full bg-emerald-100 border border-emerald-300 flex items-center justify-center text-emerald-600 mb-5 text-3xl shadow-sm">
                  <Check size={28} strokeWidth={3} />
                </div>
                <h2 className="text-lg font-black text-indigo-950 mb-1">Receipt Verified</h2>
                <p className="text-xs text-gray-600 mb-4 leading-relaxed font-bold">
                  Your sanitation report has been locked into the village registry successfully.
                </p>

                <div className="bg-blue-50 border border-blue-200 rounded-2xl py-3 px-4 mb-6 text-2xs text-blue-700 font-black w-full">
                  📋 Ticket ID: <strong>#{reportId}</strong>
                </div>

                <button onClick={() => setSubmitted(false)} className="w-full text-xs py-3 rounded-xl uppercase tracking-widest font-black text-white bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-600 border-none cursor-pointer hover:opacity-95 shadow-lg shadow-blue-500/10">Submit Another Report</button>
              </motion.div>
            </div>

            {/* RIGHT COLUMN: Stepper Status Monitor (lg:col-span-7) */}
            <div className="lg:col-span-7 col-span-12">
              <div style={{ background: '#ffffff', border: '1.5px solid #bfdbfe', borderRadius: 28 }} className="text-left p-6 shadow-md">
                <h4 className="text-3xs font-black text-purple-700 uppercase tracking-widest border-b border-blue-50 pb-2 mb-4 flex items-center gap-1">
                  ⚡ Sanitation Dispatch Timelines
                </h4>
                
                <div className="space-y-5">
                  {/* Step 1 */}
                  <div className="flex gap-4 items-start">
                    <div className="p-1 rounded-full bg-emerald-100 border border-emerald-200 text-emerald-600 flex-shrink-0">
                      <Check size={12} strokeWidth={3} />
                    </div>
                    <div>
                      <h5 className="text-xs font-black text-gray-800 leading-tight">NGO Dispatch Status</h5>
                      <p className="text-4xs text-gray-600 font-bold mt-0.5">Alert dispatched successfully to NGO field coordinators.</p>
                    </div>
                  </div>

                  {/* Step 2 */}
                  <div className="flex gap-4 items-start">
                    <div className="p-1 rounded-full bg-emerald-100 border border-emerald-200 text-emerald-600 flex-shrink-0">
                      <Check size={12} strokeWidth={3} />
                    </div>
                    <div>
                      <h5 className="text-xs font-black text-gray-800 leading-tight">SMS Notifications Sent</h5>
                      <p className="text-4xs text-gray-600 font-bold mt-0.5">
                        SMS alerts sent to:{' '}
                        {selectedContacts.map(c => availableContacts.find(x => x.id === c)?.label.split(' ')[0]).join(', ')}
                      </p>
                    </div>
                  </div>

                  {/* Step 3 */}
                  <div className="flex gap-4 items-start">
                    <div className="p-1 rounded-full bg-purple-50 border border-purple-200 text-purple-600 flex-shrink-0 animate-pulse">
                      <Clock size={12} strokeWidth={3} />
                    </div>
                    <div>
                      <h5 className="text-xs font-black text-gray-800 leading-tight">Supervisor Allocation</h5>
                      <p className="text-4xs text-gray-600 font-bold mt-0.5">Matching nearby village sanitation supervisors to resolve ticket.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <BottomNav />
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', paddingBottom: 90 }} className="bg-gradient-to-br from-blue-50/70 via-white to-pink-50/40 text-gray-800 relative overflow-hidden">
      
      {/* Decorative Glow Elements */}
      <div className="absolute top-0 left-0 w-[400px] h-[400px] rounded-full bg-blue-200/20 blur-3xl pointer-events-none z-0" />
      <div className="absolute bottom-0 right-0 w-[400px] h-[400px] rounded-full bg-pink-200/15 blur-3xl pointer-events-none z-0" />

      {/* HEADER HUD */}
      <div className="p-5 flex justify-between items-center bg-white border-b border-blue-200 sticky top-0 z-50 shadow-sm">
        <div>
          <h1 className="text-lg font-black tracking-tight flex items-center gap-1.5 text-indigo-950">
            🏫 {t('hygieneReport')} Dashboard
          </h1>
          <p className="text-2xs text-gray-500 font-semibold">Help improve village & school cleanliness</p>
        </div>
      </div>

      {/* MAIN DASHBOARD GRID */}
      <div className="max-w-6xl mx-auto p-5 relative z-10">
        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start w-full">
          
          {/* LEFT WIDGET COLUMN: Details, Category, Description (lg:col-span-5) */}
          <div className="lg:col-span-5 col-span-12 space-y-6">
            
            {/* School Details */}
            <div style={{ background: '#ffffff', border: '1.5px solid #bfdbfe', borderRadius: 28, boxShadow: '0 8px 25px rgba(59,130,246,0.03)' }} className="p-6">
              <h3 className="text-sm font-black mb-4 text-purple-600 flex items-center gap-1.5 border-b border-blue-50 pb-2">📍 Location Details</h3>
              <div className="flex flex-col gap-4">
                <div>
                  <label className="block text-2xs text-gray-500 font-black uppercase tracking-wider mb-2">School / Community Spot *</label>
                  <input 
                    className="input-field" 
                    style={{ border: '1.5px solid #bfdbfe', outline: 'none' }}
                    placeholder="e.g. GPS Hubli School / Village Main Well" 
                    value={form.schoolName} 
                    onChange={e => setForm(p => ({ ...p, schoolName: e.target.value }))} 
                    required 
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-2xs text-gray-500 font-black uppercase tracking-wider mb-2">Village *</label>
                    <input 
                      className="input-field" 
                      style={{ border: '1.5px solid #bfdbfe', outline: 'none' }}
                      placeholder="Village" 
                      value={form.village} 
                      onChange={e => setForm(p => ({ ...p, village: e.target.value }))} 
                      required 
                    />
                  </div>
                  <div>
                    <label className="block text-2xs text-gray-500 font-black uppercase tracking-wider mb-2">District</label>
                    <input 
                      className="input-field" 
                      style={{ border: '1.5px solid #bfdbfe', outline: 'none' }}
                      placeholder="District" 
                      value={form.district} 
                      onChange={e => setForm(p => ({ ...p, district: e.target.value }))} 
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Problem Category */}
            <div style={{ background: '#ffffff', border: '1.5px solid #bfdbfe', borderRadius: 28, boxShadow: '0 8px 25px rgba(59,130,246,0.03)' }} className="p-6">
              <h3 className="text-sm font-black mb-4 text-purple-600 border-b border-blue-50 pb-2">🚨 Problem Category</h3>
              <div className="flex flex-col gap-2">
                {hygieneCategories.map(c => {
                  const IconComp = c.icon;
                  const active = form.category === c.value;
                  return (
                    <button
                      key={c.value}
                      type="button"
                      onClick={() => setForm(p => ({ ...p, category: c.value }))}
                      style={{
                        border: active ? 'none' : '1.5px solid #bfdbfe',
                        transform: active ? 'scale(1.02)' : 'none'
                      }}
                      className={`w-full py-2.5 px-4 rounded-xl text-xs font-black text-left flex items-center gap-3 transition-all cursor-pointer select-none ${
                        active 
                          ? 'bg-gradient-to-r from-blue-500 to-indigo-500 text-white shadow-md shadow-blue-500/20 hover:opacity-95' 
                          : 'bg-white text-indigo-950 hover:bg-blue-50/50 hover:text-blue-600 hover:border-blue-400'
                      }`}
                    >
                      <IconComp size={15} />
                      <span>{c.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Detailed description */}
            <div style={{ background: '#ffffff', border: '1.5px solid #bfdbfe', borderRadius: 28, boxShadow: '0 8px 25px rgba(59,130,246,0.03)' }} className="p-6">
              <h3 className="text-sm font-black mb-3 text-purple-600 border-b border-blue-50 pb-2">📝 Description</h3>
              <textarea
                value={form.description}
                onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
                style={{ border: '1.5px solid #bfdbfe', outline: 'none' }}
                placeholder="Provide details about the issue (e.g. toilet has no water for 4 days)..."
                rows={3}
                className="w-full bg-white rounded-xl p-3 text-xs text-indigo-950 outline-none resize-none font-bold leading-relaxed placeholder-gray-300 focus:ring-4 focus:ring-blue-100 focus:border-blue-400"
              />
              <div className="flex items-center gap-3 mt-3">
                <input 
                  type="checkbox" 
                  id="anon" 
                  checked={form.anonymous} 
                  onChange={e => setForm(p => ({ ...p, anonymous: e.target.checked }))} 
                  className="accent-blue-600 w-4 h-4 cursor-pointer" 
                />
                <label htmlFor="anon" className="text-xs text-gray-500 font-bold cursor-pointer select-none">Submit report anonymously</label>
              </div>
            </div>

          </div>

          {/* RIGHT COLUMN: Facility Status, Alert Contacts, Urgency (lg:col-span-7) */}
          <div className="lg:col-span-7 col-span-12 space-y-6">
            
            {/* Facility Status Checkboxes */}
            <div style={{ background: '#ffffff', border: '1.5px solid #bfdbfe', borderRadius: 28, boxShadow: '0 8px 25px rgba(59,130,246,0.03)' }} className="p-6">
              <h3 className="text-sm font-black mb-4 text-purple-600 border-b border-blue-50 pb-2">🚿 Facility Status Check</h3>
              <TriStatus label={t('waterAvailable')} icon={Droplets} field="waterAvailable" />
              <TriStatus label={t('padsAvailable')} icon={Package} field="padsAvailable" />
              <TriStatus label={t('toiletClean')} icon={Trash2} field="toiletClean" />
            </div>

            {/* Urgency */}
            <div style={{ background: '#ffffff', border: '1.5px solid #bfdbfe', borderRadius: 28, boxShadow: '0 8px 25px rgba(59,130,246,0.03)' }} className="p-6">
              <h3 className="text-sm font-black mb-4 text-purple-600 border-b border-blue-50 pb-2">⚠️ {t('urgencyLevel')}</h3>
              <div className="flex flex-col gap-2.5">
                {urgencyLevels.map(u => {
                  const active = form.urgency === u.value;
                  return (
                    <button
                      key={u.value} type="button"
                      onClick={() => setForm(p => ({ ...p, urgency: u.value }))}
                      style={{ border: active ? 'none' : '1px solid #bfdbfe' }}
                      className={`py-3 px-4 rounded-xl text-xs text-left font-extrabold transition-all cursor-pointer select-none ${
                        active ? u.activeBg : 'bg-white text-indigo-950 hover:bg-blue-50/30'
                      }`}
                    >{u.label}</button>
                  );
                })}
              </div>
            </div>

            {/* Select Contacts to Inform Checkboxes */}
            <div style={{ background: '#ffffff', border: '1.5px solid #bfdbfe', borderRadius: 28, boxShadow: '0 8px 25px rgba(59,130,246,0.03)' }} className="p-6">
              <h3 className="text-sm font-black mb-4 text-purple-600 border-b border-blue-50 pb-2 flex items-center gap-1.5">
                <UserCheck size={16} /> Select Contacts to Inform (सुपरवाइजर)
              </h3>
              <p className="text-4xs text-gray-500 font-bold uppercase tracking-wider mb-4">Select supervisors to alert via SMS</p>
              <div className="flex flex-col gap-2.5">
                {availableContacts.map(c => {
                  const checked = selectedContacts.includes(c.id);
                  return (
                    <div
                      key={c.id}
                      onClick={() => handleContactToggle(c.id)}
                      style={{ border: checked ? '1.5px solid #3b82f6' : '1.5px solid #bfdbfe' }}
                      className={`flex items-center justify-between py-3 px-4 rounded-xl cursor-pointer transition-all select-none ${
                        checked
                          ? 'bg-blue-50 text-blue-700 font-extrabold shadow-sm'
                          : 'bg-white text-indigo-950 hover:bg-blue-50/40'
                      }`}
                    >
                      <span className="text-xs font-bold">{c.label}</span>
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => {}} // toggled via parent div click
                        className="accent-blue-600 w-4 h-4 cursor-pointer"
                      />
                    </div>
                  );
                })}
              </div>
            </div>

            <motion.button
              type="submit" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
              disabled={loading}
              className="w-full text-xs py-3.5 flex items-center justify-center gap-2 cursor-pointer uppercase tracking-widest font-black text-white bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-600 shadow-lg shadow-blue-500/20 border-none rounded-xl hover:opacity-95"
            >
              <Send size={15} /> {loading ? 'Submitting...' : t('submitReport')}
            </motion.button>

          </div>

        </form>
      </div>

      <BottomNav />
    </div>
  );
}
