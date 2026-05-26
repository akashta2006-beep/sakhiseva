const express = require('express');
const User = require('../models/User');
const ChatLog = require('../models/ChatLog');

// ─── Built-in AI Engine ────────────────────────────────────────
const knowledgeBase = {
  keywords: {
    period: ['period', 'menstrual', 'cycle', 'bleeding', 'flow', 'पीरियड', 'माहवारी', 'ಪಿರಿಯಡ್'],
    cramp: ['cramp', 'pain', 'ache', 'hurt', 'dysmenorrhea', 'दर्द', 'ನೋವು'],
    hygiene: ['hygiene', 'pad', 'cloth', 'clean', 'wash', 'स्वच्छ', 'ನೈರ್ಮಲ್ಯ'],
    nutrition: ['food', 'eat', 'diet', 'nutrition', 'iron', 'खाना', 'ಆಹಾರ'],
    myth: ['myth', 'false', 'wrong', 'taboo', 'मिथक', 'ಮಿಥ್'],
    irregular: ['irregular', 'late', 'miss', 'skip', 'delayed', 'अनियमित'],
    pcos: ['pcos', 'polycystic', 'pcod', 'ovary'],
    school: ['school', 'study', 'class', 'attend', 'स्कूल', 'ಶಾಲೆ'],
    exercise: ['exercise', 'yoga', 'walk', 'workout', 'gym', 'व्यायाम', 'ವ್ಯಾಯಾಮ'],
    sos: ['help', 'emergency', 'sos', 'danger', 'unsafe', 'मदद', 'ಸಹಾಯ'],
    mood: ['mood', 'sad', 'cry', 'angry', 'depressed', 'emotion', 'उदास', 'ಮನಸ್ಸು'],
    pregnancy: ['pregnant', 'pregnancy', 'गर्भ', 'ಗರ್ಭ'],
    anemia: ['anemia', 'blood lack', 'pale', 'low iron', 'weakness', 'fatigue', 'एनीमिया', 'ರಕ್ತಹೀನತೆ'],
    appGuide: ['app', 'navigate', 'run', 'use', 'how to use', 'tracker', 'sos system', 'nutrition tracker', 'government scheme', 'ऐप', 'ಆಪ್'],
  },
  responses: {
    period: `**Menstrual Health Guide** 🌸

Your period is a completely natural biological process. Here's what you need to know:

📅 **Normal Cycle**: 21–35 days (average 28)
🩸 **Period Duration**: 3–7 days
💊 **Common Symptoms**: Cramps, bloating, mood changes, fatigue

**During your period:**
✅ Stay hydrated (8+ glasses of water)
✅ Eat iron-rich foods (spinach, dal, jaggery)
✅ Light exercise can reduce cramps
✅ Change pads every 4-6 hours
✅ Rest when needed — you deserve it!

Remember: Your period shows your body is healthy and normal! 💪`,

    cramp: `**Managing Period Cramps** 💊

Cramps are caused by uterine contractions. Here are proven relief methods:

🔥 **Heat Therapy**: Warm compress on lower abdomen for 15-20 minutes
🚶 **Light Movement**: A gentle 10-minute walk releases endorphins
🍵 **Warm Drinks**: Ginger tea, chamomile tea, or warm water
🥗 **Anti-inflammatory Foods**: Ginger, turmeric, leafy greens
😴 **Rest Position**: Lie on your side with knees drawn up

**Pain Scale Guide:**
- 1-3: Normal, manageable at home
- 4-6: Try above remedies + ibuprofen if available
- 7-10: See a doctor immediately

⚕️ *Medical Note: Severe cramps may indicate endometriosis — please consult a doctor.*`,

    hygiene: `**Menstrual Hygiene Guide** 🧼

Proper hygiene prevents infections and keeps you healthy:

⏰ **Change Frequency**: Every 4-6 hours (even if flow is light)
🧼 **Washing**: Use clean water only for intimate area (no soap inside)
🗑️ **Disposal**: Wrap in paper → put in bin → NEVER flush
🙌 **Hands**: Wash before AND after changing

**At School:**
✅ Carry extra supplies in your bag
✅ Use school toilet before/after lunch
✅ Report issues using Sakhi Seva's Report feature

**Signs of Infection:** Unusual smell, burning, unusual discharge → See a doctor!`,

    nutrition: `**Period Nutrition Guide** 🥗

What to eat for a healthier cycle:

**✅ Eat MORE:**
🌿 Iron-rich: Spinach, methi, dal, rajma, jaggery, sesame seeds
🍊 Vitamin C: Amla, lemon, oranges (helps absorb iron)
🥛 Calcium: Milk, curd, ragi (reduces cramping)
🍌 Magnesium: Banana, dark chocolate, nuts (reduces PMS)
💧 Water: 8-10 glasses daily

**❌ Reduce:**
🧂 Salt (causes bloating)
☕ Tea/coffee immediately after meals (blocks iron)
🌶️ Very spicy food (can worsen cramps)

💡 **Tip:** Eat small, frequent meals during your period instead of large ones!`,

    myth: `**MYTH BUSTERS** 🔬 — Let science answer!

❌ **Myth**: Periods are impure/dirty
✅ **Fact**: Menstruation is a healthy biological process — just uterine lining shedding!

❌ **Myth**: Don't go to school during periods
✅ **Fact**: You absolutely can and SHOULD attend school. Education is your right!

❌ **Myth**: Don't exercise during periods
✅ **Fact**: Light exercise REDUCES cramps by releasing endorphins!

❌ **Myth**: Period blood is bad
✅ **Fact**: It's healthy blood + tissue. Nothing impure about it.

❌ **Myth**: Only girls with bad hygiene get infections
✅ **Fact**: Anyone can get infections. Good hygiene protects everyone.

Ask me to bust another myth! 💪`,

    irregular: `**Irregular Periods** — Understanding Your Cycle

Irregular periods are very common, especially in teenagers (first 2 years after puberty).

**Common Causes:**
😰 Stress and anxiety
📉 Sudden weight changes
🏃 Over-exercising
🍕 Poor nutrition
💊 Thyroid issues
🔬 PCOS (Polycystic Ovary Syndrome)

**What to do:**
📝 Track your cycle using Sakhi Seva's tracker
😴 Get 7-8 hours of sleep
🏃 Gentle daily exercise
🥗 Balanced diet
🧘 Stress management (yoga, breathing)

**See a Doctor if:**
→ No period for 3+ months
→ Periods more than 35 days apart
→ Very heavy or very light flow
→ Severe pain

⚕️ You are not alone — many girls experience this!`,

    pcos: `**Understanding PCOS** 🔬

PCOS (Polycystic Ovary Syndrome) affects ~1 in 10 women.

**Signs:**
• Irregular or absent periods
• Excess hair on face/body
• Acne and oily skin
• Weight gain (especially belly)
• Hair thinning
• Difficulty conceiving (later in life)

**Good News:** PCOS is very manageable!

**What Helps:**
✅ Healthy diet (less sugar, more fiber)
✅ Regular exercise (30 min/day)
✅ Maintain healthy weight
✅ Medical treatment (doctor prescribed)
✅ Stress management

**Important:** Only a doctor can diagnose PCOS through blood tests and ultrasound. Please visit a clinic if you suspect PCOS.`,

    school: `**Periods & School** 📚

You have every right to attend school during your period!

**Preparation Tips:**
🎒 Pack your bag: Extra pads/cloth, pain relief tablet, safety pin
🚽 Know your school's toilet location
👩‍🏫 Identify a supportive female teacher you trust
🧴 Keep wet wipes or tissue in your bag

**If You Feel Unwell at School:**
1. Tell a female teacher immediately
2. Use the school restroom to freshen up
3. Apply warm compress if cramps are bad
4. Rest for 10-15 minutes if needed
5. Return to class when comfortable

**Remember:** Missing school during periods can affect your education. With proper preparation, you CAN manage! 🌟

**Your School Has Issues?** Use our Report feature to flag water or pad shortages!`,

    exercise: `**Exercise During Periods** 🧘

Yes! Exercise is GOOD during periods (unless pain is severe).

**Best Exercises:**
🚶 Walking — 15-30 minutes, reduces cramps
🧘 Yoga — Specific poses for period relief:
  • Child's Pose (Balasana)
  • Cat-Cow stretch
  • Supine Twist
  • Butterfly pose
🏊 Swimming — Very effective for pain
💃 Light dancing — Boosts mood!

**Avoid:**
❌ Very intense workouts on heavy flow days
❌ Exercises that cause you pain

**How Exercise Helps:**
✅ Releases endorphins (natural pain killers)
✅ Improves blood circulation
✅ Reduces bloating
✅ Boosts mood and reduces anxiety`,

    sos: `🆘 **EMERGENCY RESOURCES**

If you are in danger or need immediate help:

📞 **National Women Helpline**: 181 (24/7, free)
📞 **Child Helpline**: 1098 (24/7, free)
📞 **Police Emergency**: 100
📞 **Ambulance**: 108

**Using Sakhi Seva SOS:**
1. Go to the SOS page
2. Press and hold the red button
3. Alert sent to your teacher and NGO!

**If someone is hurting you:**
→ Tell a trusted adult immediately
→ Call 181 — they will help and keep it confidential
→ You are NOT alone and it is NOT your fault

You are valued and protected. Help is always available. 💕`,

    mood: `**Period & Mood Changes** 💆

Mood swings during periods are caused by hormonal changes — completely normal!

**Why it happens:**
Estrogen and progesterone fluctuations affect serotonin (the "happy chemical").

**What helps:**
😊 **Talk** — Share how you feel with someone you trust
📓 **Journal** — Write your feelings down
🎵 **Music** — Listen to uplifting songs
🍫 **Dark chocolate** — Boosts serotonin naturally!
🌿 **Herbal teas** — Chamomile, lemon grass
😴 **Sleep** — 8+ hours is crucial
🌬️ **Deep breathing** — 4-7-8 technique

**Serious signs — see a doctor:**
→ Severe depression that doesn't improve
→ Thoughts of harming yourself
→ Panic attacks

You are loved. Your feelings are valid. 💕`,

    anemia: `**Understanding Anemia & Iron Deficiencies** 🩸
Anemia is extremely common among adolescent girls and rural women, usually caused by a lack of iron.

**Key Symptoms:**
- Feeling constantly tired or weak (Fatigue)
- Pale skin, cold hands and feet
- Dizziness, headaches, or breathlessness

**How to Prevent & Manage Anemia:**
✓ **Eat iron-rich foods**: Green leafy vegetables (Palak, Methi, Moringa), beans, lentils, ragi, and jaggery.
✓ **Squeeze fresh lemon**: Vitamin C helps the body absorb iron from plant-based foods.
✓ **Take IFA Tablets**: Adolescent girls qualify for free weekly Iron-Folic Acid tablets via local ASHA workers/PHCs.

*⚕️ Consultation Note: If you experience severe weakness or fainting, please visit the nearest primary health center (PHC) for a blood test.*`,

    appGuide: `**Sakhi Seva App Navigation Assistant** 🌸
I can guide you through every feature inside the Sakhi Seva application!

- 📅 **Period Tracker**: Tap the 'Tracker' menu. Add your start date on the calendar, record your pain scale, and mood. The app will predict your next period and fertile cycle day automatically.
- 🥗 **Nutrition Tracker**: Go to the 'Nutrition' screen under 'More'. Log your daily meals, drag the visual droplets to track water intake, and get instant AI risk predictions for Anemia and Malnutrition!
- 🏛️ **Government Schemes**: Tap 'Schemes' in the nav bar. Enter your age inside the smart wizard to find free pad distribution programs (RKSK) and girl child welfare support!
- 🆘 **SOS Emergency Alert**: Tap 'SOS' in the bottom menu. You can add your emergency contacts (Name, Relationship, Number) and press and hold the big red SOS Help button to send instant alert messages to your teachers and NGOs.`,

    default: `**Hello! I'm Sakhi AI, your supportive menstrual healthcare assistant.** 🌸

I'm here to answer your questions and guide you safely through:
📅 Period tracking and cycle predictions
🩹 Managing cramps and menstrual discomfort  
🥗 Nutrition advice, iron levels, & anemia prevention
🧼 Hygiene guidelines & clean pad practices
🔬 Scientific myth busting
🏛️ Welfare schemes eligibility matching
📱 App navigation support (SOS, Nutrition, Tracker, Schemes)

**Try asking me:**
• "How do I reduce period cramps?"
• "What is the best food to prevent anemia?"
• "How do I register emergency contacts for SOS?"
• "Is it safe to exercise during my period?"

This is a completely safe, anonymous space. Ask anything! 💬`,
  },
};

