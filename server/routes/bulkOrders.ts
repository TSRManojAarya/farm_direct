import express from 'express';
import BulkOrder from '../models/BulkOrder.js';
import { protect, wholesale, admin, AuthRequest } from '../middleware/auth.js';

const router = express.Router();

router.post('/', protect, wholesale, async (req: AuthRequest, res) => {
  try {
    const { businessName, product, quantity, location, requiredDeliveryDate, contact } = req.body;
    const userId = req.user?.id || req.user?._id;
    
    const bulkOrder = new BulkOrder({
      userId,
      businessName,
      product,
      quantity,
      location,
      requiredDeliveryDate,
      contact
    });

    const createdOrder = await bulkOrder.save();
    res.status(201).json(createdOrder);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/', protect, async (req: AuthRequest, res) => {
  try {
    let orders;
    const userId = req.user?.id || req.user?._id;
    if (req.user.role === 'admin') {
      orders = await BulkOrder.find({}).populate('userId', 'name email').sort({ createdAt: -1 });
    } else if (req.user.role === 'wholesale') {
      orders = await BulkOrder.find({ userId }).sort({ createdAt: -1 });
    } else {
      return res.status(403).json({ message: 'Not authorized' });
    }
    res.json(orders);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

router.put('/:id/status', protect, admin, async (req, res) => {
  try {
    const order = await BulkOrder.findById(req.params.id);
    if (order) {
      order.status = req.body.status;
      if (req.body.negotiatedPrice) {
        order.negotiatedPrice = req.body.negotiatedPrice;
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

export default router;
