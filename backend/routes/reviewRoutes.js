const express = require('express');
const Review = require('../models/Review');
const Order = require('../models/Order');
const { protect, requirePermission } = require('../middleware/auth');

const router = express.Router();

// GET /api/reviews/featured (rating >= 4.5 for HomePage bottom section)
router.get('/featured', async (req, res) => {
  try {
    const reviews = await Review.find({ isApproved: true, rating: { $gte: 4.5 } })
      .populate('product', 'name slug images weave')
      .sort({ rating: -1, createdAt: -1 })
      .limit(9);
    res.json(reviews);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/reviews/product/:productId
router.get('/product/:productId', async (req, res) => {
  try {
    const reviews = await Review.find({
      product: req.params.productId,
      isApproved: true,
    }).sort({ createdAt: -1 });
    const count = reviews.length;
    const avgRating = count
      ? Number((reviews.reduce((sum, r) => sum + r.rating, 0) / count).toFixed(1))
      : 0;
    res.json({ reviews, count, avgRating });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/reviews (Customer submits feedback from /feedback/:token link)
router.post('/', async (req, res) => {
  try {
    const { feedbackToken, productId, customerName, city, rating, comment, photoUrl } = req.body;
    if (!productId || !customerName || !rating || !comment) {
      return res.status(400).json({ message: 'Product, name, rating, and feedback comment are required' });
    }

    let orderDoc = null;
    if (feedbackToken) {
      orderDoc = await Order.findOne({ feedbackToken });
    }

    const review = await Review.create({
      product: productId,
      order: orderDoc?._id || null,
      orderNumber: orderDoc?.orderNumber || '',
      customerName,
      city: city || orderDoc?.customerInfo?.city || '',
      rating: Math.min(5, Math.max(1, Number(rating))),
      comment,
      photoUrl: photoUrl || '',
      isApproved: true,
    });

    res.status(201).json(review);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// GET /api/reviews (Admin list all)
router.get('/', protect, requirePermission('reviews'), async (req, res) => {
  try {
    const reviews = await Review.find()
      .populate('product', 'name slug itemCode images')
      .sort({ createdAt: -1 });
    res.json(reviews);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/reviews/:id (Admin toggle approval)
router.put('/:id', protect, requirePermission('reviews'), async (req, res) => {
  try {
    const updated = await Review.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE /api/reviews/:id (Admin)
router.delete('/:id', protect, requirePermission('reviews'), async (req, res) => {
  await Review.findByIdAndDelete(req.params.id);
  res.json({ message: 'Review deleted' });
});

module.exports = router;
