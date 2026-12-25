const mongoose = require('mongoose');

const supplierSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    cluster: { type: String, default: 'Kanchipuram' },
    contactPerson: { type: String, default: '' },
    phone: { type: String, required: true },
    email: { type: String, default: '' },
    gstin: { type: String, default: '' },
    weaveSpecialty: { type: String, default: 'Pure Mulberry Silk' },
    paymentTerms: { type: String, default: 'Net 15 Days' },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Supplier', supplierSchema);
