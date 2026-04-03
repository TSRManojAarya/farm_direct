import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import {
  RefreshCw,
  Search,
  ArrowRight,
  DollarSign,
  MessageSquare,
  CheckCircle,
  XCircle,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { Link, useLocation } from "react-router-dom";

const PriceNegotiation = () => {
  const { user } = useAuth();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const initialProduct = searchParams.get("product") || "";

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [requestedPrice, setRequestedPrice] = useState("");
  const [message, setMessage] = useState("");
  const [submitLoading, setSubmitLoading] = useState(false);
  const [success, setSuccess] = useState(false);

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
          // Filter out delivered or rejected orders for negotiation
          const negotiableOrders = data.filter(
            (o: any) => o.status === "pending" || o.status === "approved",
          );
          setOrders(negotiableOrders);

          if (initialProduct) {
            const match = negotiableOrders.find(
              (o: any) => o.product === initialProduct,
            );
            if (match) setSelectedOrder(match);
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
  }, [user, initialProduct]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder) return;

    setSubmitLoading(true);
    try {
      const response = await fetch("/api/wholesale/price-request", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${user?.token}`,
        },
        body: JSON.stringify({
          orderId: selectedOrder._id,
          requestedPrice: Number(requestedPrice),
          message,
        }),
      });

      if (response.ok) {
        setSuccess(true);
        setTimeout(() => {
          setSuccess(false);
          setSelectedOrder(null);
          setRequestedPrice("");
          setMessage("");
        }, 3000);
      }
    } catch (error) {
      console.error("Error submitting price request:", error);
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleResponse = async (action: 'accept' | 'reject') => {
    if (!selectedOrder) return;
    setSubmitLoading(true);
    try {
      const response = await fetch(`/api/wholesale/negotiation/${selectedOrder._id}/respond`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user?.token}`
        },
        body: JSON.stringify({ action })
      });
      
      if (response.ok) {
        const data = await response.json();
        setSuccess(true);
        // Update local state
        setOrders(orders.map((o: any) => o._id === selectedOrder._id ? data.order : o));
        setSelectedOrder(data.order);
        setTimeout(() => setSuccess(false), 3000);
      }
    } catch (error) {
      console.error('Error responding to negotiation:', error);
    } finally {
      setSubmitLoading(false);
    }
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
        Loading negotiation data...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-stone-900">Price Negotiation</h1>
        <p className="text-stone-500 mt-1">
          Request custom pricing for your bulk orders.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Order Selection List */}
        <div className="lg:col-span-1 bg-white rounded-2xl shadow-sm border border-stone-100 overflow-hidden flex flex-col h-[600px]">
          <div className="p-4 border-b border-stone-100">
            <h2 className="font-bold text-stone-900 mb-4">Select Order</h2>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
              <input
                type="text"
                placeholder="Search orders..."
                className="w-full pl-9 pr-4 py-2 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all text-sm"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-2 space-y-2">
            {orders.length > 0 ? (
              orders.map((order: any) => (
                <button
                  key={order._id}
                  onClick={() => setSelectedOrder(order)}
                  className={`w-full text-left p-4 rounded-xl transition-all border ${
                    selectedOrder?._id === order._id
                      ? "bg-blue-50 border-blue-200 shadow-sm"
                      : "bg-white border-transparent hover:bg-stone-50 hover:border-stone-200"
                  }`}
                >
                  <div className="flex justify-between items-start mb-1">
                    <span className="font-medium text-stone-900 line-clamp-1">
                      {order.product}
                    </span>
                    <span className="text-xs font-mono text-stone-500 bg-stone-100 px-2 py-0.5 rounded-md">
                      #{order._id.substring(0, 6)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-stone-500">{order.quantity} kg</span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-xs font-medium capitalize
                      ${order.status === "pending" ? "bg-amber-100 text-amber-800" : "bg-blue-100 text-blue-800"}`}
                    >
                      {order.negotiationStatus === 'countered' ? 'Admin Countered' : order.status}
                    </span>
                  </div>
                </button>
              ))
            ) : (
              <div className="text-center py-8 px-4">
                <p className="text-stone-500 text-sm mb-4">
                  No eligible orders found for negotiation.
                </p>
                <Link
                  to="/wholesale/place-order"
                  className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                >
                  Place a new bulk order
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Negotiation Form */}
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-stone-100 overflow-hidden h-[600px] flex flex-col">
          {selectedOrder ? (
            <>
              <div className="p-6 border-b border-stone-100 bg-stone-50/50 flex justify-between items-center">
                <div>
                  <h2 className="text-lg font-bold text-stone-900">
                    Negotiate Price
                  </h2>
                  <p className="text-sm text-stone-500">
                    Order #{selectedOrder._id.substring(0, 8)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-stone-500">Current Price</p>
                  <p className="text-xl font-bold text-stone-900">
                    {selectedOrder.negotiatedPrice
                      ? formatCurrency(selectedOrder.negotiatedPrice)
                      : "Pending Quote"}
                  </p>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-6">
                {success ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="h-full flex flex-col items-center justify-center text-center space-y-4"
                  >
                    <div className="h-16 w-16 bg-green-100 rounded-full flex items-center justify-center">
                      <CheckCircle className="h-8 w-8 text-green-600" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-stone-900">
                        Request Submitted
                      </h3>
                      <p className="text-stone-500 mt-2 max-w-sm mx-auto">
                        Your price negotiation request has been sent to the
                        admin. You will be notified once they respond.
                      </p>
                    </div>
                  </motion.div>
                ) : (
                  <form
                    onSubmit={handleSubmit}
                    className="space-y-6 max-w-lg mx-auto"
                  >
                    <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 flex gap-3">
                      <RefreshCw className="h-5 w-5 text-blue-600 shrink-0 mt-0.5" />
                      <div>
                        <h4 className="font-medium text-blue-900 text-sm">
                          How negotiation works
                        </h4>
                        <p className="text-xs text-blue-700 mt-1">
                          Submit your requested price per kg. The admin will
                          review your request and either approve it, reject it,
                          or provide a counter-offer.
                        </p>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-stone-700 mb-1">
                          Requested Price (per kg)
                        </label>
                        <div className="relative">
                          <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-stone-400" />
                          <input
                            type="number"
                            required
                            min="1"
                            value={requestedPrice}
                            onChange={(e) => setRequestedPrice(e.target.value)}
                            placeholder="Enter your offer"
                            className="w-full pl-10 pr-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all text-lg font-medium"
                          />
                        </div>
                        <p className="text-xs text-stone-500 mt-2 text-right">
                          Total estimated:{" "}
                          <span className="font-bold text-stone-700">
                            {requestedPrice
                              ? formatCurrency(
                                  Number(requestedPrice) *
                                    selectedOrder.quantity,
                                )
                              : "₹0"}
                          </span>
                        </p>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-stone-700 mb-1">
                          Message to Admin (Optional)
                        </label>
                        <div className="relative">
                          <MessageSquare className="absolute left-3 top-3 h-5 w-5 text-stone-400" />
                          <textarea
                            rows={4}
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            placeholder="Explain why you're requesting this price (e.g., long-term partnership, market rates...)"
                            className="w-full pl-10 pr-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all resize-none"
                          />
                        </div>
                      </div>
                    </div>

                    {selectedOrder.negotiationStatus === 'countered' ? (
                      <div className="space-y-4">
                        <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl">
                          <p className="text-sm text-amber-900 font-medium">
                            Admin has proposed a special price of <span className="text-lg font-bold">{formatCurrency(selectedOrder.negotiatedPrice)}</span> per kg.
                          </p>
                          <p className="text-xs text-amber-700 mt-1">Total: {formatCurrency(selectedOrder.negotiatedPrice * selectedOrder.quantity)}</p>
                        </div>
                        <div className="flex gap-4">
                          <button
                            type="button"
                            onClick={() => handleResponse('reject')}
                            className="flex-1 py-3 bg-red-100 text-red-700 rounded-xl hover:bg-red-200 transition-colors font-medium"
                          >
                            Reject Offer
                          </button>
                          <button
                            type="button"
                            onClick={() => handleResponse('accept')}
                            className="flex-1 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors font-medium shadow-lg shadow-green-200"
                          >
                            Accept Price
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        type="submit"
                        disabled={submitLoading || !requestedPrice}
                        className="w-full py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors font-medium disabled:opacity-70 flex items-center justify-center gap-2"
                      >
                        {submitLoading ? "Submitting..." : "Submit Price Request"}
                        {!submitLoading && <ArrowRight className="h-4 w-4" />}
                      </button>
                    )}
                  </form>
                )}
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-stone-400 p-8 text-center">
              <RefreshCw className="h-16 w-16 mb-4 opacity-20" />
              <h3 className="text-lg font-medium text-stone-900 mb-2">
                No Order Selected
              </h3>
              <p className="text-sm max-w-xs">
                Select an order from the list on the left to start negotiating a
                custom price.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PriceNegotiation;
