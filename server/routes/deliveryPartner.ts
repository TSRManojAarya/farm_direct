import express from 'express';
import { protect, delivery, AuthRequest } from '../middleware/auth.js';
import Order from '../models/Order.js';
import User from '../models/User.js';
import Product from '../models/Product.js';
import Delivery from '../models/Delivery.js';
import mongoose from 'mongoose';
import multer from 'multer';
import path from 'path';

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, `proof-${Date.now()}${path.extname(file.originalname)}`);
  }
});

const upload = multer({ storage });

const router = express.Router();

// Validate ObjectId for all protected delivery routes
const validateUserId = (req: AuthRequest, res: any, next: any) => {
  const userId = req.user?.id || req.user?._id;
  if (userId && !mongoose.Types.ObjectId.isValid(userId)) {
    return res.status(401).json({ message: 'Invalid session. Please log out and sign in again.' });
  }
  next();
};

// Mock data for delivery partner
const mockDeliveries = [
  {
    _id: 'del-123',
    orderId: {
      _id: 'ord-123',
      userId: { name: 'Rahul Sharma', phone: '9876543210', address: '123 Main St, Mumbai' },
      products: [
        { productId: { name: 'Alphonso Mangoes' }, quantity: 2, price: 800 },
        { productId: { name: 'Organic Tomatoes' }, quantity: 5, price: 40 }
      ],
      totalAmount: 1800,
      deliveryAddress: '123 Main St, Mumbai, 400001',
      deliveryInstructions: 'Leave at the security gate.'
    },
    status: 'Out for delivery',
    createdAt: new Date().toISOString()
  },
  {
    _id: 'del-124',
    orderId: {
      _id: 'ord-124',
      userId: { name: 'Priya Patel', phone: '9876543211', address: '456 Park Ave, Mumbai' },
      products: [
        { productId: { name: 'Fresh Spinach' }, quantity: 3, price: 30 }
      ],
      totalAmount: 90,
      deliveryAddress: '456 Park Ave, Mumbai, 400002',
      deliveryInstructions: 'Call before arriving.'
    },
    status: 'Assigned',
    createdAt: new Date().toISOString()
  }
];

