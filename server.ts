import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import morgan from 'morgan';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import User from './server/models/User.js';
import Product from './server/models/Product.js';
import { mockProducts } from './server/data/mockProducts.js';
import bcrypt from 'bcryptjs';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Connect to MongoDB
const connectDB = async () => {
  try {
    if (process.env.MONGODB_URI) {
      await mongoose.connect(process.env.MONGODB_URI);
      console.log('MongoDB connected successfully');
      await seedAdmin();
    } else {
      console.log('MONGODB_URI not found in environment variables. Running without database connection.');
    }
  } catch (error) {
    console.error('MongoDB connection error:', error);
  }
};

const seedAdmin = async () => {
  try {
    const adminExists = await User.findOne({ email: 'admin@farmdirect.com' });
    if (!adminExists) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash('admin123', salt);
      await User.create({
        name: 'Admin User',
        email: 'admin@farmdirect.com',
        password: hashedPassword,
        role: 'admin',
        phone: '1234567890',
        address: 'FarmDirect HQ'
      });
      console.log('Default admin user created: admin@farmdirect.com / admin123');
    }

    const wholesaleExists = await User.findOne({ email: 'wholesale@farmdirect.com' });
    if (!wholesaleExists) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash('wholesale123', salt);
      await User.create({
        name: 'Fresh Mart Supermarket',
        email: 'wholesale@farmdirect.com',
        password: hashedPassword,
        role: 'wholesale',
        phone: '9876543210',
        address: '123 Market Road, City Center',
        businessName: 'Fresh Mart Supermarket',
        gstNumber: '22AAAAA0000A1Z5'
      });
      console.log('Default wholesale user created: wholesale@farmdirect.com / wholesale123');
    }

    const deliveryExists = await User.findOne({ email: 'delivery@farmdirect.com' });
    if (!deliveryExists) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash('delivery123', salt);
      await User.create({
        name: 'Ramesh Kumar',
        email: 'delivery@farmdirect.com',
        password: hashedPassword,
        role: 'delivery',
        phone: '9876543211',
        address: 'Delivery Hub, Mumbai'
      });
      console.log('Default delivery user created: delivery@farmdirect.com / delivery123');
    }

    const customerExists = await User.findOne({ email: 'customer@farmdirect.com' });
    if (!customerExists) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash('customer123', salt);
      await User.create({
        name: 'Test Customer',
        email: 'customer@farmdirect.com',
        password: hashedPassword,
        role: 'customer',
        phone: '9876543212',
        address: '123 Customer Lane, Bangalore'
      });
      console.log('Default customer user created: customer@farmdirect.com / customer123');
    }

    console.log('DEBUG: Checking for existing products...');
    const productsExist = await Product.countDocuments();
    console.log('DEBUG: Found', productsExist, 'products in DB');
    if (productsExist === 0) {
      console.log('DEBUG: Seeding mock products...');
      await Product.insertMany(mockProducts);
      console.log('Mock products seeded to database');
    }
  } catch (error) {
    console.error('Error seeding data:', error);
  }
};

connectDB();

// API Routes
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'FarmDirect API is running' });
});

// Import routes
import authRoutes from './server/routes/auth.js';
import productRoutes from './server/routes/products.js';
import orderRoutes from './server/routes/orders.js';
import bulkOrderRoutes from './server/routes/bulkOrders.js';
import deliveryRoutes from './server/routes/deliveries.js';
import adminRoutes from './server/routes/admin.js';
import wholesaleRoutes from './server/routes/wholesale.js';
import deliveryPartnerRoutes from './server/routes/deliveryPartner.js';
import cartRoutes from './server/routes/cart.js';
import userRoutes from './server/routes/user.js';
import reviewRoutes from './server/routes/reviews.js';

app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/bulk-orders', bulkOrderRoutes);
app.use('/api/deliveries', deliveryRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/wholesale', wholesaleRoutes);
app.use('/api/delivery-partner', deliveryPartnerRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/user', userRoutes);
app.use('/api/reviews', reviewRoutes);

// Static uploads directory
import fs from 'fs';
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}
app.use('/uploads', express.static(uploadsDir));

async function startServer() {
  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
