const express = require('express');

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
  router.post('/log', (req, res) => {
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
      log.aiPrediction = runRiskAnalysis(log);

      store.nutritionLogs.push(log);
      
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
      const pred = runRiskAnalysis(req.body);
      res.json(pred);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  return router;
};

// ─── Rule-Based Clinical Nutrition Risk Assessment ─────────────
function runRiskAnalysis(log) {
  const age = Number(log.userAge || log.age || 20);
  const meals = log.meals || [];
  const water = Number(log.waterIntake || 0);
  const junkFreq = log.junkFoodFrequency || 'rarely';
  const ironRich = Boolean(log.ironRichFoods);
  const symptoms = log.symptoms || [];
  const conditions = log.healthConditions || [];

  let anemiaScore = 0;
  let malnutScore = 0;
  const recommendations = [];
  const symptomsList = symptoms.map(s => s.toLowerCase());
  const conditionsList = conditions.map(c => c.toLowerCase());

  // --- ANEMIA RISK CALCULATION ---
  // Iron-rich food intake represents a massive buffer
  if (!ironRich) {
    anemiaScore += 25; // No direct iron-rich foods
  }

  // Symptoms indicating anemia: fatigue, dizziness, pale skin, cold hands, shortness of breath, weakness
  if (symptomsList.includes('fatigue') || symptomsList.includes('weakness')) anemiaScore += 25;
  if (symptomsList.includes('dizziness') || symptomsList.includes('headache')) anemiaScore += 15;
  if (symptomsList.includes('pale skin') || symptomsList.includes('yellow skin')) anemiaScore += 20;
  if (symptomsList.includes('breathlessness') || symptomsList.includes('shortness of breath')) anemiaScore += 15;
  
  // High risk during reproductive age
  if (age >= 10 && age <= 19) {
    anemiaScore += 10; // Rapid teenage growth + cycles
  } else if (age >= 20 && age <= 40) {
    anemiaScore += 5;
  }

  // Health conditions
  if (conditionsList.includes('heavy bleeding') || conditionsList.includes('menorrhagia')) {
    anemiaScore += 30;
    recommendations.push('🔴 You experience heavy menstrual bleeding. This raises your iron loss tremendously. Please consult the nearest primary health center for an Iron-Folic Acid (IFA) checkup.');
  }
  if (conditionsList.includes('pregnancy')) {
    anemiaScore += 20;
    recommendations.push('🤰 Pregnancy doubles your iron requirement. Ensure daily consumption of double-dose IFA tablets as prescribed by your ASHA worker.');
  }

  // Dietary signs
  const mealStr = meals.join(' ').toLowerCase();
  const hasGreenLeafy = mealStr.includes('palak') || mealStr.includes('spinach') || mealStr.includes('methi') || mealStr.includes('green') || mealStr.includes('sabji') || mealStr.includes('vegetable');
  const hasBeetrootDates = mealStr.includes('beet') || mealStr.includes('date') || mealStr.includes('jaggery') || mealStr.includes('gud') || mealStr.includes('anar') || mealStr.includes('pomegranate');
  
  if (hasGreenLeafy || hasBeetrootDates) {
    anemiaScore -= 15; // Dietary protective factor
  }

  // Final Anemia Risk classification
  let anemiaRisk = 'Low';
  if (anemiaScore > 65) anemiaRisk = 'High';
  else if (anemiaScore > 35) anemiaRisk = 'Medium';


  // --- MALNUTRITION RISK CALCULATION ---
  // Water intake
  if (water < 5) {
    malnutScore += 20;
  } else if (water < 8) {
    malnutScore += 10;
  }

  // Junk food consumption
  if (junkFreq === 'daily') {
    malnutScore += 25;
  } else if (junkFreq === 'weekly') {
    malnutScore += 10;
  }

  // Diet quality evaluation
  let nutritiousItems = 0;
  if (mealStr.includes('milk') || mealStr.includes('curd') || mealStr.includes('dahi') || mealStr.includes('paneer') || mealStr.includes('egg') || mealStr.includes('anda')) nutritiousItems += 2;
  if (mealStr.includes('dal') || mealStr.includes('pulse') || mealStr.includes('chana') || mealStr.includes('sprout') || mealStr.includes('mung')) nutritiousItems += 2;
  if (mealStr.includes('roti') || mealStr.includes('ragi') || mealStr.includes('wheat') || mealStr.includes('jowar') || mealStr.includes('rice')) nutritiousItems += 1;
  if (mealStr.includes('sabji') || mealStr.includes('vegetable') || mealStr.includes('fruit') || mealStr.includes('apple') || mealStr.includes('banana')) nutritiousItems += 2;

  if (nutritiousItems < 3) {
    malnutScore += 30; // Very basic carbohydrate-only diet (e.g. only plain rice or roti with salt/pickle)
  } else if (nutritiousItems < 5) {
    malnutScore += 15;
  }

  // Symptoms indicating malnutrition: weight loss, stunted growth, muscle wasting, constant fatigue
  if (symptomsList.includes('weight loss') || symptomsList.includes('underweight')) malnutScore += 30;
  if (symptomsList.includes('stunted growth') || symptomsList.includes('short height')) malnutScore += 20;
  if (symptomsList.includes('hair loss') || symptomsList.includes('brittle nails')) malnutScore += 10;

  // Final Malnutrition Risk classification
  let malnutritionRisk = 'Low';
  if (malnutScore > 60) malnutritionRisk = 'High';
  else if (malnutScore > 30) malnutritionRisk = 'Medium';


  // --- DYNAMIC FOOD RECOMMENDATIONS ---
  if (anemiaRisk === 'High' || anemiaRisk === 'Medium') {
    recommendations.push('🥬 Increase iron intake: Include dark green leafy vegetables (Palak, Methi, Moringa leaves), beetroots, and dates in your daily diet.');
    recommendations.push('🍋 Vital Tip: Squeeze a fresh lemon over your food. Vitamin C increases iron absorption from plant sources up to 300%!');
  }
  
  if (malnutritionRisk === 'High' || malnutritionRisk === 'Medium') {
    recommendations.push('🌾 Enhance energy & protein: Incorporate Ragi (Finger Millet) which is rich in calcium and iron, and eat spouted pulses (mung/chana) daily.');
    recommendations.push('🥛 Diversify dairy & egg: Drink a warm glass of milk or eat one boiled egg daily to acquire essential amino acids and calcium.');
  }

  if (water < 8) {
    recommendations.push(`💧 Increase water intake: You are currently drinking ${water} glasses. Try to reach at least 8 to 10 glasses (2-2.5 Liters) daily to support healthy metabolism and period flow.`);
  }

  if (junkFreq === 'daily' || junkFreq === 'weekly') {
    recommendations.push('🚫 Limit processed snacks: Deep-fried rural snacks (like samosas, pakoras, local candies) trigger high glycemic load and reduce appetite for highly nutritious home-cooked meals.');
  }

  if (recommendations.length === 0) {
    recommendations.push('✅ Excellent work! Your diet is balanced and your symptom profile is highly healthy. Maintain this routine, stay active, and drink plenty of water.');
  }

  return {
    anemiaScore,
    anemiaRisk,
    malnutritionScore: malnutScore,
    malnutritionRisk,
    needsUrgentSupport: anemiaRisk === 'High' || malnutritionRisk === 'High',
    recommendations
  };
}
