const express = require('express');
const { saveToDb } = require('../config/db');

// AI resource predictor based on dynamic demography
const predictResources = (village) => {
  const { adolescentGirls, totalWomen, hygiene, health, resources } = village;
  const monthlyPads = Math.ceil(adolescentGirls * 1.2) || 10;
  const shortage = Math.max(0, resources.padsNeeded - resources.padsDistributed);
  const campaignUrgency = village.awareness.score < 50 ? 'urgent' : village.awareness.score < 70 ? 'recommended' : 'optional';
  const ironTablets = Math.ceil(totalWomen * 0.3) || 15;
  const nutritionKits = Math.ceil(adolescentGirls * 0.4) || 5;

  const alerts = [];
  if (shortage > 0) alerts.push(`⚠️ Pad shortage: ${shortage} units needed immediately`);
  if (hygiene.score < 50) alerts.push(`🚨 Critical hygiene score — infrastructure support required`);
  if (health.highRiskCases > 5) alerts.push(`🔴 ${health.highRiskCases} high-risk health cases need urgent medical attention`);
  if (village.awareness.campaignsThisYear === 0) alerts.push(`📢 No awareness campaigns conducted this year`);
  if (!hygiene.waterAvailable) alerts.push(`💧 No clean water access — menstrual hygiene severely impacted`);

  return {
    monthlyPads,
    padShortage: shortage,
    ironTablets,
    nutritionKits,
    campaignUrgency,
    estimatedBudget: shortage * 12 + ironTablets * 3 + nutritionKits * 80,
    alerts,
    message: shortage > 50
      ? `This village requires ${monthlyPads} sanitary kits next month and immediate hygiene infrastructure support.`
      : `Regular supply of ${monthlyPads} kits per month should be maintained.`,
  };
};

