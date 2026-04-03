import express from 'express';
import Cart from '../models/Cart.js';
import { protect, AuthRequest } from '../middleware/auth.js';

const router = express.Router();

// GET /api/cart
router.get('/', protect, async (req: AuthRequest, res) => {
  try {
    let cart = await Cart.findOne({ userId: req.user?.id }).populate('products.productId');
    if (!cart) {
      cart = await Cart.create({ userId: req.user?.id, products: [], totalPrice: 0 });
    }
    res.json(cart);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/cart
router.post('/', protect, async (req: AuthRequest, res) => {
  try {
    const { productId, quantity, price } = req.body;
    let cart = await Cart.findOne({ userId: req.user?.id });

    if (!cart) {
      cart = await Cart.create({
        userId: req.user?.id,
        products: [{ productId, quantity, price }],
        totalPrice: quantity * price
      });
    } else {
      const productIndex = cart.products.findIndex(p => p.productId.toString() === productId);
      if (productIndex > -1) {
        if (quantity === 0) {
          cart.products.splice(productIndex, 1);
        } else {
          cart.products[productIndex].quantity = quantity;
          cart.products[productIndex].price = price;
        }
      } else if (quantity > 0) {
        cart.products.push({ productId, quantity, price });
      }

      cart.totalPrice = cart.products.reduce((total, item) => total + (item.quantity * item.price), 0);
      await cart.save();
    }

    const updatedCart = await Cart.findById(cart._id).populate('products.productId');
    res.json(updatedCart);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
