const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const productRoutes = require('./routes/productRoutes');
const bannerRoutes = require('./routes/bannerRoutes');
const orderRoutes = require('./routes/orderRoutes');
const appointmentRoutes = require('./routes/appointmentRoutes');
const blogRoutes = require('./routes/blogRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');
const uploadRoutes = require('./routes/uploadRoutes');
const subscriberRoutes = require('./routes/subscriberRoutes');
const reviewRoutes = require('./routes/reviewRoutes');
const staffRoutes = require('./routes/staffRoutes');
const configRoutes = require('./routes/configRoutes');
const crmRoutes = require('./routes/crmRoutes');
const erpRoutes = require('./routes/erpRoutes');

const app = express();

// Connect MongoDB and auto-seed if empty + ensure default admin exists
const User = require('./models/User');
const Category = require('./models/Category');
const Banner = require('./models/Banner');
const runSeed = require('./seed/seedData');

connectDB().then(async () => {
  try {
    const [catCount, banCount] = await Promise.all([
      Category.countDocuments(),
      Banner.countDocuments(),
    ]);
    if (catCount === 0 || banCount === 0) {
      console.log('Database empty — running initial seed...');
      await runSeed({ skipConnect: true, exitOnDone: false });
    }
    const adminExists = await User.findOne({ email: 'admin@snehalayaasilks.com' });
    if (!adminExists) {
      await User.create({
        fullName: 'Demo Silks Admin',
        email: 'admin@snehalayaasilks.com',
        mobile: '+91 90000 00000',
        password: 'Admin@123',
        role: 'admin',
      });
      console.log('Default admin account initialized: admin@snehalayaasilks.com');
    }
  } catch (err) {
    console.error('Startup bootstrap error:', err.message);
  }
});

// Middleware
app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Static uploads folder
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// API Routes
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', brand: 'Snehalayaa Silks', timestamp: new Date().toISOString() });
});

app.use('/api/auth', authRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/products', productRoutes);
app.use('/api/banners', bannerRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/blogs', blogRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/subscribers', subscriberRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/staff', staffRoutes);
app.use('/api/config', configRoutes);
app.use('/api/crm', crmRoutes);
app.use('/api/erp', erpRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Snehalayaa Silks API running on http://localhost:${PORT}`);
});
