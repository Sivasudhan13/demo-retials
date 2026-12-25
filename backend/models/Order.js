const mongoose = require('mongoose');
const crypto = require('crypto');

const orderSchema = new mongoose.Schema(
  {
    orderNumber: { type: String, required: true, unique: true },
    feedbackToken: {
      type: String,
      unique: true,
      default: () => crypto.randomBytes(8).toString('hex'),
    },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    customerInfo: {
      fullName: { type: String, required: true },
      email: { type: String, required: true },
      phone: { type: String, required: true },
      address: { type: String, required: true },
      city: { type: String, required: true },
      state: { type: String, default: '' },
      pincode: { type: String, required: true },
      country: { type: String, default: 'India' },
    },
    items: [
      {
        product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
        name: String,
        itemCode: String,
        image: String,
        price: Number,
        quantity: Number,
        isFestEligible: Boolean,
      },
    ],
    subtotal: { type: Number, required: true },
    festDiscount: { type: Number, default: 0 },
    total: { type: Number, required: true },
    paymentMethod: { type: String, enum: ['Online Payment', 'Cash on Delivery', 'UPI', 'Card', 'COD', 'NetBanking'], default: 'Online Payment' },
    paymentStatus: { type: String, enum: ['Pending', 'Paid', 'COD'], default: 'Pending' },
    trackingNumber: { type: String, default: '' },
    trackingNote: { type: String, default: '' },
    status: {
      type: String,
      enum: ['Pending', 'Confirmed', 'Packed', 'Shipped', 'Delivered', 'Cancelled'],
      default: 'Pending',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Order', orderSchema);
