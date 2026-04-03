import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Search, Filter, CheckCircle, XCircle, Clock, FileText, IndianRupee, MessageSquare } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const BulkOrderManagement = () => {
  const { user } = useAuth();
  const [bulkOrders, setBulkOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [negotiatedPrice, setNegotiatedPrice] = useState<number | ''>('');

  useEffect(() => {
    fetchBulkOrders();
  }, [user]);

  const fetchBulkOrders = async () => {
    try {
      const response = await fetch('/api/admin/bulk-orders', {
        headers: { Authorization: `Bearer ${user?.token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setBulkOrders(data);
      } else {
        // Mock data
        setBulkOrders([
          { 
            _id: 'BO-2001', 
            businessName: 'Taj Hotels',
            contact: { name: 'Ramesh Singh', phone: '9876543210', email: 'ramesh@taj.com' },
            product: 'Alphonso Mangoes',
            quantity: 500,
            location: 'Mumbai, MH',
            requiredDeliveryDate: new Date(Date.now() + 864000000).toISOString(),
            status: 'pending',
            createdAt: new Date().toISOString()
          },
          { 
            _id: 'BO-2002', 
            businessName: 'FreshMart Supermarket',
            contact: { name: 'Sunita Sharma', phone: '9123456780', email: 'sunita@freshmart.in' },
            product: 'Organic Tomatoes',
            quantity: 1000,
            location: 'Pune, MH',
            requiredDeliveryDate: new Date(Date.now() + 432000000).toISOString(),
            status: 'approved',
            negotiatedPrice: 35,
            createdAt: new Date(Date.now() - 86400000).toISOString()
          },
          { 
            _id: 'BO-2003', 
            businessName: 'Green Leaf Restaurants',
            contact: { name: 'Vikram Patel', phone: '9988776655', email: 'vikram@greenleaf.com' },
            product: 'Spinach',
            quantity: 200,
            location: 'Delhi, DL',
            requiredDeliveryDate: new Date(Date.now() + 172800000).toISOString(),
            status: 'rejected',
            createdAt: new Date(Date.now() - 172800000).toISOString()
          }
        ]);
      }
    } catch (error) {
      console.error('Error fetching bulk orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (id: string, newStatus: string, price?: number) => {
    try {
      const body: any = { orderId: id, status: newStatus };
      if (price) body.negotiatedPrice = price;

      const response = await fetch(`/api/admin/bulk-orders/approve`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user?.token}`
        },
        body: JSON.stringify(body)
      });
      
      if (response.ok) {
        fetchBulkOrders();
        setIsModalOpen(false);
      } else {
        // Optimistic update for preview
        setBulkOrders(bulkOrders.map(o => o._id === id ? { ...o, status: newStatus, negotiatedPrice: price || o.negotiatedPrice } : o));
        setIsModalOpen(false);
      }
    } catch (error) {
      console.error('Error updating bulk order status:', error);
      setBulkOrders(bulkOrders.map(o => o._id === id ? { ...o, status: newStatus, negotiatedPrice: price || o.negotiatedPrice } : o));
      setIsModalOpen(false);
    }
  };

  const openOrderDetails = (order: any) => {
    setSelectedOrder(order);
    setNegotiatedPrice(order.negotiatedPrice || '');
    setIsModalOpen(true);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved': return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'delivered': return <CheckCircle className="h-5 w-5 text-blue-500" />;
      case 'rejected': return <XCircle className="h-5 w-5 text-red-500" />;
      default: return <Clock className="h-5 w-5 text-stone-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-amber-100 text-amber-800';
      case 'approved': return 'bg-green-100 text-green-800';
      case 'delivered': return 'bg-blue-100 text-blue-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      default: return 'bg-stone-100 text-stone-800';
    }
  };

  const filteredOrders = bulkOrders.filter(order => {
    const matchesSearch = 
      order.businessName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.product.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (statusFilter === 'all') return matchesSearch;
    return matchesSearch && order.status === statusFilter;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl font-bold text-stone-900">Bulk Order Management</h1>
      </div>

      {/* Search and Filter */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-stone-100 flex flex-col sm:flex-row gap-4 justify-between">
        <div className="relative flex-grow max-w-md">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-stone-400" />
          </div>
          <input
            type="text"
            placeholder="Search by Business Name or Product..."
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
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
      </div>

      {/* Bulk Orders Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-stone-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-stone-200">
            <thead className="bg-stone-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-stone-500 uppercase tracking-wider">Business / Contact</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-stone-500 uppercase tracking-wider">Product Request</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-stone-500 uppercase tracking-wider">Required Date</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-stone-500 uppercase tracking-wider">Status</th>
                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-stone-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-stone-200">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center">
                    <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-green-700"></div>
                  </td>
                </tr>
              ) : filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-stone-500">No bulk orders found matching criteria</td>
                </tr>
              ) : (
                filteredOrders.map((order) => (
                  <tr key={order._id} className="hover:bg-stone-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-bold text-stone-900">{order.businessName}</div>
                      <div className="text-xs text-stone-500">{order.contact.name} ({order.contact.phone})</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-stone-900">{order.product}</div>
                      <div className="text-xs text-stone-500 font-bold">{order.quantity} kg</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-stone-500">
                      {new Date(order.requiredDeliveryDate).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        {getStatusIcon(order.status)}
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full capitalize ${getStatusColor(order.status)}`}>
                          {order.status}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button 
                        onClick={() => openOrderDetails(order)}
                        className="text-blue-600 hover:text-blue-900 flex items-center justify-end gap-1 transition-colors"
                      >
                        <FileText className="h-4 w-4" />
                        Review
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
              className="bg-white rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            >
              <div className="px-6 py-4 border-b border-stone-200 flex justify-between items-center sticky top-0 bg-white z-10">
                <h2 className="text-xl font-bold text-stone-900 flex items-center gap-2">
                  Review Bulk Request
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
                {/* Status Banner */}
                <div className={`p-4 rounded-xl border flex items-center gap-3 ${
                  selectedOrder.status === 'approved' ? 'bg-green-50 border-green-200 text-green-800' :
                  selectedOrder.status === 'rejected' ? 'bg-red-50 border-red-200 text-red-800' :
                  'bg-amber-50 border-amber-200 text-amber-800'
                }`}>
                  {getStatusIcon(selectedOrder.status)}
                  <div className="flex-1">
                    <div className="flex justify-between items-start">
                      <p className="font-bold capitalize">Status: {selectedOrder.status}</p>
                      {selectedOrder.negotiationStatus && selectedOrder.negotiationStatus !== 'none' && (
                        <span className="text-xs font-bold px-2 py-0.5 bg-white/50 rounded-full">
                          Negotiation: {selectedOrder.negotiationStatus}
                        </span>
                      )}
                    </div>
                    <div className="mt-2 flex items-center gap-2">
                      <select
                        value={selectedOrder.status}
                        onChange={(e) => handleStatusUpdate(selectedOrder._id, e.target.value)}
                        className="text-xs px-2 py-1 bg-white border border-stone-200 rounded-md focus:outline-none focus:ring-1 focus:ring-green-500"
                      >
                        <option value="pending">Pending</option>
                        <option value="approved">Approved</option>
                        <option value="delivered">Delivered</option>
                        <option value="rejected">Rejected</option>
                      </select>
                      <p className="text-sm opacity-80">
                        {selectedOrder.status === 'pending' ? 'This request requires your review.' :
                         selectedOrder.status === 'approved' ? `Approved (Price: ₹${selectedOrder.negotiatedPrice}/kg)` :
                         selectedOrder.status === 'delivered' ? 'Order has been fulfilled.' :
                         'This request has been rejected.'}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Business Info */}
                  <div>
                    <h3 className="text-sm font-bold text-stone-900 uppercase tracking-wider mb-3 border-b border-stone-200 pb-2">Business Details</h3>
                    <div className="space-y-2 text-sm">
                      <p><span className="font-medium text-stone-500 w-24 inline-block">Company:</span> <span className="font-bold text-stone-900">{selectedOrder.businessName}</span></p>
                      <p><span className="font-medium text-stone-500 w-24 inline-block">Contact:</span> {selectedOrder.contact.name}</p>
                      <p><span className="font-medium text-stone-500 w-24 inline-block">Phone:</span> {selectedOrder.contact.phone}</p>
                      <p><span className="font-medium text-stone-500 w-24 inline-block">Email:</span> {selectedOrder.contact.email}</p>
                      <p><span className="font-medium text-stone-500 w-24 inline-block">Location:</span> {selectedOrder.location}</p>
                    </div>
                  </div>

                  {/* Request Info */}
                  <div>
                    <h3 className="text-sm font-bold text-stone-900 uppercase tracking-wider mb-3 border-b border-stone-200 pb-2">Request Details</h3>
                    <div className="space-y-2 text-sm">
                      <p><span className="font-medium text-stone-500 w-24 inline-block">Product:</span> <span className="font-bold text-stone-900">{selectedOrder.product}</span></p>
                      <p><span className="font-medium text-stone-500 w-24 inline-block">Quantity:</span> <span className="font-bold text-green-700">{selectedOrder.quantity} kg</span></p>
                      <p><span className="font-medium text-stone-500 w-24 inline-block">Required By:</span> {new Date(selectedOrder.requiredDeliveryDate).toLocaleDateString()}</p>
                      <p><span className="font-medium text-stone-500 w-24 inline-block">Requested On:</span> {new Date(selectedOrder.createdAt).toLocaleDateString()}</p>
                      {selectedOrder.requestedPrice && (
                        <p className="mt-2 pt-2 border-t border-stone-100">
                          <span className="font-medium text-stone-500 w-24 inline-block">User Request:</span> 
                          <span className="font-bold text-blue-600">₹{selectedOrder.requestedPrice}/kg</span>
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {selectedOrder.lastMessage && (
                  <div className="bg-blue-50 p-4 rounded-xl border border-blue-100">
                    <h3 className="text-sm font-bold text-blue-900 uppercase tracking-wider mb-2 flex items-center gap-2">
                      <MessageSquare className="h-4 w-4" /> Message from Customer
                    </h3>
                    <p className="text-sm text-blue-800 italic">"{selectedOrder.lastMessage}"</p>
                  </div>
                )}

                {/* Negotiation Section (Only for pending) */}
                {selectedOrder.status === 'pending' && (
                  <div className="bg-stone-50 p-4 rounded-xl border border-stone-200">
                    <h3 className="text-sm font-bold text-stone-900 uppercase tracking-wider mb-3">Price Negotiation</h3>
                    <div className="flex items-center gap-4">
                      <div className="relative flex-grow">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <IndianRupee className="h-5 w-5 text-stone-400" />
                        </div>
                        <input
                          type="number"
                          placeholder="Enter negotiated price per kg"
                          className="block w-full pl-10 pr-3 py-2 border border-stone-300 rounded-lg leading-5 bg-white placeholder-stone-500 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 sm:text-sm transition-colors"
                          value={negotiatedPrice}
                          onChange={(e) => setNegotiatedPrice(Number(e.target.value))}
                        />
                      </div>
                      <div className="text-sm font-bold text-stone-700 whitespace-nowrap">
                        Total: ₹{negotiatedPrice ? (Number(negotiatedPrice) * selectedOrder.quantity).toLocaleString() : '0'}
                      </div>
                    </div>
                  </div>
                )}
                
              </div>
              
              <div className="px-6 py-4 border-t border-stone-200 flex justify-end gap-3 bg-stone-50 rounded-b-2xl">
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-white border border-stone-300 text-stone-700 rounded-lg font-medium hover:bg-stone-50 transition-colors shadow-sm"
                >
                  Close
                </button>
                {selectedOrder.status === 'pending' && (
                  <>
                    <button
                      onClick={() => handleStatusUpdate(selectedOrder._id, 'rejected')}
                      className="px-4 py-2 bg-red-100 text-red-700 rounded-lg font-medium hover:bg-red-200 transition-colors"
                    >
                      Reject Request
                    </button>
                    <button
                      onClick={() => {
                        if (!negotiatedPrice) {
                          alert('Please enter a negotiated price before approving.');
                          return;
                        }
                        handleStatusUpdate(selectedOrder._id, 'approved', Number(negotiatedPrice));
                      }}
                      className="px-4 py-2 bg-green-700 text-white rounded-lg font-medium hover:bg-green-800 transition-colors shadow-sm flex items-center gap-2"
                    >
                      <CheckCircle className="h-4 w-4" />
                      Approve & Set Price
                    </button>
                  </>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default BulkOrderManagement;
