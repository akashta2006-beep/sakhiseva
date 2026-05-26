const express = require('express');

// ─── Seed village data ────────────────────────────────────────
const seedVillages = [
  {
    id: 'v001', name: 'Ramapura', district: 'Dharwad', taluk: 'Hubli', state: 'Karnataka',
    population: 3200, totalWomen: 850, adolescentGirls: 240, schoolGoingGirls: 180,
    healthWorker: 'Savita Devi', workerPhone: '+91 9876543200',
    hygiene: { score: 62, waterAvailable: false, padsAvailable: false, toiletCoverage: 45, handwashingStations: 2 },
    awareness: { score: 48, lastCampaign: '2025-03-10', campaignsThisYear: 2, womenTrained: 120 },
    health: { menstrualIssuesReported: 28, infectionsReported: 6, highRiskCases: 4, doctorVisits: 15 },
    resources: { padsDistributed: 180, padsNeeded: 240, ironTablets: 150, nutritionKits: 60 },
    risk: 'high', lastUpdated: '2025-05-15T09:00:00Z', complaints: 8,
  },
  {
    id: 'v002', name: 'Kodigehalli', district: 'Gadag', taluk: 'Gadag', state: 'Karnataka',
    population: 2100, totalWomen: 560, adolescentGirls: 165, schoolGoingGirls: 130,
    healthWorker: 'Rekha Patil', workerPhone: '+91 9876543201',
    hygiene: { score: 41, waterAvailable: false, padsAvailable: false, toiletCoverage: 30, handwashingStations: 1 },
    awareness: { score: 32, lastCampaign: '2025-01-20', campaignsThisYear: 1, womenTrained: 45 },
    health: { menstrualIssuesReported: 42, infectionsReported: 11, highRiskCases: 7, doctorVisits: 8 },
    resources: { padsDistributed: 90, padsNeeded: 165, ironTablets: 80, nutritionKits: 30 },
    risk: 'high', lastUpdated: '2025-05-10T10:00:00Z', complaints: 12,
  },
  {
    id: 'v003', name: 'Shirol', district: 'Davangere', taluk: 'Davangere', state: 'Karnataka',
    population: 4800, totalWomen: 1280, adolescentGirls: 380, schoolGoingGirls: 310,
    healthWorker: 'Usha Bai', workerPhone: '+91 9876543202',
    hygiene: { score: 84, waterAvailable: true, padsAvailable: true, toiletCoverage: 78, handwashingStations: 6 },
    awareness: { score: 76, lastCampaign: '2025-04-28', campaignsThisYear: 5, womenTrained: 320 },
    health: { menstrualIssuesReported: 8, infectionsReported: 2, highRiskCases: 1, doctorVisits: 42 },
    resources: { padsDistributed: 380, padsNeeded: 380, ironTablets: 290, nutritionKits: 140 },
    risk: 'low', lastUpdated: '2025-05-20T08:00:00Z', complaints: 1,
  },
  {
    id: 'v004', name: 'Kamalapura', district: 'Bellary', taluk: 'Bellary', state: 'Karnataka',
    population: 1800, totalWomen: 490, adolescentGirls: 140, schoolGoingGirls: 95,
    healthWorker: 'Lakshmi Reddy', workerPhone: '+91 9876543203',
    hygiene: { score: 35, waterAvailable: false, padsAvailable: false, toiletCoverage: 22, handwashingStations: 0 },
    awareness: { score: 25, lastCampaign: '2024-11-05', campaignsThisYear: 0, womenTrained: 20 },
    health: { menstrualIssuesReported: 58, infectionsReported: 14, highRiskCases: 11, doctorVisits: 5 },
    resources: { padsDistributed: 60, padsNeeded: 140, ironTablets: 40, nutritionKits: 10 },
    risk: 'critical', lastUpdated: '2025-04-30T07:00:00Z', complaints: 15,
  },
  {
    id: 'v005', name: 'Neeralagi', district: 'Bijapur', taluk: 'Bijapur', state: 'Karnataka',
    population: 2700, totalWomen: 720, adolescentGirls: 210, schoolGoingGirls: 168,
    healthWorker: 'Anjali Kulkarni', workerPhone: '+91 9876543204',
    hygiene: { score: 68, waterAvailable: true, padsAvailable: false, toiletCoverage: 60, handwashingStations: 3 },
    awareness: { score: 55, lastCampaign: '2025-04-01', campaignsThisYear: 3, womenTrained: 190 },
    health: { menstrualIssuesReported: 18, infectionsReported: 4, highRiskCases: 3, doctorVisits: 24 },
    resources: { padsDistributed: 150, padsNeeded: 210, ironTablets: 180, nutritionKits: 80 },
    risk: 'medium', lastUpdated: '2025-05-18T11:00:00Z', complaints: 4,
  },
  {
    id: 'v006', name: 'Hadagali', district: 'Vijayanagara', taluk: 'Hadagali', state: 'Karnataka',
    population: 3600, totalWomen: 950, adolescentGirls: 280, schoolGoingGirls: 230,
    healthWorker: 'Meena Naik', workerPhone: '+91 9876543205',
    hygiene: { score: 72, waterAvailable: true, padsAvailable: true, toiletCoverage: 65, handwashingStations: 4 },
    awareness: { score: 63, lastCampaign: '2025-04-15', campaignsThisYear: 4, womenTrained: 240 },
    health: { menstrualIssuesReported: 12, infectionsReported: 3, highRiskCases: 2, doctorVisits: 31 },
    resources: { padsDistributed: 260, padsNeeded: 280, ironTablets: 220, nutritionKits: 110 },
    risk: 'medium', lastUpdated: '2025-05-19T09:00:00Z', complaints: 3,
  },
];

