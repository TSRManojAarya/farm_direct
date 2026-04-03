import express from 'express';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import BulkOrder from '../models/BulkOrder.js';
import RecurringOrder from '../models/RecurringOrder.js';
import Delivery from '../models/Delivery.js';
import { protect, admin } from '../middleware/auth.js';
import { mockProducts } from '../data/mockProducts.js';

const router = express.Router();

// Apply protect and admin middleware to all routes in this file
router.use(protect);
router.use(admin);

// Validate that the session user ID is a real MongoDB ObjectId
import { AuthRequest } from '../middleware/auth.js';
router.use((req: AuthRequest, res, next) => {
  const userId = req.user?.id || req.user?._id;
  if (userId && !mongoose.Types.ObjectId.isValid(userId)) {
    return res.status(401).json({ message: 'Invalid session. Please log out and sign in again.' });
  }
  next();
});

// 1. Dashboard Stats
router.get('/dashboard-stats', async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.json({
        stats: {
          totalCustomers: 125,
          totalOrders: 450,
          totalRevenue: 125000,
          totalProducts: 48,
          totalBulkOrders: 15
        },
        recentActivity: {
          recentOrders: [],
          recentUsers: [],
          recentDeliveries: []
        }
      });
    }

    const totalCustomers = await User.countDocuments({ role: 'customer' });
    const totalOrders = await Order.countDocuments();
    const totalProducts = await Product.countDocuments();
    const lowStockCount = await Product.countDocuments({ stock: { $lte: 20 }, status: 'available' });
    const totalBulkOrders = await BulkOrder.countDocuments();

    // Calculate total revenue from completed orders
    const orders = await Order.find({ orderStatus: { $ne: 'cancelled' } });
    const totalRevenue = orders.reduce((acc, order) => acc + order.totalAmount, 0);

    // Dynamic Sales Data (Last 7 Months)
    const salesData = [];
    const now = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthName = d.toLocaleString('default', { month: 'short' });
      const monthStart = new Date(d.getFullYear(), d.getMonth(), 1);
      const monthEnd = new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59);
      
      const count = await Order.countDocuments({
        createdAt: { $gte: monthStart, $lte: monthEnd }
      });
      salesData.push({ name: monthName, sales: count });
    }

    // Dynamic Revenue Data (Last 4 Weeks)
    const revenueData = [];
    for (let i = 3; i >= 0; i--) {
      const start = new Date();
      start.setDate(now.getDate() - (i + 1) * 7);
      const end = new Date();
      end.setDate(now.getDate() - i * 7);
      
      const weeklyOrders = await Order.find({
        createdAt: { $gte: start, $lte: end },
        orderStatus: { $ne: 'cancelled' }
      });
      const weeklyRevenue = weeklyOrders.reduce((acc, order) => acc + order.totalAmount, 0);
      revenueData.push({ name: i === 0 ? 'This Week' : `Week -${i}`, revenue: weeklyRevenue });
    }

    const recentOrders = await Order.find().sort({ createdAt: -1 }).limit(5).populate('userId', 'name');
    const recentUsers = await User.find().sort({ createdAt: -1 }).limit(5);
    const recentDeliveries = await Delivery.find().sort({ createdAt: -1 }).limit(5).populate('orderId');

    res.json({
      stats: {
        totalCustomers,
        totalOrders,
        totalRevenue,
        totalProducts,
        totalBulkOrders,
        lowStockCount
      },
      salesData,
      revenueData,
      recentActivity: {
        recentOrders,
        recentUsers,
        recentDeliveries
      }
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// 2. Users Management
router.get('/users', async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.json([]);
    }
    const users = await User.find({}).select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/users', async (req, res) => {
  try {
    console.log(req.body)
    if (mongoose.connection.readyState !== 1) {
      return res.status(201).json({ _id: 'mock-new-user-id', ...req.body, createdAt: new Date().toISOString() });
    }

    const { name, email, password, role, phone, address, businessName, businessType, gstNumber } = req.body;

    // Check if user already exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = new User({
      name,
      email,
      password: hashedPassword,
      role,
      phone,
      address,
      businessName,
      businessType,
      gstNumber
    });

    const createdUser = await newUser.save();
    res.status(201).json({
      _id: createdUser._id,
      name: createdUser.name,
      email: createdUser.email,
      role: createdUser.role,
      phone: createdUser.phone,
      createdAt: createdUser.createdAt
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// 3. Orders Management
router.get('/orders', async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.json([]);
    }
    const orders = await Order.find({}).populate('userId', 'name email phone').sort({ createdAt: -1 });
    res.json(orders);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

router.put('/orders/status', async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.json({ _id: req.body.orderId, orderStatus: req.body.status });
    }
    const { orderId, status } = req.body;
    if (!mongoose.Types.ObjectId.isValid(orderId)) {
      return res.status(400).json({ message: 'Invalid order ID' });
    }
    const order = await Order.findById(orderId);
    if (order) {
      const oldStatus = order.orderStatus;
      order.orderStatus = status;
      
      // If moving to delivered for the first time, reduce stock
      if (status === 'delivered' && oldStatus !== 'delivered') {
        for (const item of order.products) {
          if (item.productId) {
            await Product.findByIdAndUpdate(item.productId, {
              $inc: { stock: -item.quantity }
            });
          }
        }
      }
      
      const updatedOrder = await order.save();
      res.json(updatedOrder);
    } else {
      res.status(404).json({ message: 'Order not found' });
    }
  } catch (error: any) {
    console.error(error)
    res.status(500).json({ message: error.message });
  }
});

