import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import {
  Search,
  MapPin,
  Truck,
  CheckCircle,
  Clock,
  Package,
  AlertCircle,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { Link } from "react-router-dom";

const OrderTracking = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<any>(null);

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
          // Filter out delivered or rejected orders for tracking
          const activeOrders = data.filter(
            (o: any) => o.status !== "delivered" && o.status !== "rejected",
          );
          setOrders(activeOrders);
          if (activeOrders.length > 0) {
            setSelectedOrder(activeOrders[0]);
          }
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

  const filteredOrders = orders.filter(
    (order: any) =>
      order._id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.product.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const getStatusSteps = (status: string) => {
    const steps = [
      { id: "pending", label: "Order Placed", icon: Clock },
      { id: "approved", label: "Order Confirmed", icon: CheckCircle },
      { id: "processing", label: "Processing", icon: Package },
      { id: "shipped", label: "Out for Delivery", icon: Truck },
      { id: "delivered", label: "Delivered", icon: MapPin },
    ];

    const currentIndex = steps.findIndex((s) => s.id === status);

    return steps.map((step, index) => ({
      ...step,
      completed: index <= currentIndex,
      current: index === currentIndex,
    }));
  };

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
        Loading tracking data...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-stone-900">Order Tracking</h1>
        <p className="text-stone-500 mt-1">
          Track the status of your active bulk orders.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Order List */}
        <div className="lg:col-span-1 bg-white rounded-2xl shadow-sm border border-stone-100 overflow-hidden flex flex-col h-[700px]">
          <div className="p-4 border-b border-stone-100">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
              <input
                type="text"
                placeholder="Search by ID or Product..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:bg-white transition-all text-sm"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-2 space-y-2">
            {filteredOrders.length > 0 ? (
              filteredOrders.map((order: any) => (
                <button
                  key={order._id}
                  onClick={() => setSelectedOrder(order)}
                  className={`w-full text-left p-4 rounded-xl transition-all border ${
                    selectedOrder?._id === order._id
                      ? "bg-green-50 border-green-200 shadow-sm"
                      : "bg-white border-transparent hover:bg-stone-50 hover:border-stone-200"
                  }`}
                >
                  <div className="flex justify-between items-start mb-1">
                    <span className="font-bold text-stone-900 line-clamp-1">
                      {order.product}
                    </span>
                    <span className="text-xs font-mono text-stone-500 bg-stone-100 px-2 py-0.5 rounded-md">
                      #{order._id.substring(0, 6)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-sm mt-2">
                    <span className="text-stone-500">{order.quantity} kg</span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-xs font-medium capitalize
                      ${
                        order.status === "pending"
                          ? "bg-amber-100 text-amber-800"
                          : order.status === "shipped"
                            ? "bg-blue-100 text-blue-800"
                            : "bg-green-100 text-green-800"
                      }`}
                    >
                      {order.status}
                    </span>
                  </div>
                  <div className="text-xs text-stone-400 mt-2">
                    Req. Delivery:{" "}
                    {order.requiredDeliveryDate 
                      ? new Date(order.requiredDeliveryDate).toLocaleDateString()
                      : "Not set"}
                  </div>
                </button>
              ))
            ) : (
              <div className="text-center py-8 px-4">
                <p className="text-stone-500 text-sm mb-4">
                  No active orders found.
                </p>
                <Link
                  to="/wholesale/place-order"
                  className="text-green-600 hover:text-green-700 text-sm font-medium"
                >
                  Place a new bulk order
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Tracking Details */}
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-stone-100 overflow-hidden h-[700px] flex flex-col">
          {selectedOrder ? (
            <>
              <div className="p-6 border-b border-stone-100 bg-stone-50/50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h2 className="text-xl font-bold text-stone-900">
                    Order #{selectedOrder._id.substring(0, 8)}
                  </h2>
                  <p className="text-sm text-stone-500 mt-1">
                    Placed on{" "}
                    {selectedOrder.createdAt 
                      ? new Date(selectedOrder.createdAt).toLocaleDateString()
                      : "Unknown Date"}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-stone-500">Total Amount</p>
                  <p className="text-2xl font-bold text-green-700">
                    {selectedOrder.negotiationStatus === 'countered' 
                      ? "Admin Countered" 
                      : selectedOrder.negotiatedPrice
                        ? formatCurrency(selectedOrder.negotiatedPrice * selectedOrder.quantity)
                        : "Pending Quote"}
                  </p>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-6 md:p-10">
                {/* Progress Tracker */}
                <div className="mb-12 relative">
                  <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-stone-200 md:left-1/2 md:-ml-px md:w-full md:h-0.5 md:top-6 md:bottom-auto"></div>
                  <div className="space-y-8 md:space-y-0 md:flex md:justify-between relative z-10">
                    {getStatusSteps(selectedOrder.status).map((step, index) => {
                      const Icon = step.icon;
                      return (
                        <div
                          key={step.id}
                          className="flex md:flex-col items-center gap-4 md:gap-2 relative"
                        >
                          <div
                            className={`h-12 w-12 rounded-full flex items-center justify-center border-4 border-white shadow-sm transition-colors duration-300
                            ${step.completed ? "bg-green-600 text-white" : "bg-stone-100 text-stone-400"}
                            ${step.current ? "ring-4 ring-green-100" : ""}
                          `}
                          >
                            <Icon className="h-5 w-5" />
                          </div>
                          <div className="md:text-center">
                            <h4
                              className={`font-medium ${step.completed ? "text-stone-900" : "text-stone-400"}`}
                            >
                              {step.label}
                            </h4>
                            {step.current && (
                              <p className="text-xs text-green-600 font-medium mt-1">
                                Current Status
                              </p>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Order Details Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-stone-50 rounded-xl p-5 border border-stone-100">
                    <h3 className="font-bold text-stone-900 mb-4 flex items-center gap-2">
                      <Package className="h-4 w-4 text-stone-500" /> Product
                      Details
                    </h3>
                    <div className="space-y-3 text-sm">
                      <div className="flex justify-between">
                        <span className="text-stone-500">Product</span>
                        <span className="font-medium text-stone-900">
                          {selectedOrder.product}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-stone-500">Quantity</span>
                        <span className="font-medium text-stone-900">
                          {selectedOrder.quantity} kg
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-stone-500">Price per kg</span>
                        <span className="font-medium text-stone-900">
                          {selectedOrder.negotiatedPrice
                            ? formatCurrency(selectedOrder.negotiatedPrice)
                            : "TBD"}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-stone-50 rounded-xl p-5 border border-stone-100">
                    <h3 className="font-bold text-stone-900 mb-4 flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-stone-500" /> Delivery
                      Info
                    </h3>
                    <div className="space-y-3 text-sm">
                      <div className="flex justify-between">
                        <span className="text-stone-500">Req. Date</span>
                        <span className="font-medium text-stone-900">
                          {selectedOrder.requiredDeliveryDate
                            ? new Date(
                                selectedOrder.requiredDeliveryDate,
                              ).toLocaleDateString()
                            : "Not set"}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-stone-500">Contact</span>
                        <span className="font-medium text-stone-900">
                          {typeof selectedOrder.contact === 'object' 
                            ? `${selectedOrder.contact.name} (${selectedOrder.contact.phone})`
                            : selectedOrder.contact || "Not provided"}
                        </span>
                      </div>
                      <div>
                        <span className="text-stone-500 block mb-1">
                          Address
                        </span>
                        <span className="font-medium text-stone-900 block bg-white p-2 rounded border border-stone-200">
                          {selectedOrder.location}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {selectedOrder.specialInstructions && (
                  <div className="mt-6 bg-amber-50 rounded-xl p-5 border border-amber-100">
                    <h3 className="font-bold text-amber-900 mb-2 flex items-center gap-2 text-sm">
                      <AlertCircle className="h-4 w-4" /> Special Instructions
                    </h3>
                    <p className="text-sm text-amber-800">
                      {selectedOrder.specialInstructions}
                    </p>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-stone-400 p-8 text-center">
              <Truck className="h-16 w-16 mb-4 opacity-20" />
              <h3 className="text-lg font-medium text-stone-900 mb-2">
                No Order Selected
              </h3>
              <p className="text-sm max-w-xs">
                Select an active order from the list to view its tracking
                details.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default OrderTracking;
