import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { ShoppingCart, ArrowLeft, Clock, CheckCircle, Minus, Plus, Heart, Calendar, Package } from 'lucide-react';

interface Product {
  _id: string;
  name: string;
  category: string;
  price: number;
  description: string;
  stock: number;
  harvestDate: string;
  image: string;
  status: string;
}

const ProductDetails = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [reviews, setReviews] = useState<any[]>([]);
  const [newReview, setNewReview] = useState({ rating: 5, comment: '' });
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const response = await fetch(`/api/products/${id}`);
        if (response.ok) {
          const data = await response.json();
          setProduct(data);
        }
      } catch (error) {
        console.error('Error fetching product:', error);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchProduct();
      fetchReviews();
    }
  }, [id]);

  const fetchReviews = async () => {
    try {
      const response = await fetch(`/api/reviews/${id}`);
      if (response.ok) {
        const data = await response.json();
        setReviews(data);
      }
    } catch (error) {
      console.error('Error fetching reviews:', error);
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      navigate('/login?redirect=products/' + id);
      return;
    }
    setSubmittingReview(true);
    try {
      const response = await fetch('/api/reviews', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user.token}`
        },
        body: JSON.stringify({
          productId: id,
          ...newReview
        })
      });
      if (response.ok) {
        setNewReview({ rating: 5, comment: '' });
        fetchReviews();
      }
    } catch (error) {
      console.error('Error submitting review:', error);
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-700"></div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12 text-center">
        <h2 className="text-2xl font-bold text-stone-900 mb-4">Product not found</h2>
        <button onClick={() => navigate('/products')} className="text-green-700 hover:text-green-800 font-medium flex items-center justify-center gap-2 mx-auto">
          <ArrowLeft className="h-5 w-5" /> Back to Products
        </button>
      </div>
    );
  }

  const handleAddToCart = () => {
    addToCart({
      productId: product._id,
      name: product.name,
      price: product.price,
      quantity: quantity,
      image: product.image
    });
  };

  const handleBuyNow = () => {
    handleAddToCart();
    navigate('/checkout');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <button 
        onClick={() => navigate(-1)} 
        className="flex items-center gap-2 text-stone-500 hover:text-green-700 transition-colors mb-8 font-medium"
      >
        <ArrowLeft className="h-5 w-5" /> Back
      </button>

      <div className="bg-white rounded-3xl shadow-sm border border-stone-200 overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-2">
          {/* Product Image */}
          <div className="h-64 md:h-full min-h-[400px] relative">
            <img 
              src={product.image || 'https://images.unsplash.com/photo-1542838132-92c53300491e?q=80&w=1000&auto=format&fit=crop'} 
              alt={product.name}
              className="absolute inset-0 w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
            {product.status === 'pre-order' && (
              <div className="absolute top-6 left-6 bg-amber-500 text-white font-bold px-4 py-2 rounded-full shadow-lg">
                Pre-Order
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="p-8 md:p-12 flex flex-col">
            <div className="mb-2 flex items-center gap-2">
              <span className="text-sm font-bold text-green-700 uppercase tracking-wider bg-green-50 px-3 py-1 rounded-full">
                {product.category}
              </span>
            </div>
            
            <h1 className="text-3xl md:text-4xl font-bold text-stone-900 mb-4">{product.name}</h1>
            
            <div className="text-3xl font-bold text-green-700 mb-6">
              ₹{product.price} <span className="text-lg text-stone-500 font-normal">/ kg</span>
            </div>
            
            <p className="text-stone-600 text-lg mb-8 leading-relaxed">
              {product.description}
            </p>

            <div className="grid grid-cols-2 gap-4 mb-8">
              <div className="bg-stone-50 p-4 rounded-2xl flex items-start gap-3">
                <Calendar className="h-6 w-6 text-green-600 shrink-0" />
                <div>
                  <p className="text-sm text-stone-500 font-medium mb-1">Harvest Date</p>
                  <p className="font-bold text-stone-900">{new Date(product.harvestDate).toLocaleDateString()}</p>
                </div>
              </div>
              <div className="bg-stone-50 p-4 rounded-2xl flex items-start gap-3">
                <Package className="h-6 w-6 text-green-600 shrink-0" />
                <div>
                  <p className="text-sm text-stone-500 font-medium mb-1">Available Stock</p>
                  <p className="font-bold text-stone-900">{product.stock > 0 ? `${product.stock} kg` : 'Out of stock'}</p>
                </div>
              </div>
            </div>

            <div className="mt-auto">
              <div className="flex items-center gap-4 mb-6">
                <span className="font-bold text-stone-900">Quantity (kg):</span>
                <div className="flex items-center border border-stone-300 rounded-lg overflow-hidden">
                  <button 
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="px-4 py-2 bg-stone-50 hover:bg-stone-100 text-stone-600 font-bold transition-colors"
                  >
                    -
                  </button>
                  <input 
                    type="number" 
                    value={quantity}
                    onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                    className="w-16 text-center py-2 border-x border-stone-300 focus:outline-none font-bold text-stone-900"
                    min="1"
                  />
                  <button 
                    onClick={() => setQuantity(quantity + 1)}
                    className="px-4 py-2 bg-stone-50 hover:bg-stone-100 text-stone-600 font-bold transition-colors"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                <button
                  onClick={() => addToCart({
                    productId: product._id,
                    name: product.name,
                    price: product.price,
                    quantity: quantity,
                    image: product.image
                  })}
                  className="flex-grow bg-green-700 text-white py-4 rounded-xl font-bold text-lg hover:bg-green-800 transition-colors shadow-lg flex items-center justify-center gap-2"
                >
                  <ShoppingCart className="h-6 w-6" />
                  Add to Cart
                </button>
                <button
                  onClick={() => toggleWishlist({
                    productId: product._id,
                    name: product.name,
                    price: product.price,
                    image: product.image
                  })}
                  className={`p-4 rounded-xl border transition-all ${
                    isInWishlist(product._id)
                      ? 'bg-red-50 border-red-200 text-red-500'
                      : 'bg-white border-stone-200 text-stone-400 hover:text-red-500 hover:border-red-200 shadow-sm'
                  }`}
                >
                  <Heart className={`h-6 w-6 ${isInWishlist(product._id) ? 'fill-current' : ''}`} />
                </button>
              </div>
              
              <div className="mt-6 flex items-center justify-center gap-6 text-sm text-stone-500 font-medium">
                <span className="flex items-center gap-1"><CheckCircle className="h-4 w-4 text-green-500" /> Farm Fresh</span>
                <span className="flex items-center gap-1"><Clock className="h-4 w-4 text-green-500" /> Fast Delivery</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <div className="mt-16 space-y-12">
        <h2 className="text-3xl font-bold text-stone-900 border-b border-stone-200 pb-4">Customer Reviews</h2>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Review Form */}
          <div className="lg:col-span-1">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-stone-200 sticky top-24">
              <h3 className="text-xl font-bold text-stone-900 mb-6">Leave a Review</h3>
              <form onSubmit={handleReviewSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-1">Rating</label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setNewReview({ ...newReview, rating: star })}
                        className={`text-2xl transition-colors ${ star <= newReview.rating ? 'text-amber-400' : 'text-stone-300' }`}
                      >
                        ★
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-1">Your Comment</label>
                  <textarea
                    required
                    rows={4}
                    value={newReview.comment}
                    onChange={(e) => setNewReview({ ...newReview, comment: e.target.value })}
                    className="w-full px-4 py-2 border border-stone-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent resize-none"
                    placeholder="Tell us what you think about this produce..."
                  ></textarea>
                </div>
                <button
                  type="submit"
                  disabled={submittingReview}
                  className="w-full bg-green-700 text-white py-3 rounded-xl font-bold hover:bg-green-800 transition-colors disabled:opacity-50"
                >
                  {submittingReview ? 'Submitting...' : 'Post Review'}
                </button>
              </form>
            </div>
          </div>

          {/* Reviews List */}
          <div className="lg:col-span-2 space-y-6">
            {reviews.length === 0 ? (
              <div className="bg-stone-50 p-12 rounded-2xl text-center border-2 border-dashed border-stone-200">
                <p className="text-stone-500">No reviews yet. Be the first to share your experience!</p>
              </div>
            ) : (
              reviews.map((review) => (
                <div key={review._id} className="bg-white p-6 rounded-2xl shadow-sm border border-stone-100 space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-bold text-stone-900">{review.userName}</p>
                      <div className="flex text-amber-400 text-sm">
                        {[...Array(5)].map((_, i) => (
                          <span key={i}>{i < review.rating ? '★' : '☆'}</span>
                        ))}
                      </div>
                    </div>
                    <span className="text-xs text-stone-400">
                      {new Date(review.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-stone-600 leading-relaxed italic">"{review.comment}"</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;