// GET /api/delivery-partner/dashboard
router.get('/dashboard', protect, delivery, validateUserId, async (req: AuthRequest, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.json({
        totalToday: 5,
        pending: 2,
        completed: 3,
        failed: 0,
        todayDeliveries: mockDeliveries
      });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const deliveries = await Delivery.find({
      deliveryPartnerId: req.user.id,
      createdAt: { $gte: today }
    }).populate({
      path: 'orderId',
      populate: [
        { path: 'userId', select: 'name phone address' },
        { path: 'products.productId', select: 'name' }
      ]
    });

    const totalToday = deliveries.length;
    const pending = deliveries.filter(d => ['Assigned', 'Picked from warehouse', 'Out for delivery'].includes(d.status)).length;
    const completed = deliveries.filter(d => d.status === 'Delivered').length;
    const failed = deliveries.filter(d => d.status === 'Delivery failed').length;

    res.json({
      totalToday,
      pending,
      completed,
      failed,
      todayDeliveries: deliveries
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/delivery-partner/assigned-orders
router.get('/assigned-orders', protect, delivery, validateUserId, async (req: AuthRequest, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.json(mockDeliveries.filter(d => d.status !== 'Delivered'));
    }

    const deliveries = await Delivery.find({
      deliveryPartnerId: req.user.id,
      status: { $in: ['Assigned', 'Picked from warehouse', 'Out for delivery'] }
    }).populate({
      path: 'orderId',
      populate: [
        { path: 'userId', select: 'name phone address' },
        { path: 'products.productId', select: 'name' }
      ]
    });

    res.json(deliveries);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/delivery-partner/order/:id
router.get('/order/:id', protect, delivery, validateUserId, async (req: AuthRequest, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      const delivery = mockDeliveries.find(d => d._id === req.params.id);
      if (delivery) return res.json(delivery);
      return res.status(404).json({ message: 'Delivery not found' });
    }

    const delivery = await Delivery.findOne({
      _id: req.params.id,
      deliveryPartnerId: req.user.id
    }).populate({
      path: 'orderId',
      populate: [
        { path: 'userId', select: 'name phone address' },
        { path: 'products.productId', select: 'name' }
      ]
    });

    if (delivery) {
      res.json(delivery);
    } else {
      res.status(404).json({ message: 'Delivery not found' });
    }
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/delivery-partner/upload-proof
router.post('/upload-proof', protect, delivery, upload.single('photo'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'No photo provided' });
  }
  const protocol = req.protocol;
  const host = req.get('host');
  const imageUrl = `${protocol}://${host}/uploads/${req.file.filename}`;
  res.json({ imageUrl });
});

// PUT /api/delivery-partner/status-update
router.put('/status-update', protect, delivery, async (req, res) => {
  try {
    const { deliveryId, status, proofUrl } = req.body;
    
    if (mongoose.connection.readyState !== 1) {
      return res.json({ _id: deliveryId, status });
    }

    if (!mongoose.Types.ObjectId.isValid(deliveryId)) {
      return res.status(400).json({ message: 'Invalid delivery ID' });
    }

    const delivery = await Delivery.findById(deliveryId);
    if (delivery) {
      if (status === 'Delivered') {
        if (!proofUrl) {
          return res.status(400).json({ message: 'Proof photo is mandatory for marking as Delivered' });
        }
        delivery.deliveryTime = new Date();
        delivery.deliveryProof = { 
          url: proofUrl,
          uploadedAt: new Date()
        };
        
        // Update Order status as well
        const order = await Order.findById(delivery.orderId);
        if (order && order.orderStatus !== 'delivered') { // Prevent double reduction
          order.orderStatus = 'delivered';
          
          // Reduce inventory stock
          for (const item of order.products) {
            if (item.productId) {
              await Product.findByIdAndUpdate(item.productId, {
                $inc: { stock: -item.quantity }
              });
            }
          }
          
          await order.save();
        }
      } else if (status === 'Delivery failed') {
        const order = await Order.findById(delivery.orderId);
        if (order) {
          order.orderStatus = 'cancelled';
          await order.save();
        }
      }
      
      delivery.status = status;
      const updatedDelivery = await delivery.save();
      res.json(updatedDelivery);
    } else {
      res.status(404).json({ message: 'Delivery not found' });
    }
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/delivery-partner/history
router.get('/history', protect, delivery, validateUserId, async (req: AuthRequest, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.json([{
        ...mockDeliveries[0],
        _id: 'del-hist-1',
        status: 'Delivered',
        deliveryTime: new Date(Date.now() - 86400000).toISOString()
      }]);
    }

    const deliveries = await Delivery.find({
      deliveryPartnerId: req.user.id,
      status: { $in: ['Delivered', 'Delivery failed'] }
    }).populate({
      path: 'orderId',
      populate: [
        { path: 'userId', select: 'name phone address' },
        { path: 'products.productId', select: 'name' }
      ]
    }).sort({ deliveryTime: -1, updatedAt: -1 });

    res.json(deliveries);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/delivery-partner/profile
router.get('/profile', protect, delivery, validateUserId, async (req: AuthRequest, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.json({
        name: req.user?.name || 'Ramesh Kumar',
        email: req.user?.email || 'delivery@farmdirect.com',
        phone: '9876543210',
        vehicleType: 'Mini Truck',
        licenseNumber: 'MH-01-2023-1234567',
        deliveryRegion: 'Mumbai South',
      });
    }

    const user = await User.findById(req.user.id).select('-password');
    if (user) {
      res.json({
        ...user.toObject(),
        vehicleType: (user as any).vehicleType || '',
        licenseNumber: (user as any).licenseNumber || '',
        deliveryRegion: (user as any).deliveryRegion || '',
      });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// PUT /api/delivery-partner/profile
router.put('/profile', protect, delivery, validateUserId, async (req: AuthRequest, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.json({ message: 'Profile updated successfully (mock)', user: req.body });
    }

    const user = await User.findById(req.user.id);
    
    if (user) {
      user.name = req.body.name || user.name;
      user.phone = req.body.phone || user.phone;
      (user as any).vehicleType = req.body.vehicleType || (user as any).vehicleType;
      (user as any).licenseNumber = req.body.licenseNumber || (user as any).licenseNumber;
      (user as any).deliveryRegion = req.body.deliveryRegion || (user as any).deliveryRegion;

      const updatedUser = await user.save();
      res.json({
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role,
        phone: updatedUser.phone,
        vehicleType: (updatedUser as any).vehicleType,
        licenseNumber: (updatedUser as any).licenseNumber,
        deliveryRegion: (updatedUser as any).deliveryRegion,
      });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
