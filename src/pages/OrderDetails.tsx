import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { useAuth } from '../context/AuthContext';
import { Package, ArrowLeft, CheckCircle, Clock, Truck, MapPin, Calendar, XCircle } from 'lucide-react';

interface OrderItem {
  productId: {
    _id: string;
    name: string;
    image: string;
  };
  quantity: number;
  price: number;
}

interface Order {
  _id: string;
  products: OrderItem[];
  totalAmount: number;
  deliveryAddress: string;
  orderStatus: string;
  createdAt: string;
  deliverySlot?: string;
  paymentMethod: string;
}

const OrderDetails = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const response = await fetch(`/api/orders/${id}`, {
          headers: {
            Authorization: `Bearer ${user?.token}`
          }
        });
        if (response.ok) {
          const data = await response.json();
          setOrder(data);
        } else {
          navigate('/orders');
        }
      } catch (error) {
        console.error('Error fetching order:', error);
      } finally {
        setLoading(false);
      }
    };

    if (user?.token && id) {
      fetchOrder();
    } else {
      setLoading(false);
    }
  }, [id, user, navigate]);

  const handleCancelOrder = async () => {
    if (!window.confirm('Are you sure you want to cancel this order?')) return;
    
    try {
      const response = await fetch(`/api/orders/${id}/cancel`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${user?.token}`
        }
      });
      if (response.ok) {
        setOrder(prev => prev ? { ...prev, orderStatus: 'cancelled' } : null);
      } else {
        const errorData = await response.json();
        alert(errorData.message || 'Failed to cancel order');
      }
    } catch (error) {
      console.error('Error cancelling order:', error);
      alert('An error occurred. Please try again.');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-700"></div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <h2 className="text-2xl font-bold text-stone-900 mb-4">Order not found</h2>
        <Link to="/orders" className="text-green-700 hover:text-green-800 font-medium flex items-center justify-center gap-2 mx-auto">
          <ArrowLeft className="h-5 w-5" /> Back to Orders
        </Link>
      </div>
    );
  }

  const steps = [
    { id: 'pending', label: 'Order Placed', icon: Clock },
    { id: 'preparing', label: 'Preparing Harvest', icon: Package },
    { id: 'shipped', label: 'Out for Delivery', icon: Truck },
    { id: 'delivered', label: 'Delivered', icon: CheckCircle },
  ];

  const currentStepIndex = steps.findIndex(s => s.id === order.orderStatus);

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <button 
        onClick={() => navigate('/orders')} 
        className="flex items-center gap-2 text-stone-500 hover:text-green-700 transition-colors mb-8 font-medium"
      >
        <ArrowLeft className="h-5 w-5" /> Back to Orders
      </button>

      <div className="bg-white rounded-3xl shadow-sm border border-stone-200 overflow-hidden">
        <div className="p-8 border-b border-stone-100 bg-stone-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-stone-900 mb-2">Order #{order._id.substring(0, 8)}</h1>
            <p className="text-stone-500 flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              {new Date(order.createdAt).toLocaleDateString()} at {new Date(order.createdAt).toLocaleTimeString()}
            </p>
          </div>
          <div className="text-left sm:text-right">
            <p className="text-sm text-stone-500 mb-1">Total Amount</p>
            <p className="font-bold text-3xl text-green-700">₹{order.totalAmount}</p>
          </div>
        </div>

        {order.orderStatus === 'pending' && (
          <div className="px-8 py-4 bg-red-50 border-b border-red-100 flex justify-between items-center">
            <p className="text-red-700 text-sm font-medium">This order is still pending. You can cancel it if you've changed your mind.</p>
            <button 
              onClick={handleCancelOrder}
              className="bg-white text-red-700 border border-red-200 px-4 py-1.5 rounded-lg text-sm font-bold hover:bg-red-50 transition-colors flex items-center gap-2"
            >
              <XCircle className="h-4 w-4" /> Cancel Order
            </button>
          </div>
        )}

        {order.orderStatus === 'cancelled' && (
          <div className="px-8 py-4 bg-stone-100 border-b border-stone-200">
            <p className="text-stone-600 text-sm font-bold flex items-center gap-2">
              <XCircle className="h-5 w-5 text-red-500" /> This order has been cancelled.
            </p>
          </div>
        )}

        {/* Order Tracking Timeline */}
        <div className="p-8 border-b border-stone-100">
          <h3 className="font-bold text-stone-900 mb-8 text-lg">Order Status</h3>
          
          <div className="relative">
            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-stone-200 rounded-full hidden sm:block"></div>
            <div 
              className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-green-500 rounded-full hidden sm:block transition-all duration-500"
              style={{ width: `${(Math.max(0, currentStepIndex) / (steps.length - 1)) * 100}%` }}
            ></div>
            
            <div className="flex flex-col sm:flex-row justify-between relative z-10 gap-6 sm:gap-0">
              {steps.map((step, index) => {
                const isCompleted = index <= currentStepIndex;
                const isCurrent = index === currentStepIndex;
                const Icon = step.icon;
                
                return (
                  <div key={step.id} className="flex sm:flex-col items-center gap-4 sm:gap-3">
                    <div className={`h-12 w-12 rounded-full flex items-center justify-center shrink-0 border-4 border-white transition-colors duration-300 ${
                      isCompleted ? 'bg-green-500 text-white' : 'bg-stone-200 text-stone-400'
                    } ${isCurrent ? 'ring-4 ring-green-100' : ''}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="sm:text-center">
                      <p className={`font-bold text-sm ${isCompleted ? 'text-stone-900' : 'text-stone-400'}`}>
                        {step.label}
                      </p>
                      {isCurrent && (
                        <p className="text-xs text-green-600 font-medium mt-1">Current Status</p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-12">
          {/* Order Items */}
          <div>
            <h3 className="font-bold text-stone-900 mb-6 text-lg">Order Items</h3>
            <div className="space-y-6">
              {order.products.map((item, i) => (
                <div key={i} className="flex items-center gap-4">
                  <div className="h-20 w-20 rounded-xl bg-stone-100 overflow-hidden shrink-0 border border-stone-200">
                    {item.productId?.image ? (
                      <img src={item.productId.image} alt={item.productId.name} className="h-full w-full object-cover" referrerPolicy="no-referrer" />
                    ) : (
                      <div className="h-full w-full flex items-center justify-center text-stone-400">
                        <Package className="h-8 w-8" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="font-bold text-stone-900 text-lg">{item.productId?.name || 'Unknown Product'}</p>
                    <p className="text-stone-500">{item.quantity} kg × ₹{item.price}</p>
                  </div>
                  <div className="font-bold text-stone-900 text-lg">
                    ₹{item.quantity * item.price}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Order Details */}
          <div className="space-y-8">
            <div>
              <h3 className="font-bold text-stone-900 mb-4 text-lg flex items-center gap-2">
                <MapPin className="h-5 w-5 text-green-600" /> Delivery Address
              </h3>
              <div className="bg-stone-50 p-5 rounded-2xl">
                <p className="text-stone-700 leading-relaxed">{order.deliveryAddress}</p>
              </div>
            </div>

            <div>
              <h3 className="font-bold text-stone-900 mb-4 text-lg flex items-center gap-2">
                <Clock className="h-5 w-5 text-green-600" /> Delivery Slot
              </h3>
              <div className="bg-stone-50 p-5 rounded-2xl">
                <p className="text-stone-700 font-medium">{order.deliverySlot || 'Standard Delivery'}</p>
              </div>
            </div>

            <div>
              <h3 className="font-bold text-stone-900 mb-4 text-lg flex items-center gap-2">
                <Package className="h-5 w-5 text-green-600" /> Payment Info
              </h3>
              <div className="bg-stone-50 p-5 rounded-2xl">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-stone-500">Method</span>
                  <span className="font-bold text-stone-900">{order.paymentMethod}</span>
                </div>
                <div className="flex justify-between items-center pt-2 border-t border-stone-200">
                  <span className="text-stone-500">Total Paid</span>
                  <span className="font-bold text-green-700">₹{order.totalAmount}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetails;