// AI resource predictor
const predictResources = (village) => {
  const { adolescentGirls, totalWomen, hygiene, health, resources } = village;
  const monthlyPadsNeeded = Math.ceil(adolescentGirls * 1.2);
  const shortage = resources.padsNeeded - resources.padsDistributed;
  const campaignUrgency = village.awareness.score < 50 ? 'urgent' : village.awareness.score < 70 ? 'recommended' : 'optional';
  const ironTabletsNeeded = Math.ceil(totalWomen * 0.3);
  const nutritionKitsNeeded = Math.ceil(adolescentGirls * 0.4);

  const alerts = [];
  if (shortage > 0) alerts.push(`⚠️ Pad shortage: ${shortage} units needed immediately`);
  if (hygiene.score < 50) alerts.push(`🚨 Critical hygiene score — infrastructure support required`);
  if (health.highRiskCases > 5) alerts.push(`🔴 ${health.highRiskCases} high-risk health cases need urgent medical attention`);
  if (village.awareness.campaignsThisYear === 0) alerts.push(`📢 No awareness campaigns conducted this year`);
  if (!hygiene.waterAvailable) alerts.push(`💧 No clean water access — menstrual hygiene severely impacted`);

  return {
    monthlyPadsNeeded,
    padShortage: shortage,
    ironTabletsNeeded,
    nutritionKitsNeeded,
    campaignUrgency,
    estimatedBudget: shortage * 12 + ironTabletsNeeded * 3 + nutritionKitsNeeded * 80,
    alerts,
    recommendation: shortage > 50
      ? `This village requires ${monthlyPadsNeeded} sanitary kits next month and immediate hygiene infrastructure support.`
      : `Regular supply of ${monthlyPadsNeeded} kits per month should be maintained.`,
  };
};

