const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// ── Security & Middleware ──────────────────────────────────────
app.use(helmet());
app.use(cors({ origin: ['http://localhost:5173', 'http://localhost:3000', process.env.FRONTEND_URL].filter(Boolean), credentials: true }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

// Rate limiting
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 200, message: { error: 'Too many requests, please try again later.' } });
app.use('/api/', limiter);

// ── In-Memory Storage (No DB required for demo) ───────────────
const store = {
  users: [
    { id: '1', name: 'Admin User', email: 'admin@sakhi.in', password: '$2a$10$XVq5F5x5X5X5X5X5X5X5Xu5eYvZ5z5z5z5z5z5z5z5z5z5z5z5z5z', role: 'admin', school: 'GPS Hubli', village: 'Hubli', taluk: 'Hubli', district: 'Dharwad', state: 'Karnataka', phone: '+91 9876543210', age: 30, category: 'Adult Woman', ngoHelpline: '+91 9876543210', womenSafetyHelpline: '181', ambulanceNumber: '108' },
    { id: '2', name: 'Priya Devi', email: 'priya@sakhi.in', password: '$2a$10$XVq5F5x5X5X5X5X5X5X5Xu5eYvZ5z5z5z5z5z5z5z5z5z5z5z5z5z', role: 'student', school: 'GPS Hubli', village: 'Hubli', post: 'Hubli Post', taluk: 'Hubli', district: 'Dharwad', state: 'Karnataka', landmark: 'Near Bus Stand', pinCode: '580020', phone: '+91 9876543211', age: 15, category: 'Teenage Girl', ngoHelpline: '+91 9876543210', womenSafetyHelpline: '181', ambulanceNumber: '108' },
    { id: '3', name: 'Kavitha R.', email: 'kavitha@sakhi.in', password: '$2a$10$XVq5F5x5X5X5X5X5X5X5Xu5eYvZ5z5z5z5z5z5z5z5z5z5z5z5z5z', role: 'student', school: 'GHS Ramapura', village: 'Ramapura', post: 'Ramapura Post', taluk: 'Hubli', district: 'Dharwad', state: 'Karnataka', landmark: 'Near Temple', pinCode: '580023', phone: '+91 9876543212', age: 14, category: 'Teenage Girl', ngoHelpline: '+91 9876543210', womenSafetyHelpline: '181', ambulanceNumber: '108' },
    { id: '4', name: 'Ananya Patil', email: 'ananya@sakhi.in', password: '$2a$10$XVq5F5x5X5X5X5X5X5X5Xu5eYvZ5z5z5z5z5z5z5z5z5z5z5z5z5z', role: 'student', school: 'GHS Kodigehalli', village: 'Kodigehalli', post: 'Kodigehalli Post', taluk: 'Gadag', district: 'Gadag', state: 'Karnataka', landmark: 'Near Panchayat Office', pinCode: '582103', phone: '+91 9876543213', age: 16, category: 'Teenage Girl', ngoHelpline: '+91 9876543210', womenSafetyHelpline: '181', ambulanceNumber: '108' },
    { id: '5', name: 'Saraswathi Bai', email: 'saraswathi@sakhi.in', password: '$2a$10$XVq5F5x5X5X5X5X5X5X5Xu5eYvZ5z5z5z5z5z5z5z5z5z5z5z5z5z', role: 'student', school: 'GHS Shirol', village: 'Shirol', post: 'Shirol Post', taluk: 'Davangere', district: 'Davangere', state: 'Karnataka', landmark: 'Near Lake', pinCode: '577001', phone: '+91 9876543214', age: 17, category: 'Teenage Girl', ngoHelpline: '+91 9876543210', womenSafetyHelpline: '181', ambulanceNumber: '108' },
    { id: '6', name: 'Roopa Naik', email: 'roopa@sakhi.in', password: '$2a$10$XVq5F5x5X5X5X5X5X5X5Xu5eYvZ5z5z5z5z5z5z5z5z5z5z5z5z5z', role: 'student', school: 'GHS Kamalapura', village: 'Kamalapura', post: 'Kamalapura Post', taluk: 'Bellary', district: 'Bellary', state: 'Karnataka', landmark: 'Near Fort', pinCode: '583115', phone: '+91 9876543215', age: 13, category: 'Teenage Girl', ngoHelpline: '+91 9876543210', womenSafetyHelpline: '181', ambulanceNumber: '108' },
    { id: '7', name: 'Radha Kulkarni', email: 'radha@sakhi.in', password: '$2a$10$XVq5F5x5X5X5X5X5X5X5Xu5eYvZ5z5z5z5z5z5z5z5z5z5z5z5z5z', role: 'student', school: 'GPS Shirol', village: 'Shirol', post: 'Shirol Post', taluk: 'Davangere', district: 'Davangere', state: 'Karnataka', landmark: 'Near Primary School', pinCode: '577001', phone: '+91 9876543216', age: 11, category: 'Child Girl', ngoHelpline: '+91 9876543210', womenSafetyHelpline: '181', ambulanceNumber: '108' },
    { id: '8', name: 'Gauri S.', email: 'gauri@sakhi.in', password: '$2a$10$XVq5F5x5X5X5X5X5X5X5Xu5eYvZ5z5z5z5z5z5z5z5z5z5z5z5z5z', role: 'student', school: 'GPS Hubli', village: 'Hubli', post: 'Hubli Post', taluk: 'Hubli', district: 'Dharwad', state: 'Karnataka', landmark: 'Near Railway Station', pinCode: '580020', phone: '+91 9876543217', age: 9, category: 'Child Girl', ngoHelpline: '+91 9876543210', womenSafetyHelpline: '181', ambulanceNumber: '108' },
    { id: '9', name: 'Lakshmi Devi', email: 'lakshmi@sakhi.in', password: '$2a$10$XVq5F5x5X5X5X5X5X5X5Xu5eYvZ5z5z5z5z5z5z5z5z5z5z5z5z5z', role: 'user', school: '', village: 'Ramapura', post: 'Ramapura Post', taluk: 'Hubli', district: 'Dharwad', state: 'Karnataka', landmark: 'Near Hanuman Temple', pinCode: '580023', phone: '+91 9876543218', age: 42, category: 'Middle-aged Woman', ngoHelpline: '+91 9876543210', womenSafetyHelpline: '181', ambulanceNumber: '108' },
    { id: '10', name: 'Rekha Patil', email: 'rekha@sakhi.in', password: '$2a$10$XVq5F5x5X5X5X5X5X5X5Xu5eYvZ5z5z5z5z5z5z5z5z5z5z5z5z5z', role: 'user', school: '', village: 'Kodigehalli', post: 'Kodigehalli Post', taluk: 'Gadag', district: 'Gadag', state: 'Karnataka', landmark: 'Near Government Well', pinCode: '582103', phone: '+91 9876543219', age: 45, category: 'Middle-aged Woman', ngoHelpline: '+91 9876543210', womenSafetyHelpline: '181', ambulanceNumber: '108' },
    { id: '11', name: 'Savita Naik', email: 'savita@sakhi.in', password: '$2a$10$XVq5F5x5X5X5X5X5X5X5Xu5eYvZ5z5z5z5z5z5z5z5z5z5z5z5z5z', role: 'user', school: '', village: 'Ramapura', post: 'Ramapura Post', taluk: 'Hubli', district: 'Dharwad', state: 'Karnataka', landmark: 'Opposite Milk Booth', pinCode: '580023', phone: '+91 9876543220', age: 65, category: 'Grandmother', ngoHelpline: '+91 9876543210', womenSafetyHelpline: '181', ambulanceNumber: '108' },
    { id: '12', name: 'Basamma Harijan', email: 'basamma@sakhi.in', password: '$2a$10$XVq5F5x5X5X5X5X5X5X5Xu5eYvZ5z5z5z5z5z5z5z5z5z5z5z5z5z', role: 'user', school: '', village: 'Shirol', post: 'Shirol Post', taluk: 'Davangere', district: 'Davangere', state: 'Karnataka', landmark: 'Near Water Tank', pinCode: '577001', phone: '+91 9876543221', age: 72, category: 'Grandmother', ngoHelpline: '+91 9876543210', womenSafetyHelpline: '181', ambulanceNumber: '108' },
    { id: '13', name: 'Anitha Reddy', email: 'anitha@sakhi.in', password: '$2a$10$XVq5F5x5X5X5X5X5X5X5Xu5eYvZ5z5z5z5z5z5z5z5z5z5z5z5z5z', role: 'user', school: '', village: 'Kamalapura', post: 'Kamalapura Post', taluk: 'Bellary', district: 'Bellary', state: 'Karnataka', landmark: 'Near Panchayat Office', pinCode: '583115', phone: '+91 9876543222', age: 25, category: 'Adult Woman', ngoHelpline: '+91 9876543210', womenSafetyHelpline: '181', ambulanceNumber: '108' },
    { id: '14', name: 'Kamala Hegde', email: 'kamala@sakhi.in', password: '$2a$10$XVq5F5x5X5X5X5X5X5X5Xu5eYvZ5z5z5z5z5z5z5z5z5z5z5z5z5z', role: 'user', school: '', village: 'Hubli', post: 'Hubli Post', taluk: 'Hubli', district: 'Dharwad', state: 'Karnataka', landmark: 'Near Police Station', pinCode: '580020', phone: '+91 9876543223', age: 38, category: 'Adult Woman', ngoHelpline: '+91 9876543210', womenSafetyHelpline: '181', ambulanceNumber: '108' }
  ],
  periods: [],
  hygiene: [
    { id: '1', schoolName: 'GHS Gadag', village: 'Gadag', district: 'Gadag', waterAvailable: false, padsAvailable: false, toiletClean: false, urgency: 'high', description: 'No water for 3 days. Girls missing school.', timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), status: 'pending', anonymous: false },
    { id: '2', schoolName: 'GPS Bellary', village: 'Bellary', district: 'Bellary', waterAvailable: false, padsAvailable: false, toiletClean: false, urgency: 'high', description: 'Pad shortage for 2 weeks.', timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(), status: 'in-progress', anonymous: true },
  ],
  sos: [],
  chatLogs: [],
  ussdSessions: {},
  notifications: [],
};

