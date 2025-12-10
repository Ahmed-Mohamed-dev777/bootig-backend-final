require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/userModel');
const Vendor = require('./models/vendorModel');
const Product = require('./models/productModel');

const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/ecommerce-store';

async function run() {
  await mongoose.connect(uri);
  // Connected to DB for test data (log suppressed)

  // Create or find test user
  let user = await User.findOne({ whatsapp: '1000000000' });
  if (!user) {
    user = new User({ name: 'Test User', whatsapp: '1000000000', role: 'customer' });
    await user.save();
  } else {
    // test user exists (log suppressed)
  }

  // Create a vendor user and vendor for product ownership
  let vendorUser = await User.findOne({ whatsapp: '2000000000' });
  if (!vendorUser) {
    vendorUser = new User({ name: 'Test Vendor', whatsapp: '2000000000', role: 'vendor' });
    await vendorUser.save();
    // created vendor user (log suppressed)
  }

  let vendor = await Vendor.findOne({ user: vendorUser._id });
  if (!vendor) {
    vendor = new Vendor({ user: vendorUser._id, storeName: 'Test Store', storeDescription: 'Auto-created test store', vendorType: 'regular' });
    await vendor.save();
    // created vendor (log suppressed)
  }

  // Create a product owned by vendor
  let product = await Product.findOne({ name: 'Smoke Test Product' });
  if (!product) {
    product = new Product({
      vendor: vendor._id,
      name: 'Smoke Test Product',
      description: 'Product created for smoke test',
      price: 9.99,
      category: 'test',
      stock: 10,
      images: ['https://via.placeholder.com/600'],
      image: 'https://via.placeholder.com/600',
      status: 'active'
    });
    await product.save();
  } else {
    // product already exists (log suppressed)
  }
  }

  await mongoose.disconnect();
  // Test data script finished (log suppressed)
  process.exit(0);
}

run().catch(err => {
  console.error('Error creating test data', err);
  process.exit(1);
});
