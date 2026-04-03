import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Package, Truck, CheckCircle, XCircle, ArrowRight, MapPin, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const DashboardOverview = () => {
  const { user } = useAuth();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const response = await fetch('/api/delivery-partner/dashboard', {
          headers: {
            Authorization: `Bearer ${user?.token}`
          }
        });
        const result = await response.json();
        if (response.ok) {
          setData(result);
        }
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    if (user?.token) {
      fetchDashboardData();
    }
  }, [user]);

  if (loading) {
    return <div className="flex items-center justify-center h-full">Loading dashboard...</div>;
  }

  const stats = [
    { title: "Today's Deliveries", value: data?.totalToday || 0, icon: Package, color: 'bg-blue-500' },
    { title: 'Pending', value: data?.pending || 0, icon: Truck, color: 'bg-amber-500' },
    { title: 'Completed', value: data?.completed || 0, icon: CheckCircle, color: 'bg-green-500' },
    { title: 'Failed', value: data?.failed || 0, icon: XCircle, color: 'bg-red-500' },
  ];

  return (
    <div className="space-y-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-stone-900">Welcome back, {user?.name?.split(' ')[0]}!</h1>
        <p className="text-stone-500 mt-1">Here is your delivery summary for today.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white p-4 rounded-2xl shadow-sm border border-stone-100 flex flex-col"
            >
              <div className="flex items-center justify-between mb-3">
                <div className={`p-2 rounded-xl ${stat.color} bg-opacity-10`}>
                  <Icon className={`h-5 w-5 ${stat.color.replace('bg-', 'text-')}`} />
                </div>
              </div>
              <div className="mt-auto">
                <h3 className="text-2xl font-bold text-stone-900">{stat.value}</h3>
                <p className="text-sm text-stone-500 font-medium">{stat.title}</p>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Today's Tasks */}
      <div className="bg-white rounded-2xl shadow-sm border border-stone-100 overflow-hidden">
        <div className="p-5 border-b border-stone-100 flex justify-between items-center">
          <h2 className="text-lg font-bold text-stone-900">Today's Tasks</h2>
          <Link to="/delivery/assigned" className="text-sm font-medium text-green-600 hover:text-green-700 flex items-center gap-1">
            View All <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="divide-y divide-stone-100">
          {data?.todayDeliveries?.length > 0 ? (
            data.todayDeliveries.map((delivery: any) => (
              <div key={delivery._id} className="p-5 hover:bg-stone-50 transition-colors">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <span className="text-xs font-mono text-stone-500 block mb-1">#{delivery._id ? delivery._id.substring(0, 8) : 'N/A'}</span>
                    <h3 className="font-bold text-stone-900">{delivery.orderId?.userId?.name || 'Unknown Customer'}</h3>
                  </div>
                  <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium
                    ${delivery.status === 'Delivered' ? 'bg-green-100 text-green-800' : 
                      delivery.status === 'Delivery failed' ? 'bg-red-100 text-red-800' : 
                      'bg-amber-100 text-amber-800'}`}>
                    {delivery.status}
                  </span>
                </div>
                
                <div className="space-y-2 mt-3">
                  <div className="flex items-start gap-2 text-sm text-stone-600">
                    <MapPin className="h-4 w-4 text-stone-400 shrink-0 mt-0.5" />
                    <span className="line-clamp-2">{delivery.orderId?.deliveryAddress}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-stone-600">
                    <Package className="h-4 w-4 text-stone-400 shrink-0" />
                    <span>{delivery.orderId?.products?.length || 0} items</span>
                  </div>
                </div>

                {['Assigned', 'Picked from warehouse', 'Out for delivery'].includes(delivery.status) && (
                  <div className="mt-4 pt-4 border-t border-stone-100">
                    <Link 
                      to={`/delivery/assigned?id=${delivery._id}`}
                      className="w-full py-2 bg-green-50 text-green-700 rounded-xl font-medium text-sm flex items-center justify-center hover:bg-green-100 transition-colors"
                    >
                      Update Status
                    </Link>
                  </div>
                )}
              </div>
            ))
          ) : (
            <div className="p-8 text-center">
              <div className="w-16 h-16 bg-stone-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="h-8 w-8 text-stone-400" />
              </div>
              <h3 className="text-base font-bold text-stone-900 mb-1">All caught up!</h3>
              <p className="text-sm text-stone-500">You have no pending deliveries for today.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DashboardOverview;
