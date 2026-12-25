const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    itemCode: { type: String, required: true, unique: true, trim: true },
    description: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    discountPercent: { type: Number, default: 0, min: 0, max: 90 },
    stock: { type: Number, default: 1, min: 0 },
    images: [{ type: String }],
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
    categorySlug: { type: String, default: '' },
    subCategory: { type: String, default: '' },
    weave: { type: String, default: 'Kanjivaram' }, // Kanjivaram, Banarasi, Chanderi, Paithani, Tussar Silk, Cotton Silk, Linen, Dola Silk, Kota, etc.
    occasion: { type: String, default: 'Festival' }, // Bridal & Muhurtham, Wedding Guest, Festival, Party, Everyday / Office
    colorName: { type: String, default: 'Maroon' },
    colorFamily: {
      type: String,
      enum: ['Red', 'Pink', 'Purple', 'Blue', 'Green', 'Yellow', 'Orange', 'Gold', 'Beige', 'White', 'Black'],
      default: 'Red',
    },
    colorHex: { type: String, default: '#7A1622' },
    pattern: { type: String, default: 'Zari Woven' },
    typeOfWork: { type: String, default: 'Pure Zari' },
    size: { type: String, default: 'Free Size' },
    shippingTime: { type: String, default: 'Ships in 24 Hours' },
    style: { type: String, default: 'Traditional' },
    fabricMaterial: { type: String, default: 'Pure Mulberry Silk' },
    productType: { type: String, default: 'Saree' }, // Saree | Salwar Suit
    isNewArrival: { type: Boolean, default: false },
    isTrending: { type: Boolean, default: false },
    isSnehasPick: { type: Boolean, default: false },
    isFestEligible: { type: Boolean, default: false },
    isMaharani: { type: Boolean, default: false },
    salesCount: { type: Number, default: 0 },
    cardStyle: {
      type: String,
      enum: ['inherit', 'classic', 'pop_out', 'temple_arch', 'kolam_frame', 'scallop_oval', 'polaroid_editorial'],
      default: 'inherit',
    },
    cardBgColor: { type: String, default: '#5A1019' },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Product', productSchema);
