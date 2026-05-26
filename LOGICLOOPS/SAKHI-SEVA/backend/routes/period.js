const express = require('express');
const { saveToDb, removeFromDb } = require('../config/db');

module.exports = (store) => {
  const router = express.Router();

  // Helper function to group individual logs into distinct menstrual periods
  const getPeriodsFromLogs = (logs) => {
    if (logs.length === 0) return [];
    
    // Parse and sort chronologically
    const sorted = [...logs].map(l => ({
      ...l,
      dateObj: new Date(l.startDate || l.createdAt)
    })).sort((a, b) => a.dateObj.getTime() - b.dateObj.getTime());
    
    const groups = [];
    let currentGroup = [sorted[0]];

    for (let i = 1; i < sorted.length; i++) {
      const prev = sorted[i - 1];
      const curr = sorted[i];
      const diff = Math.round((curr.dateObj - prev.dateObj) / (86400000));
      
      if (diff <= 3) {
        currentGroup.push(curr);
      } else {
        groups.push(currentGroup);
        currentGroup = [curr];
      }
    }
    groups.push(currentGroup);

    // Format each period occurrence
    return groups.map(g => {
      const start = g[0].dateObj;
      const end = g[g.length - 1].dateObj;
      const duration = Math.round((end - start) / 86400000) + 1;
      return { start, end, duration };
    }).sort((a, b) => b.start.getTime() - a.start.getTime()); // Newest first
  };

  // Log / Toggle Period Day
  router.post('/', async (req, res) => {
    try {
      const { userId, startDate, endDate, mood, pain, symptoms, notes, isAdd = true } = req.body;
      const uid = userId || 'anonymous';
      
      if (!isAdd) {
        // Remove the day log
        store.periods = store.periods.filter(p => !(p.userId === uid && p.startDate === startDate));
        await removeFromDb('periods', { userId: uid, startDate });
        return res.json({ message: 'Period day removed successfully' });
      }

      // Check if already logged
      const existing = store.periods.find(p => p.userId === uid && p.startDate === startDate);
      if (existing) {
        existing.mood = mood || existing.mood;
        existing.pain = pain !== undefined ? pain : existing.pain;
        existing.symptoms = symptoms || existing.symptoms;
        existing.notes = notes || existing.notes;
        await saveToDb('periods', existing);
        return res.json({ entry: existing, message: 'Period day log updated' });
      }

      const entry = {
        id: Date.now().toString(),
        userId: uid,
        startDate: startDate || new Date().toISOString().split('T')[0],
        endDate: endDate || startDate || new Date().toISOString().split('T')[0],
        mood: mood || '😊',
        pain: pain !== undefined ? pain : 0,
        symptoms: symptoms || [],
        notes: notes || '',
        createdAt: new Date().toISOString()
      };
      
      store.periods.push(entry);
      await saveToDb('periods', entry);

      // Re-calculate average cycle length and next prediction dynamically
      const userLogs = store.periods.filter(p => p.userId === uid);
      const historicalPeriods = getPeriodsFromLogs(userLogs);
      
      let cycleLength = 28;
      let isIrregular = false;
      
      if (historicalPeriods.length >= 2) {
        const sortedHistory = [...historicalPeriods].sort((a, b) => a.start.getTime() - b.start.getTime());
        let sum = 0;
        let count = 0;
        const cycleGaps = [];
        
        for (let i = 1; i < sortedHistory.length; i++) {
          const diff = Math.round((sortedHistory[i].start - sortedHistory[i - 1].start) / 86400000);
          if (diff >= 15 && diff <= 45) {
            sum += diff;
            count++;
            cycleGaps.push(diff);
          }
        }
        if (count > 0) {
          cycleLength = Math.round(sum / count);
        }
        if (cycleGaps.length >= 2) {
          const minLen = Math.min(...cycleGaps);
          const maxLen = Math.max(...cycleGaps);
          isIrregular = (maxLen - minLen) > 7;
        }
      }

      const lastStart = historicalPeriods.length > 0 ? historicalPeriods[0].start : new Date(startDate);
      const nextDate = new Date(lastStart.getTime() + cycleLength * 86400000);

      res.status(201).json({
        entry,
        nextPeriod: nextDate.toISOString().split('T')[0],
        cycleLength,
        isIrregular,
        message: 'Period day logged successfully'
      });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // Get User Period Logs & Dynamic Predictions
  router.get('/:userId', (req, res) => {
    const uid = req.params.userId;
    const logs = store.periods.filter(p => p.userId === uid);
    
    // Calculate predictions
    const historicalPeriods = getPeriodsFromLogs(logs);
    
    let cycleLength = 28;
    let periodDuration = 5;
    let isIrregular = false;
    
    if (historicalPeriods.length >= 2) {
      const sortedHistory = [...historicalPeriods].sort((a, b) => a.start.getTime() - b.start.getTime());
      let sum = 0;
      let count = 0;
      const cycleGaps = [];
      
      for (let i = 1; i < sortedHistory.length; i++) {
        const diff = Math.round((sortedHistory[i].start - sortedHistory[i - 1].start) / 86400000);
        if (diff >= 15 && diff <= 45) {
          sum += diff;
          count++;
          cycleGaps.push(diff);
        }
      }
      if (count > 0) {
        cycleLength = Math.round(sum / count);
      }
      
      const durationSum = historicalPeriods.reduce((acc, curr) => acc + curr.duration, 0);
      periodDuration = Math.round(durationSum / historicalPeriods.length);
      
      if (cycleGaps.length >= 2) {
        const minLen = Math.min(...cycleGaps);
        const maxLen = Math.max(...cycleGaps);
        isIrregular = (maxLen - minLen) > 7;
      }
    } else if (historicalPeriods.length === 1) {
      periodDuration = historicalPeriods[0].duration;
    }

    const today = new Date();
    const lastStart = historicalPeriods.length > 0 ? historicalPeriods[0].start : new Date(today.getFullYear(), today.getMonth(), today.getDate() - 10);
    const nextPeriod = new Date(lastStart.getTime() + cycleLength * 86400000);
    
    const diffDays = Math.round((today - lastStart) / 86400000) + 1;
    const cycleDay = diffDays > 0 ? ((diffDays - 1) % cycleLength) + 1 : 1;
    
    const ovulation = new Date(lastStart.getTime() + (cycleLength - 14) * 86400000);
    const fertile = {
      start: new Date(ovulation.getTime() - 4 * 86400000).toISOString().split('T')[0],
      end: new Date(ovulation.getTime() + 1 * 86400000).toISOString().split('T')[0]
    };
    
    let activePhase = 'Menstrual';
    if (cycleDay <= periodDuration) activePhase = 'Menstrual';
    else if (cycleDay < (cycleLength - 14 - 3)) activePhase = 'Follicular';
    else if (cycleDay >= (cycleLength - 14 - 3) && cycleDay <= (cycleLength - 14 + 1)) activePhase = 'Ovulation';
    else if (cycleDay < (cycleLength - 4)) activePhase = 'Luteal';
    else activePhase = 'PMS';

    res.json({
      logs,
      historicalPeriods,
      analytics: {
        cycleLength,
        periodDuration,
        isIrregular,
        cycleDay,
        activePhase,
        lastPeriodStart: lastStart.toISOString().split('T')[0],
        nextPeriodDate: nextPeriod.toISOString().split('T')[0],
        ovulationDate: ovulation.toISOString().split('T')[0],
        fertileWindow: fertile
      }
    });
  });

  // Direct Predictions Endpoint
  router.post('/predict', (req, res) => {
    const { lastStart, cycleLength = 28 } = req.body;
    if (!lastStart) return res.status(400).json({ error: 'lastStart required' });
    
    const last = new Date(lastStart);
    const next = new Date(last.getTime() + cycleLength * 86400000);
    const fertile = {
      start: new Date(last.getTime() + (cycleLength - 18) * 86400000).toISOString().split('T')[0],
      end: new Date(last.getTime() + (cycleLength - 13) * 86400000).toISOString().split('T')[0]
    };
    const ovulation = new Date(last.getTime() + (cycleLength - 14) * 86400000).toISOString().split('T')[0];
    
    res.json({
      nextPeriod: next.toISOString().split('T')[0],
      fertileWindow: fertile,
      ovulation,
      cycleLength
    });
  });

  return router;
};
