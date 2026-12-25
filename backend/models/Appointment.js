const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema(
  {
    appointmentType: {
      type: String,
      enum: ['Virtual Video Call', 'In-Store Private Visit'],
      default: 'Virtual Video Call',
    },
    date: { type: String, required: true },
    timeSlot: { type: String, required: true },
    name: { type: String, required: true },
    phone: { type: String, required: true },
    stylist: { type: String, default: 'Sneha G.' },
    storeLocation: { type: String, default: 'T. Nagar, Chennai' },
    status: { type: String, enum: ['Scheduled', 'Completed', 'Cancelled'], default: 'Scheduled' },
    notes: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Appointment', appointmentSchema);
