import express from 'express';
import mongoose from 'mongoose';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import { protect, admin, AuthRequest } from '../middleware/auth.js';

const router = express.Router();

router.post('/', protect, async (req: AuthRequest, res) => {
  console.log('DEBUG: ENTERING ORDER POST HANDLER');
  try {
    const { products, totalAmount, deliveryAddress, paymentMethod, deliverySlot } = req.body;
    
    console.log('Order attempt by user:', req.user?.id);
    console.log('Products in request:', products?.map((p: any) => p.productId));

    if (mongoose.connection.readyState !== 1) {
      console.log('DB not connected, returning mock order');
      return res.status(201).json({ 
        _id: 'mock-order-' + Date.now(),
        userId: req.user.id,
        products,
        totalAmount,
        deliveryAddress,
        paymentMethod,
        deliverySlot,
        orderStatus: 'pending',
        createdAt: new Date().toISOString()
      });
    }

    // Validate IDs if database is connected
    const isUserValid = mongoose.Types.ObjectId.isValid(req.user.id);
    console.log('Is userId valid ObjectId?', isUserValid);
    if (!isUserValid) {
      return res.status(401).json({ message: 'Invalid session ID. Please log out and sign in again.' });
    }

    for (const item of products) {
      const isProductValid = mongoose.Types.ObjectId.isValid(item.productId);
      console.log(`Is productId ${item.productId} valid?`, isProductValid);
      if (!isProductValid) {
        return res.status(400).json({ message: `Invalid product in cart: ${item.productId}. Please clear your cart and re-add items.` });
      }
    }

    if (products && products.length === 0) {
      return res.status(400).json({ message: 'No order items' });
    }

    const order = new Order({
      userId: req.user.id,
      products,
      totalAmount,
      deliveryAddress,
      paymentMethod,
      deliverySlot
    });

    const createdOrder = await order.save();
    res.status(201).json(createdOrder);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/', protect, async (req: AuthRequest, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.json([]);
    }

    if (!mongoose.Types.ObjectId.isValid(req.user.id)) {
      return res.status(401).json({ message: 'Invalid session ID. Please log out and sign in again.' });
    }

    let orders;
    if (req.user.role === 'admin') {
      orders = await Order.find({}).populate('userId', 'name email').populate('products.productId').sort({ createdAt: -1 });
    } else {
      orders = await Order.find({ userId: req.user.id }).populate('products.productId').sort({ createdAt: -1 });
    }
    res.json(orders);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/:id', protect, async (req: AuthRequest, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(404).json({ message: 'Order not found (Database not connected)' });
    }

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid order ID format' });
    }

    const order = await Order.findById(req.params.id).populate('products.productId');
    if (order) {
      if (req.user.role !== 'admin' && order.userId.toString() !== req.user.id) {
        return res.status(403).json({ message: 'Not authorized to view this order' });
      }
      res.json(order);
    } else {
      res.status(404).json({ message: 'Order not found' });
    }
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

router.put('/:id/status', protect, admin, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (order) {
      const oldStatus = order.orderStatus;
      const newStatus = req.body.status;
      order.orderStatus = newStatus;
      
      // If moving to delivered for the first time, reduce stock
      if (newStatus === 'delivered' && oldStatus !== 'delivered') {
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
    res.status(500).json({ message: error.message });
  }
});

router.put('/:id/cancel', protect, async (req: AuthRequest, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (order) {
      if (order.userId.toString() !== req.user.id) {
        return res.status(403).json({ message: 'Not authorized to cancel this order' });
      }
      if (order.orderStatus !== 'pending') {
        return res.status(400).json({ message: 'Only pending orders can be cancelled' });
      }
      order.orderStatus = 'cancelled';
      const updatedOrder = await order.save();
      res.json(updatedOrder);
    } else {
      res.status(404).json({ message: 'Order not found' });
    }
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
