const mongoose = require('mongoose');

const ProductSchema = new mongoose.Schema(
  {
    vendor: { type: mongoose.Schema.Types.ObjectId, ref: 'Vendor', required: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    price: { type: Number, required: true, default: 0 },
    stock: { type: Number, required: true, default: 0 },
    images: [{ type: String }],
    category: { type: String },
    status: { type: String, enum: ['active', 'pending', 'rejected'], default: 'pending' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Product', ProductSchema);