const express = require('express');
const { saveToDb } = require('../config/db');

module.exports = (store) => {
  const router = express.Router();

  // 1. Submit hygiene report
  router.post('/', async (req, res) => {
    try {
      const report = {
        id: `clean_${Date.now()}`,
        schoolName: req.body.schoolName || 'Unknown Location',
        village: req.body.village || 'Unknown Village',
        district: req.body.district || 'Unknown District',
        category: req.body.category || 'unsafe_sanitation', // toilet|water|pad_disposal|unsafe_sanitation|school_hygiene|garbage|drainage
        waterAvailable: req.body.waterAvailable !== undefined ? req.body.waterAvailable : null,
        padsAvailable: req.body.padsAvailable !== undefined ? req.body.padsAvailable : null,
        toiletClean: req.body.toiletClean !== undefined ? req.body.toiletClean : null,
        urgency: req.body.urgency || 'medium',
        description: req.body.description || '',
        anonymous: Boolean(req.body.anonymous),
        status: 'pending',
        notifiedContacts: req.body.notifiedContacts || [],
        timestamp: new Date().toISOString(),
        resolvedAt: null
      };

      store.hygiene.push(report);
      await saveToDb('hygiene', report);
      console.log(`🚨 Cleanliness Report logged: ${report.schoolName} in ${report.village} - Urgency: ${report.urgency}`);

      // Push hygiene report notification
      const notif = {
        id: `notif_${Date.now()}`,
        userId: '1', // notify admin/all
        type: 'hygiene',
        title: 'New Sanitation Issue Reported',
        title_hi: 'नया स्वच्छता मुद्दा दर्ज किया गया',
        title_kn: 'ಹೊಸ ನೈರ್ಮಲ್ಯ ಸಮಸ್ಯೆ ವರದಿಯಾಗಿದೆ',
        message: `${report.urgency.toUpperCase()} Severity: ${report.category.replace('_', ' ')} issue reported at ${report.schoolName}, ${report.village}.`,
        timestamp: new Date().toISOString(),
        read: false
      };
      store.notifications.push(notif);
      await saveToDb('notifications', notif);

      res.status(201).json({ report, message: 'Cleanliness report registered and administrators notified.' });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // 2. Get Cleanliness & Sanitation Analytics for Dashboard
  router.get('/analytics', (req, res) => {
    try {
      const reports = store.hygiene || [];
      const villages = {};
      let totalUnresolved = 0;
      let totalWaterIssues = 0;
      let totalPadIssues = 0;
      let totalToiletIssues = 0;

      // Group and evaluate metrics per village
      reports.forEach(r => {
        const vName = r.village;
        if (!villages[vName]) {
          villages[vName] = {
            name: vName,
            district: r.district,
            totalReports: 0,
            unresolvedReports: 0,
            hygieneScore: 100,
            hasWaterShortage: false,
            hasPadShortage: false,
            dirtyToiletsCount: 0,
            urgencyCount: { low: 0, medium: 0, high: 0 }
          };
        }

        const v = villages[vName];
        v.totalReports++;

        if (r.status !== 'resolved') {
          v.unresolvedReports++;
          totalUnresolved++;
          v.urgencyCount[r.urgency]++;

          // Deductions based on severity level
          let deduction = 5;
          if (r.urgency === 'high') deduction = 30;
          else if (r.urgency === 'medium') deduction = 15;

          v.hygieneScore = Math.max(10, v.hygieneScore - deduction);

          // Flag specific issue types
          if (r.category === 'water' || r.waterAvailable === false) {
            v.hasWaterShortage = true;
            totalWaterIssues++;
          }
          if (r.category === 'pad_disposal' || r.padsAvailable === false) {
            v.hasPadShortage = true;
            totalPadIssues++;
          }
          if (r.category === 'toilet' || r.toiletClean === false) {
            v.dirtyToiletsCount++;
            totalToiletIssues++;
          }
        }
      });

      // Filter and compile active critical cleanliness alerts
      const cleanlinessAlerts = [];
      const villageList = Object.values(villages);
      
      villageList.forEach(v => {
        if (v.urgencyCount.high > 0) {
          cleanlinessAlerts.push({
            id: `alert_high_${v.name}`,
            village: v.name,
            severity: 'high',
            message: `⚠️ High-Risk Sanitation Alert: ${v.name} has ${v.urgencyCount.high} unresolved urgent sanitation issues!`,
            message_hi: `⚠️ उच्च जोखिम स्वच्छता अलर्ट: ${v.name} में ${v.urgencyCount.high} तत्काल अनसुलझे स्वच्छता मुद्दे हैं!`,
            message_kn: `⚠️ ಉನ್ನತ ಅಪಾಯದ ನೈರ್ಮಲ್ಯ ಎಚ್ಚರಿಕೆ: ${v.name} ಗ್ರಾಮದಲ್ಲಿ ${v.urgencyCount.high} ಬಾಕಿ ತುರ್ತು ನೈರ್ಮಲ್ಯ ಸಮಸ್ಯೆಗಳಿವೆ!`
          });
        }
        if (v.hasWaterShortage) {
          cleanlinessAlerts.push({
            id: `alert_water_${v.name}`,
            village: v.name,
            severity: 'medium',
            message: `💧 Water Crisis Alert: No clean water availability flagged in school toilets at ${v.name}.`,
            message_hi: `💧 जल संकट अलर्ट: ${v.name} में स्कूल के शौचालयों में साफ पानी की उपलब्धता नहीं है।`,
            message_kn: `💧 ನೀರಿನ ಕೊರತೆ ಎಚ್ಚರಿಕೆ: ${v.name} ಶಾಲೆಯ ಶೌಚಾಲಯಗಳಲ್ಲಿ ಶುದ್ಧ ನೀರಿನ ಲಭ್ಯತೆಯಿಲ್ಲ.`
          });
        }
      });

      // Sort villages by hygiene score ascending (lowest score = most affected first)
      const mostAffected = [...villageList]
        .filter(v => v.unresolvedReports > 0)
        .sort((a, b) => a.hygieneScore - b.hygieneScore);

      res.json({
        totalUnresolved,
        issueBreakdown: {
          water: totalWaterIssues,
          pads: totalPadIssues,
          toilets: totalToiletIssues
        },
        villages: villageList.sort((a, b) => b.unresolvedReports - a.unresolvedReports),
        mostAffectedVillages: mostAffected.map(m => ({ name: m.name, district: m.district, score: m.hygieneScore, unresolved: m.unresolvedReports })),
        cleanlinessAlerts
      });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // 3. Get all reports (with filter flags)
  router.get('/', (req, res) => {
    try {
      const { status, village, urgency } = req.query;
      let reports = [...store.hygiene];
      
      if (status) reports = reports.filter(r => r.status === status);
      if (village) reports = reports.filter(r => r.village?.toLowerCase().includes(village.toLowerCase()));
      if (urgency) reports = reports.filter(r => r.urgency === urgency);
      
      res.json(reports.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)));
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // 4. Resolve an active cleanliness report (NGO / Admin trigger)
  router.post('/resolve/:id', async (req, res) => {
    try {
      const reportId = req.params.id;
      const idx = store.hygiene.findIndex(r => r.id === reportId);
      
      if (idx === -1) {
        return res.status(404).json({ error: 'Cleanliness report not found' });
      }

      store.hygiene[idx].status = 'resolved';
      store.hygiene[idx].resolvedAt = new Date().toISOString();
      await saveToDb('hygiene', store.hygiene[idx]);

      // Trigger resolution notification
      const resNotif = {
        id: `notif_${Date.now()}`,
        userId: 'all',
        type: 'hygiene',
        title: 'Sanitation Complaint Resolved',
        title_hi: 'स्वच्छता शिकायत का समाधान हुआ',
        title_kn: 'ನೈರ್ಮಲ್ಯ ದೂರನ್ನು ಪರಿಹರಿಸಲಾಗಿದೆ',
        message: `Excellent news! The sanitation issue reported at ${store.hygiene[idx].schoolName} (${store.hygiene[idx].village}) has been resolved by ASHA/NGO workers.`,
        timestamp: new Date().toISOString(),
        read: false
      };
      store.notifications.push(resNotif);
      await saveToDb('notifications', resNotif);

      res.json({ message: 'Complaint resolved successfully', report: store.hygiene[idx] });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  return router;
};
