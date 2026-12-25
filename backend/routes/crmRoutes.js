const express = require('express');
const User = require('../models/User');
const Order = require('../models/Order');
const Appointment = require('../models/Appointment');
const Review = require('../models/Review');
const Subscriber = require('../models/Subscriber');
const { protect, requirePermission } = require('../middleware/auth');

const router = express.Router();

// GET /api/crm/overview (Admin / permitted Staff)
router.get('/overview', protect, requirePermission('crm'), async (req, res) => {
  try {
    const [customers, orders, appointments, reviews, subscribers] = await Promise.all([
      User.find({ role: 'customer' }).select('-password').sort({ createdAt: -1 }),
      Order.find().sort({ createdAt: -1 }),
      Appointment.find().sort({ createdAt: -1 }),
      Review.find().sort({ createdAt: -1 }),
      Subscriber.find().sort({ createdAt: -1 }),
    ]);

    // Build unified Customer 360 map by email
    const map = new Map();

    for (const c of customers) {
      map.set(c.email.toLowerCase(), {
        id: c._id,
        fullName: c.fullName,
        email: c.email,
        phone: c.mobile || '',
        city: '',
        ordersCount: 0,
        totalSpent: 0,
        lastOrderDate: null,
        appointmentsCount: 0,
        reviewsCount: 0,
        source: 'Registered',
      });
    }

    for (const o of orders) {
      const email = (o.customerInfo?.email || '').toLowerCase();
      if (!email) continue;
      const existing = map.get(email) || {
        id: o._id,
        fullName: o.customerInfo?.fullName || 'Guest',
        email,
        phone: o.customerInfo?.phone || '',
        city: o.customerInfo?.city || '',
        ordersCount: 0,
        totalSpent: 0,
        lastOrderDate: null,
        appointmentsCount: 0,
        reviewsCount: 0,
        source: 'Checkout',
      };
      existing.ordersCount += 1;
      if (o.status !== 'Cancelled') existing.totalSpent += o.total || 0;
      if (!existing.city && o.customerInfo?.city) existing.city = o.customerInfo.city;
      if (!existing.phone && o.customerInfo?.phone) existing.phone = o.customerInfo.phone;
      if (!existing.lastOrderDate || new Date(o.createdAt) > new Date(existing.lastOrderDate)) {
        existing.lastOrderDate = o.createdAt;
      }
      map.set(email, existing);
    }

    const customerList = Array.from(map.values())
      .map((c) => ({
        ...c,
        tier: c.totalSpent >= 50000 ? 'VIP Patron' : c.ordersCount >= 2 ? 'Repeat Buyer' : c.ordersCount === 1 ? 'Active' : 'Lead',
      }))
      .sort((a, b) => b.totalSpent - a.totalSpent);

    res.json({
      kpis: {
        totalCustomers: customerList.length,
        vipCustomers: customerList.filter((c) => c.tier === 'VIP Patron').length,
        repeatBuyers: customerList.filter((c) => c.ordersCount >= 2).length,
        totalSubscribers: subscribers.length,
        totalAppointments: appointments.length,
        totalReviews: reviews.length,
      },
      customers: customerList,
      subscribers,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
