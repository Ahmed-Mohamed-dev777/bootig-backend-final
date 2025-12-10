const mongoose = require('mongoose');
require('dotenv').config();

const resetDB = async () => {
  try {
    const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/ecommerce-store';
    await mongoose.connect(uri);
    console.log('🗑️  Cleaning Database...');
    
    const collections = await mongoose.connection.db.collections();
    for (let collection of collections) {
      await collection.drop();
      console.log(`✅ Dropped: ${collection.collectionName}`);
    }
    console.log('✨ Database is 100% Clean.');
    process.exit(0);
  } catch (error) {
    console.log('Database was already empty or error occurred:', error.message);
    process.exit(0);
  }
};

resetDB();
