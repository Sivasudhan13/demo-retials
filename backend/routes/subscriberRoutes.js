const express = require('express');
const Subscriber = require('../models/Subscriber');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

// POST /api/subscribers
router.post('/', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: 'Email is required' });
    const existing = await Subscriber.findOne({ email: email.toLowerCase() });
    if (existing) return res.json({ message: 'Already subscribed', subscriber: existing });
    const sub = await Subscriber.create({ email });
    res.status(201).json({ message: 'Subscribed successfully', subscriber: sub });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// GET /api/subscribers (Admin)
router.get('/', protect, adminOnly, async (req, res) => {
  const list = await Subscriber.find().sort({ createdAt: -1 });
  res.json(list);
});

module.exports = router;
