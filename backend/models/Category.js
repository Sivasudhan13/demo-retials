const mongoose = require('mongoose');

const subCategoryGroupSchema = new mongoose.Schema(
  {
    groupTitle: { type: String, default: '' },
    items: [
      {
        name: { type: String, required: true },
        slug: { type: String, required: true },
      },
    ],
  },
  { _id: false }
);

const categorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, default: '' },
    image: { type: String, default: '' },
    accentColor: { type: String, default: '#5A1019' },
    showInNav: { type: Boolean, default: true },
    showInQuickStrip: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
    subCategoryGroups: [subCategoryGroupSchema],
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Category', categorySchema);
