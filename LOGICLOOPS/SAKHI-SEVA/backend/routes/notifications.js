const express = require('express');
const { saveToDb, removeFromDb } = require('../config/db');

module.exports = (store) => {
  const router = express.Router();

  // Helper function to group individual logs into distinct menstrual periods
  const getPeriodsFromLogs = (logs) => {
    if (logs.length === 0) return [];
    const sorted = [...logs].map(l => ({
      ...l,
      dateObj: new Date(l.startDate || l.createdAt)
    })).sort((a, b) => a.dateObj.getTime() - b.dateObj.getTime());
    
    const groups = [];
    let currentGroup = [sorted[0]];

    for (let i = 1; i < sorted.length; i++) {
      const prev = sorted[i - 1];
      const curr = sorted[i];
      const diff = Math.round((curr.dateObj - prev.dateObj) / 86400000);
      
      if (diff <= 3) {
        currentGroup.push(curr);
      } else {
        groups.push(currentGroup);
        currentGroup = [curr];
      }
    }
    groups.push(currentGroup);

    return groups.map(g => {
      const start = g[0].dateObj;
      const end = g[g.length - 1].dateObj;
      const duration = Math.round((end - start) / 86400000) + 1;
      return { start, end, duration };
    }).sort((a, b) => b.start.getTime() - a.start.getTime());
  };

  // ── Specific named routes MUST come BEFORE wildcard /:userId ──

  // 1. PUT Mark specific notification as read
  router.put('/read/:id', async (req, res) => {
    try {
      const nid = req.params.id;
      const notif = (store.notifications || []).find(n => n.id === nid);
      if (!notif) return res.status(404).json({ error: 'Notification not found' });
      notif.read = true;
      await saveToDb('notifications', notif);
      res.json({ notification: notif, message: 'Notification marked as read' });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // 2. PUT Mark all notifications of a user as read
  router.put('/read-all/:userId', async (req, res) => {
    try {
      const uid = req.params.userId;
      let count = 0;
      const promises = [];
      (store.notifications || []).forEach(n => {
        if ((n.userId === uid || n.userId === 'all') && !n.read) {
          n.read = true;
          count++;
          promises.push(saveToDb('notifications', n));
        }
      });
      await Promise.all(promises);
      res.json({ count, message: 'All notifications marked as read' });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // 3. DELETE Clear all notifications of a user
  router.delete('/clear/:userId', async (req, res) => {
    try {
      const uid = req.params.userId;
      store.notifications = (store.notifications || []).filter(n => n.userId !== uid && n.userId !== 'all');
      await removeFromDb('notifications', { $or: [{ userId: uid }, { userId: 'all' }] });
      res.json({ message: 'All notifications cleared successfully' });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // 4. POST Create a custom manual notification
  router.post('/', async (req, res) => {
    try {
      const { userId, type, templateKey, data = {}, read = false } = req.body;
      if (!userId || !type || !templateKey) {
        return res.status(400).json({ error: 'userId, type, and templateKey are required.' });
      }
      const notif = {
        id: `notif_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
        userId, type, templateKey, data, read,
        timestamp: new Date().toISOString()
      };
      if (!store.notifications) store.notifications = [];
      store.notifications.push(notif);
      await saveToDb('notifications', notif);
      res.status(201).json({ notification: notif, message: 'Notification created successfully' });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // 5. POST Generate Smart AI Reminders — MUST be before /:userId GET
  router.post('/generate/:userId', async (req, res) => {
    try {
      const uid = req.params.userId;
      const user = store.users.find(u => u.id === uid);
      if (!user) return res.status(404).json({ error: 'User not found' });

      if (!store.notifications) store.notifications = [];
      const userNotifs = store.notifications.filter(n => n.userId === uid);

      const generated = [];

      const addNotificationIfMissing = (type, templateKey, data = {}) => {
        // Prevent duplicate templates generated today
        const todayStr = new Date().toISOString().split('T')[0];
        const exists = userNotifs.find(n => 
          n.templateKey === templateKey && 
          n.timestamp.split('T')[0] === todayStr
        );
        if (!exists) {
          const notif = {
            id: `notif_${Date.now()}_${Math.floor(Math.random() * 1000)}_${templateKey}`,
            userId: uid,
            type,
            templateKey,
            data,
            read: false,
            timestamp: new Date().toISOString()
          };
          store.notifications.push(notif);
          generated.push(notif);
        }
      };

      // ────────────────────────────────────────────────────────
      // RULE 1: Menstrual predictions & fertile ovulation windows
      // ────────────────────────────────────────────────────────
      const periodLogs = store.periods.filter(p => p.userId === uid);
      const historical = getPeriodsFromLogs(periodLogs);
      
      let cycleLength = 28;
      let periodDuration = 5;

      if (historical.length >= 2) {
        const sortedHistory = [...historical].sort((a, b) => a.start.getTime() - b.start.getTime());
        let sum = 0;
        let count = 0;
        for (let i = 1; i < sortedHistory.length; i++) {
          const diff = Math.round((sortedHistory[i].start - sortedHistory[i - 1].start) / 86400000);
          if (diff >= 15 && diff <= 45) {
            sum += diff;
            count++;
          }
        }
        if (count > 0) cycleLength = Math.round(sum / count);
        
        const durationSum = historical.reduce((acc, curr) => acc + curr.duration, 0);
        periodDuration = Math.round(durationSum / historical.length);
      }

      const today = new Date();
      if (historical.length > 0) {
        const lastStart = historical[0].start;
        const nextPeriod = new Date(lastStart.getTime() + cycleLength * 86400000);
        const daysToNext = Math.round((nextPeriod.getTime() - today.getTime()) / 86400000);

        // Upcoming period (expected in 2 days)
        if (daysToNext >= 0 && daysToNext <= 2) {
          addNotificationIfMissing('period', 'period_upcoming', { days: daysToNext });
        }

        // Ovulation phase check
        const diffDays = Math.round((today - lastStart) / 86400000) + 1;
        const cycleDay = diffDays > 0 ? ((diffDays - 1) % cycleLength) + 1 : 1;
        const ovulationDay = cycleLength - 14;

        if (cycleDay >= (ovulationDay - 3) && cycleDay <= (ovulationDay + 1)) {
          addNotificationIfMissing('period', 'period_ovulation');
        }

        // Suggest symptom tracking if period has started
        if (cycleDay <= periodDuration) {
          addNotificationIfMissing('period', 'period_symptoms');
        }
      } else {
        // If no period data, suggest getting started
        addNotificationIfMissing('period', 'period_symptoms');
      }

      // ────────────────────────────────────────────────────────
      // RULE 2: Nutrition, Hydration, and Water Intake
      // ────────────────────────────────────────────────────────
      const nutritionLogs = (store.nutritionLogs || []).filter(l => l.userId === uid);
      if (nutritionLogs.length > 0) {
        const recentLogs = nutritionLogs.slice(-3); // check last 3 logs
        const avgWater = recentLogs.reduce((acc, curr) => acc + curr.waterIntake, 0) / recentLogs.length;

        if (avgWater < 5) {
          addNotificationIfMissing('water', 'water_intake');
        }

        // Anemia or malnutrition symptoms
        let reportedFatigue = false;
        let reportedHeavyBleeding = false;

        recentLogs.forEach(l => {
          const syms = (l.symptoms || []).map(s => s.toLowerCase());
          const conds = (l.healthConditions || []).map(c => c.toLowerCase());
          if (syms.includes('fatigue') || syms.includes('weakness')) reportedFatigue = true;
          if (conds.includes('heavy bleeding') || syms.includes('heavy bleeding')) reportedHeavyBleeding = true;
        });

        if (reportedFatigue) {
          addNotificationIfMissing('risk', 'health_fatigue');
        }
        if (reportedHeavyBleeding) {
          addNotificationIfMissing('risk', 'health_risk_heavy');
        }
      } else {
        // Prompt to log meals
        addNotificationIfMissing('nutrition', 'nutrition_log');
      }

      // ────────────────────────────────────────────────────────
      // RULE 3: Daily medicine & supplement timers
      // ────────────────────────────────────────────────────────
      const hour = new Date().getHours();
      // Daily supplement reminder (morning check)
      addNotificationIfMissing('medicine', 'medicine_daily');
      
      // Weekly iron tablets
      addNotificationIfMissing('iron', 'iron_tablet');
      addNotificationIfMissing('iron', 'iron_supplement');

      // ────────────────────────────────────────────────────────
      // RULE 4: Dynamic regional schemes matches
      // ────────────────────────────────────────────────────────
      addNotificationIfMissing('scheme', 'scheme_new');
      if (user.age >= 10 && user.age <= 19) {
        addNotificationIfMissing('scheme', 'scheme_eligible', { schemeName: 'Beti Bachao Beti Padhao' });
      }

      // ────────────────────────────────────────────────────────
      // RULE 5: Village and school hygiene awareness campaigns
      // ────────────────────────────────────────────────────────
      if (user.village) {
        addNotificationIfMissing('village', 'village_camp', { villageName: user.village });
      }
      if (user.school) {
        addNotificationIfMissing('hygiene', 'hygiene_feedback', { schoolName: user.school });
      }

      const promises = generated.map(notif => saveToDb('notifications', notif));
      await Promise.all(promises);

      res.json({
        generatedCount: generated.length,
        generatedNotifications: generated,
        message: `${generated.length} dynamic reminders compiled successfully`
      });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // 6. GET User Notifications — wildcard LAST so it doesn't swallow /generate
  router.get('/:userId', (req, res) => {
    try {
      const uid = req.params.userId;
      const list = (store.notifications || []).filter(n => n.userId === uid || n.userId === 'all');
      list.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
      res.json({ total: list.length, notifications: list });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  return router;
};
