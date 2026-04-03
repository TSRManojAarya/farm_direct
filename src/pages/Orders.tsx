import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { Package, Clock, CheckCircle, Truck, RefreshCw, ChevronRight, ShoppingBag, XCircle } from 'lucide-react';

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
}

const Orders = () => {
  const { user } = useAuth();
  const { addToCart } = useCart();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await fetch('/api/orders', {
          headers: {
            Authorization: `Bearer ${user?.token}`
          }
        });
        if (response.ok) {
          const data = await response.json();
          setOrders(data);
        }
      } catch (error) {
        console.error('Error fetching orders:', error);
      } finally {
        setLoading(false);
      }
    };

    if (user?.token) {
      fetchOrders();
    } else {
      setLoading(false);
    }
  }, [user]);

  const handleReorder = (order: Order) => {
    order.products.forEach(item => {
      if (item.productId) {
        addToCart({
          productId: item.productId._id,
          name: item.productId.name,
          price: item.price,
          quantity: item.quantity,
          image: item.productId.image
        });
      }
    });
  };

  const handleCancelOrder = async (orderId: string) => {
    if (!window.confirm('Are you sure you want to cancel this order?')) return;
    
    try {
      const response = await fetch(`/api/orders/${orderId}/cancel`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${user?.token}`
        }
      });
      if (response.ok) {
        // Update local state
        setOrders(orders.map(o => o._id === orderId ? { ...o, orderStatus: 'cancelled' } : o));
      } else {
        const errorData = await response.json();
        alert(errorData.message || 'Failed to cancel order');
      }
    } catch (error) {
      console.error('Error cancelling order:', error);
      alert('An error occurred. Please try again.');
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return <Clock className="h-5 w-5 text-amber-500" />;
      case 'preparing': return <Clock className="h-5 w-5 text-blue-500" />;
      case 'shipped': return <Truck className="h-5 w-5 text-indigo-500" />;
      case 'delivered': return <CheckCircle className="h-5 w-5 text-green-500" />;
      default: return <Clock className="h-5 w-5 text-stone-500" />;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending': return 'Order Placed';
      case 'preparing': return 'Preparing Harvest';
      case 'shipped': return 'Out for Delivery';
      case 'delivered': return 'Delivered';
      case 'cancelled': return 'Cancelled';
      default: return status;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-amber-100 text-amber-800';
      case 'preparing': return 'bg-blue-100 text-blue-800';
      case 'shipped': return 'bg-indigo-100 text-indigo-800';
      case 'delivered': return 'bg-green-100 text-green-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-stone-100 text-stone-800';
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-700"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <Package className="h-16 w-16 text-stone-300 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-stone-900 mb-2">Please login to view orders</h2>
        <Link to="/login" className="inline-block mt-4 bg-green-700 text-white px-6 py-2 rounded-lg font-medium hover:bg-green-800 transition-colors">
          Login
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-3xl font-bold text-stone-900 mb-8">My Orders</h1>

      {orders.length === 0 ? (
        <div className="bg-white rounded-3xl shadow-sm border border-stone-200 p-12 text-center">
          <ShoppingBag className="h-16 w-16 text-stone-300 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-stone-900 mb-2">No orders yet</h2>
          <p className="text-stone-500 mb-6">Looks like you haven't placed any orders yet.</p>
          <Link to="/products" className="inline-block bg-green-700 text-white px-8 py-3 rounded-xl font-bold hover:bg-green-800 transition-colors">
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order, index) => (
            <motion.div
              key={order._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white rounded-2xl shadow-sm border border-stone-200 overflow-hidden"
            >
              <div className="p-6 border-b border-stone-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-stone-50/50">
                <div>
                  <div className="flex items-center gap-3 mb-1">
                    <span className="font-bold text-stone-900">Order #{order._id.substring(0, 8)}</span>
                    <span className={`px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 ${getStatusColor(order.orderStatus)}`}>
                      {getStatusIcon(order.orderStatus)}
                      {getStatusText(order.orderStatus)}
                    </span>
                  </div>
                  <p className="text-sm text-stone-500">
                    Placed on {new Date(order.createdAt).toLocaleDateString()} at {new Date(order.createdAt).toLocaleTimeString()}
                  </p>
                </div>
                <div className="text-left sm:text-right">
                  <p className="text-sm text-stone-500 mb-1">Total Amount</p>
                  <p className="font-bold text-xl text-green-700">₹{order.totalAmount}</p>
                </div>
              </div>

              <div className="p-6">
                <div className="flex flex-col md:flex-row gap-8">
                  <div className="flex-1">
                    <h4 className="font-bold text-stone-900 mb-4">Items</h4>
                    <div className="space-y-4">
                      {order.products.map((item, i) => (
                        <div key={i} className="flex items-center gap-4">
                          <div className="h-16 w-16 rounded-lg bg-stone-100 overflow-hidden shrink-0">
                            {item.productId?.image ? (
                              <img src={item.productId.image} alt={item.productId.name} className="h-full w-full object-cover" referrerPolicy="no-referrer" />
                            ) : (
                              <div className="h-full w-full flex items-center justify-center bg-stone-200 text-stone-400">
                                <Package className="h-6 w-6" />
                              </div>
                            )}
                          </div>
                          <div className="flex-1">
                            <p className="font-bold text-stone-900">{item.productId?.name || 'Unknown Product'}</p>
                            <p className="text-sm text-stone-500">{item.quantity} kg × ₹{item.price}</p>
                          </div>
                          <div className="font-bold text-stone-900">
                            ₹{item.quantity * item.price}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="md:w-72 shrink-0 space-y-6">
                    <div>
                      <h4 className="font-bold text-stone-900 mb-2">Delivery Details</h4>
                      <p className="text-sm text-stone-600 leading-relaxed">{order.deliveryAddress}</p>
                      {order.deliverySlot && (
                        <p className="text-sm text-stone-600 mt-2"><span className="font-medium">Slot:</span> {order.deliverySlot}</p>
                      )}
                    </div>
                    
                    <div className="flex flex-col gap-3 pt-4 border-t border-stone-100">
                      <Link 
                        to={`/orders/${order._id}`}
                        className="w-full py-2.5 px-4 bg-stone-100 text-stone-700 rounded-xl font-medium text-sm text-center hover:bg-stone-200 transition-colors flex items-center justify-center gap-2"
                      >
                        View Details <ChevronRight className="h-4 w-4" />
                      </Link>
                      
                      {order.orderStatus === 'pending' && (
                        <button 
                          onClick={() => handleCancelOrder(order._id)}
                          className="w-full py-2.5 px-4 bg-red-50 text-red-700 rounded-xl font-medium text-sm text-center hover:bg-red-100 transition-colors flex items-center justify-center gap-2"
                        >
                          <XCircle className="h-4 w-4" /> Cancel Order
                        </button>
                      )}

                      <button 
                        onClick={() => handleReorder(order)}
                        className="w-full py-2.5 px-4 bg-green-50 text-green-700 rounded-xl font-medium text-sm text-center hover:bg-green-100 transition-colors flex items-center justify-center gap-2"
                      >
                        <RefreshCw className="h-4 w-4" /> Reorder Items
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Orders;
