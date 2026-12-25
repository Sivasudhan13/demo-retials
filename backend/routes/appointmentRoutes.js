const express = require('express');
const Appointment = require('../models/Appointment');
const { protect, requirePermission } = require('../middleware/auth');

const router = express.Router();

// POST /api/appointments (Public)
router.post('/', async (req, res) => {
  try {
    const appt = await Appointment.create(req.body);
    res.status(201).json(appt);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// GET /api/appointments (Admin)
router.get('/', protect, requirePermission('appointments'), async (req, res) => {
  const list = await Appointment.find().sort({ createdAt: -1 });
  res.json(list);
});

// PUT /api/appointments/:id (Admin)
router.put('/:id', protect, requirePermission('appointments'), async (req, res) => {
  try {
    const updated = await Appointment.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updated) return res.status(404).json({ message: 'Appointment not found' });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;
