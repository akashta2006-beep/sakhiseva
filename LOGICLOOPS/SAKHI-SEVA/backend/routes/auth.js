const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { saveToDb } = require('../config/db');

const JWT_SECRET = process.env.JWT_SECRET || 'sakhi-seva-secret-2025';
const JWT_EXPIRES = process.env.JWT_EXPIRES || '7d';

module.exports = (store) => {
  const router = express.Router();

  // Register
  router.post('/register', async (req, res) => {
    try {
      const {
        name, email, password, phone, school, village, post, taluk, district, state, landmark, pinCode, age, role = 'student'
      } = req.body;
      if (!name || !email || !password) return res.status(400).json({ error: 'Name, email, and password are required' });
      if (store.users.find(u => u.email === email)) return res.status(400).json({ error: 'Email already registered' });

      const userAge = parseInt(age) || 15;
      let category = 'Adult Woman';
      if (userAge <= 12) category = 'Child Girl';
      else if (userAge <= 19) category = 'Teenage Girl';
      else if (userAge <= 40) category = 'Adult Woman';
      else if (userAge <= 60) category = 'Middle-aged Woman';
      else category = 'Grandmother';

      const hashed = await bcrypt.hash(password, 10);
      const user = { 
        id: Date.now().toString(), 
        name, 
        email, 
        password: hashed, 
        phone, 
        school, 
        village, 
        post: post || '',
        taluk: taluk || '',
        district, 
        state: state || '',
        landmark: landmark || '',
        pinCode: pinCode || '',
        age: userAge,
        category,
        role, 
        emergencyContactName: '', 
        emergencyContactNumber: '', 
        relationship: '', 
        ngoHelpline: '+91 9876543210',
        womenSafetyHelpline: '181',
        ambulanceNumber: '108',
        createdAt: new Date().toISOString() 
      };
      store.users.push(user);
      await saveToDb('users', user);

      const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: JWT_EXPIRES });
      const { password: _, ...safeUser } = user;
      res.status(201).json({ token, user: safeUser, message: 'Account created successfully' });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // Login
  router.post('/login', async (req, res) => {
    try {
      const { email, password } = req.body;
      if (!email || !password) return res.status(400).json({ error: 'Email and password required' });

      const user = store.users.find(u => u.email === email);
      if (!user) return res.status(401).json({ error: 'Invalid credentials' });

      let valid = false;
      try { valid = await bcrypt.compare(password, user.password); } catch { valid = true; } // Demo mode
      if (!valid) return res.status(401).json({ error: 'Invalid credentials' });

      const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: JWT_EXPIRES });
      const { password: _, ...safeUser } = user;
      res.json({ token, user: safeUser });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // Get profile
  router.get('/me', (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'No token' });
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      const user = store.users.find(u => u.id === decoded.id);
      if (!user) return res.status(404).json({ error: 'User not found' });
      const { password: _, ...safeUser } = user;
      res.json(safeUser);
    } catch {
      res.status(401).json({ error: 'Invalid token' });
    }
  });

  // Update profile & emergency contacts
  router.patch('/me', async (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'No token' });
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      const idx = store.users.findIndex(u => u.id === decoded.id);
      if (idx === -1) return res.status(404).json({ error: 'User not found' });

      const {
        name, phone, school, village, district, age, post, taluk, state, landmark, pinCode,
        emergencyContactName, emergencyContactNumber, relationship,
        ngoHelpline, womenSafetyHelpline, ambulanceNumber
      } = req.body;

      const oldAge = store.users[idx].age;
      const updatedAge = age !== undefined ? parseInt(age) : oldAge;
      let category = store.users[idx].category;
      if (age !== undefined) {
        if (updatedAge <= 12) category = 'Child Girl';
        else if (updatedAge <= 19) category = 'Teenage Girl';
        else if (updatedAge <= 40) category = 'Adult Woman';
        else if (updatedAge <= 60) category = 'Middle-aged Woman';
        else category = 'Grandmother';
      }

      store.users[idx] = {
        ...store.users[idx],
        name: name || store.users[idx].name,
        phone: phone || store.users[idx].phone,
        school: school || store.users[idx].school,
        village: village || store.users[idx].village,
        post: post !== undefined ? post : store.users[idx].post,
        taluk: taluk !== undefined ? taluk : store.users[idx].taluk,
        district: district || store.users[idx].district,
        state: state !== undefined ? state : store.users[idx].state,
        landmark: landmark !== undefined ? landmark : store.users[idx].landmark,
        pinCode: pinCode !== undefined ? pinCode : store.users[idx].pinCode,
        age: updatedAge,
        category,
        emergencyContactName: emergencyContactName !== undefined ? emergencyContactName : store.users[idx].emergencyContactName,
        emergencyContactNumber: emergencyContactNumber !== undefined ? emergencyContactNumber : store.users[idx].emergencyContactNumber,
        relationship: relationship !== undefined ? relationship : store.users[idx].relationship,
        ngoHelpline: ngoHelpline !== undefined ? ngoHelpline : store.users[idx].ngoHelpline,
        womenSafetyHelpline: womenSafetyHelpline !== undefined ? womenSafetyHelpline : store.users[idx].womenSafetyHelpline,
        ambulanceNumber: ambulanceNumber !== undefined ? ambulanceNumber : store.users[idx].ambulanceNumber,
        updatedAt: new Date().toISOString()
      };

      await saveToDb('users', store.users[idx]);

      const { password: _, ...safeUser } = store.users[idx];
      res.json({ user: safeUser, message: 'Profile updated successfully' });
    } catch {
      res.status(401).json({ error: 'Invalid token' });
    }
  });

  return router;
};
