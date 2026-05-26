const express = require('express');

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

module.exports = (store) => {
  const router = express.Router();

  router.post('/', async (req, res) => {
    try {
      const { message, language = 'en', anonymous = true } = req.body;
      if (!message?.trim()) return res.status(400).json({ error: 'Message is required' });

      // Log (anonymized if requested)
      store.chatLogs.push({
        id: Date.now().toString(),
        message: anonymous ? '[anonymous]' : message,
        language,
        timestamp: new Date().toISOString(),
      });

      // Try Ollama first
      let response = await tryOllama(message, language);
      
      // Fall back to built-in engine
      if (!response) response = getAIResponse(message, language);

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
