import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Search, Filter, Eye, Truck, CheckCircle, XCircle, Clock, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const OrderManagement = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    fetchOrders();
  }, [user]);

  const fetchOrders = async () => {
    try {
      const response = await fetch('/api/admin/orders', {
        headers: { Authorization: `Bearer ${user?.token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setOrders(data);
      } else {
        // Mock data
        setOrders([
          { 
            _id: 'ORD-1001', 
            userId: { name: 'Rahul Sharma', email: 'rahul@example.com' },
            totalAmount: 1250, 
            orderStatus: 'pending', 
            createdAt: new Date().toISOString(),
            paymentMethod: 'cod',
            deliveryAddress: { street: '123 Main St', city: 'Mumbai', state: 'MH', zipCode: '400001' },
            products: [
              { product: { name: 'Fresh Tomatoes' }, quantity: 5, price: 40 },
              { product: { name: 'Organic Spinach' }, quantity: 2, price: 30 }
            ]
          },
          { 
            _id: 'ORD-1002', 
            userId: { name: 'Priya Patel', email: 'priya@example.com' },
            totalAmount: 3400, 
            orderStatus: 'processing', 
            createdAt: new Date(Date.now() - 86400000).toISOString(),
            paymentMethod: 'online',
            deliveryAddress: { street: '456 Park Ave', city: 'Delhi', state: 'DL', zipCode: '110001' },
            products: [
              { product: { name: 'Alphonso Mangoes' }, quantity: 4, price: 800 }
            ]
          },
          { 
            _id: 'ORD-1003', 
            userId: { name: 'Amit Kumar', email: 'amit@example.com' },
            totalAmount: 850, 
            orderStatus: 'delivered', 
            createdAt: new Date(Date.now() - 172800000).toISOString(),
            paymentMethod: 'online',
            deliveryAddress: { street: '789 Lake Rd', city: 'Bangalore', state: 'KA', zipCode: '560001' },
            products: [
              { product: { name: 'Kashmiri Apples' }, quantity: 3, price: 250 }
            ]
          }
        ]);
      }
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (id: string, newStatus: string) => {
    try {
      const response = await fetch(`/api/admin/orders/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user?.token}`
        },
        body: JSON.stringify({ orderId: id, status: newStatus })
      });
      
      if (response.ok) {
        fetchOrders();
        if (selectedOrder && selectedOrder._id === id) {
          setSelectedOrder({ ...selectedOrder, orderStatus: newStatus });
        }
      } else {
        // Optimistic update for preview
        setOrders(orders.map(o => o._id === id ? { ...o, orderStatus: newStatus } : o));
        if (selectedOrder && selectedOrder._id === id) {
          setSelectedOrder({ ...selectedOrder, orderStatus: newStatus });
        }
      }
    } catch (error) {
      console.error('Error updating order status:', error);
      setOrders(orders.map(o => o._id === id ? { ...o, orderStatus: newStatus } : o));
    }
  };

  const openOrderDetails = (order: any) => {
    setSelectedOrder(order);
    setIsModalOpen(true);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return <Clock className="h-5 w-5 text-amber-500" />;
      case 'preparing': return <RefreshCw className="h-5 w-5 text-blue-500 animate-spin-slow" />;
      case 'shipped': return <Truck className="h-5 w-5 text-indigo-500" />;
      case 'delivered': return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'cancelled': return <XCircle className="h-5 w-5 text-red-500" />;
      default: return <Clock className="h-5 w-5 text-stone-500" />;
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

  const filteredOrders = orders.filter(order => {
    const matchesSearch = 
      order._id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (order.userId && order.userId.name && order.userId.name.toLowerCase().includes(searchTerm.toLowerCase()));
    
    if (statusFilter === 'all') return matchesSearch;
    return matchesSearch && order.orderStatus === statusFilter;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl font-bold text-stone-900">Order Management</h1>
      </div>

      {/* Search and Filter */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-stone-100 flex flex-col sm:flex-row gap-4 justify-between">
        <div className="relative flex-grow max-w-md">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-stone-400" />
          </div>
          <input
            type="text"
            placeholder="Search by Order ID or Customer Name..."
            className="block w-full pl-10 pr-3 py-2 border border-stone-300 rounded-lg leading-5 bg-stone-50 placeholder-stone-500 focus:outline-none focus:bg-white focus:ring-2 focus:ring-green-500 focus:border-green-500 sm:text-sm transition-colors"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <div className="flex items-center gap-2">
          <Filter className="h-5 w-5 text-stone-400" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="block w-full pl-3 pr-10 py-2 text-base border-stone-300 focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm rounded-lg bg-stone-50"
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="preparing">Preparing</option>
            <option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-stone-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-stone-200">
            <thead className="bg-stone-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-stone-500 uppercase tracking-wider">Order ID</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-stone-500 uppercase tracking-wider">Date</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-stone-500 uppercase tracking-wider">Customer</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-stone-500 uppercase tracking-wider">Total</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-stone-500 uppercase tracking-wider">Status</th>
                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-stone-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-stone-200">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center">
                    <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-green-700"></div>
                  </td>
                </tr>
              ) : filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-stone-500">No orders found matching criteria</td>
                </tr>
              ) : (
                filteredOrders.map((order) => (
                  <tr key={order._id} className="hover:bg-stone-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-stone-900">
                      {order._id.substring(0, 8)}...
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-stone-500">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-stone-900">{order.userId?.name || 'Unknown'}</div>
                      <div className="text-xs text-stone-500">{order.userId?.email || 'N/A'}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-stone-900">
                      ₹{order.totalAmount}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        {getStatusIcon(order.orderStatus)}
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full capitalize ${getStatusColor(order.orderStatus)}`}>
                          {order.orderStatus}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button 
                        onClick={() => openOrderDetails(order)}
                        className="text-blue-600 hover:text-blue-900 flex items-center justify-end gap-1 transition-colors"
                      >
                        <Eye className="h-4 w-4" />
                        View
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Details Modal */}
      <AnimatePresence>
        {isModalOpen && selectedOrder && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto"
            >
              <div className="px-6 py-4 border-b border-stone-200 flex justify-between items-center sticky top-0 bg-white z-10">
                <h2 className="text-xl font-bold text-stone-900 flex items-center gap-2">
                  Order Details
                  <span className="text-sm font-normal text-stone-500">#{selectedOrder._id}</span>
                </h2>
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="text-stone-400 hover:text-stone-500 p-1 rounded-full hover:bg-stone-100 transition-colors"
                >
                  <XCircle className="h-6 w-6" />
                </button>
              </div>
              
              <div className="p-6 space-y-6">
                {/* Status Update */}
                <div className="bg-stone-50 p-4 rounded-xl border border-stone-200 flex flex-col sm:flex-row justify-between items-center gap-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-white rounded-full shadow-sm">
                      {getStatusIcon(selectedOrder.orderStatus)}
                    </div>
                    <div>
                      <p className="text-sm text-stone-500 font-medium">Current Status</p>
                      <p className={`text-lg font-bold capitalize ${
                        selectedOrder.orderStatus === 'delivered' ? 'text-green-600' :
                        selectedOrder.orderStatus === 'cancelled' ? 'text-red-600' : 'text-stone-900'
                      }`}>
                        {selectedOrder.orderStatus}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2 w-full sm:w-auto">
                    <select
                      value={selectedOrder.orderStatus}
                      onChange={(e) => handleStatusUpdate(selectedOrder._id, e.target.value)}
                      className="block w-full sm:w-48 pl-3 pr-10 py-2 text-base border-stone-300 focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm rounded-lg bg-white shadow-sm"
                    >
                      <option value="pending">Pending</option>
                      <option value="preparing">Preparing</option>
                      <option value="shipped">Shipped</option>
                      <option value="delivered">Delivered</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Customer Info */}
                  <div>
                    <h3 className="text-sm font-bold text-stone-900 uppercase tracking-wider mb-3 border-b border-stone-200 pb-2">Customer Information</h3>
                    <div className="space-y-2 text-sm">
                      <p><span className="font-medium text-stone-500 w-24 inline-block">Name:</span> {selectedOrder.userId?.name || 'N/A'}</p>
                      <p><span className="font-medium text-stone-500 w-24 inline-block">Email:</span> {selectedOrder.userId?.email || 'N/A'}</p>
                      <p><span className="font-medium text-stone-500 w-24 inline-block">Phone:</span> {selectedOrder.userId?.phone || 'N/A'}</p>
                    </div>
                  </div>

                  {/* Delivery Info */}
                  <div>
                    <h3 className="text-sm font-bold text-stone-900 uppercase tracking-wider mb-3 border-b border-stone-200 pb-2">Delivery Details</h3>
                    <div className="space-y-2 text-sm">
                      <p><span className="font-medium text-stone-500 w-24 inline-block">Method:</span> {selectedOrder.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Online Payment'}</p>
                      <p><span className="font-medium text-stone-500 w-24 inline-block">Address:</span></p>
                      <p className="text-stone-700 pl-24 -mt-2">
                        {selectedOrder.deliveryAddress?.street}<br />
                        {selectedOrder.deliveryAddress?.city}, {selectedOrder.deliveryAddress?.state} {selectedOrder.deliveryAddress?.zipCode}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Order Items */}
                <div>
                  <h3 className="text-sm font-bold text-stone-900 uppercase tracking-wider mb-3 border-b border-stone-200 pb-2">Order Items</h3>
                  <div className="bg-white border border-stone-200 rounded-lg overflow-hidden">
                    <table className="min-w-full divide-y divide-stone-200">
                      <thead className="bg-stone-50">
                        <tr>
                          <th scope="col" className="px-4 py-2 text-left text-xs font-medium text-stone-500 uppercase">Product</th>
                          <th scope="col" className="px-4 py-2 text-center text-xs font-medium text-stone-500 uppercase">Qty</th>
                          <th scope="col" className="px-4 py-2 text-right text-xs font-medium text-stone-500 uppercase">Price</th>
                          <th scope="col" className="px-4 py-2 text-right text-xs font-medium text-stone-500 uppercase">Total</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-stone-200">
                        {selectedOrder.products?.map((item: any, index: number) => (
                          <tr key={index}>
                            <td className="px-4 py-3 text-sm text-stone-900">{item.product?.name || 'Unknown Product'}</td>
                            <td className="px-4 py-3 text-sm text-stone-500 text-center">{item.quantity}</td>
                            <td className="px-4 py-3 text-sm text-stone-500 text-right">₹{item.price}</td>
                            <td className="px-4 py-3 text-sm font-medium text-stone-900 text-right">₹{item.quantity * item.price}</td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot className="bg-stone-50">
                        <tr>
                          <td colSpan={3} className="px-4 py-3 text-sm font-bold text-stone-900 text-right">Grand Total:</td>
                          <td className="px-4 py-3 text-sm font-bold text-green-700 text-right">₹{selectedOrder.totalAmount}</td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                </div>
                
              </div>
              <div className="px-6 py-4 border-t border-stone-200 flex justify-end">
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-stone-100 text-stone-700 rounded-lg font-medium hover:bg-stone-200 transition-colors"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default OrderManagement;
