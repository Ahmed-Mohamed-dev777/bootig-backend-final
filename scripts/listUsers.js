const mongoose = require('mongoose');
const User = require('../models/userModel');
require('dotenv').config({ path: '../.env' }); 

const run = async () => {
  try {
    // التعديل هنا: اسم الداتابيز الصح
    const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/my-ecommerce-app';
    
    await mongoose.connect(uri);
    console.log('✅ Connected to DB');

    // هات اليوزرز بس من غير الباسورد
    const users = await User.find({}).select('-password -__v').lean();
    
    console.log(`👥 Found ${users.length} Users:`);
    console.table(users); // عرض منسق في جدول
    
    process.exit(0);
  } catch (err) {
    console.error('❌ Error:', err.message);
    process.exit(1);
  }
};

run();