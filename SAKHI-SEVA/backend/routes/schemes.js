const express = require('express');

const schemesData = [
  {
    id: 1, name: 'Rashtriya Kishor Swasthya Karyakram (RKSK)',
    nameHi: 'राष्ट्रीय किशोर स्वास्थ्य कार्यक्रम', nameKn: 'ರಾಷ್ಟ್ರೀಯ ಕಿಶೋರ ಆರೋಗ್ಯ ಕಾರ್ಯಕ್ರಮ',
    ministry: 'Ministry of Health & Family Welfare', type: 'Central', category: 'menstrual',
    benefit: 'Free menstrual health services, counseling, and sanitary napkins at health centers',
    eligibility: { minAge: 10, maxAge: 19, gender: 'female', bplRequired: false, rural: false },
    documents: ['Aadhar Card', 'Age Proof'], helpline: '1800-180-1104',
    website: 'nhm.gov.in', states: 'All States', tags: ['Free Pads', 'Health', 'Counseling'],
  },
  {
    id: 2, name: 'Menstrual Hygiene Scheme (MHS)',
    nameHi: 'मासिक धर्म स्वच्छता योजना', nameKn: 'ಮಾಸಿಕ ಸ್ವಚ್ಛತಾ ಯೋಜನೆ',
    ministry: 'Ministry of Health & Family Welfare', type: 'Central', category: 'menstrual',
    benefit: '6 subsidized sanitary napkins per month at ₹6 via ASHA workers',
    eligibility: { minAge: 10, maxAge: 19, gender: 'female', bplRequired: false, rural: true },
    documents: ['Aadhar Card', 'Village Proof'], helpline: '104',
    website: 'nhm.gov.in/mhs', states: 'Rural — All States', tags: ['Subsidized Pads', 'Rural', 'ASHA'],
  },
  {
    id: 3, name: 'Beti Bachao Beti Padhao (BBBP)',
    nameHi: 'बेटी बचाओ बेटी पढ़ाओ', nameKn: 'ಬೇಟಿ ಬಚಾವೋ ಬೇಟಿ ಪಢಾವೋ',
    ministry: 'Ministry of Women & Child Development', type: 'Central', category: 'education',
    benefit: 'Scholarships, education support, and girl child welfare programs',
    eligibility: { minAge: 0, maxAge: 18, gender: 'female', bplRequired: false, schoolRequired: true },
    documents: ['Birth Certificate', 'School Proof', 'Parent Aadhar'], helpline: '1091',
    website: 'wcd.nic.in/bbbp', states: 'All States', tags: ['Education', 'Scholarship', 'Girl Child'],
  },
  {
    id: 4, name: 'Kishori Shakti Yojana (KSY)',
    nameHi: 'किशोरी शक्ति योजना', nameKn: 'ಕಿಶೋರಿ ಶಕ್ತಿ ಯೋಜನೆ',
    ministry: 'Ministry of Women & Child Development', type: 'Central', category: 'menstrual',
    benefit: 'Nutrition, health education, life skills, vocational training for adolescent girls',
    eligibility: { minAge: 11, maxAge: 18, gender: 'female', bplRequired: true },
    documents: ['Age Proof', 'BPL Card', 'Aadhar'], helpline: '1800-180-1104',
    website: 'wcd.nic.in/ksy', states: 'All States (selected districts)', tags: ['Nutrition', 'BPL', 'Training'],
  },
  {
    id: 5, name: 'Sukanya Samridhi Yojana (SSY)',
    nameHi: 'सुकन्या समृद्धि योजना', nameKn: 'ಸುಕನ್ಯಾ ಸಮೃದ್ಧಿ ಯೋಜನೆ',
    ministry: 'Ministry of Finance', type: 'Central', category: 'finance',
    benefit: 'High-interest savings scheme for girl child — up to 8.2% interest, tax-free',
    eligibility: { minAge: 0, maxAge: 10, gender: 'female', bplRequired: false },
    documents: ['Birth Certificate', 'Parent Aadhar', 'Address Proof'], helpline: '1800-266-6868',
    website: 'india.gov.in/ssy', states: 'All States', tags: ['Savings', 'Finance', 'Tax Free'],
  },
  {
    id: 6, name: 'Karnataka Bhagyalakshmi Scheme',
    nameHi: 'कर्नाटक भाग्यलक्ष्मी योजना', nameKn: 'ಕರ್ನಾಟಕ ಭಾಗ್ಯಲಕ್ಷ್ಮಿ ಯೋಜನೆ',
    ministry: 'Karnataka State WCD', type: 'State', category: 'welfare',
    benefit: '₹1 lakh bond at birth + scholarships for BPL girl children in Karnataka',
    eligibility: { minAge: 0, maxAge: 18, gender: 'female', bplRequired: true, state: 'Karnataka' },
    documents: ['BPL Card', 'Birth Certificate', 'Aadhar', 'Bank Account'], helpline: '080-22032536',
    website: 'wcd.kar.nic.in', states: 'Karnataka Only', tags: ['BPL', 'Karnataka', 'Bond', 'Scholarship'],
  },
  {
    id: 7, name: 'Free Bicycle Scheme for Girl Students',
    nameHi: 'छात्राओं के लिए नि:शुल्क साइकिल योजना', nameKn: 'ವಿದ್ಯಾರ್ಥಿನಿಯರಿಗೆ ಉಚಿತ ಸೈಕಲ್ ಯೋಜನೆ',
    ministry: 'State Education Departments', type: 'State', category: 'education',
    benefit: 'Free bicycle for girl students in classes 8–10 in government schools',
    eligibility: { minAge: 12, maxAge: 16, gender: 'female', schoolRequired: true, govtSchool: true },
    documents: ['School ID', 'Parent Aadhar', 'Address Proof'], helpline: '1800-425-8884',
    website: 'schooleducation.kar.nic.in', states: 'Karnataka, MH, TN, MP', tags: ['Bicycle', 'Transport', 'Education'],
  },
  {
    id: 8, name: 'Pradhan Mantri Matru Vandana Yojana (PMMVY)',
    nameHi: 'प्रधानमंत्री मातृ वंदना योजना', nameKn: 'ಪ್ರಧಾನ ಮಂತ್ರಿ ಮಾತೃ ವಂದನಾ ಯೋಜನೆ',
    ministry: 'Ministry of Women & Child Development', type: 'Central', category: 'welfare',
    benefit: '₹5,000 in 3 installments for first live birth — nutrition and health',
    eligibility: { minAge: 18, maxAge: 99, gender: 'female', pregnant: true },
    documents: ['Aadhar', 'Bank Passbook', 'MCP Card'], helpline: '011-23388253',
    website: 'pmmvy.nic.in', states: 'All States', tags: ['Maternity', 'Cash', 'Nutrition'],
  },
];

