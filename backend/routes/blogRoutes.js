const express = require('express');
const Blog = require('../models/Blog');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

// GET /api/blogs
router.get('/', async (req, res) => {
  const query = req.query.all === 'true' ? {} : { isActive: true };
  const blogs = await Blog.find(query).sort({ createdAt: -1 });
  res.json(blogs);
});

// GET /api/blogs/:slug
router.get('/:slug', async (req, res) => {
  const blog = await Blog.findOne({ slug: req.params.slug });
  if (!blog) return res.status(404).json({ message: 'Story not found' });
  res.json(blog);
});

// POST /api/blogs (Admin)
router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const body = { ...req.body };
    if (!body.slug && body.title) {
      body.slug = body.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    }
    const blog = await Blog.create(body);
    res.status(201).json(blog);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// PUT /api/blogs/:id (Admin)
router.put('/:id', protect, adminOnly, async (req, res) => {
  const updated = await Blog.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!updated) return res.status(404).json({ message: 'Story not found' });
  res.json(updated);
});

// DELETE /api/blogs/:id (Admin)
router.delete('/:id', protect, adminOnly, async (req, res) => {
  await Blog.findByIdAndDelete(req.params.id);
  res.json({ message: 'Story deleted' });
});

module.exports = router;
