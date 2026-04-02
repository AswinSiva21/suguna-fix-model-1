const mongoose = require('mongoose');

const offlineSaleSchema = new mongoose.Schema({
  product_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  product_name: {
    type: String,
    required: true
  },
  quantity: {
    type: Number,
    required: true,
    min: 1
  },
  price: {
    type: Number,
    required: true
  },
  total_amount: {
    type: Number,
    required: true
  },
  customer_name: String,
  customer_phone: String,
  payment_method: {
    type: String,
    enum: ['cash', 'card', 'upi'],
    required: true
  },
  recorded_by: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  sale_date: {
    type: Date,
    required: true
  },
  notes: String
}, {
  timestamps: true
});

module.exports = mongoose.model('OfflineSale', offlineSaleSchema);
