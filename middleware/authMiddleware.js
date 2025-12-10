const jwt = require('jsonwebtoken');
const asyncHandler = require('express-async-handler');
const User = require('../models/userModel');

// Protect routes by checking JWT
const protect = asyncHandler(async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'devsecret');
      req.user = await User.findById(decoded.id).select('-otp -otpExpires');
      if (!req.user) {
        res.status(401);
        throw new Error('User not found');
      }
      next();
    } catch (err) {
      res.status(401);
      throw new Error('Not authorized, token failed');
    }
  } else {
    res.status(401);
    throw new Error('Not authorized, no token');
  }
});

// Higher-order middleware to authorize specific roles
const authorize = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    res.status(403);
    throw new Error('Forbidden');
  }
  next();
};

const isVendor = authorize('vendor');
const isAdmin = authorize('admin');
const admin = isAdmin; // alias

module.exports = { protect, authorize, isVendor, isAdmin, admin };
