import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import {
  Search,
  Filter,
  CheckCircle,
  XCircle,
  RefreshCw,
  Eye,
  AlertCircle,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const RecurringOrderManagement = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [showModal, setShowModal] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await fetch("/api/admin/recurring-orders", {
          headers: {
            Authorization: `Bearer ${user?.token}`,
          },
        });
        const data = await response.json();
        if (response.ok) {
          setOrders(data);
        }
      } catch (error) {
        console.error("Error fetching recurring orders:", error);
      } finally {
        setLoading(false);
      }
    };

    if (user?.token) {
      fetchOrders();
    }
  }, [user]);

  const handleStatusUpdate = async (id: string, newStatus: string) => {
    setActionLoading(true);
    try {
      const response = await fetch(`/api/admin/recurring-orders/${id}/status`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${user?.token}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (response.ok) {
        setOrders(
          orders.map((o: any) =>
            o._id === id ? { ...o, status: newStatus } : o,
          ),
        );
        if (selectedOrder && selectedOrder._id === id) {
          setSelectedOrder({ ...selectedOrder, status: newStatus });
        }
      }
    } catch (error) {
      console.error("Error updating status:", error);
    } finally {
      setActionLoading(false);
    }
  };

  const filteredOrders = orders.filter((order: any) => {
    const matchesSearch =
      order.product.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (order.buyerId?.name || "")
        .toLowerCase()
        .includes(searchTerm.toLowerCase());
    const matchesStatus =
      statusFilter === "all" || order.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        Loading recurring orders...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold text-stone-900">
            Recurring Orders
          </h1>
          <p className="text-stone-500 mt-1">
            Manage and approve automated wholesale deliveries.
          </p>
        </div>
      </div>

      <div className="bg-white p-4 rounded-2xl shadow-sm border border-stone-100 flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-stone-400" />
          <input
            type="text"
            placeholder="Search by product or buyer..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:bg-white transition-all"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto pb-2 md:pb-0">
          <Filter className="h-5 w-5 text-stone-400 shrink-0" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending Approval</option>
            <option value="active">Active</option>
            <option value="paused">Paused</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-stone-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-stone-50 text-stone-500 text-xs uppercase tracking-wider">
                <th className="p-4 font-medium">Buyer</th>
                <th className="p-4 font-medium">Product</th>
                <th className="p-4 font-medium">Quantity</th>
                <th className="p-4 font-medium">Schedule</th>
                <th className="p-4 font-medium">Next Delivery</th>
                <th className="p-4 font-medium">Status</th>
                <th className="p-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {filteredOrders.length > 0 ? (
                filteredOrders.map((order: any) => (
                  <tr
                    key={order._id}
                    className="hover:bg-stone-50 transition-colors"
                  >
                    <td className="p-4 text-sm font-medium text-stone-900">
                      {order.buyerId?.businessName ||
                        order.buyerId?.name ||
                        order.businessName ||
                        "Unknown Buyer"}
                    </td>
                    <td className="p-4 text-sm text-stone-600">
                      {order.product}
                    </td>
                    <td className="p-4 text-sm text-stone-600">
                      {order.quantity} kg
                    </td>
                    <td className="p-4 text-sm">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-purple-50 text-purple-700 font-medium capitalize">
                        <RefreshCw className="h-3 w-3" />
                        {order.schedule}
                      </span>
                    </td>
                    <td className="p-4 text-sm text-stone-600">
                      {new Date(
                        order.nextDeliveryDate ||
                          order.startDate ||
                          order.createdAt,
                      ).toLocaleDateString()}
                    </td>
                    <td className="p-4 text-sm">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize
                        ${
                          order.status === "active"
                            ? "bg-green-100 text-green-800"
                            : order.status === "pending"
                              ? "bg-amber-100 text-amber-800"
                              : order.status === "paused"
                                ? "bg-blue-100 text-blue-800"
                                : "bg-stone-100 text-stone-800"
                        }`}
                      >
                        {order.status}
                      </span>
                    </td>
                    <td className="p-4 text-sm text-right">
                      <button
                        onClick={() => {
                          setSelectedOrder(order);
                          setShowModal(true);
                        }}
                        className="p-2 text-stone-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                        title="View Details"
                      >
                        <Eye className="h-5 w-5" />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="p-12 text-center text-stone-500">
                    No recurring orders found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Details Modal */}
      {showModal && selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/50 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl shadow-xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]"
          >
            <div className="p-6 border-b border-stone-100 flex justify-between items-center bg-stone-50/50">
              <h2 className="text-xl font-bold text-stone-900 flex items-center gap-2">
                <RefreshCw className="h-5 w-5 text-purple-600" />
                Recurring Order Details
              </h2>
              <button
                onClick={() => setShowModal(false)}
                className="text-stone-400 hover:text-stone-600 transition-colors"
              >
                <XCircle className="h-6 w-6" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <h3 className="text-sm font-bold text-stone-500 uppercase tracking-wider mb-2">
                    Buyer Info
                  </h3>
                  <div className="bg-stone-50 p-4 rounded-xl border border-stone-100">
                    <p className="font-bold text-stone-900">
                      {selectedOrder.buyerId?.businessName ||
                        selectedOrder.buyerId?.name}
                    </p>
                    <p className="text-sm text-stone-600">
                      {selectedOrder.buyerId?.email}
                    </p>
                    <p className="text-sm text-stone-600">
                      {selectedOrder.buyerId?.phone}
                    </p>
                  </div>
                </div>
                <div>
                  <h3 className="text-sm font-bold text-stone-500 uppercase tracking-wider mb-2">
                    Order Info
                  </h3>
                  <div className="bg-stone-50 p-4 rounded-xl border border-stone-100">
                    <p className="font-bold text-stone-900">
                      {selectedOrder.product}
                    </p>
                    <p className="text-sm text-stone-600">
                      {selectedOrder.quantity} kg per delivery
                    </p>
                    <p className="text-sm text-stone-600 capitalize">
                      Schedule: {selectedOrder.schedule}
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-sm font-bold text-stone-500 uppercase tracking-wider mb-2">
                  Schedule Details
                </h3>
                <div className="bg-stone-50 p-4 rounded-xl border border-stone-100 grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-xs text-stone-500 block">
                      Start Date
                    </span>
                    <span className="font-medium text-stone-900">
                      {new Date(
                        selectedOrder.startDate || selectedOrder.createdAt,
                      ).toLocaleDateString()}
                    </span>
                  </div>
                  <div>
                    <span className="text-xs text-stone-500 block">
                      Next Delivery
                    </span>
                    <span className="font-medium text-stone-900">
                      {new Date(
                        selectedOrder.nextDeliveryDate ||
                          selectedOrder.startDate ||
                          selectedOrder.createdAt,
                      ).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>

              {selectedOrder.specialInstructions && (
                <div>
                  <h3 className="text-sm font-bold text-stone-500 uppercase tracking-wider mb-2">
                    Special Instructions
                  </h3>
                  <div className="bg-amber-50 p-4 rounded-xl border border-amber-100 text-amber-800 text-sm">
                    {selectedOrder.specialInstructions}
                  </div>
                </div>
              )}
            </div>

            <div className="p-6 border-t border-stone-100 bg-stone-50/50 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <span className="text-sm text-stone-500">Current Status:</span>
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize
                  ${
                    selectedOrder.status === "active"
                      ? "bg-green-100 text-green-800"
                      : selectedOrder.status === "pending"
                        ? "bg-amber-100 text-amber-800"
                        : selectedOrder.status === "paused"
                          ? "bg-blue-100 text-blue-800"
                          : "bg-stone-100 text-stone-800"
                  }`}
                >
                  {selectedOrder.status}
                </span>
              </div>

              <div className="flex gap-3">
                {selectedOrder.status === "pending" && (
                  <>
                    <button
                      onClick={() =>
                        handleStatusUpdate(selectedOrder._id, "cancelled")
                      }
                      disabled={actionLoading}
                      className="px-4 py-2 border border-red-200 text-red-600 rounded-xl hover:bg-red-50 transition-colors font-medium text-sm"
                    >
                      Reject
                    </button>
                    <button
                      onClick={() =>
                        handleStatusUpdate(selectedOrder._id, "active")
                      }
                      disabled={actionLoading}
                      className="px-4 py-2 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors font-medium text-sm flex items-center gap-2"
                    >
                      <CheckCircle className="h-4 w-4" /> Approve & Activate
                    </button>
                  </>
                )}

                {selectedOrder.status === "active" && (
                  <button
                    onClick={() =>
                      handleStatusUpdate(selectedOrder._id, "paused")
                    }
                    disabled={actionLoading}
                    className="px-4 py-2 border border-amber-200 text-amber-700 rounded-xl hover:bg-amber-50 transition-colors font-medium text-sm"
                  >
                    Pause Order
                  </button>
                )}

                {selectedOrder.status === "paused" && (
                  <button
                    onClick={() =>
                      handleStatusUpdate(selectedOrder._id, "active")
                    }
                    disabled={actionLoading}
                    className="px-4 py-2 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors font-medium text-sm"
                  >
                    Resume Order
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default RecurringOrderManagement;
