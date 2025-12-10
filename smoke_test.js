require('dotenv').config();
const axios = require('axios');
const mongoose = require('mongoose');
const User = require('./models/userModel');
const Product = require('./models/productModel');

const API_BASE = 'http://localhost:5000/api';

async function run() {
  try {
    // Connecting to DB to read OTP (log removed in production cleanup)
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/ecommerce-store');

    // 1) request OTP
    // Requesting OTP (log removed in production cleanup)
    await axios.post(`${API_BASE}/auth/request-otp`, { whatsapp: '1000000000', name: 'SmokeTester' });

    // 2) read OTP from DB
    const user = await User.findOne({ whatsapp: '1000000000' }).lean();
    if (!user) throw new Error('User not found after request-otp');
    const otp = user.otp;
    // OTP retrieved from DB (log removed in production cleanup)

    // 3) verify OTP to get token
    // Verifying OTP (log removed in production cleanup)
    const verifyRes = await axios.post(`${API_BASE}/auth/verify-otp`, { whatsapp: '1000000000', otp });
    const token = verifyRes.data.token;
    // Received token (log removed in production cleanup)

    // 4) list products
    // Fetching products (log removed in production cleanup)
    const productsRes = await axios.get(`${API_BASE}/products`);
    const products = productsRes.data;

    // 5) fetch a product detail (use our smoke test product if present)
    let productId;
    if (Array.isArray(products) && products.length > 0) productId = products[0]._id || products[0].id;
    if (!productId) {
      const testProduct = await Product.findOne({ name: 'Smoke Test Product' }).lean();
      productId = testProduct?._id || testProduct?.id;
    }
    if (!productId) throw new Error('No product id available for smoke test');

    const detailRes = await axios.get(`${API_BASE}/products/${productId}`);
    // Product detail fetched (log removed in production cleanup)

    // 6) add to cart
    // Adding to cart (log removed in production cleanup)
    const cartRes = await axios.post(`${API_BASE}/cart`, { productId, qty: 1 }, { headers: { Authorization: `Bearer ${token}` } });
    // Add to cart result (log removed in production cleanup)

    // 7) create order
    // Creating order (log removed in production cleanup)
    const orderPayload = {
      orderItems: [{ product: productId, qty: 1, price: detailRes.data.price }],
      shippingAddress: { address: '123 Test St', city: 'Testville' },
      paymentMethod: 'cod',
      totalPrice: detailRes.data.price
    };
    const orderRes = await axios.post(`${API_BASE}/orders`, orderPayload, { headers: { Authorization: `Bearer ${token}` } });
    // Order created (log removed in production cleanup)

    // Smoke test completed (log removed in production cleanup)
    process.exit(0);
  } catch (err) {
    console.error('Smoke test failed:');
    if (err.response) {
      console.error('Status:', err.response.status);
      console.error('Data:', err.response.data);
    } else {
      console.error(err.message);
    }
    if (err.stack) console.error(err.stack);
    process.exit(1);
  }
}

run();
