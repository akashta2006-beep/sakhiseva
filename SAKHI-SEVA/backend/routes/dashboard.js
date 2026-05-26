const express = require('express');

module.exports = (store) => {
  const router = express.Router();

  router.get('/', (req, res) => {
    const schools = [
      { name: 'GPS Hubli', hygiene: 82, water: true, pads: false, toilet: true, complaints: 3, district: 'Dharwad', risk: 'medium', attendance: 78 },
      { name: 'GHS Gadag', hygiene: 45, water: false, pads: false, toilet: false, complaints: 8, district: 'Gadag', risk: 'high', attendance: 62 },
      { name: 'ZPHS Davangere', hygiene: 91, water: true, pads: true, toilet: true, complaints: 1, district: 'Davangere', risk: 'low', attendance: 91 },
      { name: 'GHS Bijapur', hygiene: 58, water: true, pads: false, toilet: true, complaints: 5, district: 'Bijapur', risk: 'medium', attendance: 74 },
      { name: 'GPS Bellary', hygiene: 34, water: false, pads: false, toilet: false, complaints: 12, district: 'Bellary', risk: 'high', attendance: 55 },
      { name: 'GHS Kalaburagi', hygiene: 76, water: true, pads: true, toilet: true, complaints: 2, district: 'Kalaburagi', risk: 'low', attendance: 88 },
    ];

    const hygieneReports = store.hygiene || [];
    const sosAlerts = store.sos || [];
    const periods = store.periods || [];
    const chatLogs = store.chatLogs || [];

    const stats = {
      totalSchools: schools.length,
      highRisk: schools.filter(s => s.risk === 'high').length,
      mediumRisk: schools.filter(s => s.risk === 'medium').length,
      lowRisk: schools.filter(s => s.risk === 'low').length,
      padShortage: schools.filter(s => !s.pads).length,
      waterShortage: schools.filter(s => !s.water).length,
      totalComplaints: hygieneReports.length + schools.reduce((a, s) => a + s.complaints, 0),
      pendingComplaints: hygieneReports.filter(r => r.status === 'pending').length,
      resolvedComplaints: hygieneReports.filter(r => r.status === 'resolved').length,
      activeSOSAlerts: sosAlerts.filter(s => s.status === 'active').length,
      avgHygieneScore: Math.round(schools.reduce((a, s) => a + s.hygiene, 0) / schools.length),
      avgAttendance: Math.round(schools.reduce((a, s) => a + s.attendance, 0) / schools.length),
      totalUsers: (store.users || []).length,
      totalChatSessions: chatLogs.length,
      totalPeriodLogs: periods.length,
    };

    const monthlyTrend = [
      { month: 'Jan', reports: 12, resolved: 8, sos: 2 },
      { month: 'Feb', reports: 18, resolved: 14, sos: 1 },
      { month: 'Mar', reports: 15, resolved: 12, sos: 3 },
      { month: 'Apr', reports: 22, resolved: 17, sos: 4 },
      { month: 'May', reports: hygieneReports.length + 25, resolved: 24, sos: sosAlerts.length + 2 },
    ];

    const issueBreakdown = [
      { name: 'Water Issues', value: schools.filter(s => !s.water).length + 3, color: '#3b82f6' },
      { name: 'Pad Shortage', value: schools.filter(s => !s.pads).length + 5, color: '#f43f5e' },
      { name: 'Toilet Issues', value: schools.filter(s => !s.toilet).length + 2, color: '#f59e0b' },
    ];

    res.json({ stats, schools, monthlyTrend, issueBreakdown, recentReports: hygieneReports.slice(-5), activeAlerts: sosAlerts.filter(s => s.status === 'active') });
  });

  return router;
};
