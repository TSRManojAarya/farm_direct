import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { Trash2, Plus, Minus, ShoppingBag } from 'lucide-react';
import { motion } from 'motion/react';

const Cart = () => {
  const { cart, removeFromCart, updateQuantity, totalAmount } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  if (cart.length === 0) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center px-4">
        <div className="w-24 h-24 bg-stone-100 rounded-full flex items-center justify-center mb-6">
          <ShoppingBag className="h-12 w-12 text-stone-400" />
        </div>
        <h2 className="text-2xl font-bold text-stone-900 mb-2">Your cart is empty</h2>
        <p className="text-stone-500 mb-8 text-center max-w-md">Looks like you haven't added any fresh produce to your cart yet.</p>
        <Link to="/products" className="bg-green-700 text-white px-8 py-3 rounded-xl font-semibold hover:bg-green-800 transition-colors">
          Start Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-3xl font-bold text-stone-900 mb-8">Shopping Cart</h1>
      
      <div className="flex flex-col lg:flex-row gap-12">
        <div className="lg:w-2/3 space-y-6">
          {cart.map((item) => (
            <motion.div 
              key={item.productId}
              layout
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col sm:flex-row items-center gap-6 bg-white p-6 rounded-2xl shadow-sm border border-stone-100"
            >
              <img 
                src={item.image} 
                alt={item.name} 
                className="w-24 h-24 object-cover rounded-xl"
                referrerPolicy="no-referrer"
              />
              
              <div className="flex-grow text-center sm:text-left">
                <h3 className="text-lg font-bold text-stone-900">{item.name}</h3>
                <p className="text-green-700 font-semibold mt-1">₹{item.price} / kg</p>
              </div>
              
              <div className="flex items-center gap-4">
                <div className="flex items-center border border-stone-200 rounded-lg overflow-hidden">
                  <button 
                    onClick={() => updateQuantity(item.productId, Math.max(1, item.quantity - 1))}
                    className="px-3 py-2 bg-stone-50 hover:bg-stone-100 text-stone-600 transition-colors"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="px-4 py-2 font-medium text-stone-900 min-w-[3rem] text-center">
                    {item.quantity}
                  </span>
                  <button 
                    onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                    className="px-3 py-2 bg-stone-50 hover:bg-stone-100 text-stone-600 transition-colors"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
                
                <button 
                  onClick={() => removeFromCart(item.productId)}
                  className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <Trash2 className="h-5 w-5" />
                </button>
              </div>
              
              <div className="w-full sm:w-auto text-right sm:text-left mt-4 sm:mt-0 border-t sm:border-t-0 pt-4 sm:pt-0 border-stone-100">
                <p className="text-sm text-stone-500">Subtotal</p>
                <p className="text-lg font-bold text-stone-900">₹{item.price * item.quantity}</p>
              </div>
            </motion.div>
          ))}
        </div>
        
        <div className="lg:w-1/3">
          <div className="bg-white p-8 rounded-2xl shadow-sm border border-stone-100 sticky top-24">
            <h2 className="text-xl font-bold text-stone-900 mb-6">Order Summary</h2>
            
            <div className="space-y-4 mb-6">
              <div className="flex justify-between text-stone-600">
                <span>Subtotal</span>
                <span>₹{totalAmount}</span>
              </div>
              <div className="flex justify-between text-stone-600">
                <span>Delivery Fee</span>
                <span>{totalAmount > 500 ? 'Free' : '₹50'}</span>
              </div>
              <div className="border-t border-stone-200 pt-4 flex justify-between items-center">
                <span className="text-lg font-bold text-stone-900">Total</span>
                <span className="text-2xl font-bold text-green-700">
                  ₹{totalAmount + (totalAmount > 500 ? 0 : 50)}
                </span>
              </div>
            </div>
            
            <button 
              onClick={() => {
                if (user) {
                  navigate('/checkout');
                } else {
                  navigate('/login?redirect=checkout');
                }
              }}
              className="w-full bg-green-700 text-white py-4 rounded-xl font-bold text-lg hover:bg-green-800 transition-colors shadow-md"
            >
              Proceed to Checkout
            </button>
            
            {!user && (
              <p className="text-sm text-stone-500 text-center mt-4">
                You'll need to login to complete your order.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
