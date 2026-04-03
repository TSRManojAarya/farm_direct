import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Search, Filter, Calendar, CheckCircle, XCircle, MapPin, Package, History } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const DeliveryHistory = () => {
  const { user } = useAuth();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [dateFilter, setDateFilter] = useState('');

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const response = await fetch('/api/delivery-partner/history', {
          headers: {
            Authorization: `Bearer ${user?.token}`
          }
        });
        const data = await response.json();
        if (response.ok) {
          setHistory(data);
        }
      } catch (error) {
        console.error('Error fetching delivery history:', error);
      } finally {
        setLoading(false);
      }
    };

    if (user?.token) {
      fetchHistory();
    }
  }, [user]);

  const filteredHistory = history.filter((delivery: any) => {
    if (!delivery) return false;
    
    const deliveryId = delivery._id || '';
    const customerName = delivery.orderId?.userId?.name || '';
    
    const matchesSearch = 
      deliveryId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customerName.toLowerCase().includes(searchTerm.toLowerCase());
    
    const deliveryDate = delivery.deliveryTime || delivery.updatedAt;
    const matchesDate = dateFilter && deliveryDate ? 
      new Date(deliveryDate).toISOString().split('T')[0] === dateFilter : 
      true;

    return matchesSearch && matchesDate;
  });

  if (loading) {
    return <div className="flex items-center justify-center h-full">Loading delivery history...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-stone-900">Delivery History</h1>
        <p className="text-stone-500 mt-1">View your past completed and failed deliveries.</p>
      </div>

      <div className="bg-white p-4 rounded-2xl shadow-sm border border-stone-100 flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-stone-400" />
          <input
            type="text"
            placeholder="Search by Order ID or Customer..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500"
          />
        </div>
        <div className="relative">
          <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-stone-400" />
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="w-full sm:w-auto pl-10 pr-4 py-2 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 text-stone-600"
          />
        </div>
      </div>

      <div className="space-y-4">
        {filteredHistory.length > 0 ? (
          filteredHistory.map((delivery: any, index: number) => (
            <motion.div
              key={delivery._id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="bg-white p-5 rounded-2xl shadow-sm border border-stone-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-xs font-mono text-stone-500">#{delivery._id ? delivery._id.substring(0, 8) : 'N/A'}</span>
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium
                    ${delivery.status === 'Delivered' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                    {delivery.status === 'Delivered' ? <CheckCircle className="h-3 w-3 mr-1" /> : <XCircle className="h-3 w-3 mr-1" />}
                    {delivery.status}
                  </span>
                </div>
                <h3 className="font-bold text-stone-900 mb-1">{delivery.orderId?.userId?.name || 'Unknown Customer'}</h3>
                <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 text-sm text-stone-500">
                  <span className="flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    {new Date(delivery.deliveryTime || delivery.updatedAt).toLocaleDateString()}
                  </span>
                  <span className="flex items-center gap-1">
                    <MapPin className="h-4 w-4" />
                    <span className="line-clamp-1">{delivery.orderId?.deliveryAddress}</span>
                  </span>
                  <span className="flex items-center gap-1">
                    <Package className="h-4 w-4" />
                    {delivery.orderId?.products?.length || 0} items
                  </span>
                </div>
              </div>
              
              <div className="text-right sm:border-l sm:border-stone-100 sm:pl-6">
                <p className="text-sm font-medium text-stone-900">₹{delivery.orderId?.totalAmount}</p>
                <p className="text-xs text-stone-500 mt-1">Total Value</p>
              </div>
            </motion.div>
          ))
        ) : (
          <div className="bg-white p-8 rounded-2xl shadow-sm border border-stone-100 text-center">
            <History className="h-12 w-12 text-stone-300 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-stone-900 mb-1">No history found</h3>
            <p className="text-stone-500">Try adjusting your search or date filter.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default DeliveryHistory;
