const mongoose = require('mongoose');

const siteConfigSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'main', unique: true },
    defaultProductCardStyle: {
      type: String,
      enum: ['classic', 'pop_out', 'temple_arch', 'kolam_frame', 'scallop_oval', 'polaroid_editorial'],
      default: 'classic',
    },
    categoryStripStyle: {
      type: String,
      enum: ['pop_out', 'rounded_double', 'temple_arch', 'circle_medallion', 'diamond_frame'],
      default: 'pop_out',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('SiteConfig', siteConfigSchema);
