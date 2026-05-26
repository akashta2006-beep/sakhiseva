import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import OfflineIndicator from './components/OfflineIndicator';
import GlobalVoiceAssistant from './components/GlobalVoiceAssistant';

// Pages
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Chatbot from './pages/Chatbot';
import PeriodTracker from './pages/PeriodTracker';
import ReportIssue from './pages/ReportIssue';
import AwarenessHub from './pages/AwarenessHub';
import AdminDashboard from './pages/AdminDashboard';
import SOS from './pages/SOS';
import USSDInfo from './pages/USSDInfo';
import GovtSchemes from './pages/GovtSchemes';
import Nutrition from './pages/Nutrition';
import VillageAnalytics from './pages/VillageAnalytics';
import Profile from './pages/Profile';
import YogaWellness from './pages/YogaWellness';

const ProtectedRoute = ({ children }) => {
  const { isLoggedIn } = useAuth();
  return isLoggedIn ? children : <Navigate to="/login" replace />;
};

function AppRoutes() {
  const { isLoggedIn } = useAuth();
  return (
    <>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/chatbot" element={<ProtectedRoute><Chatbot /></ProtectedRoute>} />
        <Route path="/tracker" element={<ProtectedRoute><PeriodTracker /></ProtectedRoute>} />
        <Route path="/report" element={<ProtectedRoute><ReportIssue /></ProtectedRoute>} />
        <Route path="/awareness" element={<ProtectedRoute><AwarenessHub /></ProtectedRoute>} />
        <Route path="/admin" element={<ProtectedRoute><AdminDashboard /></ProtectedRoute>} />
        <Route path="/sos" element={<ProtectedRoute><SOS /></ProtectedRoute>} />
        <Route path="/ussd" element={<USSDInfo />} />
        <Route path="/schemes" element={<ProtectedRoute><GovtSchemes /></ProtectedRoute>} />
        <Route path="/nutrition" element={<ProtectedRoute><Nutrition /></ProtectedRoute>} />
        <Route path="/villages" element={<ProtectedRoute><VillageAnalytics /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
        <Route path="/yoga" element={<ProtectedRoute><YogaWellness /></ProtectedRoute>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      {isLoggedIn && <GlobalVoiceAssistant />}
    </>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <BrowserRouter>
          <OfflineIndicator />
          <Toaster
            position="top-center"
            toastOptions={{
              style: {
                background: 'rgba(26,10,46,0.95)',
                color: 'white',
                border: '1px solid rgba(244,63,94,0.3)',
                borderRadius: '12px',
                backdropFilter: 'blur(20px)',
              },
              success: { iconTheme: { primary: '#10b981', secondary: 'white' } },
              error: { iconTheme: { primary: '#ef4444', secondary: 'white' } },
            }}
          />
          <AppRoutes />
        </BrowserRouter>
      </AuthProvider>
    </LanguageProvider>
  );
}