// ── Routes ────────────────────────────────────────────────────
app.use('/api/auth', require('./routes/auth')(store));
app.use('/api/period', require('./routes/period')(store));
app.use('/api/chatbot', require('./routes/chatbot')(store));
app.use('/api/sos', require('./routes/sos')(store));
app.use('/api/hygiene', require('./routes/hygiene')(store));
app.use('/api/dashboard', require('./routes/dashboard')(store));
app.use('/api/ussd', require('./routes/ussd')(store));
app.use('/api/offline-sync', require('./routes/offlineSync')(store));
app.use('/api/awareness', require('./routes/awareness'));
app.use('/api/schemes', require('./routes/schemes')(store));
app.use('/api/villages', require('./routes/villages')(store));
app.use('/api/nutrition', require('./routes/nutrition')(store));
app.use('/api/notifications', require('./routes/notifications')(store));

// Health check
app.get('/health', (req, res) => res.json({ status: 'OK', app: 'Sakhi Seva API', version: '1.0.0', timestamp: new Date().toISOString() }));

// 404 handler
app.use((req, res) => res.status(404).json({ error: 'Route not found' }));

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal server error', message: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong' });
});

// Connect to MongoDB and seed, then start the server listener
const { connectDB } = require('./config/db');

const startServer = async () => {
  await connectDB(store);
  
  app.listen(PORT, () => {
    console.log(`\n🌸 Sakhi Seva API running on port ${PORT}`);
    console.log(`📡 Health: http://localhost:${PORT}/health`);
    console.log(`🔐 Auth: http://localhost:${PORT}/api/auth`);
    console.log(`📱 USSD: http://localhost:${PORT}/api/ussd`);
    console.log(`\n✅ All systems ready!\n`);
  });
};

startServer();

module.exports = app;
