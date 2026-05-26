const express = require('express');
const { saveToDb } = require('../config/db');

// ─── Age-Based Nutrition Guidelines ───────────────────────────
const AGE_GUIDELINES = {
  adolescent: {
    title: 'Adolescent Girls (Ages 10–19)',
    description: 'A period of rapid growth, development, and onset of menstruation. Requires high iron, protein, and calcium to prevent anemia and build strong bones.',
    nutrients: [
      { name: 'Iron & Vitamin C', source: 'Spinach, green leafy vegetables, jaggery, beetroot, guava, citrus fruits (Vitamin C helps absorb iron).', importance: 'Critical for replacing iron lost during menstruation and preventing anemia.' },
      { name: 'Calcium & Vitamin D', source: 'Milk, curd, ragi (finger millet), sesame seeds, paneer, eggs.', importance: 'Essential for bone development and peak bone mass density.' },
      { name: 'Protein', source: 'Dal (lentils), chickpeas, beans, eggs, nuts, soy.', importance: 'Supports physical growth and muscle development.' }
    ],
    tips: [
      'Drink 8-10 glasses of water daily.',
      'Eat germinated/sprouted pulses for increased nutrient bio-availability.',
      'Avoid drinking tea or coffee immediately after meals (inhibits iron absorption).'
    ]
  },
  adult: {
    title: 'Adult Women (Ages 20–40)',
    description: 'Focused on maintaining peak energy, hormonal balance, reproductive health, and preparation for pregnancy/lactation.',
    nutrients: [
      { name: 'Folate/Folic Acid', source: 'Green vegetables, whole grains, lentils, oranges, papaya.', importance: 'Crucial for reproductive health and preventing birth defects during pregnancy.' },
      { name: 'Balanced Energy & Fiber', source: 'Brown rice, oats, whole wheat, millets, fresh vegetables.', importance: 'Sustains steady energy levels and keeps gut health active.' },
      { name: 'Healthy Fats', source: 'Groundnuts, flaxseeds, mustard oil, ghee in moderation.', importance: 'Supports hormone production and absorption of fat-soluble vitamins.' }
    ],
    tips: [
      'Focus on hydration and eat iron-rich foods particularly during period cycle.',
      'Incorporate seasonal fruits and vegetables to ensure diverse micronutrient intake.',
      'Limit highly processed sugars and deep-fried foods.'
    ]
  },
  older: {
    title: 'Older Women (Ages 40+)',
    description: 'Focused on bone preservation, heart health, ease of menopausal transition, and preventing chronic diseases.',
    nutrients: [
      { name: 'High Calcium & Magnesium', source: 'Ragi, almonds, drumstick leaves, dairy products, fenugreek seeds.', importance: 'Crucial for slowing bone density loss (osteoporosis prevention).' },
      { name: 'Antioxidants & Fiber', source: 'Amla (Indian gooseberry), berries, carrots, turmeric, garlic.', importance: 'Reduces inflammation, supports heart health, and boosts immunity.' },
      { name: 'Lean Protein', source: 'Sattu, roasted chana, double-toned milk, sprouts.', importance: 'Helps prevent age-related muscle loss (sarcopenia).' }
    ],
    tips: [
      'Limit salt intake to help manage blood pressure.',
      'Engage in light physical activity like walking to improve joint mobility and calcium retention.',
      'Drink warm water with lemon or amla in the morning to aid digestion.'
    ]
  }
};

// ─── Nutrition & Health Advice & Myth Busters ──────────────────
const NUTRITION_ADVICE = [
  {
    category: 'myth_buster',
    title: 'Myth: Eating sour foods during periods stops or spoils flow',
    fact: 'Eating citrus fruits, pickles, or tamarind has absolutely no effect on your menstrual flow. In fact, citrus fruits are rich in Vitamin C, which increases the absorption of iron from your meals, helping you fight fatigue and anemia!'
  },
  {
    category: 'myth_buster',
    title: 'Myth: Milk and eggs should be avoided during menstruation',
    fact: 'Milk and eggs are excellent sources of calcium and high-quality protein. Consuming them during your periods provides strength, helps reduce menstrual cramps (due to calcium), and supplies essential B-vitamins.'
  },
  {
    category: 'health_tip',
    title: 'Boost Iron Absorption with Lemon',
    fact: 'Non-heme iron (iron from plant sources like spinach and lentils) is hard for the body to absorb. Always squeeze half a lemon (Vitamin C) over your dal or vegetables to double your iron absorption!'
  },
  {
    category: 'health_tip',
    title: 'Ragi: The Indian Super-Grain for Bone Health',
    fact: 'Ragi contains 5 to 30 times more calcium than any other cereal. It is excellent for growing adolescent girls and post-menopausal women to maintain bone density.'
  },
  {
    category: 'health_tip',
    title: 'Stay Hydrated to Reduce Cramps',
    fact: 'Dehydration causes muscle constriction, which can worsen menstrual cramps. Drinking warm water or herbal teas (like ginger or fennel seed tea) helps relax uterine muscles.'
  }
];

