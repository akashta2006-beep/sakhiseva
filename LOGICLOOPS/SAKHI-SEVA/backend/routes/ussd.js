const express = require('express');

// ─── Multilingual USSD Menu Tree ────────────────────────────────────────────
const menus = {
  en: {
    main: `CON Welcome to Sakhi Seva 🌸
Menstrual Health & Welfare Support

1. Period Tracking
2. Health Tips
3. Emergency SOS
4. Ask Anonymously
5. School Hygiene Report
6. Govt Schemes & Welfare
0. Change Language`,

    '1': `CON PERIOD TRACKER 📅

1. Log Period Start Today
2. Log Period End Today
3. Get Next Period Date
4. Check Today's Cycle Day
5. Set Period Reminder
0. Back to Main Menu`,

    '1*1': `END ✅ Period start logged for today.

Next predicted period:
→ In approximately 28 days

Stay healthy! 🌸
Sakhi Seva`,

    '1*2': `END ✅ Period end logged.

Duration recorded: ~5 days
Cycle length: 28 days

Your next period prediction
will be updated. 🌸`,

    '1*3': `END 📅 NEXT PERIOD PREDICTION

Based on your last log:
Next Period: ~14 days away

Fertile Window: Days 11-17
Ovulation: Day 14

Track daily at sakhi-seva.in
or dial *123# anytime!`,

    '1*4': `END 🔄 TODAY'S CYCLE INFO

Cycle Day: 14 (of 28)
Phase: Fertile Window ⭐
Next Period: ~14 days

You are in your fertile
window today. Track your
symptoms at sakhi-seva.in`,

    '1*5': `END ✅ REMINDER SET!

You will receive an SMS
reminder 3 days before
your next predicted period.

Stay healthy! 🌸`,

    '2': `CON HEALTH TIPS 💊

1. Today's Tip
2. Nutrition Tips
3. Exercise & Yoga Tips
4. Hygiene Tips
5. Myth of the Day
6. Mental Health Tips
0. Back`,

    '2*1': `END 💡 TODAY'S HEALTH TIP

"Change your pad every
4-6 hours, even on light
flow days, to prevent
bacterial infections."

For more tips visit:
sakhi-seva.in/awareness`,

    '2*2': `END 🥗 NUTRITION DURING PERIODS

Eat MORE of:
✓ Spinach, methi, dal (iron)
✓ Amla, lemon (Vitamin C)
✓ Milk, curd, ragi (calcium)
✓ Banana, dark choc (magnesium)

AVOID: Excess salt, caffeine
Contact: 1800-180-1104`,

    '2*3': `END 🧘 EXERCISE TIPS

Best exercises during periods:
✓ 15-min gentle walk
✓ Child's Pose (Balasana)
✓ Cat-Cow stretch
✓ Butterfly Pose

These REDUCE cramps by
releasing endorphins! 💪`,

    '2*4': `END 🧼 MENSTRUAL HYGIENE

✓ Change pad every 4-6 hrs
✓ Wash hands before/after
✓ Use clean water only
✓ Wrap & bin — never flush
✓ Change even on light days

For pads: Contact ASHA
worker or dial 104`,

    '2*5': `END 🔬 MYTH BUSTER!

MYTH: Girls can't go to
school during periods.

FACT: Girls ABSOLUTELY can
and SHOULD attend school!
Periods are normal & healthy.

Education is your right! 📚`,

    '2*6': `END 💆 MENTAL HEALTH TIPS

Mood swings are normal!
Hormones cause them.

✓ Talk to someone you trust
✓ Write in a journal
✓ Listen to music
✓ Get 8 hours of sleep
✓ Dark chocolate helps! 🍫

Helpline: 1800-599-0019`,

    '3': `CON 🆘 EMERGENCY SOS

CRITICAL NUMBERS:
📞 Women Helpline: 181
📞 Child Helpline: 1098
📞 Police: 100
📞 Ambulance: 108

1. Alert My Teacher Now
2. Alert NGO Helpline
3. I Need Medical Help
0. Back to Main Menu`,

    '3*1': `END 🆘 SOS ALERT SENT!

Your teacher has been
notified immediately.

Your name & school details
have been shared.

STAY CALM. STAY SAFE.
Help is on the way. 💕

Women Helpline: 181`,

    '3*2': `END 🆘 NGO ALERT SENT!

Sakhi Seva NGO team has
been notified.

A support worker will
contact you within 1 hour.

Emergency: 181
Police: 100`,

    '3*3': `END 🏥 MEDICAL HELP

Nearest PHC: 1.2 km away
Contact: +91 836-222-0000

For ambulance: 108
For ASHA worker: 104

Your health is our priority.
Help is available 24x7. 💕`,

    '4': `CON 🛡️ ANONYMOUS QUESTIONS

Your identity is protected.
Ask about:

1. Irregular Periods
2. Managing Cramps
3. PCOS Information
4. When to See a Doctor
5. Period Hygiene
6. Myths & Facts
0. Back`,

    '4*1': `END 📅 IRREGULAR PERIODS

Common causes:
• Stress & exams
• Weight changes
• Poor nutrition
• Thyroid issues
• PCOS

See a doctor if:
→ No period 3+ months
→ Very heavy bleeding

Helpline: 1800-180-1104`,

    '4*2': `END 💊 CRAMP RELIEF

Natural remedies:
✓ Warm compress (abdomen)
✓ Gentle 15-min walk
✓ Ginger/chamomile tea
✓ Avoid cold foods
✓ Light yoga stretches

Severe pain (7+/10)?
→ See a doctor!
PHC contact: 104`,

    '4*3': `END 🔬 PCOS INFORMATION

PCOS affects 1 in 10 women.

Signs:
• Irregular periods
• Facial hair growth
• Acne & weight gain
• Thinning hair

PCOS is manageable with
diet, exercise & treatment.

Consult a doctor for
diagnosis. Helpline: 104`,

    '4*4': `END ⚕️ WHEN TO SEE A DOCTOR

See a doctor immediately if:
→ No period for 3+ months
→ Soaking 1+ pad per hour
→ Severe unbearable pain
→ Unusual discharge/smell
→ Fainting or dizziness

PHC (free): 104
Women Helpline: 181`,

    '4*5': `END 🧼 HYGIENE GUIDE

✓ Change pad every 4-6 hrs
✓ Clean water for washing
✓ Wrap & bin used pads
✓ Wash hands always
✓ Carry extra supplies

If school has no pads:
→ Report via option 5
→ Call ASHA: 104`,

    '4*6': `END 🔬 MYTHS BUSTED!

❌ MYTH: Periods are impure
✅ FACT: Natural & healthy!

❌ MYTH: Can't go to school
✅ FACT: You SHOULD attend!

❌ MYTH: Don't exercise
✅ FACT: Exercise helps!

❌ MYTH: Must be hidden
✅ FACT: Talk openly! 💪`,

    '5': `CON 🏫 SCHOOL HYGIENE REPORT

Report issues anonymously.
What is the problem?

1. No Water in Toilets
2. No Sanitary Pads
3. Dirty/Broken Toilets
4. No Soap Available
5. Teacher Needs Training
6. Other Issue
0. Back to Main Menu`,

    '5*1': `END ✅ REPORT SUBMITTED!

Issue: Water shortage
Status: Sent to NGO

Report ID: #RPT${Math.floor(Math.random() * 9000 + 1000)}
Action within: 48 hours

Thank you for reporting!
Every report helps girls
stay in school. 🌸`,

    '5*2': `END ✅ REPORT SUBMITTED!

Issue: Pad shortage
Status: Sent to NGO

Immediate action: Contact
ASHA worker for pads at ₹6
ASHA helpline: 104

Report ID: #RPT${Math.floor(Math.random() * 9000 + 1000)}`,

    '5*3': `END ✅ REPORT SUBMITTED!

Issue: Toilet cleanliness
Status: Forwarded to:
→ School management
→ District NGO team

Action expected: 24 hours
Report ID: #RPT${Math.floor(Math.random() * 9000 + 1000)}`,

    '5*4': `END ✅ REPORT SUBMITTED!

Issue: No soap available
Forwarded to school admin.

Quick solution: Use ash or
clean sand if soap unavailable
for handwashing.

PHC for hygiene support: 104`,

    '5*5': `END ✅ REQUEST SUBMITTED!

Teacher training request
has been forwarded to the
district education office.

NGO will follow up within
3 working days. 🏫`,

    '5*6': `END ✅ REPORT RECEIVED!

Your issue has been logged
and forwarded to the
district NGO coordinator.

They will contact the school
within 48 hours.

Thank you! 🌸`,

    '6': `CON 🏛️ GOVT SCHEMES & WELFARE

For girls aged 10-19 yrs:

1. Free Pad Schemes (RKSK/MHS)
2. Education Schemes (BBBP)
3. Girl Child Welfare
4. Check My Eligibility
5. Nearby Health Centre
6. State Schemes (Karnataka)
0. Back to Main Menu`,

    '6*1': `CON 🩺 FREE PAD SCHEMES

1. RKSK — Free at PHC
   Age: 10-19 | All States
   📞 1800-180-1104

2. MHS — ₹6 via ASHA
   Age: 10-19 | Rural India
   📞 104

1. How to Get Free Pads
2. Find Nearest ASHA Worker
0. Back`,

    '6*1*1': `END 🌸 HOW TO GET FREE PADS

Step 1: Visit nearest PHC
         or Anganwadi centre

Step 2: Show age proof
         (Aadhar/School ID)

Step 3: Register for RKSK
         — takes 10 minutes!

Step 4: Get free pads monthly

PHC helpline: 104
Women Helpline: 181`,

    '6*1*2': `END 👩‍⚕️ FIND ASHA WORKER

Your ASHA worker provides:
✓ Pads at only ₹6/pack
✓ Health counseling
✓ Home visits
✓ Referrals to PHC

To find your ASHA:
→ Ask at Anganwadi
→ Ask village head (Sarpanch)
→ Call: 104

ASHA covers every village! 🌾`,

    '6*2': `END 📚 EDUCATION SCHEMES

1. Beti Bachao Beti Padhao
   Scholarships & support
   📞 1091 | All States

2. Free Bicycle Scheme
   Class 8-10 | Govt schools
   📞 1800-425-8884

3. Sukanya Samridhi Yojana
   Savings bond for girls
   📞 1800-266-6868

Visit nearest post office
or bank to apply! 🏦`,

    '6*3': `END 👐 GIRL CHILD WELFARE

1. Kishori Shakti Yojana
   Nutrition + training (BPL)
   📞 1800-180-1104

2. PM Matru Vandana Yojana
   ₹5,000 maternity benefit
   📞 011-23388253

3. Integrated Child Services
   Free health checkups
   📞 1800-180-1104

All schemes FREE for
eligible girls! 💪`,

    '6*4': `CON 🎯 ELIGIBILITY CHECK

Answer to find your schemes:

1. Age 10-14 years
2. Age 15-18 years
3. Age 19-25 years
4. Age 26 and above
0. Back`,

    '6*4*1': `END ✅ SCHEMES FOR AGE 10-14

You qualify for:
1. RKSK — Free health services
   📞 1800-180-1104
2. MHS — Subsidized pads ₹6
   📞 104
3. Beti Bachao Beti Padhao
   📞 1091

Visit nearest PHC with
your Aadhar card today! 🌸`,

    '6*4*2': `END ✅ SCHEMES FOR AGE 15-18

You qualify for:
1. RKSK — Free pad & health
   📞 1800-180-1104
2. MHS — ₹6 pads via ASHA
   📞 104
3. Free Bicycle Scheme
   (Class 8-10 students)
4. Kishori Shakti Yojana
   (BPL families)

Apply at school or PHC! 📚`,

    '6*4*3': `END ✅ SCHEMES FOR AGE 19-25

You qualify for:
1. PM Matru Vandana Yojana
   ₹5,000 maternity benefit
   📞 011-23388253
2. Sukanya Samridhi Yojana
   (For your daughter)
   📞 1800-266-6868

For full list visit:
india.gov.in/schemes`,

    '6*4*4': `END 📋 SCHEMES FOR AGE 26+

Relevant schemes:
1. PM Matru Vandana Yojana
   ₹5,000 for 1st child
   📞 011-23388253
2. Sukanya Samridhi Yojana
   For daughter under 10
   📞 1800-266-6868

Women Helpline: 181
WCD Helpline: 1800-111-565`,

    '6*5': `END 🏥 NEAREST HEALTH CENTRES

1. Primary Health Centre
   Distance: 1.2 km
   📞 +91 836-222-0000
   Time: 8AM - 4PM

2. ASHA Worker (Savita Devi)
   Distance: 0.3 km
   📞 +91 9876543200
   Time: Call anytime

3. Anganwadi Centre No.42
   Distance: 0.8 km
   📞 +91 9876543201
   Time: 9AM - 3PM`,

    '6*6': `END 🌺 KARNATAKA STATE SCHEMES

1. Bhagyalakshmi Scheme
   ₹1 lakh bond (BPL girls)
   📞 080-22032536

2. Free Bicycle Scheme
   Class 8-10 students
   📞 1800-425-8884

3. Vidyasiri Scholarship
   SC/ST/OBC students
   📞 080-23582234

Apply at: Dept of WCD
Or nearest Gram Panchayat 🏛️`,

    '0': `CON 🌐 SELECT LANGUAGE

1. English
2. हिंदी (Hindi)
3. ಕನ್ನಡ (Kannada)
4. తెలుగు (Telugu)
5. தமிழ் (Tamil)
6. മലയാളം (Malayalam)
7. मराठी (Marathi)
0. Back to Main Menu`,

    '0*1': `END Language set to English.
Dial *1212# again to start. 🌸`,
    '0*2': `END भाषा हिंदी में बदली गई।
*1212# फिर से डायल करें। 🌸`,
    '0*3': `END ಭಾಷೆ ಕನ್ನಡಕ್ಕೆ ಬದಲಾಯಿಸಲಾಗಿದೆ.
*1212# ಮತ್ತೆ ಡಯಲ್ ಮಾಡಿ. 🌸`,
    '0*4': `END భాష తెలుగుకు మార్చబడింది.
*1212# మళ్ళీ డయల్ చేయండి. 🌸`,
    '0*5': `END மொழி தமிழுக்கு மாற்றப்பட்டது.
*1212# மீண்டும் டயல் செய்யவும். 🌸`,
    '0*6': `END ഭാഷ മലയാളത്തിലേക്ക് മാറ്റിയിരിക്കുന്നു.
*1212# വീണ്ടും ഡയൽ ചെയ്യുക. 🌸`,
    '0*7': `END भाषा मराठीत बदलली आहे.
*1212# पुन्हा डायल करा. 🌸`,

  },

  // ── Hindi ──
  hi: {
    main: `CON सखी सेवा में आपका स्वागत है 🌸
मासिक धर्म स्वास्थ्य और कल्याण

1. पीरियड ट्रैकिंग
2. स्वास्थ्य सुझाव
3. आपातकालीन SOS
4. गुमनाम सवाल पूछें
5. स्कूल स्वच्छता रिपोर्ट
6. सरकारी योजनाएं
0. भाषा बदलें`,

    '1': `CON पीरियड ट्रैकर 📅

1. आज पीरियड शुरू हुआ लॉग करें
2. आज पीरियड खत्म हुआ लॉग करें
3. अगले पीरियड की तारीख जानें
4. आज का चक्र दिन जानें
5. पीरियड रिमाइंडर सेट करें
0. मुख्य मेनू पर वापस`,

    '1*1': `END ✅ आज का पीरियड शुरू लॉग हो गया।

अगला अनुमानित पीरियड:
→ लगभग 28 दिन बाद

स्वस्थ रहें! 🌸
सखी सेवा`,

    '1*3': `END 📅 अगला पीरियड अनुमान

आपके अंतिम लॉग के आधार पर:
अगला पीरियड: ~14 दिन बाद

उपजाऊ खिड़की: दिन 11-17
ओव्यूलेशन: दिन 14`,

    '2': `CON स्वास्थ्य सुझाव 💊

1. आज का सुझाव
2. पोषण सुझाव
3. व्यायाम और योग
4. स्वच्छता सुझाव
5. मिथक बस्टर
6. मानसिक स्वास्थ्य
0. वापस`,

    '2*1': `END 💡 आज का स्वास्थ्य सुझाव

"पैड हर 4-6 घंटे में बदलें,
हल्के प्रवाह पर भी,
संक्रमण से बचने के लिए।"

अधिक जानकारी के लिए:
sakhi-seva.in पर जाएं`,

    '2*5': `END 🔬 मिथक बस्टर!

मिथक: लड़कियां पीरियड में
स्कूल नहीं जा सकतीं।

सत्य: लड़कियां बिल्कुल
जा सकती हैं और उन्हें
जाना चाहिए! यह बिल्कुल
सामान्य है। 📚`,

    '3': `CON 🆘 आपातकालीन SOS

महत्वपूर्ण नंबर:
📞 महिला हेल्पलाइन: 181
📞 बाल हेल्पलाइन: 1098
📞 पुलिस: 100

1. अभी शिक्षक को अलर्ट करें
2. NGO हेल्पलाइन को अलर्ट करें
3. मुझे चिकित्सा सहायता चाहिए
0. वापस`,

    '3*1': `END 🆘 SOS अलर्ट भेजा गया!

आपके शिक्षक को तुरंत
सूचित कर दिया गया है।

शांत रहें। सुरक्षित रहें।
मदद आ रही है। 💕

महिला हेल्पलाइन: 181`,

    '4': `CON 🛡️ गुमनाम सवाल

आपकी पहचान सुरक्षित है।

1. अनियमित पीरियड
2. दर्द कैसे कम करें
3. PCOS की जानकारी
4. डॉक्टर कब देखें
5. पीरियड स्वच्छता
6. मिथक और तथ्य
0. वापस`,

    '4*2': `END 💊 दर्द से राहत

प्राकृतिक उपाय:
✓ पेट पर गर्म सेंक
✓ 15 मिनट की सैर
✓ अदरक/कैमोमाइल चाय
✓ हल्के योग आसन

तीव्र दर्द (7+/10) पर
डॉक्टर से मिलें!
PHC: 104`,

    '5': `CON 🏫 स्कूल स्वच्छता रिपोर्ट

गुमनाम रिपोर्ट करें।
क्या समस्या है?

1. शौचालय में पानी नहीं
2. सैनिटरी पैड नहीं हैं
3. गंदे/टूटे शौचालय
4. साबुन उपलब्ध नहीं
5. शिक्षक प्रशिक्षण जरूरी
0. वापस`,

    '5*1': `END ✅ रिपोर्ट जमा हो गई!

समस्या: पानी की कमी
स्थिति: NGO को भेजा गया

रिपोर्ट ID: #RPT${Math.floor(Math.random() * 9000 + 1000)}
कार्रवाई: 48 घंटों में

धन्यवाद! आपकी रिपोर्ट
लड़कियों को स्कूल में
रखने में मदद करती है। 🌸`,

    '5*2': `END ✅ रिपोर्ट जमा हो गई!

समस्या: पैड की कमी
NGO को सूचित किया गया।

तुरंत उपाय: ASHA कार्यकर्ता
से ₹6 में पैड प्राप्त करें।
ASHA हेल्पलाइन: 104`,

    '6': `CON 🏛️ सरकारी योजनाएं

10-19 वर्ष की बालिकाओं के लिए:

1. मुफ्त पैड योजनाएं (RKSK/MHS)
2. शिक्षा योजनाएं (BBBP)
3. बालिका कल्याण योजनाएं
4. पात्रता जांचें
5. नजदीकी स्वास्थ्य केंद्र
6. कर्नाटक राज्य योजनाएं
0. वापस`,

    '6*1': `CON 🩺 मुफ्त पैड योजनाएं

1. RKSK — PHC पर मुफ्त
   आयु: 10-19 | सभी राज्य
   📞 1800-180-1104

2. MHS — ₹6 में ASHA से
   आयु: 10-19 | ग्रामीण भारत
   📞 104

1. मुफ्त पैड कैसे मिलें?
2. नजदीकी ASHA कार्यकर्ता
0. वापस`,

    '6*1*1': `END 🌸 मुफ्त पैड कैसे पाएं

चरण 1: नजदीकी PHC या
        आंगनवाड़ी जाएं

चरण 2: आधार/स्कूल ID दिखाएं

चरण 3: RKSK में पंजीकरण
        करें (10 मिनट)

चरण 4: मासिक मुफ्त पैड पाएं

PHC हेल्पलाइन: 104
महिला हेल्पलाइन: 181`,

    '6*4': `CON 🎯 पात्रता जांचें

अपनी आयु चुनें:

1. 10-14 वर्ष
2. 15-18 वर्ष
3. 19-25 वर्ष
4. 26 वर्ष और ऊपर
0. वापस`,

    '6*4*1': `END ✅ 10-14 वर्ष की योजनाएं

आप इनके लिए पात्र हैं:
1. RKSK — मुफ्त स्वास्थ्य सेवा
   📞 1800-180-1104
2. MHS — ₹6 में पैड
   📞 104
3. बेटी बचाओ बेटी पढ़ाओ
   📞 1091

आज ही आधार लेकर
नजदीकी PHC जाएं! 🌸`,

    '6*5': `END 🏥 नजदीकी स्वास्थ्य केंद्र

1. प्राथमिक स्वास्थ्य केंद्र
   दूरी: 1.2 किमी
   📞 +91 836-222-0000
   समय: सुबह 8 - शाम 4

2. ASHA कार्यकर्ता
   दूरी: 0.3 किमी
   📞 +91 9876543200
   समय: कभी भी कॉल करें

3. आंगनवाड़ी केंद्र
   दूरी: 0.8 किमी
   📞 +91 9876543201`,

    '0': `CON 🌐 भाषा चुनें

1. English (अंग्रेज़ी)
2. हिंदी
3. ಕನ್ನಡ (कन्नड़)
0. वापस`,
  },

  // ── Kannada ──
  kn: {
    main: `CON ಸಖಿ ಸೇವಾಗೆ ಸ್ವಾಗತ 🌸
ಋತುಚಕ್ರ ಆರೋಗ್ಯ & ಕಲ್ಯಾಣ

1. ಪಿರಿಯಡ್ ಟ್ರ್ಯಾಕಿಂಗ್
2. ಆರೋಗ್ಯ ಸಲಹೆಗಳು
3. ತುರ್ತು SOS
4. ಅನಾಮಧೇಯ ಪ್ರಶ್ನೆ
5. ಶಾಲಾ ನೈರ್ಮಲ್ಯ ವರದಿ
6. ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು
0. ಭಾಷೆ ಬದಲಿಸಿ`,

    '6': `CON 🏛️ ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು

10-19 ವರ್ಷ ಹೆಣ್ಣು ಮಕ್ಕಳಿಗೆ:

1. ಉಚಿತ ಪ್ಯಾಡ್ ಯೋಜನೆಗಳು
2. ಶಿಕ್ಷಣ ಯೋಜನೆಗಳು
3. ಹೆಣ್ಣು ಮಗು ಕಲ್ಯಾಣ
4. ಅರ್ಹತೆ ಪರಿಶೀಲಿಸಿ
5. ಹತ್ತಿರದ ಆರೋಗ್ಯ ಕೇಂದ್ರ
6. ಕರ್ನಾಟಕ ರಾಜ್ಯ ಯೋಜನೆಗಳು
0. ಹಿಂದೆ`,

    '6*1': `CON 🩺 ಉಚಿತ ಪ್ಯಾಡ್ ಯೋಜನೆಗಳು

1. RKSK — PHC ನಲ್ಲಿ ಉಚಿತ
   ವಯಸ್ಸು: 10-19 | ಎಲ್ಲಾ ರಾಜ್ಯಗಳು
   📞 1800-180-1104

2. MHS — ₹6 ರಲ್ಲಿ ASHA ಮೂಲಕ
   ವಯಸ್ಸು: 10-19 | ಗ್ರಾಮೀಣ
   📞 104

1. ಉಚಿತ ಪ್ಯಾಡ್ ಹೇಗೆ ಪಡೆಯುವುದು?
2. ಹತ್ತಿರದ ASHA ಕಾರ್ಯಕರ್ತ
0. ಹಿಂದೆ`,

    '6*1*1': `END 🌸 ಉಚಿತ ಪ್ಯಾಡ್ ಪಡೆಯುವ ವಿಧಾನ

ಹಂತ 1: ಹತ್ತಿರದ PHC ಅಥವಾ
        ಅಂಗನವಾಡಿಗೆ ಹೋಗಿ

ಹಂತ 2: ಆಧಾರ/ಶಾಲಾ ID ತೋರಿಸಿ

ಹಂತ 3: RKSK ನಲ್ಲಿ ನೋಂದಣಿ
        ಮಾಡಿ (10 ನಿಮಿಷ)

ಹಂತ 4: ಮಾಸಿಕ ಉಚಿತ ಪ್ಯಾಡ್!

PHC ಸಹಾಯ: 104`,

    '6*6': `END 🌺 ಕರ್ನಾಟಕ ರಾಜ್ಯ ಯೋಜನೆಗಳು

1. ಭಾಗ್ಯಲಕ್ಷ್ಮಿ ಯೋಜನೆ
   ₹1 ಲಕ್ಷ ಬಾಂಡ್ (BPL ಹೆಣ್ಣು)
   📞 080-22032536

2. ಉಚಿತ ಸೈಕಲ್ ಯೋಜನೆ
   8-10 ತರಗತಿ | ಸರ್ಕಾರಿ ಶಾಲೆ
   📞 1800-425-8884

3. ವಿದ್ಯಾಶ್ರೀ ವಿದ್ಯಾರ್ಥಿ ವೇತನ
   SC/ST/OBC ವಿದ್ಯಾರ್ಥಿಗಳು
   📞 080-23582234

ಅರ್ಜಿ: WCD ವಿಭಾಗ ಅಥವಾ
ಗ್ರಾಮ ಪಂಚಾಯತ್ 🏛️`,

    '6*4': `CON 🎯 ಅರ್ಹತೆ ಪರಿಶೀಲಿಸಿ

ನಿಮ್ಮ ವಯಸ್ಸು ಆಯ್ಕೆ ಮಾಡಿ:

1. 10-14 ವರ್ಷ
2. 15-18 ವರ್ಷ
3. 19-25 ವರ್ಷ
4. 26 ಮತ್ತು ಮೇಲ್ಪಟ್ಟ
0. ಹಿಂದೆ`,

    '6*4*1': `END ✅ 10-14 ವರ್ಷ ಯೋಜನೆಗಳು

ನೀವು ಅರ್ಹರಾಗಿದ್ದೀರಿ:
1. RKSK — ಉಚಿತ ಆರೋಗ್ಯ
   📞 1800-180-1104
2. MHS — ₹6 ರಲ್ಲಿ ಪ್ಯಾಡ್
   📞 104
3. ಬೇಟಿ ಬಚಾವೋ ಬೇಟಿ ಪಢಾವೋ
   📞 1091

ಆಧಾರ ಕಾರ್ಡ್ ತೆಗೆದುಕೊಂಡು
ಹತ್ತಿರದ PHC ಗೆ ಹೋಗಿ! 🌸`,

    '6*5': `END 🏥 ಹತ್ತಿರದ ಆರೋಗ್ಯ ಕೇಂದ್ರಗಳು

1. ಪ್ರಾಥಮಿಕ ಆರೋಗ್ಯ ಕೇಂದ್ರ
   ದೂರ: 1.2 ಕಿ.ಮೀ
   📞 +91 836-222-0000
   ಸಮಯ: ಬೆಳಿಗ್ಗೆ 8 - ಸಂಜೆ 4

2. ASHA ಕಾರ್ಯಕರ್ತ
   ದೂರ: 0.3 ಕಿ.ಮೀ
   📞 +91 9876543200
   ಸಮಯ: ಯಾವಾಗ ಬೇಕಾದರೂ

3. ಅಂಗನವಾಡಿ ಕೇಂದ್ರ
   ದೂರ: 0.8 ಕಿ.ಮೀ
   📞 +91 9876543201`,

    '3': `CON 🆘 ತುರ್ತು SOS

ಮುಖ್ಯ ನಂಬರ್‌ಗಳು:
📞 ಮಹಿಳಾ ಹೆಲ್ಪ್‌ಲೈನ್: 181
📞 ಮಕ್ಕಳ ಹೆಲ್ಪ್‌ಲೈನ್: 1098
📞 ಪೊಲೀಸ್: 100

1. ಈಗಲೇ ಶಿಕ್ಷಕರಿಗೆ ಅಲರ್ಟ್
2. NGO ಹೆಲ್ಪ್‌ಲೈನ್ ಅಲರ್ಟ್
3. ವೈದ್ಯಕೀಯ ಸಹಾಯ ಬೇಕು
0. ಹಿಂದೆ`,

    '3*1': `END 🆘 SOS ಅಲರ್ಟ್ ಕಳುಹಿಸಲಾಗಿದೆ!

ನಿಮ್ಮ ಶಿಕ್ಷಕರಿಗೆ ತಕ್ಷಣ
ತಿಳಿಸಲಾಗಿದೆ.

ಶಾಂತವಾಗಿರಿ. ಸುರಕ್ಷಿತವಾಗಿರಿ.
ಸಹಾಯ ಬರುತ್ತಿದೆ. 💕

ಮಹಿಳಾ ಹೆಲ್ಪ್‌ಲೈನ್: 181`,

    '0': `CON 🌐 ಭಾಷೆ ಆಯ್ಕೆ ಮಾಡಿ

1. English (ಇಂಗ್ಲಿಷ್)
2. हिंदी (ಹಿಂದಿ)
3. ಕನ್ನಡ
4. తెలుగు
5. தமிழ்
6. മലയാളം
7. मराठी
0. ಹಿಂದೆ`,
  },

  // ── Telugu ──
  te: {
    main: `CON సఖి సేవకు స్వాగతం 🌸
రుతుస్రావ ఆరోగ్యం & సంక్షేమం

1. పీరియడ్ ట్రాకింగ్
2. ఆరోగ్య చిట్కాలు
3. అత్యవసర SOS
4. అనామకంగా ప్రశ్నించు
5. పాఠశాల పరిశుభ్రత నివేదిక
6. ప్రభుత్వ పథకాలు
0. భాష మార్చు`,

    '1': `CON పీరియడ్ ట్రాకర్ 📅

1. ఈరోజు పీరియడ్ ప్రారంభమైంది
2. పీరియడ్ ముగింపు లాగ్ చేయి
3. తదుపరి పీరియడ్ తేదీ తెలుసుకో
4. నేటి చక్రం రోజు తెలుసుకో
5. పీరియడ్ రిమైండర్ సెట్ చేయి
0. ప్రధాన మెనూకు వెళ్ళు`,

    '1*1': `END ✅ ఈరోజు పీరియడ్ లాగ్ అయింది.

తదుపరి అంచనా పీరియడ్:
→ సుమారు 28 రోజుల తర్వాత

ఆరోగ్యంగా ఉండండి! 🌸
సఖి సేవ`,

    '1*3': `END 📅 తదుపరి పీరియడ్ అంచనా

మీ చివరి లాగ్ ఆధారంగా:
తదుపరి పీరియడ్: ~14 రోజుల్లో

సారవంతమైన విండో: రోజులు 11-17
ఓవ్యులేషన్: రోజు 14`,

    '2': `CON ఆరోగ్య చిట్కాలు 💊

1. నేటి చిట్కా
2. పోషకాహార చిట్కాలు
3. వ్యాయామ చిట్కాలు
4. పరిశుభ్రత చిట్కాలు
5. మిథ్య బస్టర్
6. మానసిక ఆరోగ్య చిట్కాలు
0. వెనక్కు`,

    '2*1': `END 💡 నేటి ఆరోగ్య చిట్కా

"ప్యాడ్‌ను 4-6 గంటలకు ఒకసారి
మార్చండి, తేలికపాటి ఫ్లో రోజులలో
కూడా, ఇన్ఫెక్షన్ నివారించడానికి."

మరిన్ని చిట్కాలకు:
sakhi-seva.in/awareness`,

    '2*5': `END 🔬 మిథ్య బస్టర్!

మిథ్య: పీరియడ్స్ సమయంలో
పాఠశాలకు వెళ్ళకూడదు.

నిజం: పాఠశాలకు తప్పకుండా
వెళ్ళవచ్చు! ఇది సాధారణమే. 📚`,

    '3': `CON 🆘 అత్యవసర SOS

ముఖ్యమైన నంబర్లు:
📞 మహిళా హెల్ప్‌లైన్: 181
📞 బాల హెల్ప్‌లైన్: 1098
📞 పోలీసు: 100

1. ఇప్పుడే టీచర్‌కు అలర్ట్
2. NGO హెల్ప్‌లైన్ అలర్ట్
3. వైద్య సహాయం కావాలి
0. వెనక్కు`,

    '3*1': `END 🆘 SOS అలర్ట్ పంపబడింది!

మీ టీచర్‌కు వెంటనే
తెలియజేయబడింది.

శాంతంగా ఉండండి. సురక్షితంగా ఉండండి.
సహాయం వస్తోంది. 💕

మహిళా హెల్ప్‌లైన్: 181`,

    '4': `CON 🛡️ అనామక ప్రశ్నలు

మీ గుర్తింపు సురక్షితం.

1. అనియమిత పీరియడ్స్
2. నొప్పి తగ్గించడం ఎలా
3. PCOS సమాచారం
4. డాక్టర్‌ని ఎప్పుడు చూడాలి
5. పీరియడ్ పరిశుభ్రత
6. మిథ్యలు & నిజాలు
0. వెనక్కు`,

    '4*2': `END 💊 నొప్పి నివారణ

సహజ పరిష్కారాలు:
✓ పొట్టపై వెచ్చని నీటి సంచి
✓ 15 నిమిషాలు నడవడం
✓ అల్లం/కొమ్మళ్ళ టీ
✓ తేలికపాటి యోగ

తీవ్రమైన నొప్పి (7+/10)?
→ డాక్టర్‌ని చూడండి!
PHC: 104`,

    '5': `CON 🏫 పాఠశాల పరిశుభ్రత నివేదిక

అనామకంగా నివేదించు.
సమస్య ఏమిటి?

1. టాయిలెట్లలో నీరు లేదు
2. శానిటరీ ప్యాడ్లు లేవు
3. మురికి/పాడైన టాయిలెట్లు
4. సబ్బు అందుబాటులో లేదు
5. ఉపాధ్యాయుల శిక్షణ అవసరం
0. వెనక్కు`,

    '5*1': `END ✅ నివేదిక సమర్పించబడింది!

సమస్య: నీటి కొరత
స్థితి: NGO కి పంపబడింది

నివేదిక ID: #RPT${Math.floor(Math.random() * 9000 + 1000)}
చర్య: 48 గంటల్లో

ధన్యవాదాలు! మీ నివేదిక
అమ్మాయిలు పాఠశాలలో
ఉండటానికి సహాయపడుతుంది. 🌸`,

    '6': `CON 🏛️ ప్రభుత్వ పథకాలు

10-19 సంవత్సరాల బాలికలకు:

1. ఉచిత ప్యాడ్ పథకాలు
2. విద్య పథకాలు
3. బాలికల సంక్షేమం
4. అర్హత తనిఖీ చేయండి
5. దగ్గరలోని ఆరోగ్య కేంద్రం
6. ఆంధ్రప్రదేశ్/తెలంగాణ పథకాలు
0. వెనక్కు`,

    '6*1': `CON 🩺 ఉచిత ప్యాడ్ పథకాలు

1. RKSK — PHC లో ఉచితంగా
   వయస్సు: 10-19 | అన్ని రాష్ట్రాలు
   📞 1800-180-1104

2. MHS — ₹6 కి ASHA ద్వారా
   వయస్సు: 10-19 | గ్రామీణ
   📞 104

1. ఉచిత ప్యాడ్లు ఎలా పొందాలి?
2. దగ్గరలోని ASHA కార్యకర్త
0. వెనక్కు`,

    '6*4': `CON 🎯 అర్హత తనిఖీ

మీ వయస్సు ఎంచుకోండి:

1. 10-14 సంవత్సరాలు
2. 15-18 సంవత్సరాలు
3. 19-25 సంవత్సరాలు
4. 26 మరియు పైన
0. వెనక్కు`,

    '6*4*1': `END ✅ 10-14 సంవత్సరాల పథకాలు

మీరు అర్హులు:
1. RKSK — ఉచిత ఆరోగ్య సేవలు
   📞 1800-180-1104
2. MHS — ₹6 కి ప్యాడ్లు
   📞 104
3. బేటీ బచావో బేటీ పఢావో
   📞 1091

ఆధార్ కార్డ్ తీసుకుని
దగ్గరలోని PHC కి వెళ్ళండి! 🌸`,

    '6*5': `END 🏥 దగ్గరలోని ఆరోగ్య కేంద్రాలు

1. ప్రాథమిక ఆరోగ్య కేంద్రం
   దూరం: 1.2 కి.మీ
   📞 +91 836-222-0000
   సమయం: ఉ.8 - సా.4

2. ASHA కార్యకర్త
   దూరం: 0.3 కి.మీ
   📞 +91 9876543200
   సమయం: ఎప్పుడైనా కాల్ చేయండి`,

    '0': `CON 🌐 భాష ఎంచుకోండి

1. English (ఇంగ్లీష్)
2. हिंदी (హిందీ)
3. ಕನ್ನಡ (కన్నడ)
4. తెలుగు
5. தமிழ் (తమిళం)
6. മലയാളം (మలయాళం)
7. मराठी (మరాఠీ)
0. వెనక్కు`,
  },

  // ── Tamil ──
  ta: {
    main: `CON சகி சேவைக்கு வரவேற்கிறோம் 🌸
மாதவிடாய் ஆரோக்கியம் & நலன்

1. பீரியட் ட்ராக்கிங்
2. ஆரோக்கிய குறிப்புகள்
3. அவசர SOS
4. அடையாளமின்றி கேள்
5. பள்ளி சுகாதார புகார்
6. அரசு திட்டங்கள்
0. மொழி மாற்று`,

    '1': `CON பீரியட் ட்ராக்கர் 📅

1. இன்று பீரியட் தொடங்கியது
2. பீரியட் முடிவை பதிவு செய்
3. அடுத்த பீரியட் தேதி தெரிந்துகொள்
4. இன்றைய சைக்கிள் நாள் தெரிந்துகொள்
5. பீரியட் ரிமைண்டர் அமை
0. முகப்பு மெனுவுக்குத் திரும்பு`,

    '1*1': `END ✅ இன்று பீரியட் தொடக்கம் பதிவானது.

அடுத்த தேதி:
→ சுமார் 28 நாட்களில்

ஆரோக்கியமாக இருங்கள்! 🌸
சகி சேவை`,

    '2': `CON ஆரோக்கிய குறிப்புகள் 💊

1. இன்றைய குறிப்பு
2. ஊட்டச்சத்து குறிப்புகள்
3. உடற்பயிற்சி குறிப்புகள்
4. சுகாதார குறிப்புகள்
5. மூடநம்பிக்கை நாசினி
6. மனநல குறிப்புகள்
0. பின்னால்`,

    '2*5': `END 🔬 மூடநம்பிக்கை நாசினி!

மூடநம்பிக்கை: மாதவிடாய் நேரத்தில்
பள்ளிக்கு செல்லக்கூடாது.

உண்மை: தாராளமாக செல்லலாம்!
மாதவிடாய் சாதாரணமானது. 📚`,

    '3': `CON 🆘 அவசர SOS

முக்கிய எண்கள்:
📞 பெண்கள் உதவி: 181
📞 குழந்தை உதவி: 1098
📞 காவல்துறை: 100

1. இப்போது ஆசிரியருக்கு அலர்ட்
2. NGO உதவி அலர்ட்
3. மருத்துவ உதவி தேவை
0. பின்னால்`,

    '3*1': `END 🆘 SOS அலர்ட் அனுப்பப்பட்டது!

உங்கள் ஆசிரியருக்கு உடனடியாக
தெரிவிக்கப்பட்டது.

அமைதியாக இருங்கள். 💕
பெண்கள் உதவி: 181`,

    '4': `CON 🛡️ அடையாளமின்றி கேள்

உங்கள் அடையாளம் பாதுகாப்பானது.

1. ஒழுங்கற்ற மாதவிடாய்
2. வலியை எப்படி குறைப்பது
3. PCOS தகவல்
4. மருத்துவரை எப்போது சந்திப்பது
5. மாதவிடாய் சுகாதாரம்
6. மூடநம்பிக்கைகள் & உண்மைகள்
0. பின்னால்`,

    '4*2': `END 💊 வலி நிவாரணம்

இயற்கை தீர்வுகள்:
✓ வயிற்றில் சூடான ஒத்தடம்
✓ 15 நிமிட நடை
✓ இஞ்சி/கெமோமில் தேநீர்
✓ லேசான யோகா

கடுமையான வலி (7+/10)?
→ மருத்துவரை சந்தியுங்கள்!
PHC: 104`,

    '5': `CON 🏫 பள்ளி சுகாதார புகார்

அடையாளமின்றி புகார் செய்யுங்கள்.
பிரச்சனை என்ன?

1. கழிவறையில் தண்ணீர் இல்லை
2. சுகாதார பேடுகள் இல்லை
3. அழுக்கான/உடைந்த கழிவறைகள்
4. சோப்பு இல்லை
5. ஆசிரியர் பயிற்சி தேவை
0. பின்னால்`,

    '5*1': `END ✅ புகார் சமர்ப்பிக்கப்பட்டது!

பிரச்சனை: தண்ணீர் தட்டுப்பாடு
நிலை: NGO க்கு அனுப்பப்பட்டது

புகார் ID: #RPT${Math.floor(Math.random() * 9000 + 1000)}
நடவடிக்கை: 48 மணி நேரத்தில்

நன்றி! 🌸`,

    '6': `CON 🏛️ அரசு திட்டங்கள்

10-19 வயது பெண்களுக்கு:

1. இலவச பேடு திட்டங்கள்
2. கல்வி திட்டங்கள்
3. பெண் குழந்தை நலன்
4. தகுதி சரிபார்க்கவும்
5. அருகிலுள்ள சுகாதார மையம்
6. தமிழ்நாடு திட்டங்கள்
0. பின்னால்`,

    '6*5': `END 🏥 அருகிலுள்ள சுகாதார மையங்கள்

1. முதன்மை சுகாதார மையம்
   தூரம்: 1.2 கி.மீ
   📞 +91 836-222-0000
   நேரம்: காலை 8 - மாலை 4

2. ASHA தொழிலாளர்
   தூரம்: 0.3 கி.மீ
   📞 +91 9876543200
   நேரம்: எப்போதும்`,

    '0': `CON 🌐 மொழி தேர்வு

1. English (ஆங்கிலம்)
2. हिंदी (இந்தி)
3. ಕನ್ನಡ (கன்னடம்)
4. తెలుగు (தெலுங்கு)
5. தமிழ்
6. മലയാളം (மலையாளம்)
7. मराठी (மராட்டி)
0. பின்னால்`,
  },

  // ── Malayalam ──
  ml: {
    main: `CON സഖി സേവയിലേക്ക് സ്വാഗതം 🌸
ആർത്തവ ആരോഗ്യം & ക്ഷേമം

1. പിരിയഡ് ട്രാക്കിങ്
2. ആരോഗ്യ നുറുങ്ങുകൾ
3. അടിയന്തിര SOS
4. അജ്ഞാതമായ ചോദ്യം
5. സ്കൂൾ ശുചിത്വ റിപ്പോർട്ട്
6. സർക്കാർ പദ്ധതികൾ
0. ഭാഷ മാറ്റുക`,

    '1': `CON പിരിയഡ് ട്രാക്കർ 📅

1. ഇന്ന് പിരിയഡ് ആരംഭിച്ചു
2. പിരിയഡ് അവസാനം ലോഗ് ചെയ്യൂ
3. അടുത്ത പിരിയഡ് തീയതി അറിയൂ
4. ഇന്നത്തെ ചക്ര ദിവസം അറിയൂ
5. പിരിയഡ് റിമൈൻഡർ സജ്ജമാക്കൂ
0. ഹോം മെനുവിലേക്ക് തിരിക`,

    '1*1': `END ✅ ഇന്ന് പിരിയഡ് ആരംഭം ലോഗ് ആയി.

അടുത്ത അനുമാന തീയതി:
→ ഏകദേശം 28 ദിവസത്തിനുള്ളിൽ

ആരോഗ്യത്തോടെ ഇരിക്കൂ! 🌸
സഖി സേവ`,

    '2': `CON ആരോഗ്യ നുറുങ്ങുകൾ 💊

1. ഇന്നത്തെ നുറുങ്ങ്
2. പോഷകാഹാര നുറുങ്ങുകൾ
3. വ്യായാമ നുറുങ്ങുകൾ
4. ശുചിത്വ നുറുങ്ങുകൾ
5. മിഥ്യ ബസ്റ്റർ
6. മാനസികാരോഗ്യ നുറുങ്ങുകൾ
0. പിന്നോട്ട്`,

    '2*5': `END 🔬 മിഥ്യ ബസ്റ്ററർ!

മിഥ്യ: ആർത്തവ സമയത്ത്
സ്കൂളിൽ പോകരുത്.

സത്യം: തീർച്ചയായും പോകാം!
ആർത്തവം സ്വാഭാവികമാണ്. 📚`,

    '3': `CON 🆘 അടിയന്തിര SOS

പ്രധാന നമ്പറുകൾ:
📞 വനിതാ ഹെൽപ്‌ലൈൻ: 181
📞 ശിശു ഹെൽപ്‌ലൈൻ: 1098
📞 പോലീസ്: 100

1. ഇപ്പോൾ ടീച്ചർക്ക് അലർട്ട്
2. NGO ഹെൽപ്‌ലൈൻ അലർട്ട്
3. വൈദ്യ സഹായം വേണം
0. പിന്നോട്ട്`,

    '3*1': `END 🆘 SOS അലർട്ട് അയച്ചു!

നിങ്ങളുടെ ടീച്ചർക്ക് ഉടൻ
അറിയിക്കുകയുണ്ടായി.

ശാന്തമായിരിക്കൂ. 💕
വനിതാ ഹെൽപ്‌ലൈൻ: 181`,

    '4': `CON 🛡️ അജ്ഞാത ചോദ്യങ്ങൾ

നിങ്ങളുടെ ഐഡന്റിറ്റി സുരക്ഷിതമാണ്.

1. ക്രമരഹിത ആർത്തവം
2. വേദന കുറയ്ക്കാൻ
3. PCOS വിവരം
4. ഡോക്ടറെ എപ്പോൾ കാണണം
5. പിരിയഡ് ശുചിത്വം
6. മിഥ്യകൾ & വസ്തുതകൾ
0. പിന്നോട്ട്`,

    '4*2': `END 💊 വേദന ആശ്വാസം

സ്വാഭാവിക പരിഹാരങ്ങൾ:
✓ വയറ്റിൽ ചൂടുവെള്ള ബാഗ്
✓ 15 മിനിറ്റ് നടത്തം
✓ ഇഞ്ചി/കമോമൈൽ ചായ
✓ ലഘു യോഗ

കഠിന വേദന (7+/10)?
→ ഡോക്ടറെ കാണൂ!
PHC: 104`,

    '5': `CON 🏫 സ്കൂൾ ശുചിത്വ റിപ്പോർട്ട്

അജ്ഞാതമായി റിപ്പോർട്ട് ചെയ്യൂ.
പ്രശ്നം എന്താണ്?

1. ടോയ്‌ലറ്റിൽ വെള്ളം ഇല്ല
2. സാനിറ്ററി പ്യാഡുകൾ ഇല്ല
3. വൃത്തിഹീനമായ ടോയ്‌ലറ്റ്
4. സോപ്പ് ലഭ്യമല്ല
5. ടീച്ചർ പരിശീലനം ആവശ്യം
0. പിന്നോട്ട്`,

    '5*1': `END ✅ റിപ്പോർട്ട് സമർപ്പിച്ചു!

പ്രശ്നം: ജലക്ഷാമം
നില: NGO ക്കു അയച്ചു

റിപ്പോർട്ട് ID: #RPT${Math.floor(Math.random() * 9000 + 1000)}
നടപടി: 48 മണിക്കൂറിനുള്ളിൽ

നന്ദി! 🌸`,

    '6': `CON 🏛️ സർക്കാർ പദ്ധതികൾ

10-19 വയസ്സുള്ള പെൺകുട്ടികൾക്ക്:

1. സൗജന്യ പ്യാഡ് പദ്ധതികൾ
2. വിദ്യാഭ്യാസ പദ്ധതികൾ
3. ബാലിക ക്ഷേമം
4. അർഹത പരിശോധിക്കൂ
5. അടുത്തുള്ള ആരോഗ്യ കേന്ദ്രം
6. കേരള സർക്കാർ പദ്ധതികൾ
0. പിന്നോട്ട്`,

    '6*5': `END 🏥 അടുത്തുള്ള ആരോഗ്യ കേന്ദ്രങ്ങൾ

1. പ്രാഥമിക ആരോഗ്യ കേന്ദ്രം
   ദൂരം: 1.2 കി.മീ
   📞 +91 836-222-0000
   സമയം: രാ.8 - സ.4

2. ASHA പ്രവർത്തക
   ദൂരം: 0.3 കി.മീ
   📞 +91 9876543200
   സമയം: എപ്പോൾ വേണമെങ്കിലും`,

    '0': `CON 🌐 ഭാഷ തിരഞ്ഞെടുക്കൂ

1. English (ഇംഗ്ലീഷ്)
2. हिंदी (ഹിന്ദി)
3. ಕನ್ನಡ (കന്നഡ)
4. తెలుగు (തെലുഗ്)
5. தமிழ் (തമിഴ്)
6. മലയാളം
7. मराठी (മറാഠി)
0. പിന്നോട്ട്`,
  },

  // ── Marathi ──
  mr: {
    main: `CON सखी सेवामध्ये आपले स्वागत आहे 🌸
मासिक पाळी आरोग्य आणि कल्याण

1. पीरियड ट्रॅकिंग
2. आरोग्य टिप्स
3. आपत्कालीन SOS
4. अनामिक प्रश्न
5. शाळा स्वच्छता तक्रार
6. सरकारी योजना
0. भाषा बदला`,

    '1': `CON पीरियड ट्रॅकर 📅

1. आज पीरियड सुरू झाली
2. पीरियड संपल्याचे नोंदवा
3. पुढील पीरियडची तारीख जाणा
4. आजचा चक्र दिवस जाणा
5. पीरियड रिमाइंडर सेट करा
0. मुख्य मेनूवर परत`,

    '1*1': `END ✅ आजची पीरियड सुरुवात नोंदवली.

पुढील अपेक्षित पीरियड:
→ सुमारे 28 दिवसांनी

निरोगी रहा! 🌸
सखी सेवा`,

    '2': `CON आरोग्य टिप्स 💊

1. आजची टिप
2. पोषण टिप्स
3. व्यायाम टिप्स
4. स्वच्छता टिप्स
5. गैरसमज निवारण
6. मानसिक आरोग्य टिप्स
0. परत`,

    '2*5': `END 🔬 गैरसमज निवारण!

गैरसमज: पाळीच्या काळात
शाळेत जाऊ नये.

सत्य: नक्कीच जाऊ शकता!
मासिक पाळी सामान्य आहे. 📚`,

    '3': `CON 🆘 आपत्कालीन SOS

महत्त्वाचे क्रमांक:
📞 महिला हेल्पलाइन: 181
📞 बाल हेल्पलाइन: 1098
📞 पोलीस: 100

1. आत्ता शिक्षकाला अलर्ट
2. NGO हेल्पलाइन अलर्ट
3. वैद्यकीय मदत हवी
0. परत`,

    '3*1': `END 🆘 SOS अलर्ट पाठवला!

तुमच्या शिक्षकाला तातडीने
कळवण्यात आले आहे.

शांत रहा. सुरक्षित रहा. 💕
महिला हेल्पलाइन: 181`,

    '4': `CON 🛡️ अनामिक प्रश्न

तुमची ओळख सुरक्षित आहे.

1. अनियमित पाळी
2. वेदना कशी कमी करावी
3. PCOS माहिती
4. डॉक्टरकडे कधी जावे
5. पाळी स्वच्छता
6. गैरसमज व तथ्ये
0. परत`,

    '4*2': `END 💊 वेदना निवारण

नैसर्गिक उपाय:
✓ पोटावर गरम पाण्याची पिशवी
✓ 15 मिनिटांची चाल
✓ आले/कॅमोमाइल चहा
✓ हलका योग

तीव्र वेदना (7+/10)?
→ डॉक्टरकडे जा!
PHC: 104`,

    '5': `CON 🏫 शाळा स्वच्छता तक्रार

अनामिकपणे तक्रार करा.
काय समस्या आहे?

1. शौचालयात पाणी नाही
2. सॅनिटरी पॅड नाहीत
3. घाणेरडे/मोडके शौचालय
4. साबण उपलब्ध नाही
5. शिक्षक प्रशिक्षण आवश्यक
0. परत`,

    '5*1': `END ✅ तक्रार सादर केली!

समस्या: पाण्याची टंचाई
स्थिती: NGO ला पाठवले

तक्रार ID: #RPT${Math.floor(Math.random() * 9000 + 1000)}
कारवाई: 48 तासांत

धन्यवाद! 🌸`,

    '6': `CON 🏛️ सरकारी योजना

10-19 वर्षे मुलींसाठी:

1. मोफत पॅड योजना
2. शिक्षण योजना
3. मुलगी कल्याण योजना
4. पात्रता तपासा
5. जवळील आरोग्य केंद्र
6. महाराष्ट्र राज्य योजना
0. परत`,

    '6*5': `END 🏥 जवळील आरोग्य केंद्रे

1. प्राथमिक आरोग्य केंद्र
   अंतर: 1.2 किमी
   📞 +91 836-222-0000
   वेळ: सकाळी 8 - सायंकाळी 4

2. ASHA कार्यकर्ता
   अंतर: 0.3 किमी
   📞 +91 9876543200
   वेळ: कधीही कॉल करा`,

    '0': `CON 🌐 भाषा निवडा

1. English (इंग्रजी)
2. हिंदी
3. ಕನ್ನಡ (कन्नड)
4. తెలుగు (तेलुगु)
5. தமிழ் (तमिळ)
6. മലയാളം (मल्याळम)
7. मराठी
0. परत`,
  },
};

