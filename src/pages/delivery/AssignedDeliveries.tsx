import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Package, MapPin, Phone, Navigation, CheckCircle, Upload, X, AlertCircle, Camera } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLocation } from 'react-router-dom';

const AssignedDeliveries = () => {
  const { user } = useAuth();
  const location = useLocation();
  const [deliveries, setDeliveries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDelivery, setSelectedDelivery] = useState<any>(null);
  const [statusUpdating, setStatusUpdating] = useState(false);
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [proofNotes, setProofNotes] = useState('');

  useEffect(() => {
    const fetchDeliveries = async () => {
      try {
        const response = await fetch('/api/delivery-partner/assigned-orders', {
          headers: {
            Authorization: `Bearer ${user?.token}`
          }
        });
        const data = await response.json();
        if (response.ok) {
          setDeliveries(data);
          
          // Check if URL has an ID to auto-open
          const params = new URLSearchParams(location.search);
          const id = params.get('id');
          if (id) {
            const delivery = data.find((d: any) => d._id === id);
            if (delivery) setSelectedDelivery(delivery);
          }
        }
      } catch (error) {
        console.error('Error fetching assigned deliveries:', error);
      } finally {
        setLoading(false);
      }
    };

    if (user?.token) {
      fetchDeliveries();
    }
  }, [user, location.search]);

  const handleStatusUpdate = async (newStatus: string) => {
    if (!selectedDelivery) return;
    setStatusUpdating(true);
    
    try {
      let currentProofUrl = null;

      // If status is Delivered, we need proof
      if (newStatus === 'Delivered') {
        if (!proofFile) {
          alert('Please provide a delivery photo before marking as delivered.');
          setStatusUpdating(false);
          return;
        }

        // 1. Upload the photo first
        const formData = new FormData();
        formData.append('photo', proofFile);
        
        const uploadResponse = await fetch('/api/delivery-partner/upload-proof', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${user?.token}`
          },
          body: formData
        });

        if (!uploadResponse.ok) {
          const error = await uploadResponse.json();
          alert(error.message || 'Failed to upload proof photo');
          setStatusUpdating(false);
          return;
        }

        const uploadData = await uploadResponse.json();
        currentProofUrl = uploadData.imageUrl;
      }

      // 2. Update the status with the proof URL
      const response = await fetch('/api/delivery-partner/status-update', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user?.token}`
        },
        body: JSON.stringify({
          deliveryId: selectedDelivery._id,
          status: newStatus,
          proofUrl: currentProofUrl,
          notes: proofNotes
        })
      });

      if (response.ok) {
        // Remove from list if delivered or failed, otherwise update status
        if (newStatus === 'Delivered' || newStatus === 'Cancelled') {
          setDeliveries(deliveries.filter((d: any) => d._id !== selectedDelivery._id));
          setSelectedDelivery(null);
        } else {
          const updated = deliveries.map((d: any) => 
            d._id === selectedDelivery._id ? { ...d, status: newStatus } : d
          );
          setDeliveries(updated);
          setSelectedDelivery({ ...selectedDelivery, status: newStatus });
        }
        
        // Reset proof form
        setProofFile(null);
        setProofNotes('');
      } else {
        const error = await response.json();
        alert(error.message || 'Failed to update delivery status');
      }
    } catch (error) {
      console.error('Error updating status:', error);
      alert('An unexpected error occurred. Please try again.');
    } finally {
      setStatusUpdating(false);
    }
  };

  const openMaps = (address: string, city: string) => {
    const query = encodeURIComponent(`${address}, ${city}`);
    window.open(`https://www.google.com/maps/search/?api=1&query=${query}`, '_blank');
  };

  const callCustomer = (phone: string) => {
    window.open(`tel:${phone}`);
  };

  if (loading) {
    return <div className="flex items-center justify-center h-full">Loading assigned deliveries...</div>;
  }

  return (
    <div className="space-y-6 relative">
      <div>
        <h1 className="text-2xl font-bold text-stone-900">Assigned Deliveries</h1>
        <p className="text-stone-500 mt-1">Manage your active delivery tasks.</p>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {deliveries.length > 0 ? (
          deliveries.map((delivery: any) => (
            <motion.div
              key={delivery._id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white p-5 rounded-2xl shadow-sm border border-stone-100"
            >
              <div className="flex justify-between items-start mb-4">
                <div>
                  <span className="text-xs font-mono text-stone-500 block mb-1">#{delivery._id ? delivery._id.substring(0, 8) : 'N/A'}</span>
                  <h3 className="text-lg font-bold text-stone-900">{delivery.orderId?.userId?.name || 'Unknown Customer'}</h3>
                </div>
                <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium
                  ${delivery.status === 'Out for delivery' ? 'bg-blue-100 text-blue-800' : 
                    delivery.status === 'Picked from warehouse' ? 'bg-indigo-100 text-indigo-800' :
                    delivery.status === 'Delivered' ? 'bg-green-100 text-green-800' :
                    'bg-amber-100 text-amber-800'}`}>
                  {delivery.status}
                </span>
              </div>

              <div className="space-y-3 mb-5">
                <div className="flex items-start gap-3 text-sm text-stone-600">
                  <MapPin className="h-5 w-5 text-stone-400 shrink-0 mt-0.5" />
                  <span>{delivery.orderId?.deliveryAddress}</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-stone-600">
                  <Package className="h-5 w-5 text-stone-400 shrink-0" />
                  <span>{delivery.orderId?.products?.reduce((acc: number, item: any) => acc + item.quantity, 0)} items to deliver</span>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setSelectedDelivery(delivery)}
                  className="flex-1 py-2.5 bg-stone-900 text-white rounded-xl font-medium text-sm hover:bg-stone-800 transition-colors"
                >
                  View Details
                </button>
                <button
                  onClick={() => openMaps(delivery.orderId?.deliveryAddress, '')}
                  className="p-2.5 bg-stone-100 text-stone-600 rounded-xl hover:bg-stone-200 transition-colors"
                  title="Open in Maps"
                >
                  <Navigation className="h-5 w-5" />
                </button>
              </div>
            </motion.div>
          ))
        ) : (
          <div className="bg-white p-8 rounded-2xl shadow-sm border border-stone-100 text-center">
            <div className="w-16 h-16 bg-stone-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="h-8 w-8 text-stone-300" />
            </div>
            <h3 className="text-lg font-bold text-stone-900 mb-2">No active deliveries</h3>
            <p className="text-stone-500">You don't have any assigned deliveries right now.</p>
          </div>
        )}
      </div>

      {/* Delivery Details Modal */}
      <AnimatePresence>
        {selectedDelivery && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-stone-900/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, y: '100%' }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="bg-white w-full max-w-lg rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
            >
              <div className="p-5 border-b border-stone-100 flex justify-between items-center sticky top-0 bg-white z-10">
                <div>
                  <h2 className="text-xl font-bold text-stone-900">Delivery Details</h2>
                  <p className="text-xs font-mono text-stone-500">#{selectedDelivery._id || 'N/A'}</p>
                </div>
                <button 
                  onClick={() => setSelectedDelivery(null)}
                  className="p-2 text-stone-400 hover:bg-stone-100 rounded-full transition-colors"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>

              <div className="p-5 overflow-y-auto flex-1 space-y-6">
                {/* Customer Info */}
                <div className="bg-stone-50 p-4 rounded-2xl border border-stone-100">
                  <h3 className="text-xs font-bold text-stone-500 uppercase tracking-wider mb-3">Customer</h3>
                  <p className="font-bold text-stone-900 text-lg">{selectedDelivery.orderId?.userId?.name || 'Unknown Customer'}</p>
                  
                  <div className="mt-4 space-y-3">
                    <div className="flex items-start gap-3">
                      <MapPin className="h-5 w-5 text-stone-400 shrink-0 mt-0.5" />
                      <p className="text-sm text-stone-700">
                        {selectedDelivery.orderId?.deliveryAddress}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <Phone className="h-5 w-5 text-stone-400 shrink-0" />
                      <p className="text-sm text-stone-700">{selectedDelivery.orderId?.userId?.phone || 'No phone provided'}</p>
                    </div>
                  </div>

                  <div className="mt-4 flex gap-2">
                    <button 
                      onClick={() => callCustomer(selectedDelivery.orderId?.userId?.phone)}
                      className="flex-1 py-2 bg-white border border-stone-200 text-stone-700 rounded-xl text-sm font-medium flex items-center justify-center gap-2 hover:bg-stone-50"
                    >
                      <Phone className="h-4 w-4" /> Call
                    </button>
                    <button 
                      onClick={() => openMaps(selectedDelivery.orderId?.deliveryAddress, '')}
                      className="flex-1 py-2 bg-white border border-stone-200 text-stone-700 rounded-xl text-sm font-medium flex items-center justify-center gap-2 hover:bg-stone-50"
                    >
                      <Navigation className="h-4 w-4" /> Navigate
                    </button>
                  </div>
                </div>

                {/* Instructions */}
                {selectedDelivery.orderId?.deliveryInstructions && (
                  <div className="bg-amber-50 p-4 rounded-2xl border border-amber-100">
                    <h3 className="text-xs font-bold text-amber-800 uppercase tracking-wider mb-2 flex items-center gap-1">
                      <AlertCircle className="h-4 w-4" /> Instructions
                    </h3>
                    <p className="text-sm text-amber-900">{selectedDelivery.orderId?.deliveryInstructions}</p>
                  </div>
                )}

                {/* Order Items */}
                <div>
                  <h3 className="text-xs font-bold text-stone-500 uppercase tracking-wider mb-3">Order Items</h3>
                  <div className="border border-stone-100 rounded-2xl overflow-hidden">
                    {selectedDelivery.orderId?.products?.map((item: any, idx: number) => (
                      <div key={idx} className="p-3 border-b border-stone-100 last:border-0 flex justify-between items-center bg-white">
                        <span className="text-sm font-medium text-stone-900">{item.productId?.name}</span>
                        <span className="text-sm text-stone-500">Qty: {item.quantity}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Delivery Proof Section (Only show if Out for delivery) */}
                {selectedDelivery.status === 'Out for delivery' && (
                  <div className="bg-stone-50 p-4 rounded-2xl border border-stone-100">
                    <h3 className="text-xs font-bold text-stone-500 uppercase tracking-wider mb-3 flex justify-between items-center">
                      Delivery Proof
                      <span className="text-[10px] text-red-500">* Required</span>
                    </h3>
                    <div className="space-y-3">
                      {!proofFile ? (
                        <button 
                          onClick={() => document.getElementById('proof-photo-input')?.click()}
                          className="w-full py-3 border-2 border-dashed border-stone-300 rounded-xl text-stone-400 flex flex-col items-center justify-center gap-2 hover:bg-stone-100 transition-colors"
                        >
                          <Camera className="h-6 w-6" />
                          <span className="text-xs font-medium">Click to Take/Upload Photo</span>
                        </button>
                      ) : (
                        <div className="relative rounded-xl overflow-hidden border border-stone-200 bg-black min-h-32 flex items-center justify-center">
                          <img 
                            src={URL.createObjectURL(proofFile)} 
                            alt="Delivery Proof" 
                            className="max-h-48 object-contain"
                          />
                          <button 
                            onClick={() => setProofFile(null)}
                            className="absolute top-2 right-2 p-1 bg-red-600 text-white rounded-full shadow-lg"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      )}
                      
                      <input 
                        id="proof-photo-input"
                        type="file" 
                        accept="image/*"
                        capture="environment"
                        onChange={(e) => setProofFile(e.target.files?.[0] || null)}
                        className="hidden"
                      />

                      <input 
                        type="text" 
                        placeholder="Add delivery notes (optional)..." 
                        value={proofNotes}
                        onChange={(e) => setProofNotes(e.target.value)}
                        className="w-full px-3 py-2 border border-stone-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="p-5 border-t border-stone-100 bg-white sticky bottom-0">
                {selectedDelivery.status === 'Assigned' ? (
                  <button
                    onClick={() => handleStatusUpdate('Picked from warehouse')}
                    disabled={statusUpdating}
                    className="w-full py-3.5 bg-indigo-600 text-white rounded-xl font-bold text-base hover:bg-indigo-700 transition-colors disabled:opacity-70 flex items-center justify-center gap-2"
                  >
                    {statusUpdating ? 'Updating...' : 'Pick from Warehouse'}
                  </button>
                ) : selectedDelivery.status === 'Picked from warehouse' ? (
                  <button
                    onClick={() => handleStatusUpdate('Out for delivery')}
                    disabled={statusUpdating}
                    className="w-full py-3.5 bg-blue-600 text-white rounded-xl font-bold text-base hover:bg-blue-700 transition-colors disabled:opacity-70 flex items-center justify-center gap-2"
                  >
                    {statusUpdating ? 'Updating...' : 'Mark as Out for Delivery'}
                  </button>
                ) : selectedDelivery.status === 'Out for delivery' ? (
                  <div className="flex gap-3">
                    <button
                      onClick={() => handleStatusUpdate('Delivery failed')}
                      disabled={statusUpdating}
                      className="w-1/3 py-3.5 bg-red-50 text-red-600 rounded-xl font-bold text-sm hover:bg-red-100 transition-colors disabled:opacity-70"
                    >
                      Failed
                    </button>
                    <button
                      onClick={() => handleStatusUpdate('Delivered')}
                      disabled={statusUpdating}
                      className="w-2/3 py-3.5 bg-green-600 text-white rounded-xl font-bold text-base hover:bg-green-700 transition-colors disabled:opacity-70 flex items-center justify-center gap-2"
                    >
                      <CheckCircle className="h-5 w-5" />
                      {statusUpdating ? 'Updating...' : 'Confirm Delivery'}
                    </button>
                  </div>
                ) : null}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AssignedDeliveries;
