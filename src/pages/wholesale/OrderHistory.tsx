import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import {
  Search,
  Filter,
  Download,
  FileText,
  CheckCircle,
  XCircle,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const OrderHistory = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("all");

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await fetch("/api/wholesale/orders", {
          headers: {
            Authorization: `Bearer ${user?.token}`,
          },
        });
        const data = await response.json();
        if (response.ok) {
          setOrders(data);
        }
      } catch (error) {
        console.error("Error fetching orders:", error);
      } finally {
        setLoading(false);
      }
    };

    if (user?.token) {
      fetchOrders();
    }
  }, [user]);

  const filteredOrders = orders.filter((order: any) => {
    const matchesSearch =
      order._id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.product.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === "all" || order.status === statusFilter;

    // Simple date filtering (last 30 days, last 6 months, etc.)
    let matchesDate = true;
    const orderDate = new Date(order.createdAt);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - orderDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (dateFilter === "30days") matchesDate = diffDays <= 30;
    if (dateFilter === "6months") matchesDate = diffDays <= 180;
    if (dateFilter === "1year") matchesDate = diffDays <= 365;

    return matchesSearch && matchesStatus && matchesDate;
  });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const handleDownloadInvoice = (orderId: string) => {
    // In a real app, this would trigger a PDF download
    alert(`Downloading invoice for order ${orderId}`);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        Loading order history...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
        <div>
          <h1 className="text-2xl font-bold text-stone-900">Order History</h1>
          <p className="text-stone-500 mt-1">
            View and download past bulk orders and invoices.
          </p>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-stone-100 flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-stone-400" />
          <input
            type="text"
            placeholder="Search by ID or Product..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:bg-white transition-all"
          />
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto overflow-x-auto pb-2 md:pb-0">
          <div className="flex items-center gap-2">
            <Filter className="h-5 w-5 text-stone-400 shrink-0" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              <option value="all">All Statuses</option>
              <option value="delivered">Delivered</option>
              <option value="pending">Pending</option>
              <option value="processing">Processing</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>

          <select
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
          >
            <option value="all">All Time</option>
            <option value="30days">Last 30 Days</option>
            <option value="6months">Last 6 Months</option>
            <option value="1year">Last Year</option>
          </select>
        </div>
      </div>

      {/* Order Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-stone-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-stone-50 text-stone-500 text-xs uppercase tracking-wider">
                <th className="p-4 font-medium">Order ID</th>
                <th className="p-4 font-medium">Date</th>
                <th className="p-4 font-medium">Product</th>
                <th className="p-4 font-medium">Quantity</th>
                <th className="p-4 font-medium">Total Amount</th>
                <th className="p-4 font-medium">Status</th>
                <th className="p-4 font-medium text-right">Invoice</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {filteredOrders.length > 0 ? (
                filteredOrders.map((order: any) => (
                  <tr
                    key={order._id}
                    className="hover:bg-stone-50 transition-colors"
                  >
                    <td className="p-4 text-sm font-mono text-stone-900">
                      #{order._id.substring(0, 8)}
                    </td>
                    <td className="p-4 text-sm text-stone-600">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </td>
                    <td className="p-4 text-sm font-bold text-stone-900">
                      {order.product}
                    </td>
                    <td className="p-4 text-sm text-stone-600">
                      {order.quantity} kg
                    </td>
                    <td className="p-4 text-sm font-medium text-stone-900">
                      {order.negotiatedPrice
                        ? formatCurrency(order.negotiatedPrice * order.quantity)
                        : "TBD"}
                    </td>
                    <td className="p-4 text-sm">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize
                        ${
                          order.status === "delivered"
                            ? "bg-green-100 text-green-800"
                            : order.status === "rejected"
                              ? "bg-red-100 text-red-800"
                              : order.status === "pending"
                                ? "bg-amber-100 text-amber-800"
                                : "bg-blue-100 text-blue-800"
                        }`}
                      >
                        {order.status === "delivered" && (
                          <CheckCircle className="w-3 h-3 mr-1" />
                        )}
                        {order.status === "rejected" && (
                          <XCircle className="w-3 h-3 mr-1" />
                        )}
                        {order.status}
                      </span>
                    </td>
                    <td className="p-4 text-sm text-right">
                      <button
                        onClick={() => handleDownloadInvoice(order._id)}
                        disabled={order.status !== "delivered"}
                        className={`inline-flex items-center justify-center p-2 rounded-lg transition-colors ${
                          order.status === "delivered"
                            ? "text-stone-600 hover:bg-stone-200 hover:text-stone-900"
                            : "text-stone-300 cursor-not-allowed"
                        }`}
                        title={
                          order.status === "delivered"
                            ? "Download Invoice"
                            : "Invoice not available yet"
                        }
                      >
                        <Download className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="p-12 text-center">
                    <FileText className="h-12 w-12 text-stone-300 mx-auto mb-3" />
                    <h3 className="text-lg font-medium text-stone-900">
                      No orders found
                    </h3>
                    <p className="text-stone-500">
                      Try adjusting your search or filters.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default OrderHistory;
