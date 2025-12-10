const mongoose = require('mongoose');

async function connectDB() {
  const uri = process.env.MONGO_URI || process.env.DATABASE_URI || 'mongodb://127.0.0.1:27017/ecommerce-store';
  if (!uri) {
    console.error('No MongoDB URI provided');
    process.exit(1);
  }

  try {
    const conn = await mongoose.connect(uri);
    console.log('MongoDB connected:', conn.connection.host);
    return conn;
  } catch (err) {
    console.error('Failed to connect to MongoDB:', err.message);
    process.exit(1);
  }
}

module.exports = connectDB;