const nearbyHealthCentres = [
  { id: 1, name: 'Primary Health Centre, Hubli', type: 'PHC', distance: '1.2 km', services: ['Free pads', 'Counseling', 'RKSK'], phone: '+91 836-222-0000', open: '8AM–4PM', lat: 15.3647, lng: 75.1240 },
  { id: 2, name: 'Community Health Centre, Dharwad', type: 'CHC', distance: '4.5 km', services: ['All RKSK', 'Gynecologist', 'Ultrasound'], phone: '+91 836-244-0001', open: '24 Hours', lat: 15.4589, lng: 75.0078 },
  { id: 3, name: 'ASHA Worker — Savita Devi', type: 'ASHA', distance: '0.3 km', services: ['Subsidized pads ₹6', 'Home visits', 'Awareness'], phone: '+91 9876543200', open: 'Call anytime', lat: 15.3640, lng: 75.1230 },
  { id: 4, name: 'Anganwadi Centre No.42', type: 'AWC', distance: '0.8 km', services: ['Nutrition', 'Health checkups', 'KSY'], phone: '+91 9876543201', open: '9AM–3PM', lat: 15.3655, lng: 75.1250 },
];

module.exports = (store) => {
  const router = express.Router();

  // GET all schemes with optional filters
  router.get('/', (req, res) => {
    const { category, type, state, q } = req.query;
    let list = [...schemesData];
    if (category) list = list.filter(s => s.category === category);
    if (type) list = list.filter(s => s.type === type);
    if (state) list = list.filter(s => s.states.toLowerCase().includes(state.toLowerCase()) || s.states === 'All States');
    if (q) {
      const query = q.toLowerCase();
      list = list.filter(s => s.name.toLowerCase().includes(query) || s.benefit.toLowerCase().includes(query) || s.tags.some(t => t.toLowerCase().includes(query)));
    }
    res.json({ total: list.length, schemes: list });
  });

  // GET single scheme
  router.get('/:id', (req, res) => {
    const scheme = schemesData.find(s => s.id === Number(req.params.id));
    if (!scheme) return res.status(404).json({ error: 'Scheme not found' });
    res.json(scheme);
  });

  // POST eligibility check — AI recommender
  router.post('/check-eligibility', (req, res) => {
    const { age, bpl = false, enrolled = true, state = '', rural = true, pregnant = false } = req.body;
    if (age === undefined || age === null) return res.status(400).json({ error: 'age is required' });

    const ageNum = Number(age);
    const eligible = schemesData.filter(s => {
      const e = s.eligibility;
      if (ageNum < e.minAge || ageNum > e.maxAge) return false;
      if (e.bplRequired && !bpl) return false;
      if (e.schoolRequired && !enrolled) return false;
      if (e.rural && !rural) return false;
      if (e.pregnant && !pregnant) return false;
      if (e.state && !state.toLowerCase().includes(e.state.toLowerCase())) return false;
      return true;
    }).sort((a, b) => {
      if (a.category === 'menstrual' && b.category !== 'menstrual') return -1;
      if (b.category === 'menstrual' && a.category !== 'menstrual') return 1;
      return 0;
    });

    // AI recommendation message
    let aiMessage = '';
    if (eligible.length === 0) {
      aiMessage = 'No matching schemes found for your profile. Try adjusting the filters.';
    } else if (eligible.some(s => s.category === 'menstrual')) {
      aiMessage = `Great news! You qualify for ${eligible.length} scheme(s). The most important one for you is ${eligible[0].name} — ${eligible[0].benefit}`;
    } else {
      aiMessage = `You qualify for ${eligible.length} government scheme(s). Check each one for documents needed.`;
    }

    res.json({ count: eligible.length, schemes: eligible, aiMessage, profile: { age: ageNum, bpl, enrolled, state, rural } });
  });

  // GET nearby health centres
  router.get('/nearby/centres', (req, res) => {
    const { district } = req.query;
    res.json({ centres: nearbyHealthCentres, district: district || 'Dharwad', count: nearbyHealthCentres.length });
  });

  // GET USSD scheme summary (compact text for USSD)
  router.get('/ussd/summary', (req, res) => {
    const { lang = 'en', category } = req.query;
    const list = category ? schemesData.filter(s => s.category === category) : schemesData.slice(0, 5);
    const summaries = list.map(s => {
      const name = lang === 'hi' ? s.nameHi : lang === 'kn' ? s.nameKn : s.name;
      const benefit = s.benefit.slice(0, 80) + (s.benefit.length > 80 ? '...' : '');
      return `${s.id}. ${name}\n   ${benefit}\n   📞 ${s.helpline}`;
    });
    res.json({ text: summaries.join('\n\n'), count: summaries.length });
  });

  return router;
};
