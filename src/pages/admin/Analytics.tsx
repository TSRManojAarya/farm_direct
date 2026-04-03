import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { BarChart3, TrendingUp, DollarSign, Users, ShoppingBag, Calendar } from 'lucide-react';
import { motion } from 'motion/react';

const Analytics = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('month'); // week, month, year

  // Mock data for analytics
  const [stats, setStats] = useState({
    totalRevenue: 450000,
    revenueGrowth: 12.5,
    totalOrders: 1250,
    ordersGrowth: 8.2,
    averageOrderValue: 360,
    newCustomers: 145,
    topProducts: [
      { name: 'Alphonso Mangoes', sales: 450, revenue: 360000 },
      { name: 'Fresh Tomatoes', sales: 820, revenue: 32800 },
      { name: 'Organic Spinach', sales: 340, revenue: 10200 },
      { name: 'Kashmiri Apples', sales: 210, revenue: 52500 }
    ],
    salesByRegion: [
      { region: 'Mumbai', percentage: 45 },
      { region: 'Pune', percentage: 25 },
      { region: 'Delhi', percentage: 15 },
      { region: 'Bangalore', percentage: 10 },
      { region: 'Other', percentage: 5 }
    ]
  });

  useEffect(() => {
    // Simulate fetching analytics data based on timeRange
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
    }, 800);
  }, [timeRange, user]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-stone-900">Analytics & Reports</h1>
          <p className="text-stone-500 text-sm">Detailed insights into your business performance.</p>
        </div>
        
        <div className="flex items-center gap-2 bg-white border border-stone-200 rounded-lg p-1 shadow-sm">
          {['week', 'month', 'year'].map((range) => (
            <button
              key={range}
              onClick={() => setTimeRange(range)}
              className={`px-4 py-1.5 text-sm font-medium rounded-md capitalize transition-colors ${
                timeRange === range 
                  ? 'bg-green-50 text-green-700 shadow-sm' 
                  : 'text-stone-600 hover:bg-stone-50'
              }`}
            >
              This {range}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-700"></div>
        </div>
      ) : (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-stone-100">
              <div className="flex justify-between items-start mb-4">
                <div className="p-3 bg-green-100 text-green-700 rounded-xl">
                  <DollarSign className="h-6 w-6" />
                </div>
                <span className={`text-sm font-bold flex items-center gap-1 ${stats.revenueGrowth >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  <TrendingUp className={`h-4 w-4 ${stats.revenueGrowth < 0 ? 'rotate-180' : ''}`} />
                  {Math.abs(stats.revenueGrowth)}%
                </span>
              </div>
              <h3 className="text-stone-500 text-sm font-medium mb-1">Total Revenue</h3>
              <p className="text-2xl font-bold text-stone-900">{formatCurrency(stats.totalRevenue)}</p>
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-sm border border-stone-100">
              <div className="flex justify-between items-start mb-4">
                <div className="p-3 bg-blue-100 text-blue-700 rounded-xl">
                  <ShoppingBag className="h-6 w-6" />
                </div>
                <span className={`text-sm font-bold flex items-center gap-1 ${stats.ordersGrowth >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  <TrendingUp className={`h-4 w-4 ${stats.ordersGrowth < 0 ? 'rotate-180' : ''}`} />
                  {Math.abs(stats.ordersGrowth)}%
                </span>
              </div>
              <h3 className="text-stone-500 text-sm font-medium mb-1">Total Orders</h3>
              <p className="text-2xl font-bold text-stone-900">{stats.totalOrders}</p>
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-sm border border-stone-100">
              <div className="flex justify-between items-start mb-4">
                <div className="p-3 bg-amber-100 text-amber-700 rounded-xl">
                  <BarChart3 className="h-6 w-6" />
                </div>
              </div>
              <h3 className="text-stone-500 text-sm font-medium mb-1">Average Order Value</h3>
              <p className="text-2xl font-bold text-stone-900">{formatCurrency(stats.averageOrderValue)}</p>
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-sm border border-stone-100">
              <div className="flex justify-between items-start mb-4">
                <div className="p-3 bg-purple-100 text-purple-700 rounded-xl">
                  <Users className="h-6 w-6" />
                </div>
              </div>
              <h3 className="text-stone-500 text-sm font-medium mb-1">New Customers</h3>
              <p className="text-2xl font-bold text-stone-900">{stats.newCustomers}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Top Products */}
            <div className="bg-white rounded-2xl shadow-sm border border-stone-100 p-6">
              <h3 className="text-lg font-bold text-stone-900 mb-6">Top Performing Products</h3>
              <div className="space-y-4">
                {stats.topProducts.map((product, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-full bg-stone-100 flex items-center justify-center text-stone-500 font-bold text-xs">
                        #{index + 1}
                      </div>
                      <div>
                        <p className="font-medium text-stone-900">{product.name}</p>
                        <p className="text-xs text-stone-500">{product.sales} units sold</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-green-700">{formatCurrency(product.revenue)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Sales by Region */}
            <div className="bg-white rounded-2xl shadow-sm border border-stone-100 p-6">
              <h3 className="text-lg font-bold text-stone-900 mb-6">Sales by Region</h3>
              <div className="space-y-4">
                {stats.salesByRegion.map((region, index) => (
                  <div key={index}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="font-medium text-stone-700">{region.region}</span>
                      <span className="font-bold text-stone-900">{region.percentage}%</span>
                    </div>
                    <div className="w-full bg-stone-100 rounded-full h-2">
                      <div 
                        className="bg-green-600 h-2 rounded-full" 
                        style={{ width: `${region.percentage}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Placeholder for actual charts (e.g., Recharts) */}
          <div className="bg-white rounded-2xl shadow-sm border border-stone-100 p-6">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold text-stone-900">Revenue Trend</h3>
              <button className="text-sm text-blue-600 hover:text-blue-800 font-medium flex items-center gap-1">
                <Calendar className="h-4 w-4" />
                Detailed Report
              </button>
            </div>
            <div className="h-64 w-full bg-stone-50 rounded-xl border border-stone-200 border-dashed flex items-center justify-center">
              <p className="text-stone-500 flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Chart visualization will be rendered here
              </p>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default Analytics;
