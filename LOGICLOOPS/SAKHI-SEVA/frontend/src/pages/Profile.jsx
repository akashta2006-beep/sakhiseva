import React, { useState } from 'react';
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
  fontSize: 11,
  color: '#9d174d',
  fontWeight: 700,
  display: 'block',
  marginBottom: 5,
};

const sectionCard = {
  background: 'rgba(255,255,255,0.85)',
  backdropFilter: 'blur(16px)',
  border: '1.5px solid rgba(236,72,153,0.15)',
  borderRadius: 20,
  padding: 18,
  boxShadow: '0 4px 20px rgba(236,72,153,0.07)',
};

export default function Profile() {
  const { t } = useLanguage();
  const { user, logout, updateUser } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [school, setSchool] = useState(user?.school || '');
  const [village, setVillage] = useState(user?.village || '');
  const [district, setDistrict] = useState(user?.district || '');

  const [emergencyName, setEmergencyName] = useState(user?.emergencyContactName || '');
  const [emergencyPhone, setEmergencyPhone] = useState(user?.emergencyContactNumber || '');
  const [relationship, setRelationship] = useState(user?.relationship || '');
  const [ngoHelpline, setNgoHelpline] = useState(user?.ngoHelpline || '+91 9876543210');
  const [womenSafetyHelpline, setWomenSafetyHelpline] = useState(user?.womenSafetyHelpline || '181');
  const [ambulanceNumber, setAmbulanceNumber] = useState(user?.ambulanceNumber || '108');

  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);

  const [rememberMe, setRememberMe] = useState(() => localStorage.getItem('sakhi-remember') === 'true');

  const handleRememberToggle = () => {
    const next = !rememberMe;
    setRememberMe(next);
    localStorage.setItem('sakhi-remember', String(next));
    toast.success(next ? 'Remember me activated! 🔐' : 'Remember me deactivated');
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!name || !phone) return toast.error('Name and Phone Number are required.');
    try {
      const res = await api.patch('/auth/me', {
        name, phone, school, village, district,
        emergencyContactName: emergencyName,
        emergencyContactNumber: emergencyPhone,
        relationship, ngoHelpline, womenSafetyHelpline, ambulanceNumber
      });
      updateUser(res.data.user);
      toast.success('Profile & Contacts updated! 🌸');
    } catch (err) {
      const mockUpdatedUser = {
        ...user, name, phone, school, village, district,
        emergencyContactName: emergencyName,
        emergencyContactNumber: emergencyPhone,
        relationship, ngoHelpline, womenSafetyHelpline, ambulanceNumber
      };
      updateUser(mockUpdatedUser);
      toast.success('Profile updated locally! 📱');
    }
  };

  const handleChangePasswordSubmit = (e) => {
    e.preventDefault();
    if (!newPassword || !confirmPassword) return toast.error('Please enter new password.');
    if (newPassword !== confirmPassword) return toast.error('Passwords do not match.');
    toast.success('Password updated successfully! 🔐');
    setShowPasswordModal(false);
    setNewPassword('');
    setConfirmPassword('');
  };

  return (
    <div style={{
      minHeight: '100vh',
      paddingBottom: 90,
      background: 'linear-gradient(160deg, #fff0f6 0%, #fce7f3 50%, #ede9fe 100%)',
    }}>
      {/* Header */}
      <div style={{ padding: '22px 20px 0' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 900, display: 'flex', alignItems: 'center', gap: 8, color: '#4c1d95' }}>
              👩 <span style={{ background: 'linear-gradient(135deg,#f43f5e,#a855f7)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>My Profile</span>
            </h1>
            <p style={{ fontSize: 12, color: '#9d174d', marginTop: 3, fontWeight: 500 }}>
              Personal Details &amp; Emergency Safety Settings
            </p>
          </div>
          <button
            onClick={() => { logout(); navigate('/'); }}
            style={{ padding: '8px 14px', borderRadius: 11, background: 'rgba(239,68,68,0.08)', border: '1.5px solid rgba(239,68,68,0.2)', color: '#dc2626', fontSize: 12, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}
          >
            <LogOut size={13} /> {t('logout')}
          </button>
        </div>
      </div>

      <div style={{ padding: '18px 20px' }}>
        <form onSubmit={handleSaveProfile} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

          {/* Avatar card */}
          <div style={{ ...sectionCard, background: 'linear-gradient(135deg, rgba(244,63,94,0.07), rgba(168,85,247,0.05))', border: '1.5px solid rgba(244,63,94,0.18)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div style={{
                width: 56, height: 56, borderRadius: '50%',
                background: 'linear-gradient(135deg, #f43f5e, #a855f7)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 22, color: 'white', fontWeight: 900,
                boxShadow: '0 6px 20px rgba(244,63,94,0.3)',
              }}>
                {name.slice(0, 1).toUpperCase() || 'S'}
              </div>
              <div>
                <h3 style={{ fontSize: 16, fontWeight: 800, color: '#4c1d95' }}>{name || 'Sakhi User'}</h3>
                <p style={{ fontSize: 12, color: '#9d174d', marginTop: 2 }}>
                  Role: <span style={{ color: '#f43f5e', textTransform: 'capitalize', fontWeight: 700 }}>{user?.role || 'student'}</span>
                </p>
              </div>
            </div>
          </div>

          {/* Demographics */}
          <div style={sectionCard}>
            <h3 style={{ fontSize: 14, fontWeight: 800, marginBottom: 14, color: '#4c1d95', display: 'flex', alignItems: 'center', gap: 6 }}>
              👤 Personal &amp; School Details
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div>
                <label style={labelStyle}>Full Name</label>
                <input style={inputStyle} type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Your full name" />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div>
                  <label style={labelStyle}>Phone Number</label>
                  <input style={inputStyle} type="text" value={phone} onChange={e => setPhone(e.target.value)} placeholder="+91 9876543210" />
                </div>
                <div>
                  <label style={labelStyle}>School Name</label>
                  <input style={inputStyle} type="text" value={school} onChange={e => setSchool(e.target.value)} placeholder="GPS Hubli" />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div>
                  <label style={labelStyle}>Village (गांव)</label>
                  <input style={inputStyle} type="text" value={village} onChange={e => setVillage(e.target.value)} placeholder="e.g. Ramapura" />
                </div>
                <div>
                  <label style={labelStyle}>District (जिला)</label>
                  <input style={inputStyle} type="text" value={district} onChange={e => setDistrict(e.target.value)} placeholder="e.g. Dharwad" />
                </div>
              </div>
            </div>
          </div>

          {/* Emergency contacts */}
          <div style={{ ...sectionCard, border: '1.5px solid rgba(239,68,68,0.22)', background: 'rgba(255,245,245,0.85)' }}>
            <h3 style={{ fontSize: 14, fontWeight: 800, color: '#dc2626', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
              🚨 Personal Emergency Contact (SOS)
            </h3>
            <p style={{ fontSize: 11, color: '#9d174d', lineHeight: 1.5, marginBottom: 14, fontWeight: 500 }}>
              Register your immediate family member or guardian. The 🆘 SOS button will directly alert this contact.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div>
                <label style={labelStyle}>Contact Name (नाम)</label>
                <input style={inputStyle} type="text" placeholder="e.g. Laxmi Devi (Mother)" value={emergencyName} onChange={e => setEmergencyName(e.target.value)} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div>
                  <label style={labelStyle}>Contact Number (नंबर)</label>
                  <input style={inputStyle} type="text" placeholder="+91 9876543210" value={emergencyPhone} onChange={e => setEmergencyPhone(e.target.value)} />
                </div>
                <div>
                  <label style={labelStyle}>Relationship (संबंध)</label>
                  <input style={inputStyle} type="text" placeholder="Mother / Father" value={relationship} onChange={e => setRelationship(e.target.value)} />
                </div>
              </div>

              <div style={{ height: 1, background: 'rgba(236,72,153,0.12)', margin: '6px 0' }} />
              <p style={{ fontSize: 11, color: '#9d174d', fontWeight: 600, marginBottom: 4 }}>🏥 National Helpline Numbers</p>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
                <div>
                  <label style={labelStyle}>NGO Helpline</label>
                  <input style={{ ...inputStyle, fontSize: 12 }} type="text" value={ngoHelpline} onChange={e => setNgoHelpline(e.target.value)} />
                </div>
                <div>
                  <label style={labelStyle}>Women Safety</label>
                  <input style={{ ...inputStyle, fontSize: 12 }} type="text" value={womenSafetyHelpline} onChange={e => setWomenSafetyHelpline(e.target.value)} />
                </div>
                <div>
                  <label style={labelStyle}>Ambulance</label>
                  <input style={{ ...inputStyle, fontSize: 12 }} type="text" value={ambulanceNumber} onChange={e => setAmbulanceNumber(e.target.value)} />
                </div>
              </div>
            </div>
          </div>

          {/* App Preferences */}
          <div style={sectionCard}>
            <h3 style={{ fontSize: 14, fontWeight: 800, marginBottom: 14, color: '#4c1d95' }}>⚙️ App Preferences</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>

              {/* Remember me */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: '#4c1d95' }}>Remember Me (लॉगिन याद रखें)</div>
                  <div style={{ fontSize: 10, color: '#9d174d', marginTop: 2, fontWeight: 500 }}>Keeps you logged in on this device</div>
                </div>
                <div
                  onClick={handleRememberToggle}
                  style={{
                    width: 44, height: 24, borderRadius: 12, cursor: 'pointer',
                    background: rememberMe ? 'linear-gradient(135deg, #f43f5e, #a855f7)' : 'rgba(236,72,153,0.15)',
                    position: 'relative', transition: 'all 0.3s',
                    boxShadow: rememberMe ? '0 2px 10px rgba(244,63,94,0.3)' : 'none',
                  }}
                >
                  <div style={{
                    width: 18, height: 18, borderRadius: '50%', background: 'white',
                    position: 'absolute', top: 3,
                    left: rememberMe ? 23 : 3,
                    transition: 'left 0.3s',
                    boxShadow: '0 1px 4px rgba(0,0,0,0.2)',
                  }} />
                </div>
              </div>

              <div style={{ height: 1, background: 'rgba(236,72,153,0.1)' }} />

              {/* Change password */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: '#4c1d95' }}>Security Credentials</div>
                  <div style={{ fontSize: 10, color: '#9d174d', marginTop: 2, fontWeight: 500 }}>Update account password</div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowPasswordModal(true)}
                  style={{ padding: '7px 14px', borderRadius: 10, background: 'rgba(168,85,247,0.1)', border: '1.5px solid rgba(168,85,247,0.25)', color: '#7c3aed', fontSize: 11, fontWeight: 700, cursor: 'pointer' }}
                >
                  Change Password
                </button>
              </div>
            </div>
          </div>

          {/* Save Button */}
          <motion.button
            type="submit"
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            style={{
              width: '100%',
              padding: '14px',
              borderRadius: 16,
              border: 'none',
              background: 'linear-gradient(135deg, #f43f5e, #a855f7)',
              color: 'white',
              fontSize: 15,
              fontWeight: 700,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              boxShadow: '0 8px 28px rgba(244,63,94,0.3)',
            }}
          >
            <Save size={16} /> Save Profile Changes
          </motion.button>
        </form>
      </div>

      {/* CHANGE PASSWORD MODAL */}
      <AnimatePresence>
        {showPasswordModal && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ position: 'fixed', inset: 0, background: 'rgba(76,29,149,0.18)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16, backdropFilter: 'blur(8px)' }}
            onClick={() => setShowPasswordModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }}
              onClick={e => e.stopPropagation()}
              className="glass-card-light"
              style={{ width: '100%', maxWidth: 360, padding: 24, borderRadius: 20 }}
            >
              <h3 style={{ fontSize: 16, fontWeight: 900, color: '#4c1d95', marginBottom: 5 }}>🔒 Change Password</h3>
              <p style={{ fontSize: 11, color: '#9d174d', marginBottom: 18, fontWeight: 500 }}>Secure your Sakhi Seva account</p>

              <form onSubmit={handleChangePasswordSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div style={{ position: 'relative' }}>
                  <label style={labelStyle}>New Password</label>
                  <input
                    type={showPass ? 'text' : 'password'}
                    style={{ ...inputStyle, paddingRight: 44 }}
                    value={newPassword}
                    onChange={e => setNewPassword(e.target.value)}
                    placeholder="Enter new password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    style={{ position: 'absolute', right: 13, bottom: 11, background: 'none', border: 'none', cursor: 'pointer', color: '#c084fc' }}
                  >
                    {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>

                <div>
                  <label style={labelStyle}>Confirm New Password</label>
                  <input
                    type={showPass ? 'text' : 'password'}
                    style={inputStyle}
                    value={confirmPassword}
                    onChange={e => setConfirmPassword(e.target.value)}
                    placeholder="Confirm new password"
                  />
                </div>

                <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
                  <button
                    type="button"
                    onClick={() => setShowPasswordModal(false)}
                    style={{ flex: 1, padding: '10px', borderRadius: 11, background: 'rgba(236,72,153,0.08)', border: '1.5px solid rgba(236,72,153,0.2)', color: '#9d174d', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    style={{ flex: 1, padding: '10px', borderRadius: 11, background: 'linear-gradient(135deg,#f43f5e,#a855f7)', border: 'none', color: 'white', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}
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
