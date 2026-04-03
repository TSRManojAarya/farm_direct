import express from 'express';
import mongoose from 'mongoose';
import User from '../models/User.js';
import Product from '../models/Product.js';
import BulkOrder from '../models/BulkOrder.js';
import RecurringOrder from '../models/RecurringOrder.js';
import { protect, wholesale, AuthRequest } from '../middleware/auth.js';
import { mockProducts } from '../data/mockProducts.js';

const router = express.Router();

// Apply protect and wholesale middleware to all routes
router.use(protect);
router.use(wholesale);

// Validate that the user ID in the JWT is a real MongoDB ObjectId
router.use((req: AuthRequest, res, next) => {
  const userId = req.user?.id || req.user?._id;
  if (userId && !mongoose.Types.ObjectId.isValid(userId)) {
    return res.status(401).json({ message: 'Invalid session. Please log out and sign in again with your new account.' });
  }
  next();
});

// 1. Dashboard Overview
router.get('/dashboard', async (req: AuthRequest, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.json({
        stats: {
          totalOrdersPlaced: 12,
          totalSpending: 45000,
          pendingOrders: 3,
          deliveredOrders: 8
        },
        recentActivity: {
          recentOrders: [],
          deliveryUpdates: []
        }
      });
    }

    const userId = req.user?.id || req.user?._id;
    const bulkOrders = await BulkOrder.find({ userId });
    
    const totalOrdersPlaced = bulkOrders.length;
    const pendingOrders = bulkOrders.filter(o => o.status === 'pending').length;
    const deliveredOrders = bulkOrders.filter(o => o.status === 'delivered').length;
    
    // Calculate total spending
    const totalSpending = bulkOrders.reduce((acc, order) => {
      const price = order.negotiatedPrice || 0;
      const quantity = order.quantity || 0;
      return acc + (price * quantity);
    }, 0);

    const recentOrders = await BulkOrder.find({ userId }).sort({ createdAt: -1 }).limit(5);

    const responseData = {
      stats: {
        totalOrdersPlaced,
        totalSpending,
        pendingOrders,
        deliveredOrders
      },
      recentActivity: {
        recentOrders,
        deliveryUpdates: recentOrders
      }
    };
    res.json(responseData);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// 2. Bulk Product Catalog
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

// 3. Bulk Order Placement
router.post('/bulk-order', async (req: AuthRequest, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(201).json({ _id: 'mock-bulk-order-id', ...req.body });
    }
    
    const { product, quantity, requiredDeliveryDate, location, contact, businessName, specialInstructions } = req.body;
    const userId = req.user?.id || req.user?._id;
    
    const bulkOrder = new BulkOrder({
      userId,
      businessName: businessName || req.user?.name,
      product,
      quantity,
      requiredDeliveryDate,
      location,
      contact: {
        name: req.user?.name || 'Valued Customer',
        phone: contact || req.user?.phone || 'N/A',
        email: req.user?.email || 'N/A'
      },
      specialInstructions
    });
    
    const createdOrder = await bulkOrder.save();
    res.status(201).json(createdOrder);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// 4. Order Tracking / History
router.get('/orders', async (req: AuthRequest, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.json([
        {
          _id: 'mock-order-1',
          product: 'Alphonso Mangoes',
          quantity: 500,
          status: 'pending',
          createdAt: new Date().toISOString(),
          userId: req.user?._id
        },
        {
          _id: 'mock-order-2',
          product: 'Organic Tomatoes',
          quantity: 1000,
          status: 'approved',
          negotiatedPrice: 35,
          createdAt: new Date(Date.now() - 86400000).toISOString(),
          userId: req.user?._id
        }
      ]);
    }
    const userId = req.user?.id || req.user?._id;
    const orders = await BulkOrder.find({ userId }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/orders/:id', async (req: AuthRequest, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.json({ _id: req.params.id, status: 'pending' });
    }
    const userId = req.user?.id || req.user?._id;
    const order = await BulkOrder.findOne({ _id: req.params.id, userId });
    if (order) {
      res.json(order);
    } else {
      res.status(404).json({ message: 'Order not found' });
    }
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// 5. Price Negotiation
router.post('/price-request', async (req: AuthRequest, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.json({ message: 'Price request submitted' });
    }
    const { orderId, requestedPrice, message } = req.body;
    const userId = req.user?.id || req.user?._id;
    const order = await BulkOrder.findOne({ _id: orderId, userId });
    
    if (order) {
      order.requestedPrice = requestedPrice;
      order.lastMessage = message;
      order.negotiationStatus = 'requested';
      await order.save();
      
      res.json({ message: 'Price request submitted successfully', order });
    } else {
      res.status(404).json({ message: 'Order not found' });
    }
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// 6. Recurring Orders
router.post('/recurring-order', async (req: AuthRequest, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      console.log('Wholesale Recurring Order (Mock):', req.body);
      return res.status(201).json({ 
        _id: 'mock-recurring-id', 
        ...req.body, 
        nextDeliveryDate: req.body.startDate,
        status: 'active',
        createdAt: new Date().toISOString()
      });
    }
    
    console.log('Wholesale Recurring Order (DB):', req.body);
    const { product, quantity, schedule, startDate, specialInstructions } = req.body;
    const userId = req.user?.id || req.user?._id;
    
    // Ensure we use the provided date or fall back to today only if missing
    // We trim the string to handle potential whitespace-only inputs
    const initialDate = (startDate && typeof startDate === 'string' && startDate.trim()) 
      ? new Date(startDate) 
      : new Date();
    
    const recurringOrder = new RecurringOrder({
      buyerId: userId,
      product,
      quantity,
      schedule,
      startDate: initialDate,
      nextDeliveryDate: initialDate, 
      specialInstructions,
      status: 'active'
    });
    
    const createdOrder = await recurringOrder.save();
    res.status(201).json(createdOrder);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/recurring-orders', async (req: AuthRequest, res) => {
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
          nextDeliveryDate: new Date(Date.now() + 86400000).toISOString(),
          buyerId: req.user?._id
        },
        {
          _id: 'mock-recurring-2',
          product: 'Spinach',
          quantity: 50,
          schedule: 'daily',
          status: 'active',
          startDate: new Date(Date.now() + 172800000).toISOString(),
          nextDeliveryDate: new Date(Date.now() + 172800000).toISOString(),
          buyerId: req.user?._id
        }
      ]);
    }
    const userId = req.user?.id || req.user?._id;
    const orders = await RecurringOrder.find({ buyerId: userId }).sort({ createdAt: -1 });
    
    // Add fallbacks for older records missing these fields
    const sanitizedOrders = orders.map(order => {
      const obj = order.toObject();
      return {
        ...obj,
        startDate: (obj.startDate !== undefined && obj.startDate !== null) ? obj.startDate : obj.createdAt,
        nextDeliveryDate: (obj.nextDeliveryDate !== undefined && obj.nextDeliveryDate !== null) 
          ? obj.nextDeliveryDate 
          : (obj.startDate || obj.createdAt)
      };
    });
    
    console.log(`Fetched ${sanitizedOrders.length} orders for user. Sample startDate:`, sanitizedOrders[0]?.startDate);
    res.json(sanitizedOrders);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

router.put('/recurring-orders/:id/status', async (req: AuthRequest, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.json({ message: 'Status updated successfully' });
    }
    
    const { status } = req.body;
    const userId = req.user?.id || req.user?._id;
    
    const order = await RecurringOrder.findOneAndUpdate(
      { _id: req.params.id, buyerId: userId },
      { status },
      { new: true }
    );
    
    if (order) {
      res.json({ message: 'Status updated successfully', order });
    } else {
      res.status(404).json({ message: 'Order not found' });
    }
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// 7. Profile
router.get('/profile', async (req: AuthRequest, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.json({
        name: 'Mock Wholesale',
        email: 'wholesale@example.com',
        businessName: 'Mock Business',
        businessType: 'Supermarket',
        phone: '1234567890',
        address: '123 Mock St',
        gstNumber: 'GST123456789'
      });
    }
    const userId = req.user?.id || req.user?._id;
    const user = await User.findById(userId).select('-password');
    if (user) {
      res.json(user);
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

router.put('/profile', async (req: AuthRequest, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.json({ message: 'Profile updated', ...req.body });
    }
    const userId = req.user?.id || req.user?._id;
    const user = await User.findById(userId);
    if (user) {
      user.name = req.body.name || user.name;
      user.phone = req.body.phone || user.phone;
      user.address = req.body.address || user.address;
      user.businessName = req.body.businessName || user.businessName;
      user.businessType = req.body.businessType || user.businessType;
      user.gstNumber = req.body.gstNumber || user.gstNumber;
      
      const updatedUser = await user.save();
      res.json({
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role,
        businessName: updatedUser.businessName,
        businessType: updatedUser.businessType,
        phone: updatedUser.phone,
        address: updatedUser.address,
        gstNumber: updatedUser.gstNumber
      });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