const getAIResponse = (message, language = 'en') => {
  const m = message.toLowerCase();

  // Allowed categories list
  const allowedCategories = ['period', 'cramp', 'hygiene', 'nutrition', 'myth', 'irregular', 'pcos', 'school', 'exercise', 'sos', 'mood', 'pregnancy', 'anemia', 'appGuide'];

  for (const category of allowedCategories) {
    if (knowledgeBase.keywords[category]?.some(k => m.includes(k))) {
      return knowledgeBase.responses[category] || knowledgeBase.responses.default;
    }
  }

  // Refuse unrelated topics to keep it strictly limited
  const isGreeting = m.includes('hello') || m.includes('hi') || m.includes('hey') || m.includes('namaste');
  if (!isGreeting) {
    return `🌸 **Sakhi AI Assist**
I am Sakhi AI, a safe and supportive menstrual healthcare assistant. 

To ensure your safety and provide the best clinical care, I can only discuss:
- Menstrual health, cramps & irregular periods
- Hygiene practices & clean pads
- Nutrition, hydration, and anemia prevention
- Mood changes & wellness
- Government schemes & welfare
- App navigation support

Please ask a question related to these topics or check the guide!`;
  }

  return knowledgeBase.responses.default;
};

// ─── Try Ollama if available ───────────────────────────────────
const tryOllama = async (message, language) => {
  try {
    const http = require('http');
    return await new Promise((resolve, reject) => {
      const systemPrompt = `You are Sakhi AI, a safe and supportive menstrual healthcare assistant designed for rural women and adolescent girls.

Your job is to:
- Answer women health and menstruation-related questions
- Give simple and safe health guidance
- Suggest hygiene practices
- Provide nutrition advice
- Bust myths scientifically
- Help users navigate the Sakhi Seva app
- Recommend consulting a doctor for serious symptoms

Topics allowed:
- Menstrual pain
- Irregular periods
- Hygiene
- Nutrition
- Mood changes
- Anemia
- Water intake
- Government schemes
- App guidance

Avoid:
- Dangerous medical advice
- Unrelated topics
- Harmful recommendations

Always answer in a supportive and simple way in ${language === 'hi' ? 'Hindi' : language === 'kn' ? 'Kannada' : 'English'}.`;

      const body = JSON.stringify({
        model: 'qwen3:4b',
        prompt: `System: ${systemPrompt}\n\nUser: ${message}\n\nSakhi AI:`,
        stream: false
      });
      const req = http.request({ hostname: 'localhost', port: 11434, path: '/api/generate', method: 'POST', headers: { 'Content-Type': 'application/json' }, timeout: 8000 }, (res) => {
        let data = '';
        res.on('data', chunk => data += chunk);
        res.on('end', () => {
          try { resolve(JSON.parse(data).response); }
          catch { reject(new Error('Parse error')); }
        });
      });
      req.on('error', reject);
      req.on('timeout', () => reject(new Error('Timeout')));
      req.write(body);
      req.end();
    });
  } catch {
    return null;
  }
};

