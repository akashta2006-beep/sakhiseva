const express = require('express');

module.exports = (store) => {
  const router = express.Router();

  // Sync offline-cached data
  router.post('/', (req, res) => {
    try {
      const { periodLogs = [], hygieneReports = [], sosAlerts = [], chatLogs = [] } = req.body;
      let synced = { periods: 0, hygiene: 0, sos: 0, chats: 0 };

      periodLogs.forEach(log => {
        if (!store.periods.find(p => p.id === log.id)) {
          store.periods.push({ ...log, syncedAt: new Date().toISOString() });
          synced.periods++;
        }
      });

      hygieneReports.forEach(report => {
        if (!store.hygiene.find(h => h.id === report.id)) {
          store.hygiene.push({ ...report, syncedAt: new Date().toISOString() });
          synced.hygiene++;
        }
      });

      sosAlerts.forEach(alert => {
        if (!store.sos.find(s => s.id === alert.id)) {
          store.sos.push({ ...alert, syncedAt: new Date().toISOString() });
          synced.sos++;
        }
      });

      chatLogs.forEach(chat => {
        store.chatLogs.push({ ...chat, syncedAt: new Date().toISOString() });
        synced.chats++;
      });

      console.log(`🔄 Offline sync: +${synced.periods} periods, +${synced.hygiene} reports, +${synced.sos} SOS, +${synced.chats} chats`);
      res.json({ message: 'Offline data synced successfully', synced });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  return router;
};
