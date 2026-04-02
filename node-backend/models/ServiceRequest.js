const mongoose = require('mongoose');

const serviceRequestSchema = new mongoose.Schema({
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  service_type: {
    type: String,
    required: true
  },
  appliance_type: {
    type: String,
    required: true
  },
  problem_description: {
    type: String,
    required: true
  },
  service_address: {
    type: String,
    required: true
  },
  service_phone: {
    type: String,
    required: true
  },
  preferred_date: Date,
  preferred_time: String,
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'in_progress', 'completed', 'cancelled'],
    default: 'pending'
  },
  assigned_to: String,
  completion_date: Date,
  notes: String
}, {
  timestamps: true
});

module.exports = mongoose.model('ServiceRequest', serviceRequestSchema);
