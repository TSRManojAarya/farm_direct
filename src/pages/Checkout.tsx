import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { CheckCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const Checkout = () => {
  const { cart, totalAmount, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    address: user?.address || '',
    phone: user?.phone || '',
    deliverySlot: 'morning',
    paymentMethod: 'COD',
    transactionId: ''
  });
  
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (cart.length === 0 && !success) {
      navigate('/products');
    }
  }, [cart, navigate, success]);

  const finalAmount = totalAmount + (totalAmount > 500 ? 0 : 50);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user?.token}`,
        },
        body: JSON.stringify({
          products: cart.map(item => ({
            productId: item.productId,
            quantity: item.quantity,
            price: item.price
          })),
          totalAmount: finalAmount,
          deliveryAddress: formData.address,
          paymentMethod: formData.paymentMethod,
          deliverySlot: formData.deliverySlot,
          transactionId: formData.transactionId
        }),
      });

      if (response.ok) {
        setSuccess(true);
        clearCart();
        setTimeout(() => {
          navigate('/products');
        }, 3000);
      } else {
        const errorData = await response.json();
        alert(errorData.message || 'Failed to place order. Please try again.');
      }
    } catch (error) {
      console.error('Checkout error:', error);
      alert('An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center px-4">
        <motion.div 
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mb-6"
        >
          <CheckCircle className="h-12 w-12 text-green-600" />
        </motion.div>
        <h2 className="text-3xl font-bold text-stone-900 mb-4 text-center">Order Placed Successfully!</h2>
        <p className="text-stone-600 mb-8 text-center max-w-md">
          Thank you for choosing FarmDirect. Your fresh produce will be delivered to you soon.
        </p>
        <p className="text-sm text-stone-400">Redirecting to products...</p>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-3xl font-bold text-stone-900 mb-8">Checkout</h1>
      
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-stone-100">
        <form onSubmit={handleSubmit} className="space-y-8">
          
          <div>
            <h2 className="text-xl font-bold text-stone-900 mb-4">Delivery Details</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Delivery Address</label>
                <input
                  type="text"
                  name="address"
                  required
                  className="w-full px-4 py-3 border border-stone-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  value={formData.address}
                  onChange={handleChange}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Phone Number</label>
                <input
                  type="tel"
                  name="phone"
                  required
                  className="w-full px-4 py-3 border border-stone-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  value={formData.phone}
                  onChange={handleChange}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Preferred Delivery Slot</label>
                <select
                  name="deliverySlot"
                  className="w-full px-4 py-3 border border-stone-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white"
                  value={formData.deliverySlot}
                  onChange={handleChange}
                >
                  <option value="morning">Morning (8 AM - 12 PM)</option>
                  <option value="afternoon">Afternoon (12 PM - 4 PM)</option>
                  <option value="evening">Evening (4 PM - 8 PM)</option>
                </select>
              </div>
            </div>
          </div>
          
          <div>
            <h2 className="text-xl font-bold text-stone-900 mb-4">Payment Method</h2>
            <div className="space-y-3">
              <label className="flex items-center p-4 border border-stone-200 rounded-lg cursor-pointer hover:bg-stone-50 transition-colors">
                <input
                  type="radio"
                  name="paymentMethod"
                  value="COD"
                  checked={formData.paymentMethod === 'COD'}
                  onChange={handleChange}
                  className="h-4 w-4 text-green-600 focus:ring-green-500 border-stone-300"
                />
                <span className="ml-3 font-medium text-stone-900">Cash on Delivery</span>
              </label>
              <label className="flex items-center p-4 border border-stone-200 rounded-lg cursor-pointer hover:bg-stone-50 transition-colors">
                <input
                  type="radio"
                  name="paymentMethod"
                  value="Online"
                  checked={formData.paymentMethod === 'Online'}
                  onChange={handleChange}
                  className="h-4 w-4 text-green-600 focus:ring-green-500 border-stone-300"
                />
                <span className="ml-3 font-medium text-stone-900">Online Payment (UPI/Scanner)</span>
              </label>
              
              <AnimatePresence>
                {formData.paymentMethod === 'Online' && (
                  <motion.div 
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="p-6 bg-stone-50 rounded-xl border border-stone-200 mt-2 space-y-4">
                      <div className="flex flex-col items-center text-center">
                        <div className="bg-white p-4 rounded-xl shadow-sm mb-4 border border-stone-100">
                          {/* Mock QR Code */}
                          <div className="w-48 h-48 bg-stone-100 flex items-center justify-center relative overflow-hidden">
                            <div className="absolute inset-0 grid grid-cols-4 grid-rows-4 gap-1 p-2 opacity-20">
                              {[...Array(16)].map((_, i) => (
                                <div key={i} className="bg-stone-900"></div>
                              ))}
                            </div>
                            <span className="text-stone-400 font-bold text-sm z-10">SCAN TO PAY</span>
                          </div>
                        </div>
                        <p className="text-sm text-stone-600 mb-1">UPI ID: <span className="font-bold text-stone-900">farmdirect@upi</span></p>
                        <p className="text-xs text-stone-400">Scan the QR or use the UPI ID to pay ₹{finalAmount}</p>
                      </div>
                      
                      <div className="pt-2">
                        <label className="block text-sm font-medium text-stone-700 mb-1">Transaction ID / Ref Number</label>
                        <input
                          type="text"
                          name="transactionId"
                          value={formData.transactionId}
                          onChange={handleChange}
                          placeholder="Enter 12-digit transaction ID"
                          className="w-full px-4 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                          required={formData.paymentMethod === 'Online'}
                        />
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
          
          <div className="border-t border-stone-200 pt-6">
            <div className="flex justify-between items-center mb-6">
              <span className="text-lg font-medium text-stone-700">Total Amount to Pay:</span>
              <span className="text-3xl font-bold text-green-700">₹{finalAmount}</span>
            </div>
            
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-green-700 text-white py-4 rounded-xl font-bold text-lg hover:bg-green-800 transition-colors shadow-md disabled:opacity-70"
            >
              {loading ? 'Processing...' : 'Place Order'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Checkout;