module.exports = (store) => {
  const router = express.Router();

  // Merge seed data with any runtime additions
  const getVillages = () => {
    const villagesMap = {};

    // Group registered users by village name (case insensitive/trimmed)
    const usersList = store.users || [];
    usersList.forEach(u => {
      if (!u.village) return;
      const vName = u.village.trim();
      const vKey = vName.toLowerCase();

      if (!villagesMap[vKey]) {
        villagesMap[vKey] = {
          id: `v_${vKey.replace(/\s+/g, '')}`,
          name: vName,
          district: u.district || 'Dharwad',
          taluk: u.taluk || 'Hubli',
          state: u.state || 'Karnataka',
          population: 100, // base population estimate
          totalWomen: 0,
          adolescentGirls: 0,
          schoolGoingGirls: 0,
          healthWorker: 'Savita Devi', // seed fallback worker
          workerPhone: '+91 9876543200',
          hygiene: { score: 75, waterAvailable: true, padsAvailable: true, toiletCoverage: 60, handwashingStations: 3 },
          awareness: { score: 65, lastCampaign: '2025-04-20', campaignsThisYear: 3, womenTrained: 50 },
          health: { menstrualIssuesReported: 0, infectionsReported: 0, highRiskCases: 0, doctorVisits: 4 },
          resources: { padsDistributed: 0, padsNeeded: 0, ironTablets: 0, nutritionKits: 0 },
          risk: 'low',
          complaints: 0,
          lastUpdated: new Date().toISOString()
        };
      }

      const vg = villagesMap[vKey];
      vg.population += 10;
      
      // Filter by role or age
      if (u.role === 'student' || u.role === 'user') {
        vg.totalWomen++;
        const age = parseInt(u.age) || 16;
        if (age >= 10 && age <= 19) {
          vg.adolescentGirls++;
          if (u.school) vg.schoolGoingGirls++;
        }
      }
    });

    // Populate hygiene issues dynamically
    const hygieneReports = store.hygiene || [];
    hygieneReports.forEach(h => {
      if (!h.village) return;
      const vKey = h.village.trim().toLowerCase();
      const vg = villagesMap[vKey];
      if (vg) {
        vg.complaints++;
        if (h.urgency === 'high') {
          vg.hygiene.score = Math.max(30, vg.hygiene.score - 15);
        } else {
          vg.hygiene.score = Math.max(40, vg.hygiene.score - 8);
        }
        if (h.waterAvailable === false) vg.hygiene.waterAvailable = false;
        if (h.padsAvailable === false) vg.hygiene.padsAvailable = false;
      }
    });

    // Populate nutrition deficiencies dynamically from logs
    const nutritionLogs = store.nutritionLogs || [];
    nutritionLogs.forEach(log => {
      if (!log.village) return;
      const vKey = log.village.trim().toLowerCase();
      const vg = villagesMap[vKey];
      if (vg) {
        if (log.aiPrediction?.anemiaRisk === 'High') {
          vg.health.highRiskCases++;
          vg.health.menstrualIssuesReported++;
        }
        if (log.aiPrediction?.malnutritionRisk === 'High') {
          vg.health.infectionsReported++;
        }
      }
    });

    // Map risk levels based on hygiene scores and health issues
    Object.values(villagesMap).forEach(vg => {
      vg.resources.padsNeeded = Math.ceil(vg.adolescentGirls * 1.5) || 50;
      vg.resources.padsDistributed = Math.max(0, vg.resources.padsNeeded - vg.complaints);
      vg.resources.ironTablets = vg.totalWomen * 10;
      vg.resources.nutritionKits = vg.adolescentGirls * 2;
      
      const totalIssues = vg.health.highRiskCases + vg.complaints;
      if (totalIssues > 5 || vg.hygiene.score < 45) {
        vg.risk = 'critical';
      } else if (totalIssues > 2 || vg.hygiene.score < 60) {
        vg.risk = 'high';
      } else if (totalIssues > 0 || vg.hygiene.score < 75) {
        vg.risk = 'medium';
      } else {
        vg.risk = 'low';
      }
    });

    // Fallback if no users registered in villages at all
    const list = Object.values(villagesMap);
    if (list.length === 0) {
      return seedVillages;
    }
    return list;
  };

  // GET all villages with optional filters
  router.get('/', (req, res) => {
    const { district, risk, state, q } = req.query;
    let list = getVillages();
    if (district) list = list.filter(v => v.district.toLowerCase().includes(district.toLowerCase()));
    if (risk) list = list.filter(v => v.risk === risk);
    if (state) list = list.filter(v => v.state.toLowerCase().includes(state.toLowerCase()));
    if (q) {
      const query = q.toLowerCase();
      list = list.filter(v => v.name.toLowerCase().includes(query) || v.district.toLowerCase().includes(query));
    }
    res.json({ total: list.length, villages: list });
  });

  // GET aggregate analytics
  router.get('/analytics', (req, res) => {
    const villages = getVillages();
    const totalWomen = villages.reduce((a, v) => a + v.totalWomen, 0);
    const totalAdolescent = villages.reduce((a, v) => a + v.adolescentGirls, 0);
    const totalSchool = villages.reduce((a, v) => a + v.schoolGoingGirls, 0);
    const avgHygiene = Math.round(villages.reduce((a, v) => a + v.hygiene.score, 0) / villages.length);
    const avgAwareness = Math.round(villages.reduce((a, v) => a + v.awareness.score, 0) / villages.length);
    const totalHighRisk = villages.reduce((a, v) => a + v.health.highRiskCases, 0);
    const totalPadShortage = villages.reduce((a, v) => a + Math.max(0, v.resources.padsNeeded - v.resources.padsDistributed), 0);
    const criticalVillages = villages.filter(v => v.risk === 'critical' || v.risk === 'high');

    const districtBreakdown = {};
    villages.forEach(v => {
      if (!districtBreakdown[v.district]) districtBreakdown[v.district] = { women: 0, hygiene: 0, count: 0 };
      districtBreakdown[v.district].women += v.totalWomen;
      districtBreakdown[v.district].hygiene += v.hygiene.score;
      districtBreakdown[v.district].count++;
    });
    Object.keys(districtBreakdown).forEach(d => {
      districtBreakdown[d].avgHygiene = Math.round(districtBreakdown[d].hygiene / districtBreakdown[d].count);
    });

    const riskDistribution = {
      critical: villages.filter(v => v.risk === 'critical').length,
      high: villages.filter(v => v.risk === 'high').length,
      medium: villages.filter(v => v.risk === 'medium').length,
      low: villages.filter(v => v.risk === 'low').length,
    };

    const monthlyTrend = [
      { month: 'Jan', hygiene: 52, awareness: 38, issues: 24 },
      { month: 'Feb', hygiene: 55, awareness: 42, issues: 20 },
      { month: 'Mar', hygiene: 58, awareness: 47, issues: 18 },
      { month: 'Apr', hygiene: 61, awareness: 52, issues: 15 },
      { month: 'May', hygiene: avgHygiene, awareness: avgAwareness, issues: totalHighRisk },
    ];

    res.json({
      summary: { totalVillages: villages.length, totalWomen, totalAdolescent, totalSchool, avgHygiene, avgAwareness, totalHighRisk, totalPadShortage },
      riskDistribution, districtBreakdown, criticalVillages: criticalVillages.map(v => ({ id: v.id, name: v.name, district: v.district, risk: v.risk, hygiene: v.hygiene.score, highRiskCases: v.health.highRiskCases })),
      monthlyTrend,
    });
  });

  // GET single village
  router.get('/:id', (req, res) => {
    const village = getVillages().find(v => v.id === req.params.id);
    if (!village) return res.status(404).json({ error: 'Village not found' });
    res.json({ ...village, prediction: predictResources(village) });
  });

  // POST register new village
  router.post('/', (req, res) => {
    try {
      if (!store.villages) store.villages = [];
      const village = {
        id: `v${Date.now()}`,
        ...req.body,
        risk: computeRisk(req.body),
        createdAt: new Date().toISOString(),
        lastUpdated: new Date().toISOString(),
      };
      store.villages.push(village);
      res.status(201).json({ village, prediction: predictResources(village), message: 'Village registered successfully' });
    } catch (err) { res.status(500).json({ error: err.message }); }
  });

  // PATCH update village data
  router.patch('/:id', (req, res) => {
    try {
      if (!store.villages) store.villages = [];
      const idx = store.villages.findIndex(v => v.id === req.params.id);
      const seedIdx = seedVillages.findIndex(v => v.id === req.params.id);
      if (idx === -1 && seedIdx === -1) return res.status(404).json({ error: 'Village not found' });
      if (idx !== -1) {
        store.villages[idx] = { ...store.villages[idx], ...req.body, lastUpdated: new Date().toISOString() };
        return res.json(store.villages[idx]);
      }
      // For seed data, push an override
      const override = { ...seedVillages[seedIdx], ...req.body, lastUpdated: new Date().toISOString() };
      store.villages.push(override);
      res.json(override);
    } catch (err) { res.status(500).json({ error: err.message }); }
  });

  // POST AI prediction for a village
  router.post('/:id/predict', (req, res) => {
    const village = getVillages().find(v => v.id === req.params.id);
    if (!village) return res.status(404).json({ error: 'Village not found' });
    res.json(predictResources(village));
  });

  // POST bulk prediction
  router.post('/bulk/predict', (req, res) => {
    const villages = getVillages();
    const predictions = villages.map(v => ({ id: v.id, name: v.name, district: v.district, risk: v.risk, prediction: predictResources(v) }));
    predictions.sort((a, b) => b.prediction.padShortage - a.prediction.padShortage);
    res.json({ predictions, totalBudgetNeeded: predictions.reduce((a, p) => a + (p.prediction.estimatedBudget || 0), 0) });
  });

  // POST health worker submit
  router.post('/:id/health-report', (req, res) => {
    try {
      const { workerName, reportType, data, notes } = req.body;
      const report = {
        id: Date.now().toString(),
        villageId: req.params.id,
        workerName, reportType, data, notes,
        submittedAt: new Date().toISOString(),
      };
      if (!store.villageReports) store.villageReports = [];
      store.villageReports.push(report);
      res.status(201).json({ report, message: 'Health report submitted successfully' });
    } catch (err) { res.status(500).json({ error: err.message }); }
  });

  // GET health worker reports
  router.get('/:id/reports', (req, res) => {
    const reports = (store.villageReports || []).filter(r => r.villageId === req.params.id);
    res.json(reports);
  });

  // USSD data collection endpoint
  router.post('/ussd/collect', (req, res) => {
    const { sessionId, villageId, dataType, value, workerPhone } = req.body;
    if (!store.ussdCollections) store.ussdCollections = [];
    store.ussdCollections.push({ sessionId, villageId, dataType, value, workerPhone, timestamp: new Date().toISOString() });
    res.json({ message: 'Data collected via USSD', sessionId });
  });

  return router;
};

function computeRisk({ hygiene, health, awareness }) {
  if (!hygiene || !health) return 'medium';
  const score = (hygiene.score || 50) * 0.4 + (awareness?.score || 50) * 0.3 + (100 - (health.highRiskCases || 0) * 5) * 0.3;
  if (score < 40) return 'critical';
  if (score < 55) return 'high';
  if (score < 72) return 'medium';
  return 'low';
}
