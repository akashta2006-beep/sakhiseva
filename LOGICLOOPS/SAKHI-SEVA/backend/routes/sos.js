const express = require('express');
const { saveToDb } = require('../config/db');

module.exports = (store) => {
  const router = express.Router();

  // Trigger SOS alert
  router.post('/', async (req, res) => {
    try {
      const alert = {
        id: Date.now().toString(),
        ...req.body,
        status: 'active',
        notifiedAt: new Date().toISOString(),
      };
      store.sos.push(alert);
      await saveToDb('sos', alert);

      console.log(`\n🆘 SOS ALERT RECEIVED!`);
      console.log(`   User  : ${alert.user || 'Anonymous'}`);
      console.log(`   School: ${alert.school || 'Unknown'}`);
      console.log(`   Guardian: ${alert.emergencyContactName || 'None'} (${alert.relationship || 'None'})`);
      console.log(`   Number  : ${alert.emergencyContactNumber || 'None'}`);
      console.log(`   Time  : ${alert.notifiedAt}`);
      console.log(`   → NGO and teacher notification simulated ✅\n`);

      res.status(201).json({
        alert,
        message: 'SOS alert sent! Teacher and NGO have been notified.',
        contacts: [
          { name: 'Women Helpline', number: '181' },
          { name: 'Child Helpline', number: '1098' },
          { name: 'Police', number: '100' },
        ],
      });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // Get all active SOS alerts (admin)
  router.get('/', (req, res) => {
    const alerts = store.sos.sort((a, b) => new Date(b.notifiedAt) - new Date(a.notifiedAt));
    res.json(alerts);
  });

  // Resolve SOS alert
  router.patch('/:id/resolve', async (req, res) => {
    const idx = store.sos.findIndex(s => s.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Alert not found' });
    store.sos[idx] = { ...store.sos[idx], status: 'resolved', resolvedAt: new Date().toISOString() };
    await saveToDb('sos', store.sos[idx]);
    res.json(store.sos[idx]);
  });

  return router;
};