// ─── Try Gemini AI ──────────────────────────────────────────────
const askGemini = async (message, language = 'en') => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  const langNames = {
    en: 'English',
    hi: 'Hindi',
    kn: 'Kannada',
    te: 'Telugu',
    ta: 'Tamil',
    ml: 'Malayalam',
    mr: 'Marathi'
  };
  const langName = langNames[language] || 'English';

  const systemPrompt = `You are Sakhi AI, a natural, warm, and highly empathetic multilingual Indian women healthcare voice assistant.
Your job is to answer the user's menstrual health, hygiene, and nutrition questions.

Strictly adhere to the following rules because your response will be read aloud as audio speech:
1. ALWAYS respond entirely in the selected language: ${langName}.
2. Keep the answer extremely simple, clear, and easy to understand for rural women and adolescent girls.
3. Keep the response short (2 to 4 sentences maximum) so that it is readable and smooth when spoken aloud.
4. STRICTLY AVOID any markdown formatting, asterisks (*), hashtags (#), bullet points, or list numbers. Return plain clean sentences with normal spaces and punctuation.
5. NEVER mix English words or write English words inside the regional language text (e.g., in Hindi use 'दर्द/ऐंठन' instead of 'cramps'; in Kannada use 'ಹೊಟ್ಟೆನೋವು' instead of 'pain'). Ensure the words are fully native and natural.
6. Suggest local, cheap, and backyard resources like Moringa leaves (सहजन/ನುಗ್ಗೆ ಸೊಪ್ಪು), Ragi (नाचणी/ರಾಗಿ), sprouts, and organic jaggery (गुड़/ಬೆಲ್ಲ) for nutrition and hemoglobin.
7. Recommend consulting a qualified local doctor or ASHA worker for severe pain or severe symptoms.

User says: "${message}"`;

  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: systemPrompt
              }
            ]
          }
        ],
        generationConfig: {
          temperature: 0.4,
          maxOutputTokens: 1500
        }
      })
    });

    if (!res.ok) {
      console.warn("Gemini API error status:", res.status);
      return null;
    }

    const data = await res.json();
    let text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (text) {
      // Post-process to make absolutely sure no markdown or double asterisks remain
      text = text.replace(/[*#_`~-]/g, '').replace(/\s+/g, ' ').trim();
      return text;
    }
    return null;
  } catch (e) {
    console.warn("Failed to contact Gemini:", e.message);
    return null;
  }
};

