import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import {
  ShoppingCart,
  Calendar,
  MapPin,
  FileText,
  CheckCircle,
  AlertCircle,
} from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const BulkOrderPlacement = () => {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const searchParams = new URLSearchParams(location.search);
  const initialProduct = searchParams.get("product") || "";

  const [formData, setFormData] = useState({
    product: initialProduct,
    quantity: "",
    requiredDeliveryDate: "",
    location: "",
    contact: user?.phone || "",
    businessName: user?.businessName || user?.name || "",
    specialInstructions: "",
  });

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch("/api/wholesale/products", {
          headers: {
            Authorization: `Bearer ${user?.token}`,
          },
        });
        const data = await response.json();
        if (response.ok) {
          setProducts(data);
        }
      } catch (error) {
        console.error("Error fetching products:", error);
      }
    };

    if (user?.token) {
      fetchProducts();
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
    setLoading(true);
    setError("");

    // Validation
    if (parseInt(formData.quantity) < 50) {
      setError("Minimum order quantity is 50 kg.");
      setLoading(false);
      return;
    }

    try {
      const response = await fetch("/api/wholesale/bulk-order", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${user?.token}`,
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (response.ok) {
        setSuccess(true);
        setTimeout(() => {
          navigate("/wholesale/tracking");
        }, 2000);
      } else {
        setError(data.message || "Failed to place order");
      }
    } catch (error: any) {
      setError("An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="flex flex-col items-center justify-center h-full bg-white rounded-2xl shadow-sm border border-stone-100 p-12">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 200, damping: 20 }}
          className="h-24 w-24 bg-green-100 rounded-full flex items-center justify-center mb-6"
        >
          <CheckCircle className="h-12 w-12 text-green-600" />
        </motion.div>
        <h2 className="text-2xl font-bold text-stone-900 mb-2">
          Order Placed Successfully!
        </h2>
        <p className="text-stone-500 text-center max-w-md">
          Your bulk order request has been submitted. Our team will review it
          and get back to you shortly.
        </p>
        <p className="text-sm text-stone-400 mt-4">
          Redirecting to tracking...
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-stone-900">Place Bulk Order</h1>
        <p className="text-stone-500 mt-1">
          Request large quantities of fresh produce for your business.
        </p>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-2xl shadow-sm border border-stone-100 overflow-hidden"
      >
        <div className="p-6 border-b border-stone-100 bg-stone-50/50">
          <div className="flex items-center gap-3 text-stone-800">
            <ShoppingCart className="h-5 w-5 text-green-600" />
            <h2 className="text-lg font-bold">Order Details</h2>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {error && (
            <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-md flex items-center gap-3">
              <AlertCircle className="h-5 w-5 text-red-500" />
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1">
                Product
              </label>
              <select
                name="product"
                required
                value={formData.product}
                onChange={handleChange}
                className="w-full px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:bg-white transition-all"
              >
                <option value="">Select a product</option>
                {products.map((p: any) => (
                  <option key={p._id} value={p.name}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1">
                Quantity (kg)
              </label>
              <div className="relative">
                <input
                  type="number"
                  name="quantity"
                  required
                  min="50"
                  value={formData.quantity}
                  onChange={handleChange}
                  placeholder="Min. 50 kg"
                  className="w-full px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:bg-white transition-all"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-stone-400 text-sm">
                  kg
                </span>
              </div>
              <p className="text-xs text-stone-500 mt-1">
                Minimum order quantity is 50 kg
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1">
                Preferred Delivery Date
              </label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-stone-400" />
                <input
                  type="date"
                  name="requiredDeliveryDate"
                  required
                  value={formData.requiredDeliveryDate}
                  onChange={handleChange}
                  min={new Date().toISOString().split("T")[0]}
                  className="w-full pl-10 pr-4 py-2.5 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:bg-white transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1">
                Contact Number
              </label>
              <input
                type="tel"
                name="contact"
                required
                value={formData.contact}
                onChange={handleChange}
                placeholder="+91 98765 43210"
                className="w-full px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:bg-white transition-all"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-stone-700 mb-1">
                Delivery Location
              </label>
              <div className="relative">
                <MapPin className="absolute left-3 top-3 h-5 w-5 text-stone-400" />
                <textarea
                  name="location"
                  required
                  rows={2}
                  value={formData.location}
                  onChange={handleChange}
                  placeholder="Full delivery address"
                  className="w-full pl-10 pr-4 py-2.5 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:bg-white transition-all resize-none"
                />
              </div>
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-stone-700 mb-1">
                Special Instructions (Optional)
              </label>
              <div className="relative">
                <FileText className="absolute left-3 top-3 h-5 w-5 text-stone-400" />
                <textarea
                  name="specialInstructions"
                  rows={3}
                  value={formData.specialInstructions}
                  onChange={handleChange}
                  placeholder="Any specific requirements for packaging, delivery time, etc."
                  className="w-full pl-10 pr-4 py-2.5 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:bg-white transition-all resize-none"
                />
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-stone-100 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => navigate("/wholesale/catalog")}
              className="px-6 py-2.5 border border-stone-200 text-stone-600 rounded-xl hover:bg-stone-50 transition-colors font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2.5 bg-green-700 text-white rounded-xl hover:bg-green-800 transition-colors font-medium disabled:opacity-70 flex items-center gap-2"
            >
              {loading ? "Submitting..." : "Submit Order Request"}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

export default BulkOrderPlacement;