module.exports = (store) => {
  const router = express.Router();

  // Helper to compile villages dynamically from store.users
  const getVillages = () => {
    const villagesMap = {};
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
          post: u.post || '',
          landmark: u.landmark || '',
          pinCode: u.pinCode || '',
          population: 0,
          totalWomen: 0,
          childGirls: 0,
          teenageGirls: 0,
          adultWomen: 0,
          middleAgedWomen: 0,
          grandmothers: 0,
          adolescentGirls: 0,
          schoolGoingGirls: 0,
          healthWorker: 'Savita Devi', // Default community ASHA worker
          workerPhone: '+91 9876543200',
          hygiene: { score: 75, waterAvailable: true, padsAvailable: true, toiletCoverage: 65, handwashingStations: 3 },
          awareness: { score: 68, lastCampaign: '2025-04-20', campaignsThisYear: 3, womenTrained: 45 },
          health: { menstrualIssuesReported: 0, infectionsReported: 0, highRiskCases: 0, doctorVisits: 5 },
          resources: { padsDistributed: 0, padsNeeded: 0, ironTablets: 0, nutritionKits: 0 },
          risk: 'low',
          complaints: 0,
          lastUpdated: new Date().toISOString()
        };
      }

      const vg = villagesMap[vKey];
      vg.population++;
      vg.totalWomen++;

      // Age category counters
      const age = parseInt(u.age) || 15;
      if (age <= 12) {
        vg.childGirls++;
      } else if (age <= 19) {
        vg.teenageGirls++;
        vg.adolescentGirls++;
        if (u.school) vg.schoolGoingGirls++;
      } else if (age <= 40) {
        vg.adultWomen++;
      } else if (age <= 60) {
        vg.middleAgedWomen++;
      } else {
        vg.grandmothers++;
      }
    });

    // Merge hygiene complaints dynamically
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
          vg.hygiene.score = Math.max(45, vg.hygiene.score - 8);
        }
        if (h.waterAvailable === false) vg.hygiene.waterAvailable = false;
        if (h.padsAvailable === false) vg.hygiene.padsAvailable = false;
      }
    });

    // Merge nutrition risk alerts dynamically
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

    // Calculate resources and final risk level
    Object.values(villagesMap).forEach(vg => {
      vg.resources.padsNeeded = Math.ceil(vg.adolescentGirls * 1.5) || 10;
      vg.resources.padsDistributed = Math.max(0, vg.resources.padsNeeded - vg.complaints);
      vg.resources.ironTablets = vg.totalWomen * 10;
      vg.resources.nutritionKits = vg.adolescentGirls * 2;

      const totalIssues = vg.health.highRiskCases + vg.complaints;
      if (totalIssues > 4 || vg.hygiene.score < 45) {
        vg.risk = 'critical';
      } else if (totalIssues > 2 || vg.hygiene.score < 60) {
        vg.risk = 'high';
      } else if (totalIssues > 0 || vg.hygiene.score < 72) {
        vg.risk = 'medium';
      } else {
        vg.risk = 'low';
      }
    });

    return Object.values(villagesMap);
  };

  // 1. GET all villages (with query filters)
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

  // 2. GET Dynamic Aggregate Analytics
  router.get('/analytics', (req, res) => {
    try {
      const villages = getVillages();
      if (villages.length === 0) {
        return res.json({
          summary: { totalVillages: 0, totalWomen: 0, totalAdolescent: 0, totalSchool: 0, avgHygiene: 0, avgAwareness: 0, totalHighRisk: 0, totalPadShortage: 0 },
          riskDistribution: { critical: 0, high: 0, medium: 0, low: 0 },
          districtBreakdown: {},
          talukBreakdown: {},
          stateBreakdown: {},
          categoryDistribution: { childGirls: 0, teenageGirls: 0, adultWomen: 0, middleAgedWomen: 0, grandmothers: 0 },
          criticalVillages: [],
          monthlyTrend: []
        });
      }

      const totalWomen = villages.reduce((a, v) => a + v.totalWomen, 0);
      const totalAdolescent = villages.reduce((a, v) => a + v.adolescentGirls, 0);
      const totalSchool = villages.reduce((a, v) => a + v.schoolGoingGirls, 0);
      const avgHygiene = Math.round(villages.reduce((a, v) => a + v.hygiene.score, 0) / villages.length);
      const avgAwareness = Math.round(villages.reduce((a, v) => a + v.awareness.score, 0) / villages.length);
      const totalHighRisk = villages.reduce((a, v) => a + v.health.highRiskCases, 0);
      const totalPadShortage = villages.reduce((a, v) => a + Math.max(0, v.resources.padsNeeded - v.resources.padsDistributed), 0);
      const criticalVillages = villages.filter(v => v.risk === 'critical' || v.risk === 'high');

      // Age category aggregates
      const categoryDistribution = {
        childGirls: villages.reduce((a, v) => a + v.childGirls, 0),
        teenageGirls: villages.reduce((a, v) => a + v.teenageGirls, 0),
        adultWomen: villages.reduce((a, v) => a + v.adultWomen, 0),
        middleAgedWomen: villages.reduce((a, v) => a + v.middleAgedWomen, 0),
        grandmothers: villages.reduce((a, v) => a + v.grandmothers, 0),
      };

      // Groupings
      const stateBreakdown = {};
      const districtBreakdown = {};
      const talukBreakdown = {};

      store.users.forEach(u => {
        // State
        if (u.state) {
          const s = u.state.trim();
          if (!stateBreakdown[s]) stateBreakdown[s] = { name: s, count: 0, childGirls: 0, teenageGirls: 0, adultWomen: 0, middleAgedWomen: 0, grandmothers: 0 };
          stateBreakdown[s].count++;
          incrementGroupCategory(stateBreakdown[s], u.age);
        }
        // District
        if (u.district) {
          const d = u.district.trim();
          if (!districtBreakdown[d]) districtBreakdown[d] = { name: d, count: 0, childGirls: 0, teenageGirls: 0, adultWomen: 0, middleAgedWomen: 0, grandmothers: 0 };
          districtBreakdown[d].count++;
          incrementGroupCategory(districtBreakdown[d], u.age);
        }
        // Taluk
        if (u.taluk) {
          const t = u.taluk.trim();
          if (!talukBreakdown[t]) talukBreakdown[t] = { name: t, count: 0, childGirls: 0, teenageGirls: 0, adultWomen: 0, middleAgedWomen: 0, grandmothers: 0 };
          talukBreakdown[t].count++;
          incrementGroupCategory(talukBreakdown[t], u.age);
        }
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
        riskDistribution,
        districtBreakdown,
        talukBreakdown,
        stateBreakdown,
        categoryDistribution,
        criticalVillages: criticalVillages.map(v => ({ id: v.id, name: v.name, district: v.district, risk: v.risk, hygiene: v.hygiene.score, highRiskCases: v.health.highRiskCases })),
        monthlyTrend
      });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  const incrementGroupCategory = (obj, age) => {
    const a = parseInt(age) || 15;
    if (a <= 12) obj.childGirls++;
    else if (a <= 19) obj.teenageGirls++;
    else if (a <= 40) obj.adultWomen++;
    else if (a <= 60) obj.middleAgedWomen++;
    else obj.grandmothers++;
  };

  // 3. GET single village
  router.get('/:id', (req, res) => {
    const village = getVillages().find(v => v.id === req.params.id);
    if (!village) return res.status(404).json({ error: 'Village not found' });
    res.json({ ...village, prediction: predictResources(village) });
  });

  // 4. POST register new village manually
  router.post('/', async (req, res) => {
    try {
      const { name, district, taluk, state, population = 1, totalWomen = 1, adolescentGirls = 0, schoolGoingGirls = 0 } = req.body;
      if (!name || !district) return res.status(400).json({ error: 'Village name and district are required.' });

      // We add a mock profile user to store.users for this village so it dynamically creates the village!
      const userSeed = {
        id: `u_seed_${Date.now()}`,
        name: `${name} General Citizen`,
        email: `${name.toLowerCase().replace(/\s+/g, '')}_seed@sakhi.in`,
        password: 'seederpassword',
        village: name,
        taluk: taluk || 'Hubli',
        district,
        state: state || 'Karnataka',
        age: 22,
        category: 'Adult Woman',
        role: 'user',
        createdAt: new Date().toISOString()
      };
      
      if (!store.users) store.users = [];
      store.users.push(userSeed);
      // Persist the seeder user to MongoDB
      await saveToDb('users', userSeed);

      // Add a couple of adolescent girls if requested
      for (let i = 0; i < parseInt(adolescentGirls); i++) {
        const girlSeed = {
          id: `u_seed_g_${Date.now()}_${i}`,
          name: `${name} Teenage Girl ${i + 1}`,
          email: `${name.toLowerCase().replace(/\s+/g, '')}_teen${i}@sakhi.in`,
          password: 'seederpassword',
          village: name,
          taluk: taluk || 'Hubli',
          district,
          state: state || 'Karnataka',
          age: 15,
          category: 'Teenage Girl',
          school: schoolGoingGirls > i ? 'Government School' : '',
          role: 'student',
          createdAt: new Date().toISOString()
        };
        store.users.push(girlSeed);
        await saveToDb('users', girlSeed);
      }

      const villages = getVillages();
      const village = villages.find(v => v.name.toLowerCase() === name.trim().toLowerCase());
      res.status(201).json({ village, prediction: predictResources(village), message: 'Village registered dynamically' });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // 5. POST AI prediction
  router.post('/:id/predict', (req, res) => {
    const village = getVillages().find(v => v.id === req.params.id);
    if (!village) return res.status(404).json({ error: 'Village not found' });
    res.json(predictResources(village));
  });

  // 6. POST Bulk Prediction
  router.post('/bulk/predict', (req, res) => {
    const villages = getVillages();
    const predictions = villages.map(v => ({ id: v.id, name: v.name, district: v.district, risk: v.risk, prediction: predictResources(v) }));
    predictions.sort((a, b) => b.prediction.padShortage - a.prediction.padShortage);
    res.json({ predictions, totalBudgetNeeded: predictions.reduce((a, p) => a + (p.prediction.estimatedBudget || 0), 0) });
  });

  // 7. POST health worker drive submit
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

  // 8. GET health worker reports
  router.get('/:id/reports', (req, res) => {
    const reports = (store.villageReports || []).filter(r => r.villageId === req.params.id);
    res.json(reports);
  });

  // 9. USSD data collect
  router.post('/ussd/collect', (req, res) => {
    const { sessionId, villageId, dataType, value, workerPhone } = req.body;
    if (!store.ussdCollections) store.ussdCollections = [];
    store.ussdCollections.push({ sessionId, villageId, dataType, value, workerPhone, timestamp: new Date().toISOString() });
    res.json({ message: 'Data collected via USSD', sessionId });
  });

  return router;
};
