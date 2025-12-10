const express = require('express');
const adminRoutes = require('../routes/adminRoutes');

const app = express();
// محاكاة لتركيب الراوتر عشان نقدر نقرأه
app.use('/api/admin', adminRoutes);

const routes = [];

// دالة لاستخراج المسارات من الراوتر
function printStack(stack) {
  stack.forEach(m => {
    if (m.route) {
      const methods = Object.keys(m.route.methods).join(',').toUpperCase();
      console.log(`📍 ${methods.padEnd(6)} /api/admin${m.route.path}`);
    } else if (m.name === 'router' && m.handle.stack) {
      printStack(m.handle.stack);
    }
  });
}

console.log('🛠️  Registered Admin Routes:');
console.log('---------------------------------');
if (app._router && app._router.stack) {
    printStack(app._router.stack);
}
console.log('---------------------------------');