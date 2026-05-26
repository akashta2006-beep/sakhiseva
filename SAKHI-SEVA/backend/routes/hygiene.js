const express = require('express');

module.exports = (store) => {
  const router = express.Router();

  // Submit hygiene report
  router.post('/', (req, res) => {
    try {
      const report = { id: Date.now().toString(), ...req.body, timestamp: new Date().toISOString(), status: 'pending' };
      store.hygiene.push(report);
      // Simulate NGO notification
      console.log(`🚨 Hygiene Report: ${report.schoolName} - Urgency: ${report.urgency}`);
      res.status(201).json({ report, message: 'Report submitted successfully. NGO notified.' });
    } catch (err) { res.status(500).json({ error: err.message }); }
  });

  // Get all reports (admin)
  router.get('/', (req, res) => {
    const { status, district, urgency } = req.query;
    let reports = [...store.hygiene];
    if (status) reports = reports.filter(r => r.status === status);
    if (district) reports = reports.filter(r => r.district?.toLowerCase().includes(district.toLowerCase()));
    if (urgency) reports = reports.filter(r => r.urgency === urgency);
    res.json(reports.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)));
  });

  // Update report status
  router.patch('/:id', (req, res) => {
    const idx = store.hygiene.findIndex(r => r.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Report not found' });
    store.hygiene[idx] = { ...store.hygiene[idx], ...req.body, updatedAt: new Date().toISOString() };
    res.json(store.hygiene[idx]);
  });

  return router;
};