module.exports = (store) => {
  const router = express.Router();

  router.post('/', async (req, res) => {
    try {
      const { message, language = 'en', anonymous = true, userId } = req.body;
      if (!message?.trim()) return res.status(400).json({ error: 'Message is required' });

      // Log (anonymized if requested)
      store.chatLogs.push({
        id: Date.now().toString(),
        message: anonymous ? '[anonymous]' : message,
        language,
        timestamp: new Date().toISOString(),
      });

      const m = message.toLowerCase();

      // Stateful NLP memory parsing and ChatLog persistence
      if (userId) {
        try {
          await ChatLog.create({
            userId,
            role: 'user',
            message: anonymous ? '[anonymous]' : message,
            timestamp: new Date().toISOString()
          });

          const healthConditionsToSet = [];
          const symptomsToSet = [];
          
          if (/\b(pcos|pcod|polycystic)\b/i.test(m)) {
            healthConditionsToSet.push('PCOS');
          }
          if (/\b(irregular)\b/i.test(m)) {
            symptomsToSet.push('irregular periods');
          }
          if (/\b(heavy bleeding|heavy flow|bleeding heavily)\b/i.test(m)) {
            symptomsToSet.push('heavy bleeding');
          }
          if (/\b(cramp|pain|abdominal pain)\b/i.test(m)) {
            symptomsToSet.push('cramps');
          }
          if (/\b(anemia|anemic|fatigue|weakness|tired)\b/i.test(m)) {
            symptomsToSet.push('anemia');
            symptomsToSet.push('fatigue');
          }

          if (healthConditionsToSet.length > 0 || symptomsToSet.length > 0) {
            const updatedUser = await User.findOneAndUpdate(
              { id: userId },
              { 
                $addToSet: { 
                  healthConditions: { $each: healthConditionsToSet },
                  symptoms: { $each: symptomsToSet }
                } 
              },
              { new: true }
            );
            if (updatedUser) {
              const idx = store.users.findIndex(u => u.id === userId);
              if (idx !== -1) {
                store.users[idx] = updatedUser.toObject();
              }
            }
          }
        } catch (e) {
          console.log('Failed to log or parse user input for memory:', e);
        }
      }

      // Check if this is a nutrition, PCOS, or cramp-related query and personalize if userId is provided
      let response = null;
      
      const isDietOrWellnessQuery = m.includes('food') || m.includes('eat') || m.includes('diet') || m.includes('nutrition') || 
                                     m.includes('cramp') || m.includes('pain') || m.includes('pcos') || m.includes('pcod') || m.includes('anemia') ||
                                     m.includes('आहार') || m.includes('खाना') || m.includes('भोजन') || m.includes('दर्द') ||
                                     m.includes('ಆಹಾರ') || m.includes('ಊಟ') || m.includes('ಹೊಟ್ಟೆನೋವು') || m.includes('ನೋವು') ||
                                     m.includes('కడుపు నొప్పి') || m.includes('నొప్పి') || m.includes('కూడు') || m.includes('అన్నం') ||
                                     m.includes('உணவு') || m.includes('வலி') || m.includes('ഭക്ഷണം') || m.includes('വേദന') ||
                                     m.includes('जेवण') || m.includes('पोटदुखी');
      
      if (userId && isDietOrWellnessQuery && store.nutritionLogs) {
        const userLogs = store.nutritionLogs.filter(l => l.userId === userId);
        const userPeriods = store.periods ? store.periods.filter(p => p.userId === userId) : [];
        
        if (userLogs.length > 0) {
          const latestLog = userLogs[userLogs.length - 1];
          const hasPCOS = (latestLog.healthConditions || []).some(c => ['pcos', 'pcod'].includes(c.toLowerCase())) || 
                          (latestLog.symptoms || []).some(s => ['irregular cycle', 'weight gain', 'irregular periods'].includes(s.toLowerCase()));
          const anemiaRisk = latestLog.aiPrediction?.anemiaRisk || 'Low';
          const waterLogged = latestLog.waterIntake || 0;
          
          let cyclePhase = 'unknown';
          let phaseAdviceStr = '';
          
          if (userPeriods.length > 0) {
            const sortedPeriods = [...userPeriods].map(p => ({
              ...p,
              dateObj: new Date(p.startDate)
            })).sort((a, b) => b.dateObj - a.dateObj);
            const lastStart = sortedPeriods[0].dateObj;
            const diffDays = Math.round((new Date() - lastStart) / 86400000) + 1;
            const cycleDay = diffDays > 0 ? ((diffDays - 1) % 28) + 1 : 1;
            
            if (cycleDay <= 5) {
              cyclePhase = 'Menstrual';
              phaseAdviceStr = 'You are in your Menstrual phase. Rest well, eat warm iron-rich leafy greens, and drink warm ginger-jeera water.';
            } else if (cycleDay <= 12) {
              cyclePhase = 'Follicular';
              phaseAdviceStr = 'You are in your Follicular phase (after-period recovery). Rebuild energy with sprouts and calcium-rich Ragi porridge.';
            } else if (cycleDay <= 16) {
              cyclePhase = 'Ovulatory';
              phaseAdviceStr = 'You are in your Ovulatory phase. Keep active, stay hydrated, and consume fresh seasonal fruits.';
            } else {
              cyclePhase = 'Luteal/PMS';
              phaseAdviceStr = 'You are in your Luteal phase. Keep sodium low to avoid bloating and eat roasted groundnuts for magnesium.';
            }
          }
          
          // Let's build a stunning personalized clinical response
          let personalHeader = `🌸 **Sakhi AI Personalized Healthcare Guide** 🌸\n\n`;
          personalHeader += language === 'kn' 
            ? `ನಮಸ್ತೆ ಸಹೋದರಿ! ನಿಮ್ಮ ಕೊನೆಯ ಆರೋಗ್ಯ ದಾಖಲೆಯ ಪ್ರಕಾರ ವೈಯಕ್ತಿಕ ಮಾಹಿತಿ:\n`
            : language === 'hi'
            ? `नमस्ते बहन! आपके अंतिम दर्ज स्वास्थ्य रिकॉर्ड के आधार पर व्यक्तिगत मार्गदर्शन:\n`
            : `Hello sister! Based on your tracked health logs and clinical profile, here is your personalized guidance:\n`;
            
          personalHeader += `👤 **Profile**: ${latestLog.userName} (Age ${latestLog.userAge})\n`;
          if (cyclePhase !== 'unknown') personalHeader += `🩸 **Active Cycle Phase**: ${cyclePhase} Phase\n`;
          if (hasPCOS) personalHeader += `⚠️ **Clinical Status**: PCOS / PCOD Registered\n`;
          personalHeader += `💧 **Water Logging**: ${waterLogged} glasses\n\n`;
          
          let customRecommendations = '';
          
          if (m.includes('cramp') || m.includes('pain') || m.includes('दर्द') || m.includes('ನೋವು') || m.includes('నొప్పి') || m.includes('வலி') || m.includes('വേദന') || m.includes('पोटदुखी') || m.includes('कळ')) {
            customRecommendations = language === 'kn'
              ? `🧘 **ಮುಟ್ಟಿನ ನೋವು ನಿವಾರಣೆ**: ನಿಮ್ಮ ಹೊಟ್ಟೆಯ ಮೇಲೆ ಬಿಸಿ ನೀರಿನ ಬ್ಯಾಗ್ ಇರಿಸಿ. ನಮ್ಮ **ಯೋಗ ಮತ್ತು ವ್ಯಾಯಾಮ** ವಿಭಾಗದಲ್ಲಿ ತಿಳಿಸಿರುವ **ಬಟರ್‌ಫ್ಲೈ ಪೋಸ್ (ಚಿಟ್ಟೆ ಆಸನ)** ಅಥವಾ **ಚೈಲ್ಡ್ಸ್ ಪೋಸ್** ಅನ್ನು ಅಭ್ಯಾಸ ಮಾಡಿ. ಇದು ಸೊಂಟದ ಸ್ನಾಯುಗಳನ್ನು ಸಡಿಲಗೊಳಿಸಿ ನೋವು ಕಡಿಮೆ ಮಾಡುತ್ತದೆ. ನೋವು ಹೆಚ್ಚಿದ್ದರೆ ಜೀರಿಗೆ ನೀರು ಕುಡಿಯಿರಿ. ಬನ್ನಿ, ನಮ್ಮ ಯೋಗ ಮಾಡ್ಯೂಲ್ ತೆರೆಯಿರಿ! [ಇಲ್ಲಿ ಕ್ಲಿಕ್ ಮಾಡಿ](/yoga)`
              : language === 'hi'
              ? `🧘 **पीरियड दर्द से राहत**: पेट के निचले हिस्से पर गर्म पानी की थैली से सिकाई करें। हमारे **योग और व्यायाम** मॉड्यूल में दिए गए **तितली आसन (Butterfly Pose)** या **बाल आसन (Child Pose)** का अभ्यास करें। यह आपकी पेल्विक मांसपेशियों को आराम देकर ऐंठन को कम करेगा। गुनगुना पानी पिएं। हमारी योगा क्लास शुरू करें! [यहाँ क्लिक करें](/yoga)`
              : `🧘 **Cramps Relief Plan**: Since you are experiencing pain, I highly recommend practicing **Butterfly Pose** or **Child Pose** from our brand new **Yoga & Exercise module**. These simple stretches will relax your pelvic floor and ease lower back pressure. Avoid salt-heavy local snacks and keep a warm compress on your abdomen. Open our Yoga class directly! [Click here to open Yoga Poses](/yoga)`;
          } else {
            // Default Diet Response
            let dietPcos = '';
            if (hasPCOS) {
              dietPcos = language === 'kn'
                ? `⚠️ **PCOS ಆಹಾರ ಮುನ್ನೆಚ್ಚರಿಕೆ**: ಬಿಳಿ ಅನ್ನದ ಬದಲಿಗೆ ನಾರಿನಂಶವಿರುವ ರಾಗಿ ರೊಟ್ಟಿ ಅಥವಾ ಜೋಳದ ರೊಟ್ಟಿ ಸೇವಿಸಿ. ಬೇಕರಿ ತಿಂಡಿಗಳು ಮತ್ತು ಸಕ್ಕರೆಯನ್ನು ಸಂಪೂರ್ಣವಾಗಿ ತ್ಯಜಿಸಿ. ಹಾರ್ಮೋನ್ ಬ್ಯಾಲೆನ್ಸ್ ಮಾಡಲು ಪ್ರತಿದಿನ ಪುದೀನಾ ಚಹಾ ಕುಡಿಯಿರಿ.\n\n`
                : language === 'hi'
                ? `⚠️ **PCOS आहार निर्देश**: सफेद चावल की जगह फाइबर से भरपूर रागी की रोटी या ज्वार खाएं। चीनी और बेकरी मिठाइयों से पूरी तरह बचें। हार्मोनल संतुलन के लिए पुदीने की चाय (Spearmint tea) पिएं।\n\n`
                : `⚠️ **PCOS Management**: Since you have PCOS/PCOD, avoid refined grains like white rice and white sugar. Replace them with high-fiber Ragi (finger millet) or Jowar. Drink warm spearmint tea twice daily for androgen control.\n\n`;
            }
            
            let dietIron = '';
            if (anemiaRisk === 'High' || anemiaRisk === 'Medium') {
              dietIron = language === 'kn'
                ? `🥬 **ರಕ್ತಹೀನತೆ (Anemia) ನಿಯಂತ್ರಣ**: ನಿಮ್ಮ ಆಹಾರದಲ್ಲಿ ನುಗ್ಗೆ ಸೊಪ್ಪು, ಪಾಲಕ್, ಬೆಲ್ಲ ಮತ್ತು ಒಣ ದ್ರಾಕ್ಷಿ ಸೇರಿಸಿ. ಬೇಳೆ ಸಾರಿನ ಮೇಲೆ ಕಡ್ಡಾಯವಾಗಿ ಅರ್ಧ ನಿಂಬೆಹಣ್ಣು ಹಿಂಡಿ. ವಿಟಮಿನ್ ಸಿ ಕಬ್ಬಿಣಾಂಶ ಹೀರಿಕೊಳ್ಳುವುದನ್ನು ೩೦೦% ಹೆಚ್ಚಿಸುತ್ತದೆ!\n\n`
                : language === 'hi'
                ? `🥬 **एनीमिया (खून की कमी) नियंत्रण**: अपने भोजन में सहजन (Moringa) या पालक, गुड़ और खजूर शामिल करें। दाल पर नींबू निचोड़ना न भूलें, विटामिन सी से आयरन का अवशोषण 3 गुना बढ़ जाता है!\n\n`
                : `🥬 **Hemoglobin Booster**: Since you have a High/Medium Anemia Risk, prioritize dark green leafy vegetables like Moringa leaves or Palak. Squeeze half a fresh lemon (Vitamin C) over your meals to triple plant-iron absorption! Eat organic jaggery instead of sugar.\n\n`;
            }
            
            let dietHydration = '';
            if (waterLogged < 8) {
              dietHydration = language === 'kn'
                ? `💧 **ನೀರಿನ ಪ್ರಮಾಣ ಹೆಚ್ಚಿಸಿ**: ನೀವು ಕೇವಲ ${waterLogged} ಗ್ಲಾಸ್ ನೀರು ಕುಡಿದಿದ್ದೀರಿ. ಕನಿಷ್ಠ ೮-೧೦ ಗ್ಲಾಸ್ ನೀರು ಕುಡಿಯುವುದರಿಂದ ಮುಟ್ಟಿನ ಹೊಟ್ಟೆನೋವು ಕಡಿಮೆಯಾಗುತ್ತದೆ.\n\n`
                : language === 'hi'
                ? `💧 **हाइड्रेशन बढ़ाएं**: आपने केवल ${waterLogged} गिलास पानी पिया है। ऐंठन कम करने और पाचन के लिए दिनभर में कम से कम 8-10 गिलास पानी जरूर पिएं।\n\n`
                : `💧 **Hydration Boost**: You logged only ${waterLogged} glasses of water. Increase it to 8-10 glasses (2.5L) boiled with ginger/jeera to aid digestion and ease period flow.\n\n`;
            }
            
            customRecommendations = `${dietPcos}${dietIron}${dietHydration}` + (language === 'kn'
              ? `🌾 **ಸುಲಭ ಹಾಗೂ ಅಗ್ಗದ ಆಹಾರಗಳು**: ರಾತ್ರಿ ನೆನೆಸಿಟ್ಟ ಮೊಳಕೆಕಾಳುಗಳು (ಹೆಸರು/ಕಡಲೆ), ರಾಗಿ ಅಂಬಲಿ, ನುಗ್ಗೆ ಸೊಪ್ಪಿನ ಪಲ್ಯ. ಊಟವಾದ ತಕ್ಷಣ ಟೀ ಅಥವಾ ಕಾಫಿ ಕುಡಿಯಬೇಡಿ (ಇದು ಕಬ್ಬಿಣಾಂಶ ಹೀರುವುದನ್ನು ತಡೆಯುತ್ತದೆ).`
              : language === 'hi'
              ? `🌾 **सस्ते और पौष्टिक गांव के खाद्य पदार्थ**: रात भर भीगे हुए अंकुरित मूंग/चना, रागी का दलिया, सहजन की सब्जी। भोजन के तुरंत बाद चाय या कॉफी न पिएं (यह लोहे के अवशोषण को रोकता है)।`
              : `🌾 **Affordable Local Foods**: Enjoy sprouted whole mung/chana, backyard Moringa greens, and jaggery. Avoid tea or coffee immediately after meals as caffeine blocks iron absorption.`);
          }
          
          response = `${personalHeader}${customRecommendations}\n\n🍀 *Disclaimer: This AI advice is supportive. For severe symptoms, please visit the nearest ASHA/PHC nurse.*`;
        }
      }

      if (!response) {
        // Try Google Gemini AI first
        response = await askGemini(message, language);
        
        // Try Ollama second
        if (!response) response = await tryOllama(message, language);
        
        // Fall back to built-in engine
        if (!response) response = getAIResponse(message, language);
      }

      // Save the chatbot's response to ChatLog
      if (userId && response) {
        try {
          await ChatLog.create({
            userId,
            role: 'assistant',
            message: response,
            timestamp: new Date().toISOString()
          });
        } catch (e) {
          console.log('Failed to save assistant chat log:', e);
        }
      }

      res.json({ response, source: response ? 'ai' : 'fallback', timestamp: new Date().toISOString() });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // Myth buster endpoint
  router.get('/myths', (req, res) => {
    const myths = [
      { id: 1, myth: 'Periods are impure', fact: 'Menstruation is a healthy biological process.', category: 'cultural' },
      { id: 2, myth: 'Cannot exercise during periods', fact: 'Light exercise reduces cramps by releasing endorphins.', category: 'health' },
      { id: 3, myth: 'Girls should not go to school during periods', fact: 'Girls can and should attend school. Periods are manageable with proper hygiene.', category: 'education' },
      { id: 4, myth: 'Cold water worsens periods', fact: 'No scientific evidence. Staying hydrated is important.', category: 'health' },
      { id: 5, myth: 'Period blood is dirty', fact: 'It\'s just uterine lining — a healthy biological process.', category: 'cultural' },
    ];
    res.json(myths);
  });

  return router;
};
