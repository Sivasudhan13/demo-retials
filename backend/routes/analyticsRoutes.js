const express = require('express');
const Product = require('../models/Product');
const Category = require('../models/Category');
const Order = require('../models/Order');
const Appointment = require('../models/Appointment');
const User = require('../models/User');
const Subscriber = require('../models/Subscriber');
const { protect, requirePermission } = require('../middleware/auth');

const router = express.Router();

// GET /api/analytics/overview (Admin)
router.get('/overview', protect, requirePermission('analytics'), async (req, res) => {
  try {
    const [
      totalProducts,
      activeProducts,
      totalCategories,
      totalOrders,
      pendingOrders,
      totalCustomers,
      scheduledAppointments,
      totalSubscribers,
      revenueAgg,
      ordersByStatus,
      categoryBreakdown,
      colorBreakdown,
      weaveBreakdown,
      topSellingProducts,
      lowStockProducts,
      recentOrders,
      monthlyRevenue,
    ] = await Promise.all([
      Product.countDocuments(),
      Product.countDocuments({ isActive: true }),
      Category.countDocuments(),
      Order.countDocuments(),
      Order.countDocuments({ status: 'Pending' }),
      User.countDocuments({ role: 'customer' }),
      Appointment.countDocuments({ status: 'Scheduled' }),
      Subscriber.countDocuments(),
      Order.aggregate([
        { $match: { status: { $ne: 'Cancelled' } } },
        { $group: { _id: null, totalRevenue: { $sum: '$total' }, avgOrderValue: { $avg: '$total' }, totalDiscounts: { $sum: '$festDiscount' } } },
      ]),
      Order.aggregate([{ $group: { _id: '$status', count: { $sum: 1 }, revenue: { $sum: '$total' } } }]),
      Product.aggregate([
        { $lookup: { from: 'categories', localField: 'category', foreignField: '_id', as: 'cat' } },
        { $unwind: { path: '$cat', preserveNullAndEmptyArrays: true } },
        {
          $group: {
            _id: { $ifNull: ['$cat.name', 'Uncategorized'] },
            count: { $sum: 1 },
            stock: { $sum: '$stock' },
            sales: { $sum: '$salesCount' },
            inventoryValue: { $sum: { $multiply: ['$price', '$stock'] } },
          },
        },
        { $sort: { count: -1 } },
      ]),
      Product.aggregate([
        { $group: { _id: '$colorFamily', count: { $sum: 1 }, sales: { $sum: '$salesCount' } } },
        { $sort: { count: -1 } },
      ]),
      Product.aggregate([
        { $group: { _id: '$weave', count: { $sum: 1 }, sales: { $sum: '$salesCount' } } },
        { $sort: { count: -1 } },
        { $limit: 8 },
      ]),
      Product.find().sort({ salesCount: -1 }).limit(6).select('name itemCode price salesCount stock images weave'),
      Product.find({ stock: { $lte: 2 } }).sort({ stock: 1 }).limit(8).select('name itemCode price stock weave'),
      Order.find().sort({ createdAt: -1 }).limit(6),
      Order.aggregate([
        { $match: { status: { $ne: 'Cancelled' } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
            revenue: { $sum: '$total' },
            orders: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),
    ]);

    const rev = revenueAgg[0] || { totalRevenue: 0, avgOrderValue: 0, totalDiscounts: 0 };

    res.json({
      kpis: {
        totalRevenue: rev.totalRevenue,
        avgOrderValue: Math.round(rev.avgOrderValue || 0),
        totalDiscounts: rev.totalDiscounts,
        totalOrders,
        pendingOrders,
        totalProducts,
        activeProducts,
        totalCategories,
        totalCustomers,
        scheduledAppointments,
        totalSubscribers,
      },
      ordersByStatus,
      categoryBreakdown,
      colorBreakdown,
      weaveBreakdown,
      topSellingProducts,
      lowStockProducts,
      recentOrders,
      monthlyRevenue,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