// 4. Products Management
router.get('/products', async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.json(mockProducts);
    }
    const products = await Product.find({}).sort({ createdAt: -1 });
    res.json(products);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/products', async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(201).json({ _id: 'mock-product-id', ...req.body });
    }
    const product = new Product(req.body);
    const createdProduct = await product.save();
    res.status(201).json(createdProduct);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

router.put('/products/:id', async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.json({ _id: req.params.id, ...req.body });
    }
    const product = await Product.findById(req.params.id);
    if (product) {
      Object.assign(product, req.body);
      const updatedProduct = await product.save();
      res.json(updatedProduct);
    } else {
      res.status(404).json({ message: 'Product not found' });
    }
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

router.delete('/products/:id', async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.json({ message: 'Product removed' });
    }
    const product = await Product.findById(req.params.id);
    if (product) {
      await product.deleteOne();
      res.json({ message: 'Product removed' });
    } else {
      res.status(404).json({ message: 'Product not found' });
    }
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// 5. Bulk Orders Management
router.get('/bulk-orders', async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.json([]);
    }
    const bulkOrders = await BulkOrder.find({}).populate('userId', 'name email').sort({ createdAt: -1 });
    res.json(bulkOrders);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/recurring-orders', async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.json([
        {
          _id: 'mock-recurring-1',
          product: 'Organic Tomatoes',
          quantity: 200,
          schedule: 'weekly',
          status: 'active',
          startDate: new Date(Date.now() + 86400000).toISOString(),
          nextDeliveryDate: new Date(Date.now() + 8 * 86400000).toISOString(),
          buyerId: { name: 'FreshMart Supermarket', email: 'wholesale@farmdirect.com' }
        },
        {
          _id: 'mock-recurring-2',
          product: 'Spinach',
          quantity: 50,
          schedule: 'daily',
          status: 'pending',
          startDate: new Date(Date.now() + 86400000).toISOString(),
          nextDeliveryDate: new Date(Date.now() + 86400000).toISOString(),
          buyerId: { name: 'Green Leaf Restaurants', email: 'vikram@greenleaf.com' }
        }
      ]);
    }
    const orders = await RecurringOrder.find({}).populate('buyerId', 'name email businessName').sort({ createdAt: -1 });

    // Add fallbacks for older records
    const sanitizedOrders = orders.map(order => {
      const o = order.toObject();
      if (o.startDate === undefined || o.startDate === null) o.startDate = o.createdAt;
      if (o.nextDeliveryDate === undefined || o.nextDeliveryDate === null) o.nextDeliveryDate = o.startDate || o.createdAt;
      return o;
    });
    
    console.log(`Admin fetched ${sanitizedOrders.length} recurring orders. Sample startDate:`, sanitizedOrders[0]?.startDate);
    res.json(sanitizedOrders);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

router.put('/recurring-orders/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    const order = await RecurringOrder.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (order) {
      res.json(order);
    } else {
      res.status(404).json({ message: 'Recurring order not found' });
    }
  } catch (error: any) {
    console.error('Error in admin recurring order status update:', error);
    res.status(500).json({ message: error.message });
  }
});

