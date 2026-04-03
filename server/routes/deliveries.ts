import express from 'express';
import Delivery from '../models/Delivery.js';
import Order from '../models/Order.js';
import { protect, delivery, admin, AuthRequest } from '../middleware/auth.js';

const router = express.Router();

router.post('/', protect, admin, async (req, res) => {
  try {
    const { orderId, deliveryPartnerId } = req.body;
    
    const delivery = new Delivery({
      orderId,
      deliveryPartnerId
    });

    const createdDelivery = await delivery.save();
    res.status(201).json(createdDelivery);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/', protect, async (req: AuthRequest, res) => {
  try {
    let deliveries;
    if (req.user.role === 'admin') {
      deliveries = await Delivery.find({})
        .populate('orderId')
        .populate('deliveryPartnerId', 'name phone')
        .sort({ createdAt: -1 });
    } else if (req.user.role === 'delivery') {
      deliveries = await Delivery.find({ deliveryPartnerId: req.user.id })
        .populate('orderId')
        .sort({ createdAt: -1 });
    } else {
      return res.status(403).json({ message: 'Not authorized' });
    }
    res.json(deliveries);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

router.put('/:id/status', protect, delivery, async (req, res) => {
  try {
    const deliveryItem = await Delivery.findById(req.params.id);
    if (deliveryItem) {
      deliveryItem.status = req.body.status;
      if (req.body.status === 'Delivered') {
        deliveryItem.deliveryTime = new Date();
      }
      const updatedDelivery = await deliveryItem.save();
      
      // Also update order status
      const order = await Order.findById(deliveryItem.orderId);
      if (order) {
        if (req.body.status === 'Picked from warehouse' || req.body.status === 'Out for delivery') {
          order.orderStatus = 'shipped';
        } else if (req.body.status === 'Delivered') {
          order.orderStatus = 'delivered';
        }
        await order.save();
      }
      
      res.json(updatedDelivery);
    } else {
      res.status(404).json({ message: 'Delivery not found' });
    }
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
