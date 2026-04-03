import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import {
  Package,
  DollarSign,
  Clock,
  CheckCircle,
  TrendingUp,
  ArrowRight,
  ShoppingBag,
  RefreshCw,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const DashboardOverview = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalOrdersPlaced: 0,
    totalSpending: 0,
    pendingOrders: 0,
    deliveredOrders: 0,
  });
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const response = await fetch("/api/wholesale/dashboard", {
          headers: {
            Authorization: `Bearer ${user?.token}`,
          },
        });
        const data = await response.json();
        if (response.ok) {
          setStats(data.stats);
          setRecentOrders(data.recentActivity.recentOrders);
        }
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };

    if (user?.token) {
      fetchDashboardData();
    }
  }, [user]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        Loading dashboard...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold text-stone-900">
            Welcome back, {user?.name}
          </h1>
          <p className="text-stone-500 mt-1">
            Here's what's happening with your wholesale account today.
          </p>
        </div>
        <Link
          to="/wholesale/place-order"
          className="bg-green-700 hover:bg-green-800 text-white px-4 py-2 rounded-xl text-sm font-medium transition-colors flex items-center gap-2"
        >
          <ShoppingBag className="h-4 w-4" />
          New Bulk Order
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white p-6 rounded-2xl shadow-sm border border-stone-100"
        >
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-blue-100 text-blue-700 rounded-xl">
              <Package className="h-6 w-6" />
            </div>
          </div>
          <h3 className="text-stone-500 text-sm font-medium mb-1">
            Total Orders Placed
          </h3>
          <p className="text-3xl font-bold text-stone-900">
            {stats.totalOrdersPlaced}
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white p-6 rounded-2xl shadow-sm border border-stone-100"
        >
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-green-100 text-green-700 rounded-xl">
              <DollarSign className="h-6 w-6" />
            </div>
          </div>
          <h3 className="text-stone-500 text-sm font-medium mb-1">
            Total Spending
          </h3>
          <p className="text-3xl font-bold text-stone-900">
            {formatCurrency(stats.totalSpending)}
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white p-6 rounded-2xl shadow-sm border border-stone-100"
        >
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-amber-100 text-amber-700 rounded-xl">
              <Clock className="h-6 w-6" />
            </div>
          </div>
          <h3 className="text-stone-500 text-sm font-medium mb-1">
            Pending Orders
          </h3>
          <p className="text-3xl font-bold text-stone-900">
            {stats.pendingOrders}
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white p-6 rounded-2xl shadow-sm border border-stone-100"
        >
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-purple-100 text-purple-700 rounded-xl">
              <CheckCircle className="h-6 w-6" />
            </div>
          </div>
          <h3 className="text-stone-500 text-sm font-medium mb-1">
            Delivered Orders
          </h3>
          <p className="text-3xl font-bold text-stone-900">
            {stats.deliveredOrders}
          </p>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Orders */}
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-stone-100 overflow-hidden">
          <div className="p-6 border-b border-stone-100 flex justify-between items-center">
            <h2 className="text-lg font-bold text-stone-900">Recent Orders</h2>
            <Link
              to="/wholesale/history"
              className="text-sm font-medium text-green-600 hover:text-green-700 flex items-center gap-1"
            >
              View All <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-stone-50 text-stone-500 text-xs uppercase tracking-wider">
                  <th className="p-4 font-medium">Order ID</th>
                  <th className="p-4 font-medium">Product</th>
                  <th className="p-4 font-medium">Quantity</th>
                  <th className="p-4 font-medium">Status</th>
                  <th className="p-4 font-medium">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {recentOrders.length > 0 ? (
                  recentOrders.map((order: any) => (
                    <tr
                      key={order._id}
                      className="hover:bg-stone-50 transition-colors"
                    >
                      <td className="p-4 text-sm font-medium text-stone-900">
                        #{order._id.substring(0, 8)}
                      </td>
                      <td className="p-4 text-sm text-stone-600">
                        {order.product}
                      </td>
                      <td className="p-4 text-sm text-stone-600">
                        {order.quantity} kg
                      </td>
                      <td className="p-4 text-sm">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize
                          ${
                            order.status === "delivered"
                              ? "bg-green-100 text-green-800"
                              : order.status === "pending"
                                ? "bg-amber-100 text-amber-800"
                                : order.status === "approved"
                                  ? "bg-blue-100 text-blue-800"
                                  : "bg-stone-100 text-stone-800"
                          }`}
                        >
                          {order.status}
                        </span>
                      </td>
                      <td className="p-4 text-sm text-stone-500">
                        {new Date(order.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-stone-500">
                      No recent orders found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Quick Actions / Info */}
        <div className="bg-white rounded-2xl shadow-sm border border-stone-100 p-6">
          <h2 className="text-lg font-bold text-stone-900 mb-6">
            Quick Actions
          </h2>
          <div className="space-y-3">
            <Link
              to="/wholesale/catalog"
              className="flex items-center gap-3 p-4 rounded-xl border border-stone-100 hover:border-green-200 hover:bg-green-50 transition-all group"
            >
              <div className="h-10 w-10 bg-green-100 rounded-lg flex items-center justify-center text-green-700 group-hover:bg-green-200 transition-colors">
                <Package className="h-5 w-5" />
              </div>
              <div>
                <h4 className="font-medium text-stone-900">Browse Catalog</h4>
                <p className="text-xs text-stone-500">
                  View available bulk products
                </p>
              </div>
            </Link>

            <Link
              to="/wholesale/negotiation"
              className="flex items-center gap-3 p-4 rounded-xl border border-stone-100 hover:border-blue-200 hover:bg-blue-50 transition-all group"
            >
              <div className="h-10 w-10 bg-blue-100 rounded-lg flex items-center justify-center text-blue-700 group-hover:bg-blue-200 transition-colors">
                <TrendingUp className="h-5 w-5" />
              </div>
              <div>
                <h4 className="font-medium text-stone-900">
                  Price Negotiation
                </h4>
                <p className="text-xs text-stone-500">Request custom pricing</p>
              </div>
            </Link>

            <Link
              to="/wholesale/recurring"
              className="flex items-center gap-3 p-4 rounded-xl border border-stone-100 hover:border-purple-200 hover:bg-purple-50 transition-all group"
            >
              <div className="h-10 w-10 bg-purple-100 rounded-lg flex items-center justify-center text-purple-700 group-hover:bg-purple-200 transition-colors">
                <RefreshCw className="h-5 w-5" />
              </div>
              <div>
                <h4 className="font-medium text-stone-900">Recurring Orders</h4>
                <p className="text-xs text-stone-500">
                  Set up automated deliveries
                </p>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardOverview;
