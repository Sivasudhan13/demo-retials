const mongoose = require('mongoose');

const bannerSchema = new mongoose.Schema(
  {
    section: {
      type: String,
      required: true,
      enum: [
        'hero',
        'fest_weave',
        'raagam',
        'promo_popup',
        'announcement',
        'occasion',
        'shop_the_look',
        'instagram',
        'kanjivaram_edit',
        'sale_banner',
      ],
    },
    title: { type: String, default: '' },
    subtitle: { type: String, default: '' },
    badgeText: { type: String, default: '' },
    ctaText: { type: String, default: 'SHOP NOW' },
    ctaLink: { type: String, default: '/collections/all' },
    imageUrl: { type: String, default: '' },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
    meta: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Banner', bannerSchema);
