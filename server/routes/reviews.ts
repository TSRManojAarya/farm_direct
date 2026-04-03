import express from 'express';
import Review from '../models/Review.js';
import Product from '../models/Product.js';
import { protect, admin, AuthRequest } from '../middleware/auth.js';
import mongoose from 'mongoose';

const router = express.Router();

// @desc    Get all reviews for a product
// @route   GET /api/reviews/:productId
router.get('/:productId', async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.json([]);
    }
    const reviews = await Review.find({ 
      productId: req.params.productId,
      status: 'approved'
    }).sort({ createdAt: -1 });
    res.json(reviews);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get all reviews (Admin)
// @route   GET /api/reviews
router.get('/', protect, admin, async (req, res) => {
  try {
    const reviews = await Review.find({})
      .populate('productId', 'name image')
      .populate('userId', 'name email')
      .sort({ createdAt: -1 });
    res.json(reviews);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Update review status (Admin)
// @route   PUT /api/reviews/:id/status
router.put('/:id/status', protect, admin, async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    if (review) {
      review.status = req.body.status;
      const updatedReview = await review.save();
      res.json(updatedReview);
    } else {
      res.status(404).json({ message: 'Review not found' });
    }
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Delete review (Admin)
// @route   DELETE /api/reviews/:id
router.delete('/:id', protect, admin, async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    if (review) {
      await review.deleteOne();
      res.json({ message: 'Review removed' });
    } else {
      res.status(404).json({ message: 'Review not found' });
    }
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Create a new review
// @route   POST /api/reviews
router.post('/', protect, async (req: AuthRequest, res) => {
  try {
    const { productId, rating, comment } = req.body;
    
    if (mongoose.connection.readyState !== 1) {
      return res.status(201).json({
        _id: 'mock-review-' + Date.now(),
        productId,
        userId: req.user.id,
        userName: req.user.name,
        rating,
        comment,
        createdAt: new Date().toISOString()
      });
    }

    const review = await Review.create({
      productId,
      userId: req.user.id,
      userName: req.user.name,
      rating: Number(rating),
      comment
    });

    // Update Product average rating
    const productReviews = await Review.find({ productId });
    const numReviews = productReviews.length;
    const avgRating = productReviews.reduce((acc, item) => item.rating + acc, 0) / numReviews;

    const product = await Product.findById(productId);
    if (product) {
      (product as any).rating = avgRating;
      (product as any).numReviews = numReviews;
      await product.save();
    }

    res.status(201).json(review);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
