import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, Volume2, Check, Trash2, X, Eye } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { getNotifTranslation, getNotifTitle } from '../utils/notificationTranslations';
import api from '../utils/api';
import toast from 'react-hot-toast';

export default function NotificationPanel() {
  const { user } = useAuth();
  const { language, t } = useLanguage();
  const [notifications, setNotifications] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  const unreadCount = notifications.filter(n => !n.read).length;

  const fetchNotifications = async () => {
    if (!user?.id) return;
    try {
      // First, trigger AI rules assessment to compile matching healthcare alerts
      await api.post(`/notifications/generate/${user.id}`);
      // Retrieve the compiled user notifications list
      const res = await api.get(`/notifications/${user.id}`);
      const list = res.data.notifications || [];
      
      // Native Browser Notification Dispatcher
      if (Notification.permission === 'granted') {
        const prevListJson = localStorage.getItem(`sakhi-notifs-${user.id}`) || '[]';
        const prevList = JSON.parse(prevListJson);
        
        list.forEach(newNotif => {
          if (!newNotif.read) {
            const wasPresent = prevList.some(p => p.id === newNotif.id);
            if (!wasPresent) {
              const msg = getNotifTranslation(language, newNotif.templateKey, newNotif.data);
              const title = getNotifTitle(language, newNotif.type);
              
              new Notification(`🌸 ${title}`, {
                body: msg,
                icon: '/favicon.svg'
              });
            }
          }
        });
      }

      setNotifications(list);
      localStorage.setItem(`sakhi-notifs-${user.id}`, JSON.stringify(list));
    } catch (err) {
      console.log('Failed to fetch dynamic notifications:', err);
    }
  };

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (user?.id) {
      fetchNotifications();
      
      // Poll every 8 seconds for new automated health alerts
      const interval = setInterval(fetchNotifications, 8000);
      return () => clearInterval(interval);
    }
  }, [user?.id]);

  // Request browser native notification permission on boot
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  const handleMarkRead = async (id) => {
    try {
      await api.put(`/notifications/read/${id}`);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
      toast.success(language === 'kn' ? 'ಓದಲಾಗಿದೆ ಎಂದು ಗುರುತಿಸಲಾಗಿದೆ' : 'Marked as read');
    } catch (e) {
      console.error(e);
    }
  };

  const handleMarkAllRead = async () => {
    if (!user?.id) return;
    try {
      await api.put(`/notifications/read-all/${user.id}`);
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
      toast.success(language === 'kn' ? 'ಎಲ್ಲವನ್ನೂ ಓದಲಾಗಿದೆ ಎಂದು ಗುರುತಿಸಲಾಗಿದೆ' : 'All marked as read');
    } catch (e) {
      console.error(e);
    }
  };

  const handleClearAll = async () => {
    if (!user?.id) return;
    try {
      await api.delete(`/notifications/clear/${user.id}`);
      setNotifications([]);
      toast.success(language === 'kn' ? 'ಎಲ್ಲಾ ಅಧಿಸೂಚನೆಗಳನ್ನು ಅಳಿಸಲಾಗಿದೆ' : 'All notifications cleared');
    } catch (e) {
      console.error(e);
    }
  };

  // Speaks notification aloud inside window.speakText
  const handleSpeak = (e, notif) => {
    e.stopPropagation();
    const msg = getNotifTranslation(language, notif.templateKey, notif.data);
    if (window.speakText) {
      window.speakText(msg);
      toast.success(language === 'kn' ? 'ಪ್ಲೇ ಮಾಡಲಾಗುತ್ತಿದೆ...' : 'Speaking reminder aloud...');
    } else {
      toast.error('Voice assistant speaker not initialized.');
    }
  };

  const getTypeIcon = (type) => {
    const icons = {
      period: '🩸',
      water: '💧',
      nutrition: '🥗',
      medicine: '💊',
      iron: '🥬',
      scheme: '🏛️',
      sos: '🚨',
      hygiene: '🧼',
      risk: '⚠️',
      village: '🏘️'
    };
    return icons[type] || '🔔';
  };

  const getTypeColor = (type) => {
    const colors = {
      period: '#f43f5e',
      water: '#3b82f6',
      nutrition: '#10b981',
      medicine: '#a855f7',
      iron: '#84cc16',
      scheme: '#f59e0b',
      sos: '#ef4444',
      hygiene: '#06b6d4',
      risk: '#dc2626',
      village: '#8b5cf6'
    };
    return colors[type] || '#f43f5e';
  };

  const formatTime = (isoString) => {
    const date = new Date(isoString);
    const now = new Date();
    const diff = Math.round((now - date) / 60000); // in minutes
    if (diff < 1) return language === 'kn' ? 'ಈಗಷ್ಟೇ' : 'Just now';
    if (diff < 60) return language === 'kn' ? `${diff} ನಿಮಿಷ ಹಿಂದೆ` : `${diff}m ago`;
    const hours = Math.round(diff / 60);
    if (hours < 24) return language === 'kn' ? `${hours} ಗಂಟೆ ಹಿಂದೆ` : `${hours}h ago`;
    return date.toLocaleDateString(language === 'en' ? 'en-US' : 'kn-IN', { month: 'short', day: 'numeric' });
  };

  return (
    <div style={{ position: 'relative' }} ref={dropdownRef}>
      {/* Pulse animated bell button */}
      <button 
        onClick={() => setIsOpen(!isOpen)}
        style={{ 
          background: 'rgba(255,255,255,0.85)', 
          border: '1px solid rgba(236,72,153,0.2)', 
          borderRadius: '50%', 
          width: 40, 
          height: 40, 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center', 
          cursor: 'pointer', 
          color: unreadCount > 0 ? '#f43f5e' : 'rgba(100,30,60,0.5)',
          position: 'relative',
          outline: 'none',
          transition: 'all 0.2s',
          boxShadow: '0 2px 10px rgba(236,72,153,0.1)'
        }}
      >
        <Bell size={18} style={{ animation: unreadCount > 0 ? 'swing 2s infinite' : 'none' }} />
        {unreadCount > 0 && (
          <motion.div 
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            style={{ 
              position: 'absolute', 
              top: -3, 
              right: -3, 
              background: '#f43f5e', 
              boxShadow: '0 0 8px rgba(244,63,94,0.5)',
              borderRadius: '50%', 
              width: 18, 
              height: 18, 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center', 
              fontSize: 10, 
              fontWeight: 800,
              color: 'white',
              border: '2px solid white'
            }}
          >
            {unreadCount}
          </motion.div>
        )}
      </button>

      {/* Glassmorphic Sliding Drawer Tray */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 15, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 15, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            style={{
              position: 'absolute',
              top: 50,
              right: 0,
              width: 320,
              maxHeight: 460,
              background: 'rgba(255,255,255,0.97)',
              border: '1px solid rgba(236,72,153,0.18)',
              borderRadius: 24,
              boxShadow: '0 20px 50px rgba(236,72,153,0.15), 0 4px 20px rgba(0,0,0,0.08)',
              zIndex: 99,
              backdropFilter: 'blur(24px)',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column'
            }}
          >
            {/* Drawer Header */}
            <div style={{ 
              padding: '16px 18px', 
              borderBottom: '1px solid rgba(236,72,153,0.1)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <div>
                <h3 style={{ fontSize: 14, fontWeight: 800, color: '#1e1b4b' }}>
                  {language === 'kn' ? 'ಅಧಿಸೂಚನೆಗಳು' : 'Notifications'}
                </h3>
                <span style={{ fontSize: 11, color: 'rgba(100,30,60,0.4)' }}>
                  {unreadCount} {language === 'kn' ? 'ಓದದಿರುವುದು' : 'unread'}
                </span>
              </div>
              <button 
                onClick={() => setIsOpen(false)} 
                style={{ background: 'rgba(236,72,153,0.08)', border: 'none', borderRadius: '50%', width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgba(100,30,60,0.5)', cursor: 'pointer' }}
              >
                <X size={14} />
              </button>
            </div>

            {/* Notifications List */}
            <div style={{ overflowY: 'auto', flex: 1, padding: '8px 0' }} className="custom-scrollbar">
              {notifications.length === 0 ? (
                <div style={{ padding: '40px 20px', textAlign: 'center', color: 'rgba(100,30,60,0.35)' }}>
                  <div style={{ fontSize: 32, marginBottom: 8 }}>🔔</div>
                  <div style={{ fontSize: 12, fontWeight: 700, color: 'rgba(100,30,60,0.45)' }}>
                    {language === 'kn' ? 'ಯಾವುದೇ ಅಧಿಸೂಚನೆಗಳಿಲ್ಲ' : 'No notifications yet'}
                  </div>
                  <div style={{ fontSize: 10, color: 'rgba(100,30,60,0.25)', marginTop: 4 }}>
                    {language === 'kn' ? 'ಆರೋಗ್ಯ ಜ್ಞಾಪನೆಗಳು ಇಲ್ಲಿ ಗೋಚರಿಸುತ್ತವೆ' : 'Health check reminders appear here'}
                  </div>
                </div>
              ) : (
                notifications.map(n => {
                  const typeColor = getTypeColor(n.type);
                  const isUnread = !n.read;
                  const message = getNotifTranslation(language, n.templateKey, n.data);
                  const title = getNotifTitle(language, n.type);

                  return (
                    <motion.div 
                      key={n.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      style={{
                        padding: '12px 16px',
                        borderBottom: '1px solid rgba(236,72,153,0.07)',
                        background: isUnread ? 'rgba(244,63,94,0.04)' : 'transparent',
                        display: 'flex',
                        gap: 12,
                        alignItems: 'flex-start',
                        position: 'relative',
                        transition: 'background 0.2s',
                        cursor: 'pointer'
                      }}
                      onClick={() => !n.read && handleMarkRead(n.id)}
                    >
                      {/* Left category icon */}
                      <div style={{ 
                        fontSize: 18, 
                        width: 32, 
                        height: 32, 
                        borderRadius: '50%', 
                        background: `${typeColor}15`, 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'center',
                        border: `1px solid ${typeColor}30`,
                        flexShrink: 0
                      }}>
                        {getTypeIcon(n.type)}
                      </div>

                      {/* Content block */}
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ fontSize: 12, fontWeight: 800, color: typeColor }}>
                            {title}
                          </span>
                          <span style={{ fontSize: 9, color: 'rgba(100,30,60,0.35)' }}>
                            {formatTime(n.timestamp)}
                          </span>
                        </div>
                        <p style={{ 
                          fontSize: 11, 
                          color: isUnread ? '#1e1b4b' : 'rgba(100,30,60,0.45)', 
                          marginTop: 4, 
                          lineHeight: 1.5,
                          fontWeight: isUnread ? 600 : 400
                        }}>
                          {message}
                        </p>

                        {/* Speaker & mark-read triggers */}
                        <div style={{ display: 'flex', gap: 10, marginTop: 8, alignItems: 'center' }}>
                          <button 
                            onClick={(e) => handleSpeak(e, n)}
                            style={{ 
                              background: 'none', 
                              border: 'none', 
                              color: typeColor, 
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              gap: 4,
                              fontSize: 10,
                              fontWeight: 700
                            }}
                          >
                            <Volume2 size={11} className="voice-mic-glow" /> 
                            {language === 'kn' ? 'ಕೇಳಿ' : 'Listen'}
                          </button>
                          {isUnread && (
                            <button 
                              onClick={(e) => { e.stopPropagation(); handleMarkRead(n.id); }}
                              style={{ 
                                background: 'none', 
                                border: 'none', 
                                color: '#10b981', 
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: 3,
                                fontSize: 10,
                                fontWeight: 700
                              }}
                            >
                              <Check size={11} /> 
                              {language === 'kn' ? 'ಓದಲಾಗಿದೆ' : 'Mark Read'}
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Unread blue dot */}
                      {isUnread && (
                        <div style={{ 
                          width: 6, 
                          height: 6, 
                          borderRadius: '50%', 
                          background: '#3b82f6', 
                          position: 'absolute', 
                          top: 15, 
                          right: 10 
                        }} />
                      )}
                    </motion.div>
                  );
                })
              )}
            </div>

            {/* Footer controls */}
            {notifications.length > 0 && (
              <div style={{ 
                padding: '12px 14px', 
                borderTop: '1px solid rgba(236,72,153,0.1)',
                display: 'flex',
                gap: 8,
                background: 'rgba(255,241,242,0.5)'
              }}>
                <button 
                  onClick={handleMarkAllRead}
                  style={{ 
                    flex: 1, 
                    padding: '8px', 
                    borderRadius: 10, 
                    border: '1px solid rgba(236,72,153,0.2)', 
                    background: 'rgba(255,255,255,0.8)', 
                    color: '#4c1d95',
                    fontSize: 11,
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 6
                  }}
                >
                  <Eye size={12} /> {language === 'kn' ? 'ಎಲ್ಲಾ ಓದು' : 'Read All'}
                </button>
                <button 
                  onClick={handleClearAll}
                  style={{ 
                    flex: 1, 
                    padding: '8px', 
                    borderRadius: 10, 
                    border: 'none', 
                    background: 'rgba(239,68,68,0.15)', 
                    color: '#ef4444',
                    fontSize: 11,
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 6
                  }}
                >
                  <Trash2 size={12} /> {language === 'kn' ? 'ತೆರವುಗೊಳಿಸು' : 'Clear All'}
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
      <style>{`
        @keyframes swing {
          0%, 100% { transform: rotate(0); }
          10% { transform: rotate(15deg); }
          20% { transform: rotate(-10deg); }
          30% { transform: rotate(5deg); }
          40% { transform: rotate(-5deg); }
          50% { transform: rotate(0); }
        }
      `}</style>
    </div>
  );
}
