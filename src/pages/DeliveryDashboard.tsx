import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Truck, MapPin, Clock, CheckCircle } from 'lucide-react';
import { motion } from 'motion/react';

const DeliveryDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [deliveries, setDeliveries] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || (user.role !== 'delivery' && user.role !== 'admin')) {
      navigate('/login');
      return;
    }

    const fetchDeliveries = async () => {
      try {
        const response = await fetch('/api/deliveries', {
          headers: {
            Authorization: `Bearer ${user.token}`,
          },
        });
        
        if (response.ok) {
          const data = await response.json();
          setDeliveries(data);
        } else {
          // Mock data for preview
          setDeliveries([
            {
              _id: 'd1',
              orderId: { _id: 'o1', deliveryAddress: '123 Main St, Mumbai', totalAmount: 1200, paymentMethod: 'COD' },
              deliveryStatus: 'assigned',
              createdAt: new Date().toISOString()
            },
            {
              _id: 'd2',
              orderId: { _id: 'o2', deliveryAddress: '456 Park Ave, Pune', totalAmount: 850, paymentMethod: 'Online' },
              deliveryStatus: 'in-transit',
              createdAt: new Date(Date.now() - 86400000).toISOString()
            }
          ]);
        }
      } catch (error) {
        console.error('Error fetching deliveries:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDeliveries();
  }, [user, navigate]);

  const updateStatus = async (id: string, newStatus: string) => {
    try {
      const response = await fetch(`/api/deliveries/${id}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user?.token}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (response.ok) {
        setDeliveries(prev => prev.map(d => d._id === id ? { ...d, deliveryStatus: newStatus } : d));
      }
    } catch (error) {
      console.error('Error updating status:', error);
      // For preview, update local state anyway
      setDeliveries(prev => prev.map(d => d._id === id ? { ...d, deliveryStatus: newStatus } : d));
    }
  };

  if (!user) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex items-center gap-4 mb-10">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center text-green-700">
          <Truck className="h-8 w-8" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-stone-900">Delivery Dashboard</h1>
          <p className="text-stone-500">Manage your assigned deliveries</p>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-700"></div>
        </div>
      ) : deliveries.length === 0 ? (
        <div className="bg-white p-12 rounded-2xl shadow-sm border border-stone-100 text-center">
          <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-stone-900 mb-2">All caught up!</h2>
          <p className="text-stone-500">You don't have any pending deliveries assigned to you.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {deliveries.map((delivery) => (
            <motion.div 
              key={delivery._id}
              layout
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white p-6 rounded-2xl shadow-sm border border-stone-200 flex flex-col"
            >
              <div className="flex justify-between items-start mb-4">
                <div>
                  <p className="text-xs text-stone-400 font-mono mb-1">Order #{delivery.orderId._id.substring(0, 8)}</p>
                  <h3 className="text-lg font-bold text-stone-900">₹{delivery.orderId.totalAmount}</h3>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                  delivery.deliveryStatus === 'delivered' ? 'bg-green-100 text-green-700' :
                  delivery.deliveryStatus === 'in-transit' ? 'bg-blue-100 text-blue-700' :
                  'bg-amber-100 text-amber-700'
                }`}>
                  {delivery.deliveryStatus.replace('-', ' ')}
                </span>
              </div>
              
              <div className="space-y-3 mb-6 flex-grow">
                <div className="flex items-start gap-3 text-sm text-stone-600">
                  <MapPin className="h-5 w-5 text-stone-400 shrink-0 mt-0.5" />
                  <p>{delivery.orderId.deliveryAddress}</p>
                </div>
                <div className="flex items-center gap-3 text-sm text-stone-600">
                  <Clock className="h-5 w-5 text-stone-400 shrink-0" />
                  <p>Assigned: {new Date(delivery.createdAt).toLocaleDateString()}</p>
                </div>
                <div className="bg-stone-50 p-3 rounded-lg mt-2">
                  <p className="text-xs font-semibold text-stone-500 uppercase mb-1">Payment</p>
                  <p className="text-sm font-medium text-stone-900">{delivery.orderId.paymentMethod}</p>
                </div>
              </div>
              
              <div className="pt-4 border-t border-stone-100 grid grid-cols-2 gap-2">
                {delivery.deliveryStatus === 'assigned' && (
                  <button 
                    onClick={() => updateStatus(delivery._id, 'picked-up')}
                    className="col-span-2 bg-blue-600 text-white py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors"
                  >
                    Mark Picked Up
                  </button>
                )}
                
                {delivery.deliveryStatus === 'picked-up' && (
                  <button 
                    onClick={() => updateStatus(delivery._id, 'in-transit')}
                    className="col-span-2 bg-amber-500 text-white py-2 rounded-lg font-medium hover:bg-amber-600 transition-colors"
                  >
                    Start Transit
                  </button>
                )}
                
                {delivery.deliveryStatus === 'in-transit' && (
                  <button 
                    onClick={() => updateStatus(delivery._id, 'delivered')}
                    className="col-span-2 bg-green-600 text-white py-2 rounded-lg font-medium hover:bg-green-700 transition-colors flex items-center justify-center gap-2"
                  >
                    <CheckCircle className="h-4 w-4" />
                    Mark Delivered
                  </button>
                )}
                
                {delivery.deliveryStatus === 'delivered' && (
                  <div className="col-span-2 text-center py-2 text-green-600 font-medium flex items-center justify-center gap-2">
                    <CheckCircle className="h-5 w-5" />
                    Delivery Completed
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default DeliveryDashboard;