module.exports = (store) => {
  const router = express.Router();

  // Initialize store arrays if missing
  store.nutritionLogs = store.nutritionLogs || [];

  // 1. Log daily food habit tracking
  router.post('/log', async (req, res) => {
    try {
      const {
        userId, userName, userAge, village, district,
        meals, waterIntake, junkFoodFrequency, ironRichFoods,
        symptoms, healthConditions
      } = req.body;

      if (!userId || !userAge || !meals) {
        return res.status(400).json({ error: 'User ID, age, and meals logged are required.' });
      }

      // Format meals if it is a list of strings
      const log = {
        id: `nut_${Date.now()}`,
        userId,
        userName: userName || 'Anonymous User',
        userAge: Number(userAge),
        village: village || 'Unknown Village',
        district: district || 'Unknown District',
        meals: Array.isArray(meals) ? meals : [meals],
        waterIntake: Number(waterIntake || 0), // in glasses/liters
        junkFoodFrequency: junkFoodFrequency || 'rarely', // 'daily', 'weekly', 'rarely'
        ironRichFoods: Boolean(ironRichFoods),
        symptoms: Array.isArray(symptoms) ? symptoms : [],
        healthConditions: Array.isArray(healthConditions) ? healthConditions : [],
        timestamp: new Date().toISOString()
      };

      // Perform AI risk analysis on the logged entry
      log.aiPrediction = runRiskAnalysis(log, store);

      store.nutritionLogs.push(log);
      await saveToDb('nutrition', log);
      
      // Update user dashboard summary if needed
      res.status(201).json({
        message: 'Daily health & nutrition logged successfully!',
        log,
        prediction: log.aiPrediction
      });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // 2. Fetch history for a user
  router.get('/history/:userId', (req, res) => {
    try {
      const logs = store.nutritionLogs.filter(l => l.userId === req.params.userId);
      res.json({ total: logs.length, logs: logs.reverse() });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // 3. GET age-based recommendations
  router.get('/recommendations/:ageGroup', (req, res) => {
    const ageGroup = req.params.ageGroup.toLowerCase();
    const guide = AGE_GUIDELINES[ageGroup];
    if (!guide) {
      return res.status(404).json({ error: 'Age group guideline not found. Valid: adolescent, adult, older' });
    }
    res.json(guide);
  });

  // 4. GET age-based recommendations overview
  router.get('/recommendations', (req, res) => {
    res.json(AGE_GUIDELINES);
  });

  // 5. GET nutrition tips and myth busters
  router.get('/tips', (req, res) => {
    res.json(NUTRITION_ADVICE);
  });

  // 6. GET village-level nutrition analytics (NGO/health-worker drive intelligence)
  router.get('/village-drives', (req, res) => {
    try {
      const logs = store.nutritionLogs || [];
      const villages = {};

      logs.forEach(log => {
        const vName = log.village;
        if (!villages[vName]) {
          villages[vName] = {
            name: vName,
            district: log.district,
            totalLogs: 0,
            highAnemiaCount: 0,
            highMalnutritionCount: 0,
            avgWaterIntake: 0,
            junkFoodConsumers: 0,
            noIronIntakeCount: 0,
            urgentSupportUsers: []
          };
        }

        const v = villages[vName];
        v.totalLogs++;
        v.avgWaterIntake += log.waterIntake;

        if (log.aiPrediction.anemiaRisk === 'High') v.highAnemiaCount++;
        if (log.aiPrediction.malnutritionRisk === 'High') v.highMalnutritionCount++;
        if (log.junkFoodFrequency === 'daily') v.junkFoodConsumers++;
        if (!log.ironRichFoods) v.noIronIntakeCount++;

        // Track high-risk individuals needing urgent support
        if (log.aiPrediction.anemiaRisk === 'High' || log.aiPrediction.malnutritionRisk === 'High') {
          v.urgentSupportUsers.push({
            userId: log.userId,
            userName: log.userName,
            age: log.userAge,
            anemiaRisk: log.aiPrediction.anemiaRisk,
            malnutritionRisk: log.aiPrediction.malnutritionRisk,
            timestamp: log.timestamp
          });
        }
      });

      // Calculate averages and drive scores
      const result = Object.values(villages).map(v => {
        v.avgWaterIntake = Number((v.avgWaterIntake / v.totalLogs).toFixed(1));
        
        // Drive Urgency Score (0 to 100)
        // High anemia, high malnutrition, low iron intake, high junk food intake elevate drive urgency
        const anemiaPercent = (v.highAnemiaCount / v.totalLogs) * 100;
        const malnutPercent = (v.highMalnutritionCount / v.totalLogs) * 100;
        const noIronPercent = (v.noIronIntakeCount / v.totalLogs) * 100;
        
        const urgencyScore = Math.min(100, Math.round(
          anemiaPercent * 0.4 +
          malnutPercent * 0.3 +
          noIronPercent * 0.2 +
          (v.junkFoodConsumers / v.totalLogs) * 10 * 10
        ));

        let status = 'Satisfactory';
        if (urgencyScore > 75) status = 'Urgent Nutrition Drive Needed';
        else if (urgencyScore > 40) status = 'Recommended awareness camp';

        return {
          ...v,
          urgencyScore,
          status,
          recommendedAction: urgencyScore > 75
            ? `⚠️ Send ASHA workers with Iron-Folic Acid (IFA) supplements and organic nutrition kits (Ragi, Dates, Jaggery) to ${v.name}.`
            : urgencyScore > 40
            ? `📢 Schedule a local village dietary awareness camp on iron-rich indigenous cooking.`
            : `✅ ${v.name} shows healthy dietary scores. Maintain regular support.`
        };
      });

      // Sort by urgency score descending
      result.sort((a, b) => b.urgencyScore - a.urgencyScore);

      res.json({
        totalVillagesAnalyzed: result.length,
        villages: result,
        needsDriveCount: result.filter(v => v.urgencyScore > 40).length
      });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // 7. GET specific AI Risk Prediction without saving log
  router.post('/predict-risk', (req, res) => {
    try {
      const pred = runRiskAnalysis(req.body, store);
      res.json(pred);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  return router;
};

// ─── Rule-Based Clinical Nutrition Risk Assessment ─────────────
function runRiskAnalysis(log, store) {
  const age = Number(log.userAge || log.age || 20);
  const meals = log.meals || [];
  const water = Number(log.waterIntake || 0);
  const junkFreq = log.junkFoodFrequency || 'rarely';
  const ironRich = Boolean(log.ironRichFoods);
  const symptoms = (log.symptoms || []).map(s => s.toLowerCase());
  const conditions = (log.healthConditions || []).map(c => c.toLowerCase());
  const userId = log.userId;

  let anemiaScore = 0;
  let malnutScore = 0;
  const recommendations = [];

  // --- ANEMIA RISK CALCULATION ---
  if (!ironRich) {
    anemiaScore += 25; 
  }

  if (symptoms.includes('fatigue') || symptoms.includes('weakness')) anemiaScore += 25;
  if (symptoms.includes('dizziness') || symptoms.includes('headache')) anemiaScore += 15;
  if (symptoms.includes('pale skin') || symptoms.includes('yellow skin')) anemiaScore += 20;
  if (symptoms.includes('breathlessness') || symptoms.includes('shortness of breath')) anemiaScore += 15;
  
  if (age >= 10 && age <= 19) {
    anemiaScore += 10;
  } else if (age >= 20 && age <= 40) {
    anemiaScore += 5;
  }

  if (conditions.includes('heavy bleeding') || conditions.includes('menorrhagia')) {
    anemiaScore += 30;
    recommendations.push('🔴 You experience heavy menstrual bleeding. This raises your iron loss tremendously. Please consult the nearest primary health center for an Iron-Folic Acid (IFA) checkup.');
  }
  if (conditions.includes('pregnancy')) {
    anemiaScore += 20;
    recommendations.push('🤰 Pregnancy doubles your iron requirement. Ensure daily consumption of double-dose IFA tablets as prescribed by your ASHA worker.');
  }

  const mealStr = meals.join(' ').toLowerCase();
  const hasGreenLeafy = mealStr.includes('palak') || mealStr.includes('spinach') || mealStr.includes('methi') || mealStr.includes('green') || mealStr.includes('sabji') || mealStr.includes('vegetable') || mealStr.includes('moringa') || mealStr.includes('shevga');
  const hasBeetrootDates = mealStr.includes('beet') || mealStr.includes('date') || mealStr.includes('jaggery') || mealStr.includes('gud') || mealStr.includes('anar') || mealStr.includes('pomegranate') || mealStr.includes('khajur');
  
  if (hasGreenLeafy || hasBeetrootDates) {
    anemiaScore -= 20;
  }

  let anemiaRisk = 'Low';
  if (anemiaScore > 65) anemiaRisk = 'High';
  else if (anemiaScore > 35) anemiaRisk = 'Medium';

  // --- MALNUTRITION RISK CALCULATION ---
  if (water < 5) {
    malnutScore += 25;
  } else if (water < 8) {
    malnutScore += 10;
  }

  if (junkFreq === 'daily') {
    malnutScore += 30;
  } else if (junkFreq === 'weekly') {
    malnutScore += 15;
  }

  let nutritiousItems = 0;
  if (mealStr.includes('milk') || mealStr.includes('curd') || mealStr.includes('dahi') || mealStr.includes('paneer') || mealStr.includes('egg') || mealStr.includes('anda')) nutritiousItems += 2;
  if (mealStr.includes('dal') || mealStr.includes('pulse') || mealStr.includes('chana') || mealStr.includes('sprout') || mealStr.includes('mung')) nutritiousItems += 2;
  if (mealStr.includes('roti') || mealStr.includes('ragi') || mealStr.includes('wheat') || mealStr.includes('jowar') || mealStr.includes('rice')) nutritiousItems += 1;
  if (mealStr.includes('sabji') || mealStr.includes('vegetable') || mealStr.includes('fruit') || mealStr.includes('apple') || mealStr.includes('banana')) nutritiousItems += 2;

  if (nutritiousItems < 3) {
    malnutScore += 30; 
  } else if (nutritiousItems < 5) {
    malnutScore += 15;
  }

  if (symptoms.includes('weight loss') || symptoms.includes('underweight')) malnutScore += 30;
  if (symptoms.includes('stunted growth') || symptoms.includes('short height')) malnutScore += 20;
  if (symptoms.includes('hair loss') || symptoms.includes('brittle nails')) malnutScore += 10;

  let malnutritionRisk = 'Low';
  if (malnutScore > 60) malnutritionRisk = 'High';
  else if (malnutScore > 30) malnutritionRisk = 'Medium';

  // --- DYNAMIC DIET GUIDE FOR MENSTRUAL CYCLE PHASES ---
  let phaseAdvice = '💡 Phase details not available. Please log your period in the Period Tracker to sync phase-specific nutrition advice!';
  let activePhase = 'unknown';
  
  if (store && store.periods && userId) {
    const userPeriods = store.periods.filter(p => p.userId === userId);
    if (userPeriods.length > 0) {
      // Find the last period start date
      const sortedPeriods = [...userPeriods].map(p => ({
        ...p,
        dateObj: new Date(p.startDate)
      })).sort((a, b) => b.dateObj - a.dateObj);
      
      const lastStart = sortedPeriods[0].dateObj;
      const today = new Date();
      const diffDays = Math.round((today - lastStart) / 86400000) + 1;
      
      let cycleLength = 28;
      const cycleDay = diffDays > 0 ? ((diffDays - 1) % cycleLength) + 1 : 1;
      
      if (cycleDay <= 5) {
        activePhase = 'Menstrual';
        phaseAdvice = '🩸 **Menstrual Phase (Before/During Period)**: Focus on blood replenishment and pain relief. Eat warm, easily digestible foods. Squeeze fresh lemon over iron-rich moringa leaves and sprouted chickpea. Drink ginger-infused warm water to relax uterine muscles. Avoid spicy or icy foods.';
      } else if (cycleDay <= 12) {
        activePhase = 'Follicular';
        phaseAdvice = '🌱 **Follicular Phase (After-Period Recovery)**: Your body needs replenishment. Focus on complex carbohydrates and clean protein to rebuild energy. Consume ragi porridge (finger millet), sprouted whole mung, curd, and seeds. Perfect time to focus on active yoga stretching!';
      } else if (cycleDay <= 16) {
        activePhase = 'Ovulatory';
        phaseAdvice = '✨ **Ovulatory Phase (Peak Energy)**: Metabolism is high. Opt for lighter, fiber-rich ingredients. Enjoy plenty of fresh fruits (guava, citrus, papaya), cooling buttermilk, and roasted groundnuts. Hydrate with at least 8-10 glasses of water.';
      } else if (cycleDay <= 28) {
        activePhase = 'Luteal';
        phaseAdvice = '🍂 **Luteal Phase (Before Next Period)**: Progesterone peaks, which may cause cravings or bloating. Avoid deep-fried village snacks (pakoras, samosas). Consume high-calcium ragi roti, leafy greens, and magnesium-rich roasted peanuts/jaggery. Keep salt intake low to prevent bloating.';
      }
    }
  }

  // --- PCOS/PCOD HEALTH CONDITIONS CORRELATION ---
  let pcosAdvice = '';
  const hasPCOS = conditions.includes('pcos') || conditions.includes('pcod') || symptoms.includes('irregular cycle') || symptoms.includes('weight gain');
  
  if (hasPCOS) {
    pcosAdvice = '⚠️ **PCOS/PCOD Dietary Guard**: Focus on maintaining insulin sensitivity and hormonal balance. Replace quick-glycemic white rice with fiber-packed Ragi (finger millet) or Jowar. Avoid all refined sugar, local sweets, and deep-fried snacks. Drink warm spearmint tea twice daily for androgen balance. Avoid tea/coffee immediately after meals to prevent iron absorption blocks.';
  }

  // --- DYNAMIC FOOD RECOMMENDATIONS (VILLAGE-FRIENDLY & AFFORDABLE) ---
  if (anemiaRisk === 'High' || anemiaRisk === 'Medium') {
    recommendations.push('🥬 **Iron Superfood**: Cook Moringa (drumstick) or Palak leaves as sabji. Moringa leaves contain 3x more iron than spinach and are easily grown in backyards!');
    recommendations.push('🍋 **Iron Booster Tip**: Always squeeze a fresh lemon over your dal/sabji. Vitamin C increases iron absorption from plant sources up to 300%!');
    recommendations.push('🍯 **Traditional Sweetner**: Substitute sugar with Organic Jaggery (Gud) and eat roasted black sesame seeds (til) daily to boost hemoglobin.');
  }
  
  if (malnutritionRisk === 'High' || malnutritionRisk === 'Medium') {
    recommendations.push('🌾 **Ragi (Finger Millet)**: Consume Ragi Mudde or Ragi Porridge. It is extremely rich in calcium, iron, and fiber, and keeps you full and energized.');
    recommendations.push('🌱 **Sprouted Chickpea/Mung**: Soak a cup of local mung or chana overnight. Sprouting increases its nutrient bio-availability and provides cheap, high-quality proteins.');
    recommendations.push('🥛 **Dairy & Egg**: Consume a cup of fresh curd (dahi) or one boiled egg daily to ensure a rich supply of amino acids for bone health.');
  }

  if (water < 8) {
    recommendations.push(`💧 **Hydration Target**: You logged ${water} glasses of water. Aim for at least 8 to 10 glasses (2.5L) of warm water boiled with cumin (jeera) or ginger to relieve muscle cramps.`);
  }

  if (junkFreq === 'daily' || junkFreq === 'weekly') {
    recommendations.push('🚫 **Limit Village Junk**: Avoid fried pakoras, samosas, and sugar candies from the village market. They create hormonal spikes, lead to bloating, and aggravate menstrual cramps.');
  }

  if (recommendations.length === 0) {
    recommendations.push('✅ Excellent job! Your diet is balanced, junk food consumption is minimal, and symptom scores are healthy. Continue this routine and stay active.');
  }

  return {
    anemiaScore,
    anemiaRisk,
    malnutritionScore: malnutScore,
    malnutritionRisk,
    needsUrgentSupport: anemiaRisk === 'High' || malnutritionRisk === 'High',
    activePhase,
    phaseAdvice,
    pcosAdvice,
    recommendations
  };
}
