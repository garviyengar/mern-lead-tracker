const mongoose = require('mongoose');

const leadSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Contact name is required'],
      trim: true,
    },
    businessName: {
      type: String,
      required: [true, 'Business or institute name is required'],
      trim: true,
    },
    contact: {
      type: String,
      required: [true, 'Phone or email is required'],
      trim: true,
    },
    sector: {
      type: String,
      enum: ['Education', 'Healthcare', 'Startup / SMB', 'Other'],
      default: 'Startup / SMB',
    },
    budgetTier: {
      type: String,
      enum: ['₹4k–₹5k', '₹5k–₹10k', '₹10k–₹20k', '₹20k–₹30k', '₹30k+'],
      default: '₹5k–₹10k',
    },
    status: {
      type: String,
      enum: ['New', 'Contacted', 'Proposal Sent', 'Closed', 'Lost'],
      default: 'New',
    },
    notes: {
      type: String,
      trim: true,
      default: '',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Lead', leadSchema);