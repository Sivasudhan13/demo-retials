const express = require('express');
const User = require('../models/User');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

// GET /api/staff (Admin only)
router.get('/', protect, adminOnly, async (req, res) => {
  try {
    const staff = await User.find({ role: 'staff' }).select('-password').sort({ createdAt: -1 });
    res.json(staff);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/staff (Admin creates staff with permissions)
router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const { fullName, email, mobile, password, permissions } = req.body;
    if (!fullName || !email || !password) {
      return res.status(400).json({ message: 'Name, Staff Email/ID, and Password are required' });
    }
    const exists = await User.findOne({ email: email.toLowerCase() });
    if (exists) {
      return res.status(400).json({ message: 'An account with this Email/ID already exists' });
    }
    const staff = await User.create({
      fullName,
      email: email.toLowerCase(),
      mobile: mobile || '',
      password,
      role: 'staff',
      permissions: Array.isArray(permissions) ? permissions : [],
    });
    res.status(201).json({
      _id: staff._id,
      fullName: staff.fullName,
      email: staff.email,
      mobile: staff.mobile,
      role: staff.role,
      permissions: staff.permissions,
    });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// PUT /api/staff/:id (Admin updates staff permissions or password)
router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const staff = await User.findById(req.params.id);
    if (!staff || staff.role !== 'staff') {
      return res.status(404).json({ message: 'Staff member not found' });
    }
    if (req.body.fullName) staff.fullName = req.body.fullName;
    if (req.body.mobile !== undefined) staff.mobile = req.body.mobile;
    if (Array.isArray(req.body.permissions)) staff.permissions = req.body.permissions;
    if (req.body.password) staff.password = req.body.password;
    await staff.save();
    res.json({
      _id: staff._id,
      fullName: staff.fullName,
      email: staff.email,
      mobile: staff.mobile,
      role: staff.role,
      permissions: staff.permissions,
    });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE /api/staff/:id (Admin)
router.delete('/:id', protect, adminOnly, async (req, res) => {
  await User.findByIdAndDelete(req.params.id);
  res.json({ message: 'Staff account removed' });
});

module.exports = router;
