const mongoose = require('mongoose');
const User = require('../models/User');
const Period = require('../models/Period');
const Hygiene = require('../models/Hygiene');
const Nutrition = require('../models/Nutrition');
const Sos = require('../models/Sos');
const Notification = require('../models/Notification');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/sakhi_seva';

const connectDB = async (store) => {
  try {
    console.log('🔌 Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('✅ MongoDB Connected successfully!');

    // 1. Run Auto-Seeder if the User collection is empty
    const userCount = await User.countDocuments();
    if (userCount === 0) {
      console.log('🌱 Database is empty. Seeding initial user accounts and hygiene tickets...');
      
      // Seed preset users
      for (const u of store.users) {
        await User.create(u);
      }
      
      // Seed preset hygiene reports
      for (const h of store.hygiene) {
        await Hygiene.create(h);
      }
      
      console.log('✅ Default data seeded to MongoDB successfully!');
    }

    // 2. Fetch existing records from MongoDB and load into in-memory store
    console.log('🔄 Loading persistent database records into memory store...');
    
    const dbUsers = await User.find({});
    store.users = dbUsers.map(doc => doc.toObject());
    
    const dbPeriods = await Period.find({});
    store.periods = dbPeriods.map(doc => doc.toObject());
    
    const dbHygiene = await Hygiene.find({});
    store.hygiene = dbHygiene.map(doc => doc.toObject());
    
    const dbNutrition = await Nutrition.find({});
    store.nutritionLogs = dbNutrition.map(doc => doc.toObject());
    
    const dbSos = await Sos.find({});
    store.sos = dbSos.map(doc => doc.toObject());
    
    const dbNotifications = await Notification.find({});
    store.notifications = dbNotifications.map(doc => doc.toObject());

    console.log(`📊 Successfully loaded from MongoDB:`);
    console.log(`   - Users: ${store.users.length}`);
    console.log(`   - Period logs: ${store.periods.length}`);
    console.log(`   - Hygiene tickets: ${store.hygiene.length}`);
    console.log(`   - Nutrition logs: ${store.nutritionLogs.length}`);
    console.log(`   - SOS triggers: ${store.sos.length}`);
    console.log(`   - Notifications: ${store.notifications.length}`);

  } catch (err) {
    console.error('❌ MongoDB Connection Error:', err.message);
    console.log('⚠️ Running in offline-only sandbox fallback mode.');
  }
};

// Asynchronous DB sync helpers
const saveToDb = async (collection, data) => {
  try {
    if (mongoose.connection.readyState !== 1) return; // DB offline check
    
    if (collection === 'users') {
      await User.findOneAndUpdate({ id: data.id }, data, { upsert: true, new: true });
    } else if (collection === 'periods') {
      await Period.findOneAndUpdate({ id: data.id }, data, { upsert: true, new: true });
    } else if (collection === 'hygiene') {
      await Hygiene.findOneAndUpdate({ id: data.id }, data, { upsert: true, new: true });
    } else if (collection === 'nutrition') {
      await Nutrition.findOneAndUpdate({ id: data.id }, data, { upsert: true, new: true });
    } else if (collection === 'sos') {
      await Sos.findOneAndUpdate({ id: data.id }, data, { upsert: true, new: true });
    } else if (collection === 'notifications') {
      await Notification.findOneAndUpdate({ id: data.id }, data, { upsert: true, new: true });
    }
  } catch (err) {
    console.error(`❌ Error syncing to MongoDB [${collection}]:`, err.message);
  }
};

const removeFromDb = async (collection, query) => {
  try {
    if (mongoose.connection.readyState !== 1) return;
    
    if (collection === 'periods') {
      await Period.deleteMany(query);
    } else if (collection === 'hygiene') {
      await Hygiene.deleteMany(query);
    } else if (collection === 'notifications') {
      await Notification.deleteMany(query);
    }
  } catch (err) {
    console.error(`❌ Error deleting from MongoDB [${collection}]:`, err.message);
  }
};

module.exports = {
  connectDB,
  saveToDb,
  removeFromDb
};
