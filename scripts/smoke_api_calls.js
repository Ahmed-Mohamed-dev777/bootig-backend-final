const axios = require('axios');
require('dotenv').config({ path: '../.env' });

const PORT = process.env.PORT || 5000;
const BASE = `http://localhost:${PORT}`;

async function run() {
  const client = axios.create({ baseURL: BASE, timeout: 5000 });
  
  console.log(`🔥 Starting Smoke Test on ${BASE}...`);

  try {
    // 1. Test Health Check
    console.log('👉 GET /');
    const health = await client.get('/');
    console.log('✅ Status:', health.status, '| Msg:', health.data);

    // 2. Test Products (Public)
    console.log('\n👉 GET /api/products (List)');
    const products = await client.get('/api/products?limit=5');
    console.log('✅ Status:', products.status);
    console.log('📦 Products Found:', products.data.products ? products.data.products.length : 0);

    // 3. Test Dynamic Categories (Engineer Request Check)
    console.log('\n👉 GET /api/products/categories (Dynamic APIs)');
    const cats = await client.get('/api/products/categories');
    console.log('✅ Status:', cats.status);
    console.log('📂 Categories Found:', cats.data.categories ? cats.data.categories.length : 0);

    console.log('\n✨ Smoke script finished successfully.');
  } catch (err) {
    console.error('\n❌ Smoke error:', err.message);
    if (err.code === 'ECONNREFUSED') {
        console.log('💡 Hint: Make sure the server is running ("node server.js") before running this script.');
    }
    process.exitCode = 1;
  }
}

run();