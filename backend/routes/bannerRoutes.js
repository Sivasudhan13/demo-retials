const express = require('express');
const Banner = require('../models/Banner');
const { protect, requirePermission } = require('../middleware/auth');

const router = express.Router();

// GET /api/banners
router.get('/', async (req, res) => {
  try {
    const query = {};
    if (req.query.section) query.section = req.query.section;
    if (req.query.all !== 'true') query.isActive = true;
    const banners = await Banner.find(query).sort({ section: 1, order: 1, createdAt: 1 });
    res.json(banners);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/banners (Admin)
router.post('/', protect, requirePermission('banners'), async (req, res) => {
  try {
    const banner = await Banner.create(req.body);
    res.status(201).json(banner);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// PUT /api/banners/:id (Admin)
router.put('/:id', protect, requirePermission('banners'), async (req, res) => {
  try {
    const updated = await Banner.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updated) return res.status(404).json({ message: 'Banner not found' });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE /api/banners/:id (Admin)
router.delete('/:id', protect, requirePermission('banners'), async (req, res) => {
  try {
    await Banner.findByIdAndDelete(req.params.id);
    res.json({ message: 'Banner deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
