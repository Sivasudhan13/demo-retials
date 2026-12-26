const express = require('express');
const SiteConfig = require('../models/SiteConfig');
const { protect, requirePermission } = require('../middleware/auth');

const router = express.Router();

// GET /api/config (Public)
router.get('/', async (req, res) => {
  try {
    let cfg = await SiteConfig.findOne({ key: 'main' });
    if (!cfg) {
      cfg = await SiteConfig.create({ key: 'main' });
    }
    res.json(cfg);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/config (Admin / permitted Staff)
router.put('/', protect, requirePermission('banners'), async (req, res) => {
  try {
    const cfg = await SiteConfig.findOneAndUpdate(
      { key: 'main' },
      {
        defaultProductCardStyle: req.body.defaultProductCardStyle,
        categoryStripStyle: req.body.categoryStripStyle,
      },
      { new: true, upsert: true }
    );
    res.json(cfg);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;