// Resolve menu key — handles multi-level paths
const resolveMenu = (lang, text, sessionData) => {
  const langMenus = menus[lang] || menus.en;

  // Build the lookup key from session history
  const key = sessionData.path || 'main';
  if (!text || text === '*123#' || text === '*1212#') return langMenus.main || menus.en.main;

  const newPath = key === 'main' ? text : `${key}*${text}`;

  // Look up exact path
  if (langMenus[newPath]) return { response: langMenus[newPath], newPath };
  if (menus.en[newPath]) return { response: menus.en[newPath], newPath };

  // Fallback
  return { response: `END Sorry, that option is not available yet.\n\nDial *1212# to start over.\nWomen Helpline: 181`, newPath };
};

module.exports = (store) => {
  const router = express.Router();

  // Main USSD handler — Africa's Talking / telecom compatible format
  router.post('/', (req, res) => {
    const { sessionId, serviceCode, phoneNumber, text = '' } = req.body;

    if (!sessionId) return res.status(400).json({ error: 'sessionId is required' });

    // Get or create session
    if (!store.ussdSessions[sessionId]) {
      store.ussdSessions[sessionId] = {
        id: sessionId,
        phone: phoneNumber,
        lang: 'en',
        path: 'main',
        startedAt: new Date().toISOString(),
        interactions: 0,
      };
    }

    const session = store.ussdSessions[sessionId];
    session.interactions++;
    session.lastActivity = new Date().toISOString();

    // Language detection from text sequence
    if (text === '0*1') session.lang = 'en';
    if (text === '0*2') session.lang = 'hi';
    if (text === '0*3') session.lang = 'kn';
    if (text === '0*4') session.lang = 'te';
    if (text === '0*5') session.lang = 'ta';
    if (text === '0*6') session.lang = 'ml';
    if (text === '0*7') session.lang = 'mr';

    // Parse the full input path
    const parts = text ? text.split('*') : [];
    const lastInput = parts[parts.length - 1] || '';

    // Rebuild full path key from text string
    const pathKey = text || 'main';
    const langMenus = menus[session.lang] || menus.en;

    let response;
    if (serviceCode === '*12122#' || text === '*12122#') {
      const user = store.users.find(u => u.phone === phoneNumber) || store.users.find(u => u.id === '2'); // Fallback Priya
      response = `END 🚨 EMERGENCY PANIC DIALED!\nSimulating direct telecom rescue call...\n\nCalling Guardian: ${user.emergencyContactName || 'ASHA Worker'} (${user.emergencyContactNumber || '+91 9876543210'})\nRelationship: ${user.relationship || 'Guardian'}\nNGO Helpline: ${user.ngoHelpline || '+91 9876543210'}\nWomen Safety: ${user.womenSafetyHelpline || '181'}\nAmbulance No: ${user.ambulanceNumber || '108'}\n\nHelp is dispatched. Stay calm! 💕`;
    } else if (!text || text === '' || text === '*1212#' || text === '*123#') {
      // First dial — show main menu
      response = langMenus.main || menus.en.main;
      session.path = 'main';
    } else {
      // Look up the full path
      response = langMenus[pathKey] || menus.en[pathKey];
      if (!response) {
        response = `END Sorry, option not available.\nDial *1212# to start.\nHelpline: 181`;
      }
      session.path = pathKey;
    }

    // Log session interaction
    console.log(`📱 USSD [${session.lang.toUpperCase()}] Session: ${sessionId.slice(0, 8)}... Input: "${text}" → Path: ${pathKey}`);

    // Return plain text for telecom gateway
    res.set('Content-Type', 'text/plain');
    res.send(response);
  });

  // GET active USSD sessions (admin)
  router.get('/sessions', (req, res) => {
    const sessions = Object.values(store.ussdSessions);
    res.json({ total: sessions.length, active: sessions.filter(s => s.interactions > 0), sessions });
  });

  // GET USSD analytics
  router.get('/analytics', (req, res) => {
    const sessions = Object.values(store.ussdSessions);
    const langBreakdown = { en: 0, hi: 0, kn: 0 };
    sessions.forEach(s => { if (langBreakdown[s.lang] !== undefined) langBreakdown[s.lang]++; });
    res.json({
      totalSessions: sessions.length,
      totalInteractions: sessions.reduce((a, s) => a + s.interactions, 0),
      languageBreakdown: langBreakdown,
      popularPaths: ['6*1', '2*5', '3*1', '4*2', '5*1', '6*4*1'],
    });
  });

  // DELETE session (cleanup)
  router.delete('/sessions/:id', (req, res) => {
    delete store.ussdSessions[req.params.id];
    res.json({ message: 'Session cleared' });
  });

  return router;
};
