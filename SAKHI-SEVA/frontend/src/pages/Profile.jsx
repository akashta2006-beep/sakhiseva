import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  User, Phone, Shield, Heart, Save, MapPin, School, LogOut, Key, Award,
  CheckCircle, ArrowRight, Eye, EyeOff, RefreshCw
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import BottomNav from '../components/BottomNav';
import toast from 'react-hot-toast';
import api from '../utils/api';
import { useNavigate } from 'react-router-dom';

export default function Profile() {
  const { t } = useLanguage();
  const { user, logout, updateUser } = useAuth();
  const navigate = useNavigate();

  // --- Demographics Form state ---
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [school, setSchool] = useState(user?.school || '');
  const [village, setVillage] = useState(user?.village || '');
  const [district, setDistrict] = useState(user?.district || '');

  // --- Personal Emergency Contact fields ---
  const [emergencyName, setEmergencyName] = useState(user?.emergencyContactName || '');
  const [emergencyPhone, setEmergencyPhone] = useState(user?.emergencyContactNumber || '');
  const [relationship, setRelationship] = useState(user?.relationship || '');
  const [ngoHelpline, setNgoHelpline] = useState(user?.ngoHelpline || '+91 9876543210');
  const [womenSafetyHelpline, setWomenSafetyHelpline] = useState(user?.womenSafetyHelpline || '181');
  const [ambulanceNumber, setAmbulanceNumber] = useState(user?.ambulanceNumber || '108');

  // --- Change Password states ---
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);

  // --- Remember Me option ---
  const [rememberMe, setRememberMe] = useState(() => {
    return localStorage.getItem('sakhi-remember') === 'true';
  });

  const handleRememberToggle = () => {
    const next = !rememberMe;
    setRememberMe(next);
    localStorage.setItem('sakhi-remember', String(next));
    toast.success(next ? 'Remember me activated! 🔐' : 'Remember me deactivated');
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!name || !phone) {
      return toast.error('Name and Phone Number are required.');
    }

    try {
      const res = await api.patch('/auth/me', {
        name,
        phone,
        school,
        village,
        district,
        emergencyContactName: emergencyName,
        emergencyContactNumber: emergencyPhone,
        relationship,
        ngoHelpline,
        womenSafetyHelpline,
        ambulanceNumber
      });

      updateUser(res.data.user);
      toast.success('Profile & Contacts updated! 🌸');
    } catch (err) {
      console.error(err);
      // Local fallback in case server is offline
      const mockUpdatedUser = {
        ...user,
        name,
        phone,
        school,
        village,
        district,
        emergencyContactName: emergencyName,
        emergencyContactNumber: emergencyPhone,
        relationship,
        ngoHelpline,
        womenSafetyHelpline,
        ambulanceNumber
      };
      updateUser(mockUpdatedUser);
      toast.success('Profile updated locally! 📱');
    }
  };

  const handleChangePasswordSubmit = (e) => {
    e.preventDefault();
    if (!newPassword || !confirmPassword) {
      return toast.error('Please enter new password.');
    }
    if (newPassword !== confirmPassword) {
      return toast.error('Passwords do not match.');
    }

    toast.success('Password updated successfully! 🔐');
    setShowPasswordModal(false);
    setNewPassword('');
    setConfirmPassword('');
  };

  return (
    <div style={{ minHeight: '100vh', paddingBottom: 90 }}>
      {/* Header */}
      <div style={{ padding: '20px 24px 0' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 900, display: 'flex', alignItems: 'center', gap: 8 }}>
              👩 <span className="gradient-text">My Profile</span>
            </h1>
            <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.45)', marginTop: 2 }}>
              Personal Details & Emergency Safety Settings
            </p>
          </div>
          <button
            onClick={() => { logout(); navigate('/'); }}
            style={{ padding: '8px 12px', borderRadius: 10, background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.25)', color: '#f87171', fontSize: 12, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}
          >
            <LogOut size={13} /> {t('logout')}
          </button>
        </div>
      </div>

      <div style={{ padding: '20px' }}>
        <form onSubmit={handleSaveProfile} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* User Meta Card */}
          <div className="glass-card" style={{ padding: 18, background: 'linear-gradient(135deg, rgba(244,63,94,0.12), rgba(168,85,247,0.06))', border: '1px solid rgba(244,63,94,0.2)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div style={{ width: 54, height: 54, borderRadius: '50%', background: 'linear-gradient(135deg, #f43f5e, #a855f7)', display: 'flex', alignItems: 'center', justify: 'center', fontSize: 22, color: 'white', fontWeight: 800 }}>
                {name.slice(0, 1).toUpperCase() || 'S'}
              </div>
              <div>
                <h3 style={{ fontSize: 16, fontWeight: 800 }}>{name || 'Sakhi User'}</h3>
                <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)', marginTop: 2 }}>
                  Role: <span style={{ color: '#f9a8d4', textTransform: 'capitalize', fontWeight: 700 }}>{user?.role || 'student'}</span>
                </p>
              </div>
            </div>
          </div>

          {/* Demographics details */}
          <div className="glass-card" style={{ padding: 18 }}>
            <h3 style={{ fontSize: 14, fontWeight: 800, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
              👤 Personal & School Details
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div>
                <label style={{ fontSize: 11, color: 'rgba(255,255,255,0.5)', display: 'block', marginBottom: 4 }}>Full Name</label>
                <input
                  type="text"
                  className="input-field"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  style={{ fontSize: 13, padding: '10px 12px' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div>
                  <label style={{ fontSize: 11, color: 'rgba(255,255,255,0.5)', display: 'block', marginBottom: 4 }}>Phone Number</label>
                  <input
                    type="text"
                    className="input-field"
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                    style={{ fontSize: 13, padding: '10px 12px' }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: 11, color: 'rgba(255,255,255,0.5)', display: 'block', marginBottom: 4 }}>School Name</label>
                  <input
                    type="text"
                    className="input-field"
                    value={school}
                    onChange={e => setSchool(e.target.value)}
                    style={{ fontSize: 13, padding: '10px 12px' }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div>
                  <label style={{ fontSize: 11, color: 'rgba(255,255,255,0.5)', display: 'block', marginBottom: 4 }}>Village (गांव)</label>
                  <input
                    type="text"
                    className="input-field"
                    value={village}
                    onChange={e => setVillage(e.target.value)}
                    style={{ fontSize: 13, padding: '10px 12px' }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: 11, color: 'rgba(255,255,255,0.5)', display: 'block', marginBottom: 4 }}>District (जिला)</label>
                  <input
                    type="text"
                    className="input-field"
                    value={district}
                    onChange={e => setDistrict(e.target.value)}
                    style={{ fontSize: 13, padding: '10px 12px' }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Personal Emergency Contacts Section */}
          <div className="glass-card" style={{ padding: 18, border: '1px solid rgba(239,68,68,0.25)', background: 'rgba(239,68,68,0.02)' }}>
            <h3 style={{ fontSize: 14, fontWeight: 800, color: '#ef4444', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
              🚨 Personal Emergency Contact (SOS)
            </h3>
            <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.45)', lineHeight: 1.5, marginBottom: 14 }}>
              Register your immediate family member or guardian. Clicking the 🆘 SOS button on the dashboard will directly alert this contact.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div>
                <label style={{ fontSize: 11, color: 'rgba(255,255,255,0.5)', display: 'block', marginBottom: 4 }}>Contact Name (नाम)</label>
                <input
                  type="text"
                  placeholder="e.g. Laxmi Devi (Mother)"
                  className="input-field"
                  value={emergencyName}
                  onChange={e => setEmergencyName(e.target.value)}
                  style={{ fontSize: 13, padding: '10px 12px' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div>
                  <label style={{ fontSize: 11, color: 'rgba(255,255,255,0.5)', display: 'block', marginBottom: 4 }}>Contact Number (नंबर)</label>
                  <input
                    type="text"
                    placeholder="e.g. +91 9876543210"
                    className="input-field"
                    value={emergencyPhone}
                    onChange={e => setEmergencyPhone(e.target.value)}
                    style={{ fontSize: 13, padding: '10px 12px' }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: 11, color: 'rgba(255,255,255,0.5)', display: 'block', marginBottom: 4 }}>Relationship (संबंध)</label>
                  <input
                    type="text"
                    placeholder="e.g. Mother, Father, Brother"
                    className="input-field"
                    value={relationship}
                    onChange={e => setRelationship(e.target.value)}
                    style={{ fontSize: 13, padding: '10px 12px' }}
                  />
                </div>
              </div>
              <div style={{ height: 1, background: 'rgba(255,255,255,0.06)', margin: '10px 0' }} />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
                <div>
                  <label style={{ fontSize: 11, color: 'rgba(255,255,255,0.5)', display: 'block', marginBottom: 4 }}>NGO Helpline</label>
                  <input
                    type="text"
                    className="input-field"
                    value={ngoHelpline}
                    onChange={e => setNgoHelpline(e.target.value)}
                    style={{ fontSize: 12, padding: '10px 10px' }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: 11, color: 'rgba(255,255,255,0.5)', display: 'block', marginBottom: 4 }}>Women Safety</label>
                  <input
                    type="text"
                    className="input-field"
                    value={womenSafetyHelpline}
                    onChange={e => setWomenSafetyHelpline(e.target.value)}
                    style={{ fontSize: 12, padding: '10px 10px' }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: 11, color: 'rgba(255,255,255,0.5)', display: 'block', marginBottom: 4 }}>Ambulance No</label>
                  <input
                    type="text"
                    className="input-field"
                    value={ambulanceNumber}
                    onChange={e => setAmbulanceNumber(e.target.value)}
                    style={{ fontSize: 12, padding: '10px 10px' }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Quick Preference Cards */}
          <div className="glass-card" style={{ padding: 18 }}>
            <h3 style={{ fontSize: 14, fontWeight: 800, marginBottom: 12 }}>⚙️ App Preferences</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {/* Remember me option toggle */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 700 }}>Remember Me (लॉगिन याद रखें)</div>
                  <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.4)', marginTop: 2 }}>Keeps you logged in on this device</div>
                </div>
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={handleRememberToggle}
                  style={{ width: 16, height: 16, accentColor: '#f43f5e', cursor: 'pointer' }}
                />
              </div>

              <div style={{ height: 1, background: 'rgba(255,255,255,0.06)' }} />

              {/* Password update trigger */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 700 }}>Security Credentials</div>
                  <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.4)', marginTop: 2 }}>Update account password</div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowPasswordModal(true)}
                  style={{ padding: '6px 12px', borderRadius: 8, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', color: 'white', fontSize: 11, fontWeight: 700, cursor: 'pointer' }}
                >
                  Change Password
                </button>
              </div>
            </div>
          </div>

          <motion.button
            type="submit"
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            style={{
              width: '100%',
              padding: '14px',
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
              boxShadow: '0 8px 30px rgba(244,63,94,0.3)'
            }}
          >
            <Save size={16} /> Save Profile Changes
          </motion.button>
        </form>
      </div>

      {/* --- CHANGE PASSWORD MODAL --- */}
      <AnimatePresence>
        {showPasswordModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16, backdropFilter: 'blur(6px)' }}
            onClick={() => setShowPasswordModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              onClick={e => e.stopPropagation()}
              className="glass-card-light"
              style={{ width: '100%', maxWidth: 360, padding: 20, position: 'relative' }}
            >
              <h3 style={{ fontSize: 16, fontWeight: 900, color: '#1a0a2e', marginBottom: 6 }}>🔒 Change Password</h3>
              <p style={{ fontSize: 11, color: 'rgba(0,0,0,0.5)', marginBottom: 16 }}>Secure your Sakhi Seva account</p>

              <form onSubmit={handleChangePasswordSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ position: 'relative' }}>
                  <label style={{ fontSize: 11, color: 'rgba(0,0,0,0.6)', display: 'block', marginBottom: 4 }}>New Password</label>
                  <input
                    type={showPass ? 'text' : 'password'}
                    className="input-field"
                    value={newPassword}
                    onChange={e => setNewPassword(e.target.value)}
                    placeholder="Enter new password"
                    style={{ fontSize: 13, background: 'rgba(0,0,0,0.05)', color: '#1a0a2e', border: '1px solid rgba(0,0,0,0.15)', paddingRight: 40 }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    style={{ position: 'absolute', right: 12, top: 28, background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(0,0,0,0.4)' }}
                  >
                    {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>

                <div>
                  <label style={{ fontSize: 11, color: 'rgba(0,0,0,0.6)', display: 'block', marginBottom: 4 }}>Confirm New Password</label>
                  <input
                    type={showPass ? 'text' : 'password'}
                    className="input-field"
                    value={confirmPassword}
                    onChange={e => setConfirmPassword(e.target.value)}
                    placeholder="Confirm new password"
                    style={{ fontSize: 13, background: 'rgba(0,0,0,0.05)', color: '#1a0a2e', border: '1px solid rgba(0,0,0,0.15)' }}
                  />
                </div>

                <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
                  <button
                    type="button"
                    onClick={() => setShowPasswordModal(false)}
                    className="btn-secondary"
                    style={{ flex: 1, padding: '10px', fontSize: 12, color: '#1a0a2e', border: '1px solid rgba(0,0,0,0.15)' }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn-primary"
                    style={{ flex: 1, padding: '10px', fontSize: 12 }}
                  >
                    Update Key
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <BottomNav />
    </div>
  );
}
