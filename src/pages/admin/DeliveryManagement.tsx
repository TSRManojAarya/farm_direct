import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Search, MapPin, Truck, CheckCircle, Clock, User, FileText, AlertTriangle, Filter, XCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const DeliveryManagement = () => {
  const { user } = useAuth();
  const [deliveries, setDeliveries] = useState<any[]>([]);
  const [deliveryPartners, setDeliveryPartners] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedDelivery, setSelectedDelivery] = useState<any>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [assignPartnerId, setAssignPartnerId] = useState('');

  useEffect(() => {
    fetchDeliveries();
    fetchDeliveryPartners();
  }, [user]);

  const fetchDeliveries = async () => {
    try {
      const response = await fetch('/api/admin/deliveries', {
        headers: { Authorization: `Bearer ${user?.token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setDeliveries(data);
      }
      setLoading(false);
    } catch (error) {
      console.error('Error fetching deliveries:', error);
      setLoading(false);
    }
  };

  const fetchDeliveryPartners = async () => {
    try {
      const response = await fetch('/api/admin/users', {
        headers: { Authorization: `Bearer ${user?.token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setDeliveryPartners(data.filter((u: any) => u.role === 'delivery'));
      }
    } catch (error) {
      console.error('Error fetching delivery partners:', error);
    }
  };

  const handleAssignDelivery = async (deliveryId: string, orderId: string) => {
    if (!assignPartnerId) {
      alert('Please select a delivery partner.');
      return;
    }

    try {
      const response = await fetch(`/api/admin/assign-delivery`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user?.token}`
        },
        body: JSON.stringify({ orderId, deliveryPartnerId: assignPartnerId })
      });
      
      if (response.ok) {
        fetchDeliveries();
        setIsModalOpen(false);
      }
    } catch (error) {
      console.error('Error assigning delivery:', error);
    }
  };

  const openDeliveryDetails = (delivery: any) => {
    setSelectedDelivery(delivery);
    setAssignPartnerId(delivery.deliveryPartnerId?._id || '');
    setIsModalOpen(true);
  };

  const getStatusIcon = (status: string) => {
    // Normalizing status from DB (Assigned vs assigned)
    const s = (status || '').toLowerCase();
    switch (s) {
      case 'pending': return <Clock className="h-5 w-5 text-amber-500" />;
      case 'assigned': return <User className="h-5 w-5 text-blue-500" />;
      case 'picked from warehouse': return <Truck className="h-5 w-5 text-indigo-500" />;
      case 'out for delivery': return <Truck className="h-5 w-5 text-blue-400" />;
      case 'delivered': return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'delivery failed': return <XCircle className="h-5 w-5 text-red-500" />;
      default: return <Clock className="h-5 w-5 text-stone-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    const s = (status || '').toLowerCase();
    switch (s) {
      case 'pending': return 'bg-amber-100 text-amber-800';
      case 'assigned': return 'bg-blue-100 text-blue-800';
      case 'picked from warehouse': return 'bg-indigo-100 text-indigo-800';
      case 'out for delivery': return 'bg-blue-50 text-blue-700';
      case 'delivered': return 'bg-green-100 text-green-800';
      case 'delivery failed': return 'bg-red-100 text-red-800';
      default: return 'bg-stone-100 text-stone-800';
    }
  };

  const filteredDeliveries = deliveries.filter(delivery => {
    const deliveryId = delivery._id || '';
    const orderId = delivery.orderId?._id || '';
    const partnerName = delivery.deliveryPartnerId?.name || '';
    
    const matchesSearch = 
      deliveryId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      orderId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      partnerName.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (statusFilter === 'all') return matchesSearch;
    return matchesSearch && (delivery.status || '').toLowerCase() === statusFilter.toLowerCase();
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl font-bold text-stone-900">Delivery Management</h1>
      </div>

      {/* Search and Filter */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-stone-100 flex flex-col sm:flex-row gap-4 justify-between">
        <div className="relative flex-grow max-w-md">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-stone-400" />
          </div>
          <input
            type="text"
            placeholder="Search by Delivery ID, Order ID, or Partner..."
            className="block w-full pl-10 pr-3 py-2 border border-stone-300 rounded-lg leading-5 bg-stone-50 placeholder-stone-500 focus:outline-none focus:bg-white focus:ring-2 focus:ring-green-500 focus:border-green-500 sm:text-sm transition-colors"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <div className="flex items-center gap-2">
          <Filter className="h-5 w-5 text-stone-400" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="block w-full pl-3 pr-10 py-2 text-base border-stone-300 focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm rounded-lg bg-stone-50"
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending Assignment</option>
            <option value="assigned">Assigned</option>
            <option value="picked_up">Picked Up</option>
            <option value="delivered">Delivered</option>
          </select>
        </div>
      </div>

      {/* Deliveries Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-stone-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-stone-200">
            <thead className="bg-stone-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-stone-500 uppercase tracking-wider">Delivery ID / Order ID</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-stone-500 uppercase tracking-wider">Destination</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-stone-500 uppercase tracking-wider">Partner</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-stone-500 uppercase tracking-wider">Status</th>
                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-stone-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-stone-200">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center">
                    <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-green-700"></div>
                  </td>
                </tr>
              ) : filteredDeliveries.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-stone-500">No deliveries found matching criteria</td>
                </tr>
              ) : (
                filteredDeliveries.map((delivery) => (
                  <tr key={delivery._id} className="hover:bg-stone-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap text-wrap max-w-xs">
                      <div className="text-sm font-bold text-stone-900">{delivery._id}</div>
                      <div className="text-xs text-stone-500">Order: {delivery.orderId?._id || 'N/A'}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-wrap max-w-xs">
                      <div className="text-sm text-stone-900 flex items-start gap-1">
                        <MapPin className="h-4 w-4 text-stone-400 shrink-0 mt-0.5" />
                        <span>{delivery.orderId?.deliveryAddress || 'No address provided'}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-wrap max-w-xs">
                      {delivery.deliveryPartnerId ? (
                        <div>
                          <div className="text-sm font-medium text-stone-900">{delivery.deliveryPartnerId.name}</div>
                          <div className="text-xs text-stone-500">{delivery.deliveryPartnerId.phone}</div>
                        </div>
                      ) : (
                        <span className="text-sm text-amber-600 font-medium flex items-center gap-1">
                          <AlertTriangle className="h-4 w-4" /> Unassigned
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        {getStatusIcon(delivery.status)}
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full capitalize ${getStatusColor(delivery.status)}`}>
                          {(delivery.status || 'unknown').replace('_', ' ')}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button 
                        onClick={() => openDeliveryDetails(delivery)}
                        className="text-blue-600 hover:text-blue-900 flex items-center justify-end gap-1 transition-colors"
                      >
                        <FileText className="h-4 w-4" />
                        Manage
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Delivery Details Modal */}
      <AnimatePresence>
        {isModalOpen && selectedDelivery && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            >
              <div className="px-6 py-4 border-b border-stone-200 flex justify-between items-center sticky top-0 bg-white z-10">
                <h2 className="text-xl font-bold text-stone-900 flex items-center gap-2">
                  Delivery Details
                  <span className="text-sm font-normal text-stone-500">#{selectedDelivery._id}</span>
                </h2>
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="text-stone-400 hover:text-stone-500 p-1 rounded-full hover:bg-stone-100 transition-colors"
                >
                  <XCircle className="h-6 w-6" />
                </button>
              </div>
              
              <div className="p-6 space-y-6">
                {/* Status Banner */}
                <div className={`p-4 rounded-xl border flex items-center gap-3 ${
                  (selectedDelivery.status || '').toLowerCase() === 'delivered' ? 'bg-green-50 border-green-200 text-green-800' :
                  (selectedDelivery.status || '').toLowerCase() === 'pending' ? 'bg-amber-50 border-amber-200 text-amber-800' :
                  'bg-blue-50 border-blue-200 text-blue-800'
                }`}>
                  {getStatusIcon(selectedDelivery.status)}
                  <div>
                    <p className="font-bold capitalize">Status: {(selectedDelivery.status || 'unknown').replace('_', ' ')}</p>
                    <p className="text-sm opacity-80">
                      {selectedDelivery.status === 'pending' ? 'This delivery needs to be assigned to a partner.' :
                       selectedDelivery.status === 'delivered' ? `Delivered on ${new Date(selectedDelivery.deliveryTime || selectedDelivery.updatedAt).toLocaleString()}` :
                       `Assigned to ${selectedDelivery.deliveryPartnerId?.name || 'Partner'}.`}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Destination Info */}
                  <div>
                    <h3 className="text-sm font-bold text-stone-900 uppercase tracking-wider mb-3 border-b border-stone-200 pb-2">Destination</h3>
                    <div className="space-y-2 text-sm">
                      <p><span className="font-medium text-stone-500 w-24 inline-block">Order ID:</span> <span className="font-bold text-stone-900">{selectedDelivery.orderId?._id || 'N/A'}</span></p>
                      <p><span className="font-medium text-stone-500 w-24 inline-block">Address:</span></p>
                      <p className="text-stone-700 pl-24 -mt-2">
                        {selectedDelivery.orderId?.deliveryAddress || 'No address provided'}
                      </p>
                    </div>
                  </div>

                  {/* Assignment Section */}
                  <div className="bg-stone-50 p-4 rounded-xl border border-stone-200">
                    <h3 className="text-sm font-bold text-stone-900 uppercase tracking-wider mb-3 border-b border-stone-200 pb-2">Partner Assignment</h3>
                    {(selectedDelivery.status || '').toLowerCase() === 'delivered' ? (
                      <div className="space-y-2 text-sm">
                        <p><span className="font-medium text-stone-500 w-24 inline-block">Delivered By:</span> {selectedDelivery.deliveryPartnerId?.name || 'Unknown'}</p>
                        <p><span className="font-medium text-stone-500 w-24 inline-block">Phone:</span> {selectedDelivery.deliveryPartnerId?.phone || 'N/A'}</p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm font-medium text-stone-700 mb-1">Select Delivery Partner</label>
                          <select
                            value={assignPartnerId}
                            onChange={(e) => setAssignPartnerId(e.target.value)}
                            className="block w-full pl-3 pr-10 py-2 text-base border-stone-300 focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm rounded-lg bg-white shadow-sm"
                          >
                            <option value="">-- Select Partner --</option>
                            {deliveryPartners.map(partner => (
                              <option key={partner._id} value={partner._id}>
                                {partner.name} ({partner.phone})
                              </option>
                            ))}
                          </select>
                        </div>
                        <button
                          onClick={() => handleAssignDelivery(selectedDelivery._id, selectedDelivery.orderId?._id)}
                          disabled={!assignPartnerId || assignPartnerId === selectedDelivery.deliveryPartnerId?._id}
                          className="w-full px-4 py-2 bg-green-700 text-white rounded-lg font-medium hover:bg-green-800 transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                        >
                          <Truck className="h-4 w-4" />
                          {selectedDelivery.deliveryPartnerId ? 'Reassign Partner' : 'Assign Partner'}
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Delivery Proof Photo */}
                {selectedDelivery.deliveryProof?.url && (
                  <div className="bg-stone-50 p-4 rounded-xl border border-stone-200">
                    <h3 className="text-sm font-bold text-stone-900 uppercase tracking-wider mb-3 border-b border-stone-200 pb-2">Delivery Proof Photo</h3>
                    <div className="space-y-4">
                      <div className="rounded-xl overflow-hidden border border-stone-200 bg-black">
                        <img 
                          src={selectedDelivery.deliveryProof.url} 
                          alt="Delivery Proof" 
                          className="w-full h-auto max-h-96 object-contain cursor-pointer"
                          onClick={() => window.open(selectedDelivery.deliveryProof.url, '_blank')}
                        />
                      </div>
                      {selectedDelivery.deliveryProof.notes && (
                        <div className="bg-white p-3 rounded-lg border border-stone-100 text-sm italic text-stone-600">
                          "{selectedDelivery.deliveryProof.notes}"
                        </div>
                      )}
                      <p className="text-[10px] text-stone-400 text-right italic">
                        Uploaded on: {new Date(selectedDelivery.deliveryProof.uploadedAt).toLocaleString()}
                      </p>
                    </div>
                  </div>
                )}
              </div>
              
              <div className="px-6 py-4 border-t border-stone-200 flex justify-end bg-stone-50 rounded-b-2xl">
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-white border border-stone-300 text-stone-700 rounded-lg font-medium hover:bg-stone-50 transition-colors shadow-sm"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default DeliveryManagement;
