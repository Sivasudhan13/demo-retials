const express = require('express');
const Category = require('../models/Category');
const Product = require('../models/Product');
const { protect, requirePermission } = require('../middleware/auth');

const router = express.Router();

// GET /api/categories
router.get('/', async (req, res) => {
  try {
    const filter = req.query.all === 'true' ? {} : { isActive: true };
    const categories = await Category.find(filter).sort({ order: 1, name: 1 });
    res.json(categories);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/categories/:slug
router.get('/:slug', async (req, res) => {
  try {
    const category = await Category.findOne({ slug: req.params.slug });
    if (!category) return res.status(404).json({ message: 'Category not found' });
    res.json(category);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/categories (Admin)
router.post('/', protect, requirePermission('categories'), async (req, res) => {
  try {
    const { name, slug, description, image, accentColor, showInNav, showInQuickStrip, order, subCategoryGroups, isActive } = req.body;
    const computedSlug = (slug || name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const cat = await Category.create({
      name,
      slug: computedSlug,
      description,
      image,
      accentColor,
      showInNav: showInNav !== undefined ? showInNav : true,
      showInQuickStrip: Boolean(showInQuickStrip),
      order: order || 0,
      subCategoryGroups: subCategoryGroups || [],
      isActive: isActive !== undefined ? isActive : true,
    });
    res.status(201).json(cat);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// PUT /api/categories/:id (Admin)
router.put('/:id', protect, requirePermission('categories'), async (req, res) => {
  try {
    const updated = await Category.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updated) return res.status(404).json({ message: 'Category not found' });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE /api/categories/:id (Admin)
router.delete('/:id', protect, requirePermission('categories'), async (req, res) => {
  try {
    const count = await Product.countDocuments({ category: req.params.id });
    if (count > 0) {
      return res.status(400).json({ message: `Cannot delete: ${count} products belong to this category` });
    }
    await Category.findByIdAndDelete(req.params.id);
    res.json({ message: 'Category deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
