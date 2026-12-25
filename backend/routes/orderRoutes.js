const express = require('express');
const Order = require('../models/Order');
const Product = require('../models/Product');
const Review = require('../models/Review');
const { protect, requirePermission } = require('../middleware/auth');

const router = express.Router();

// GET /api/orders/feedback/:token (Public: fetch order & items for customer feedback form)
router.get('/feedback/:token', async (req, res) => {
  try {
    const order = await Order.findOne({ feedbackToken: req.params.token }).populate('items.product', 'name slug images weave price');
    if (!order) return res.status(404).json({ message: 'Invalid or expired feedback link' });
    const existingReviews = await Review.find({ order: order._id }).select('product rating comment photoUrl');
    res.json({ order, existingReviews });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/orders/track/:orderNumber (Public order tracking)
router.get('/track/:orderNumber', async (req, res) => {
  try {
    const order = await Order.findOne({ orderNumber: req.params.orderNumber.toUpperCase() });
    if (!order) return res.status(404).json({ message: 'Order not found. Please check your Order Number.' });
    res.json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/orders (public or logged in)
router.post('/', async (req, res) => {
  try {
    const { customerInfo, items, paymentMethod, paymentStatus, userId } = req.body;
    if (!items || !items.length) {
      return res.status(400).json({ message: 'Cart is empty' });
    }

    let subtotal = 0;
    let festQty = 0;
    let festSubtotal = 0;
    const verifiedItems = [];

    for (const item of items) {
      const prod = await Product.findById(item.productId || item._id);
      if (!prod) continue;
      const qty = Math.max(1, Number(item.quantity) || 1);
      const effectivePrice = prod.discountPercent > 0
        ? Math.round(prod.price * (1 - prod.discountPercent / 100))
        : prod.price;

      subtotal += effectivePrice * qty;
      if (prod.isFestEligible) {
        festQty += qty;
        festSubtotal += effectivePrice * qty;
      }

      verifiedItems.push({
        product: prod._id,
        name: prod.name,
        itemCode: prod.itemCode,
        image: prod.images?.[0] || '',
        price: effectivePrice,
        quantity: qty,
        isFestEligible: prod.isFestEligible,
      });

      // Decrement stock & increment salesCount
      prod.stock = Math.max(0, prod.stock - qty);
      prod.salesCount += qty;
      await prod.save();
    }

    // Fairy Saree Fest discount: Buy 2 -> 10% off, Buy 3+ -> 20% off on eligible sarees
    let festDiscount = 0;
    if (festQty >= 3) festDiscount = Math.round(festSubtotal * 0.2);
    else if (festQty === 2) festDiscount = Math.round(festSubtotal * 0.1);

    const total = Math.max(0, subtotal - festDiscount);
    const orderNumber = `SNH-${Date.now().toString().slice(-6)}`;

    const order = await Order.create({
      orderNumber,
      user: userId || null,
      customerInfo,
      items: verifiedItems,
      subtotal,
      festDiscount,
      total,
      paymentMethod: paymentMethod || 'Online Payment',
      paymentStatus: paymentStatus || (paymentMethod === 'Cash on Delivery' ? 'COD' : 'Paid'),
      status: 'Pending',
    });

    res.status(201).json(order);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// GET /api/orders/my (Customer)
router.get('/my', protect, async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json(orders);
});

// GET /api/orders (Admin/Staff)
router.get('/', protect, requirePermission('orders'), async (req, res) => {
  const orders = await Order.find().sort({ createdAt: -1 });
  const crypto = require('crypto');
  for (const ord of orders) {
    if (!ord.feedbackToken) {
      ord.feedbackToken = crypto.randomBytes(8).toString('hex');
      await ord.save();
    }
  }
  res.json(orders);
});

// PUT /api/orders/:id/status (Admin/Staff)
router.put('/:id/status', protect, requirePermission('orders'), async (req, res) => {
  try {
    const updateData = {};
    if (req.body.status) updateData.status = req.body.status;
    if (req.body.trackingNumber !== undefined) updateData.trackingNumber = req.body.trackingNumber;
    if (req.body.trackingNote !== undefined) updateData.trackingNote = req.body.trackingNote;
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    );
    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.json(order);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;
