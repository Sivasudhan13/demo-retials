const express = require('express');
const Product = require('../models/Product');
const Category = require('../models/Category');
const { protect, requirePermission } = require('../middleware/auth');

const router = express.Router();

// Helper to compute hex distance for Color Search hex picker
function hexToRgb(hex) {
  const clean = (hex || '#000000').replace('#', '');
  const num = parseInt(clean.length === 3 ? clean.replace(/(.)/g, '$1$1') : clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}
function colorDistance(hex1, hex2) {
  const [r1, g1, b1] = hexToRgb(hex1);
  const [r2, g2, b2] = hexToRgb(hex2);
  return Math.sqrt((r1 - r2) ** 2 + (g1 - g2) ** 2 + (b1 - b2) ** 2);
}

// GET /api/products/color-stats (for Color Search Modal counts)
router.get('/color-stats', async (req, res) => {
  try {
    const stats = await Product.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: '$colorFamily', count: { $sum: 1 } } },
    ]);
    const total = await Product.countDocuments({ isActive: true });
    res.json({ total, families: stats });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/products
router.get('/', async (req, res) => {
  try {
    const {
      category,
      subCategory,
      weave,
      occasion,
      colorFamily,
      colorName,
      hex,
      pattern,
      typeOfWork,
      size,
      shippingTime,
      style,
      fabricMaterial,
      productType,
      minPrice,
      maxPrice,
      onSale,
      isNewArrival,
      isTrending,
      isSnehasPick,
      isFestEligible,
      isMaharani,
      search,
      sort = 'recommended',
      page = 1,
      limit = 24,
      includeInactive,
    } = req.query;

    const query = {};
    if (includeInactive !== 'true') {
      query.isActive = true;
    }

    if (category && category !== 'all') {
      if (category === 'new-arrival') query.isNewArrival = true;
      else if (category === 'fairy-saree-fest') query.isFestEligible = true;
      else if (category === 'maharani-bridal-collection' || category === 'maharani') query.isMaharani = true;
      else {
        const catDoc = await Category.findOne({ slug: category });
        if (catDoc) {
          query.category = catDoc._id;
        } else {
          query.$or = [
            { categorySlug: category },
            { weave: new RegExp(category.replace(/-/g, ' '), 'i') },
            { subCategory: new RegExp(category.replace(/-/g, ' '), 'i') },
          ];
        }
      }
    }

    if (subCategory) query.subCategory = new RegExp(subCategory, 'i');
    if (weave) query.weave = new RegExp(weave, 'i');
    if (occasion) query.occasion = new RegExp(occasion, 'i');
    if (colorFamily && colorFamily !== 'All Colors') query.colorFamily = colorFamily;
    if (colorName) query.colorName = new RegExp(colorName, 'i');
    if (pattern) query.pattern = new RegExp(pattern, 'i');
    if (typeOfWork) query.typeOfWork = new RegExp(typeOfWork, 'i');
    if (size) query.size = size;
    if (shippingTime) query.shippingTime = shippingTime;
    if (style) query.style = new RegExp(style, 'i');
    if (fabricMaterial) query.fabricMaterial = new RegExp(fabricMaterial, 'i');
    if (productType) query.productType = productType;

    if (onSale === 'true') query.discountPercent = { $gt: 0 };
    if (isNewArrival === 'true') query.isNewArrival = true;
    if (isTrending === 'true') query.isTrending = true;
    if (isSnehasPick === 'true') query.isSnehasPick = true;
    if (isFestEligible === 'true') query.isFestEligible = true;
    if (isMaharani === 'true') query.isMaharani = true;

    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    if (search) {
      const regex = new RegExp(search, 'i');
      query.$and = query.$and || [];
      query.$and.push({
        $or: [
          { name: regex },
          { itemCode: regex },
          { weave: regex },
          { subCategory: regex },
          { colorName: regex },
          { occasion: regex },
          { description: regex },
        ],
      });
    }

    let sortObj = { createdAt: -1 };
    if (sort === 'price-asc') sortObj = { price: 1 };
    else if (sort === 'price-desc') sortObj = { price: -1 };
    else if (sort === 'newest') sortObj = { createdAt: -1 };
    else if (sort === 'popular') sortObj = { salesCount: -1 };

    const skip = (Number(page) - 1) * Number(limit);

    // If hex is provided, sort by color closeness
    if (hex) {
      const allMatched = await Product.find(query).populate('category', 'name slug');
      allMatched.sort((a, b) => colorDistance(a.colorHex, hex) - colorDistance(b.colorHex, hex));
      const total = allMatched.length;
      const items = allMatched.slice(skip, skip + Number(limit));
      return res.json({
        products: items,
        total,
        page: Number(page),
        pages: Math.ceil(total / Number(limit)),
      });
    }

    const [products, total] = await Promise.all([
      Product.find(query).populate('category', 'name slug').sort(sortObj).skip(skip).limit(Number(limit)),
      Product.countDocuments(query),
    ]);

    res.json({
      products,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/products/:slug
router.get('/:slug', async (req, res) => {
  try {
    const product = await Product.findOne({ slug: req.params.slug }).populate('category', 'name slug');
    if (!product) return res.status(404).json({ message: 'Product not found' });

    const similar = await Product.find({
      _id: { $ne: product._id },
      isActive: true,
      $or: [{ weave: product.weave }, { colorFamily: product.colorFamily }, { category: product.category?._id }],
    })
      .limit(8)
      .populate('category', 'name slug');

    res.json({ product, similar });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/products (Admin)
router.post('/', protect, requirePermission('products'), async (req, res) => {
  try {
    const body = { ...req.body };
    if (!body.slug && body.name) {
      body.slug = `${body.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')}-${Date.now().toString().slice(-4)}`;
    }
    if (body.category) {
      const cat = await Category.findById(body.category);
      if (cat) body.categorySlug = cat.slug;
    }
    const product = await Product.create(body);
    res.status(201).json(product);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// PUT /api/products/:id (Admin)
router.put('/:id', protect, requirePermission('products'), async (req, res) => {
  try {
    const body = { ...req.body };
    if (body.category) {
      const cat = await Category.findById(body.category);
      if (cat) body.categorySlug = cat.slug;
    }
    const updated = await Product.findByIdAndUpdate(req.params.id, body, { new: true });
    if (!updated) return res.status(404).json({ message: 'Product not found' });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE /api/products/:id (Admin)
router.delete('/:id', protect, requirePermission('products'), async (req, res) => {
  try {
    await Product.findByIdAndDelete(req.params.id);
    res.json({ message: 'Product deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
