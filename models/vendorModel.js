const mongoose = require('mongoose');

const VendorSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    storeName: { type: String, required: true },
    storeDescription: { type: String },
    commissionRate: { type: Number, default: 15 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Vendor', VendorSchema);