router.put('/bulk-orders/approve', async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.json({ _id: req.body.orderId, status: req.body.status, negotiatedPrice: req.body.negotiatedPrice });
    }
    const { orderId, status, negotiatedPrice } = req.body;
    const order = await BulkOrder.findById(orderId);
    if (order) {
      const oldStatus = order.status;
      order.status = status;
      if (negotiatedPrice) {
        order.negotiatedPrice = negotiatedPrice;
        // If admin provides a price, it's a counter-offer unless it's exactly what was requested
        order.negotiationStatus = (order.requestedPrice && negotiatedPrice === order.requestedPrice) ? 'accepted' : 'countered';
      }
      
      // If moving to delivered for the first time, reduce stock
      if (status === 'delivered' && oldStatus !== 'delivered') {
        const productObj = await Product.findOne({ name: order.product });
        if (productObj) {
          productObj.stock -= order.quantity;
          await productObj.save();
        }
      }
      
      const updatedOrder = await order.save();
      res.json(updatedOrder);
    } else {
      res.status(404).json({ message: 'Bulk order not found' });
    }
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// 6. Delivery Management
router.get('/deliveries', async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.json([]);
    }
    
    // 1. Fetch all existing deliveries
    const deliveries = await Delivery.find({})
      .populate({
        path: 'orderId',
        populate: { path: 'userId', select: 'name email phone' }
      })
      .populate('deliveryPartnerId', 'name email phone');

    // 2. Fetch all orders that might need delivery but don't have a record yet
    // We look for 'preparing' or 'shipped' orders
    const ordersNeedingDelivery = await Order.find({ 
      orderStatus: { $in: ['preparing', 'shipped'] } 
    }).populate('userId', 'name email phone');

    // 3. Filter out orders that already have a delivery record
    const existingOrderIds = deliveries.map(d => d.orderId?._id?.toString());
    const pendingDeliveries = ordersNeedingDelivery
      .filter(order => !existingOrderIds.includes(order._id.toString()))
      .map(order => ({
        _id: `pending-${order._id}`, // temporary ID
        orderId: order,
        deliveryPartnerId: null,
        status: 'pending',
        createdAt: order.createdAt
      }));

    // 4. Combine and sort
    const allDeliveries = [...deliveries, ...pendingDeliveries].sort((a, b) => {
      const dateA = new Date(a.createdAt || 0);
      const dateB = new Date(b.createdAt || 0);
      return dateB.getTime() - dateA.getTime();
    });

    res.json(allDeliveries);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

router.put('/assign-delivery', async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.json({ _id: 'mock-delivery-id', orderId: req.body.orderId, deliveryPartnerId: req.body.deliveryPartnerId, status: 'Assigned' });
    }
    const { orderId, deliveryPartnerId } = req.body;

    if (!orderId || !deliveryPartnerId) {
      return res.status(400).json({ message: 'Order ID and Delivery Partner ID are required' });
    }

    // Check if delivery already exists
    let delivery = await Delivery.findOne({ orderId });

    if (delivery) {
      delivery.deliveryPartnerId = deliveryPartnerId;
      delivery.status = 'Assigned';
    } else {
      delivery = new Delivery({
        orderId,
        deliveryPartnerId,
        status: 'Assigned'
      });
    }

    const savedDelivery = await delivery.save();

    // Update order status
    const order = await Order.findById(orderId);
    if (order) {
      order.orderStatus = 'preparing';
      await order.save();
    }

    res.json(savedDelivery);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// Alias for POST assignments (compatibility)
router.post('/assign-delivery', async (req, res) => {
  // We can just call the same logic as PUT
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.json({ _id: 'mock-delivery-id', orderId: req.body.orderId, deliveryPartnerId: req.body.deliveryPartnerId, status: 'Assigned' });
    }
    const { orderId, deliveryPartnerId } = req.body;

    if (!orderId || !deliveryPartnerId) {
      return res.status(400).json({ message: 'Order ID and Delivery Partner ID are required' });
    }

    let delivery = await Delivery.findOne({ orderId });

    if (delivery) {
      delivery.deliveryPartnerId = deliveryPartnerId;
      delivery.status = 'Assigned';
    } else {
      delivery = new Delivery({
        orderId,
        deliveryPartnerId,
        status: 'Assigned'
      });
    }

    const savedDelivery = await delivery.save();

    const order = await Order.findById(orderId);
    if (order) {
      order.orderStatus = 'preparing';
      await order.save();
    }

    res.json(savedDelivery);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
