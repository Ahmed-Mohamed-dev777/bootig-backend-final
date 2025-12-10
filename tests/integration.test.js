const axios = require('axios');
const mongoose = require('mongoose');
require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });

const API = axios.create({ baseURL: process.env.TEST_API_BASE || 'http://localhost:5000/api', timeout: 10000 });

async function run() {
  // Connect to DB so we can create test product and read OTP
  const uri = process.env.MONGO_URI || process.env.DATABASE_URI || 'mongodb://127.0.0.1:27017/ecommerce-store';
  await mongoose.connect(uri);
  const Product = require('../models/productModel');
  const User = require('../models/userModel');

  // Clean up any test user/product remnants
  const testWhatsapp = '+19990000001';
  await User.deleteMany({ whatsapp: testWhatsapp });
  await Product.deleteMany({ name: 'TEST_PRODUCT_AUTO' });

  // Create a test product directly in DB
  const Vendor = require('../models/vendorModel');
  const vendorUser = await User.create({ name: 'VendorUser', whatsapp: `+1999${Date.now()}`, role: 'vendor' });
  const vendorDoc = await Vendor.create({ storeName: 'Integration Store', storeDescription: 'Store for integration tests', user: vendorUser._id, commissionRate: 10 });
  const product = await Product.create({ name: 'TEST_PRODUCT_AUTO', description: 'Integration test product', price: 10, category: 'test', stock: 5, images: [], vendor: vendorDoc._id });

  // 1) Request OTP
  await API.post('/auth/request-otp', { whatsapp: testWhatsapp, name: 'Integration Tester' })
    .catch(err => { console.error('request-otp failed', err.response ? err.response.data : err.message); process.exit(1); });

  // Read OTP from DB
  const user = await User.findOne({ whatsapp: testWhatsapp });
  if (!user || !user.otp) {
    console.error('Unable to read OTP from DB');
    process.exit(1);
  }
  const otp = user.otp;

  // 2) Verify OTP (login)
  const verifyRes = await API.post('/auth/verify-otp', { whatsapp: testWhatsapp, otp }).catch(e => e.response || e);
  if (verifyRes.status !== 200) process.exit(1);
  const token = verifyRes.data.token;

  // 3) Happy path: add to cart -> checkout
  API.defaults.headers.common['Authorization'] = `Bearer ${token}`;

  const addCartRes = await API.post('/cart', { productId: product._id.toString(), qty: 2 }).catch(e => e.response || e);
  if (addCartRes.status !== 200) process.exit(1);

  const orderPayload = {
    orderItems: [{ product: product._id.toString(), qty: 2 }],
    shippingAddress: { address: '123 Test St', city: 'Testville' },
    paymentMethod: 'CashOnDelivery',
    totalPrice: 20,
  };
  const orderRes = await API.post('/orders', orderPayload).catch(e => e.response || e);
  if (orderRes.status !== 201) process.exit(1);

  // Cleanup
  await Product.findByIdAndDelete(product._id);
  await Vendor.findByIdAndDelete(vendorDoc._id);
  await User.findByIdAndDelete(vendorUser._id);
  await User.deleteMany({ whatsapp: testWhatsapp });
  await mongoose.disconnect();

  console.log('INTEGRATION: happy path completed');
}

run().catch(err => {
  console.error('Integration test script error', err);
  process.exit(1);
});
 
