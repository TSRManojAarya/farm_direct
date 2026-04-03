import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import {
  RefreshCw,
  Plus,
  Calendar,
  Package,
  AlertCircle,
  CheckCircle,
  XCircle,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const RecurringOrders = () => {
  const { user } = useAuth();
  const [recurringOrders, setRecurringOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    product: "",
    quantity: "",
    schedule: "weekly",
    startDate: "",
    specialInstructions: "",
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [ordersRes, productsRes] = await Promise.all([
          fetch("/api/wholesale/recurring-orders", {
            headers: { Authorization: `Bearer ${user?.token}` },
          }),
          fetch("/api/wholesale/products", {
            headers: { Authorization: `Bearer ${user?.token}` },
          }),
        ]);

        if (ordersRes.ok) setRecurringOrders(await ordersRes.json());
        if (productsRes.ok) setProducts(await productsRes.json());
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };

    if (user?.token) {
      fetchData();
    }
  }, [user]);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >,
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitLoading(true);
    setError("");

    if (parseInt(formData.quantity) < 50) {
      setError("Minimum quantity for recurring orders is 50 kg.");
      setSubmitLoading(false);
      return;
    }

    try {
      const response = await fetch("/api/wholesale/recurring-order", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${user?.token}`,
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (response.ok) {
        setRecurringOrders([data, ...recurringOrders]);
        setShowModal(false);
        setFormData({
          product: "",
          quantity: "",
          schedule: "weekly",
          startDate: "",
          specialInstructions: "",
        });
      } else {
        setError(data.message || "Failed to set up recurring order");
      }
    } catch (error) {
      setError("An error occurred. Please try again.");
    } finally {
      setSubmitLoading(false);
    }
  };

  const toggleStatus = async (id: string, currentStatus: string) => {
    const newStatus = currentStatus === "active" ? "paused" : "active";
    
    try {
      const response = await fetch(`/api/wholesale/recurring-orders/${id}/status`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${user?.token}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (response.ok) {
        setRecurringOrders(
          recurringOrders.map((ro: any) =>
            ro._id === id ? { ...ro, status: newStatus } : ro,
          ),
        );
      } else {
        const data = await response.json();
        setError(data.message || "Failed to update status");
      }
    } catch (error) {
      setError("An error occurred. Please try again.");
    }
  };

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
            Automate your regular bulk deliveries.
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-xl text-sm font-medium transition-colors flex items-center gap-2"
        >
          <Plus className="h-4 w-4" />
          New Setup
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-stone-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-stone-50 text-stone-500 text-xs uppercase tracking-wider">
                <th className="p-4 font-medium">Product</th>
                <th className="p-4 font-medium">Quantity</th>
                <th className="p-4 font-medium">Schedule</th>
                <th className="p-4 font-medium">Next Delivery</th>
                <th className="p-4 font-medium">Status</th>
                <th className="p-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {recurringOrders.length > 0 ? (
                recurringOrders.map((order: any) => (
                  <tr
                    key={order._id}
                    className="hover:bg-stone-50 transition-colors"
                  >
                    <td className="p-4 text-sm font-bold text-stone-900 flex items-center gap-2">
                      <Package className="h-4 w-4 text-stone-400" />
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
                            : order.status === "paused"
                              ? "bg-amber-100 text-amber-800"
                              : "bg-stone-100 text-stone-800"
                        }`}
                      >
                        {order.status}
                      </span>
                    </td>
                    <td className="p-4 text-sm text-right">
                      <button
                        onClick={() => toggleStatus(order._id, order.status)}
                        className={`text-xs font-medium px-3 py-1.5 rounded-lg transition-colors border ${
                          order.status === "active"
                            ? "text-amber-700 border-amber-200 hover:bg-amber-50"
                            : "text-green-700 border-green-200 hover:bg-green-50"
                        }`}
                      >
                        {order.status === "active" ? "Pause" : "Resume"}
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="p-12 text-center">
                    <RefreshCw className="h-12 w-12 text-stone-300 mx-auto mb-3" />
                    <h3 className="text-lg font-medium text-stone-900">
                      No recurring orders
                    </h3>
                    <p className="text-stone-500 mb-4">
                      Set up automated deliveries for your regular needs.
                    </p>
                    <button
                      onClick={() => setShowModal(true)}
                      className="text-purple-600 hover:text-purple-700 font-medium text-sm"
                    >
                      Create your first setup
                    </button>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/50 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]"
          >
            <div className="p-6 border-b border-stone-100 flex justify-between items-center bg-stone-50/50">
              <h2 className="text-xl font-bold text-stone-900 flex items-center gap-2">
                <RefreshCw className="h-5 w-5 text-purple-600" />
                Setup Recurring Order
              </h2>
              <button
                onClick={() => setShowModal(false)}
                className="text-stone-400 hover:text-stone-600 transition-colors"
              >
                <XCircle className="h-6 w-6" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto">
              <form
                id="recurring-form"
                onSubmit={handleSubmit}
                className="space-y-5"
              >
                {error && (
                  <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-md flex items-center gap-3">
                    <AlertCircle className="h-5 w-5 text-red-500" />
                    <p className="text-sm text-red-700">{error}</p>
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-1">
                    Product
                  </label>
                  <select
                    name="product"
                    required
                    value={formData.product}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:bg-white transition-all"
                  >
                    <option value="">Select a product</option>
                    {products.map((p: any) => (
                      <option key={p._id} value={p.name}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-stone-700 mb-1">
                      Quantity (kg/delivery)
                    </label>
                    <input
                      type="number"
                      name="quantity"
                      required
                      min="50"
                      value={formData.quantity}
                      onChange={handleChange}
                      placeholder="Min 50"
                      className="w-full px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:bg-white transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-stone-700 mb-1">
                      Schedule
                    </label>
                    <select
                      name="schedule"
                      required
                      value={formData.schedule}
                      onChange={handleChange}
                      className="w-full px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:bg-white transition-all"
                    >
                      <option value="daily">Daily</option>
                      <option value="weekly">Weekly</option>
                      <option value="bi-weekly">Bi-Weekly</option>
                      <option value="monthly">Monthly</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-1">
                    Start Date
                  </label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-stone-400" />
                    <input
                      type="date"
                      name="startDate"
                      required
                      value={formData.startDate}
                      onChange={handleChange}
                      min={new Date().toISOString().split("T")[0]}
                      className="w-full pl-10 pr-4 py-2.5 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:bg-white transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-1">
                    Special Instructions
                  </label>
                  <textarea
                    name="specialInstructions"
                    rows={2}
                    value={formData.specialInstructions}
                    onChange={handleChange}
                    placeholder="Any specific requirements..."
                    className="w-full px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:bg-white transition-all resize-none"
                  />
                </div>
              </form>
            </div>

            <div className="p-6 border-t border-stone-100 bg-stone-50/50 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="px-6 py-2.5 border border-stone-200 text-stone-600 rounded-xl hover:bg-stone-50 transition-colors font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                form="recurring-form"
                disabled={submitLoading}
                className="px-6 py-2.5 bg-purple-600 text-white rounded-xl hover:bg-purple-700 transition-colors font-medium disabled:opacity-70"
              >
                {submitLoading ? "Saving..." : "Save Setup"}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default RecurringOrders;
