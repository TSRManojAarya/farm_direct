import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Users, ShoppingCart, DollarSign, Package, ClipboardList, TrendingUp, AlertTriangle, ArrowRight } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { motion } from 'motion/react';

const DashboardOverview = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalCustomers: 0,
    totalOrders: 0,
    totalRevenue: 0,
    totalProducts: 0,
    totalBulkOrders: 0,
    lowStockCount: 0
  });
  const [recentActivity, setRecentActivity] = useState({
    recentOrders: [],
    recentUsers: [],
    recentDeliveries: []
  });
  const [loading, setLoading] = useState(true);

  const [salesData, setSalesData] = useState<any[]>([
    { name: 'Jan', sales: 0 },
    { name: 'Feb', sales: 0 },
    { name: 'Mar', sales: 0 },
    { name: 'Apr', sales: 0 },
    { name: 'May', sales: 0 },
    { name: 'Jun', sales: 0 },
    { name: 'Jul', sales: 0 },
  ]);

  const [revenueData, setRevenueData] = useState<any[]>([
    { name: 'Week 1', revenue: 0 },
    { name: 'Week 2', revenue: 0 },
    { name: 'Week 3', revenue: 0 },
    { name: 'Week 4', revenue: 0 },
  ]);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch('/api/admin/dashboard-stats', {
          headers: {
            Authorization: `Bearer ${user?.token}`,
          },
        });
        
        if (response.ok) {
          const data = await response.json();
          setStats(data.stats);
          setRecentActivity(data.recentActivity);
          if (data.salesData) setSalesData(data.salesData);
          if (data.revenueData) setRevenueData(data.revenueData);
        } else {
          // Mock data for preview
          setStats({
            totalCustomers: 1250,
            totalOrders: 342,
            totalRevenue: 450000,
            totalProducts: 45,
            totalBulkOrders: 28,
            lowStockCount: 5
          });
          setRecentActivity({
            recentOrders: [
              { _id: '1', userId: { name: 'Rahul Sharma' }, totalAmount: 1200, orderStatus: 'pending', createdAt: new Date().toISOString() },
              { _id: '2', userId: { name: 'Priya Patel' }, totalAmount: 850, orderStatus: 'delivered', createdAt: new Date().toISOString() }
            ],
            recentUsers: [
              { _id: '1', name: 'Amit Kumar', email: 'amit@example.com', role: 'customer', createdAt: new Date().toISOString() }
            ],
            recentDeliveries: [
              { _id: '1', orderId: { _id: 'o1', deliveryAddress: 'Mumbai' }, deliveryStatus: 'in-transit', createdAt: new Date().toISOString() }
            ]
          });
        }
      } catch (error) {
        console.error('Error fetching stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [user]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-700"></div>
      </div>
    );
  }

  const statCards = [
    { title: 'Total Customers', value: stats.totalCustomers, icon: Users, color: 'text-blue-600', bg: 'bg-blue-100' },
    { title: 'Total Orders', value: stats.totalOrders, icon: ShoppingCart, color: 'text-green-600', bg: 'bg-green-100' },
    { title: 'Total Revenue', value: `₹${stats.totalRevenue.toLocaleString()}`, icon: DollarSign, color: 'text-emerald-600', bg: 'bg-emerald-100' },
    { title: 'Total Products', value: stats.totalProducts, icon: Package, color: 'text-amber-600', bg: 'bg-amber-100' },
    { title: 'Bulk Orders', value: stats.totalBulkOrders, icon: ClipboardList, color: 'text-purple-600', bg: 'bg-purple-100' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-stone-900">Dashboard Overview</h1>
        <div className="text-sm text-stone-500">
          Last updated: {new Date().toLocaleString()}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {statCards.map((stat, index) => (
          <motion.div 
            key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white p-6 rounded-2xl shadow-sm border border-stone-100 flex flex-col justify-between"
          >
            <div className="flex justify-between items-start mb-4">
              <div className={`w-12 h-12 rounded-full flex items-center justify-center ${stat.bg} ${stat.color}`}>
                <stat.icon className="h-6 w-6" />
              </div>
              <span className="flex items-center text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded-full">
                <TrendingUp className="h-3 w-3 mr-1" />
                +5%
              </span>
            </div>
            <div>
              <p className="text-sm text-stone-500 font-medium mb-1">{stat.title}</p>
              <h3 className="text-2xl font-bold text-stone-900">{stat.value}</h3>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Low Stock Alert */}
      {stats.lowStockCount > 0 && (
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 bg-amber-100 text-amber-600 rounded-lg">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-amber-900">Inventory Alert</p>
              <p className="text-xs text-amber-700">There are {stats.lowStockCount} products with low stock (20kg or less).</p>
            </div>
          </div>
          <Link 
            to="/admin/inventory" 
            className="flex items-center gap-1 text-sm font-bold text-amber-700 hover:text-amber-800 transition-colors"
          >
            Manage Inventory <ArrowRight className="h-4 w-4" />
          </Link>
        </motion.div>
      )}

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-stone-100">
          <h3 className="text-lg font-bold text-stone-900 mb-6">Monthly Sales Overview</h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={salesData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#6b7280'}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#6b7280'}} />
                <Tooltip cursor={{fill: '#f3f4f6'}} contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
                <Bar dataKey="sales" fill="#15803d" radius={[4, 4, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-stone-100">
          <h3 className="text-lg font-bold text-stone-900 mb-6">Revenue Growth</h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={revenueData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#6b7280'}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#6b7280'}} />
                <Tooltip contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
                <Line type="monotone" dataKey="revenue" stroke="#059669" strokeWidth={3} dot={{r: 4, fill: '#059669', strokeWidth: 2, stroke: '#fff'}} activeDot={{r: 6}} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Activity Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Orders */}
        <div className="bg-white rounded-2xl shadow-sm border border-stone-100 overflow-hidden">
          <div className="p-6 border-b border-stone-100 flex justify-between items-center">
            <h3 className="text-lg font-bold text-stone-900">Recent Orders</h3>
            <button className="text-sm text-green-600 hover:text-green-700 font-medium">View All</button>
          </div>
          <div className="divide-y divide-stone-100">
            {recentActivity.recentOrders.map((order: any, idx) => (
              <div key={idx} className="p-4 hover:bg-stone-50 transition-colors flex justify-between items-center">
                <div>
                  <p className="font-medium text-stone-900">{order.userId?.name || 'Unknown User'}</p>
                  <p className="text-xs text-stone-500">{new Date(order.createdAt).toLocaleDateString()}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-stone-900">₹{order.totalAmount}</p>
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    order.orderStatus === 'delivered' ? 'bg-green-100 text-green-700' : 
                    order.orderStatus === 'pending' ? 'bg-amber-100 text-amber-700' : 
                    'bg-blue-100 text-blue-700'
                  }`}>
                    {order.orderStatus}
                  </span>
                </div>
              </div>
            ))}
            {recentActivity.recentOrders.length === 0 && (
              <div className="p-6 text-center text-stone-500">No recent orders</div>
            )}
          </div>
        </div>

        {/* New Users */}
        <div className="bg-white rounded-2xl shadow-sm border border-stone-100 overflow-hidden">
          <div className="p-6 border-b border-stone-100 flex justify-between items-center">
            <h3 className="text-lg font-bold text-stone-900">New Registrations</h3>
            <button className="text-sm text-green-600 hover:text-green-700 font-medium">View All</button>
          </div>
          <div className="divide-y divide-stone-100">
            {recentActivity.recentUsers.map((user: any, idx) => (
              <div key={idx} className="p-4 hover:bg-stone-50 transition-colors flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-stone-200 flex items-center justify-center text-stone-600 font-bold">
                  {user.name?.charAt(0).toUpperCase() || 'U'}
                </div>
                <div>
                  <p className="font-medium text-stone-900">{user.name}</p>
                  <p className="text-xs text-stone-500">{user.email}</p>
                </div>
                <div className="ml-auto">
                  <span className="text-xs text-stone-500 capitalize">{user.role}</span>
                </div>
              </div>
            ))}
            {recentActivity.recentUsers.length === 0 && (
              <div className="p-6 text-center text-stone-500">No recent users</div>
            )}
          </div>
        </div>

        {/* Recent Deliveries */}
        <div className="bg-white rounded-2xl shadow-sm border border-stone-100 overflow-hidden">
          <div className="p-6 border-b border-stone-100 flex justify-between items-center">
            <h3 className="text-lg font-bold text-stone-900">Recent Deliveries</h3>
            <button className="text-sm text-green-600 hover:text-green-700 font-medium">View All</button>
          </div>
          <div className="divide-y divide-stone-100">
            {recentActivity.recentDeliveries.map((delivery: any, idx) => (
              <div key={idx} className="p-4 hover:bg-stone-50 transition-colors">
                <div className="flex justify-between items-start mb-1">
                  <p className="font-medium text-stone-900 text-sm truncate max-w-[150px]">
                    {delivery.orderId?.deliveryAddress || 'Unknown Address'}
                  </p>
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    delivery.deliveryStatus === 'delivered' ? 'bg-green-100 text-green-700' : 
                    delivery.deliveryStatus === 'in-transit' ? 'bg-blue-100 text-blue-700' : 
                    'bg-amber-100 text-amber-700'
                  }`}>
                    {delivery.deliveryStatus}
                  </span>
                </div>
                <p className="text-xs text-stone-500">Order #{delivery.orderId?._id?.substring(0, 8) || 'N/A'}</p>
              </div>
            ))}
            {recentActivity.recentDeliveries.length === 0 && (
              <div className="p-6 text-center text-stone-500">No recent deliveries</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardOverview;
