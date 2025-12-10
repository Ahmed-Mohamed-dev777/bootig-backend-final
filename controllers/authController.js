const asyncHandler = require('express-async-handler');
const User = require('../models/userModel');
const jwt = require('jsonwebtoken');

function genOtp() {
  return Math.floor(1000 + Math.random() * 9000).toString();
}

// @desc Request OTP (test mode stores OTP in DB and logs it)
// @route POST /api/auth/request-otp
// @access Public
const requestOTP = asyncHandler(async (req, res) => {
  const { whatsapp, name } = req.body;
  if (!whatsapp) {
    res.status(400);
    throw new Error('whatsapp required');
  }

  let user = await User.findOne({ whatsapp });
  if (!user) {
    user = await User.create({ whatsapp: String(whatsapp), name: name ? String(name) : 'Guest' });
  }

  const otp = genOtp();
  user.otp = otp;
  user.otpExpires = Date.now() + 10 * 60 * 1000; // 10 minutes
  await user.save();

  // Print OTP for test environments
  // eslint-disable-next-line no-console
  console.log(`🔐 TEST OTP for ${whatsapp}: ${otp}`);

  res.status(200).json({ message: 'OTP sent (test mode)' });
});

// @desc Verify OTP and return JWT
// @route POST /api/auth/verify-otp
// @access Public
const verifyOTP = asyncHandler(async (req, res) => {
  const { whatsapp, otp } = req.body;
  if (!whatsapp || !otp) {
    res.status(400);
    throw new Error('whatsapp and otp required');
  }

  const user = await User.findOne({ whatsapp, otp, otpExpires: { $gt: Date.now() } });
  if (!user) {
    res.status(400);
    throw new Error('Invalid or expired OTP');
  }

  user.otp = undefined;
  user.otpExpires = undefined;
  await user.save();

  const token = jwt.sign(
    { id: user._id, role: user.role, vendorDetails: user.vendorDetails || null },
    process.env.JWT_SECRET || 'devsecret',
    { expiresIn: '30d' }
  );

  res.status(200).json({ token, user: { _id: user._id, name: user.name, role: user.role, vendorDetails: user.vendorDetails || null } });
});

module.exports = { requestOTP, verifyOTP };
