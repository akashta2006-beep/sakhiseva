const express = require('express');
const router = express.Router();

const tips = [
  { id: 1, category: 'hygiene', icon: '🧼', title: 'Change pads every 4-6 hours', body: 'Even on light flow days, changing your pad regularly prevents bacterial growth and infections.' },
  { id: 2, category: 'nutrition', icon: '🥬', title: 'Eat iron-rich foods', body: 'Spinach, dal, jaggery, and sesame seeds replenish iron lost during menstruation.' },
  { id: 3, category: 'exercise', icon: '🧘', title: 'Gentle yoga reduces cramps', body: 'Child\'s Pose and Butterfly Pose release endorphins that act as natural pain relievers.' },
  { id: 4, category: 'mental', icon: '💆', title: 'Mood swings are hormonal', body: 'Estrogen and progesterone fluctuations are normal. Journaling and talking to friends helps.' },
  { id: 5, category: 'myth', icon: '🔬', title: 'Periods are NOT impure', body: 'Menstruation is a healthy biological process. Science confirms — nothing impure about it!' },
  { id: 6, category: 'school', icon: '📚', title: 'You can attend school during periods', body: 'Millions of girls attend school during their periods. Carry extra supplies and you\'ll be fine.' },
];

const myths = [
  { id: 1, myth: 'Periods are dirty and impure', fact: 'Menstruation is a natural, healthy biological process — uterine lining shedding.', category: 'cultural' },
  { id: 2, myth: 'Girls cannot go to school during periods', fact: 'Girls absolutely can and should attend school. With proper hygiene, periods are manageable.', category: 'education' },
  { id: 3, myth: 'Exercise worsens period pain', fact: 'Light exercise like walking and yoga actually releases endorphins that reduce cramp pain.', category: 'health' },
  { id: 4, myth: 'Cold water makes periods worse', fact: 'No scientific evidence. Staying hydrated with any clean water is important.', category: 'health' },
  { id: 5, myth: 'Pads can cause cancer', fact: 'No credible scientific evidence links menstrual pads to cancer when used properly.', category: 'health' },
  { id: 6, myth: 'Irregular periods always mean infertility', fact: 'Irregular periods are very common in teens and can have many treatable causes.', category: 'health' },
];

router.get('/tips', (req, res) => {
  const { category } = req.query;
  const list = category ? tips.filter(t => t.category === category) : tips;
  res.json(list);
});

router.get('/myths', (req, res) => {
  const { category } = req.query;
  const list = category ? myths.filter(m => m.category === category) : myths;
  res.json(list);
});

router.get('/random-tip', (req, res) => {
  res.json(tips[Math.floor(Math.random() * tips.length)]);
});

module.exports = router;
