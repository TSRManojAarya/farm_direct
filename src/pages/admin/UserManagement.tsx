import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Search, Filter, User, Shield, Phone, MapPin, Mail, CheckCircle, XCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const UserManagement = () => {
  const { user } = useAuth();
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    password: '',
    role: 'customer',
    phone: '',
    address: '',
    businessName: '',
    businessType: '',
    gstNumber: ''
  });
  const [addLoading, setAddLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchUsers();
  }, [user]);

  const fetchUsers = async () => {
    try {
      const response = await fetch('/api/admin/users', {
        headers: { Authorization: `Bearer ${user?.token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setUsers(data);
      } else {
        // Mock data
        setUsers([
          { 
            _id: 'USR-001', 
            name: 'Mohan Admin', 
            email: 'mohan@farmdirect.com', 
            role: 'admin', 
            phone: '9876543210', 
            address: 'Farm House, Village, MH',
            createdAt: new Date(Date.now() - 31536000000).toISOString(),
            status: 'active'
          },
          { 
            _id: 'USR-002', 
            name: 'Rahul Sharma', 
            email: 'rahul@example.com', 
            role: 'customer', 
            phone: '9123456780', 
            address: '123 Main St, Mumbai, MH',
            createdAt: new Date(Date.now() - 8640000000).toISOString(),
            status: 'active'
          },
          { 
            _id: 'USR-003', 
            name: 'Taj Hotels Procurement', 
            email: 'procurement@taj.com', 
            role: 'wholesale', 
            phone: '9988776655', 
            address: 'Taj Palace, Colaba, Mumbai, MH',
            createdAt: new Date(Date.now() - 17280000000).toISOString(),
            status: 'active'
          },
          { 
            _id: 'USR-004', 
            name: 'Ravi Delivery', 
            email: 'ravi@farmdirect.com', 
            role: 'delivery', 
            phone: '8877665544', 
            address: 'Andheri East, Mumbai, MH',
            createdAt: new Date(Date.now() - 4320000000).toISOString(),
            status: 'inactive'
          }
        ]);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddLoading(true);
    setError('');
    
    try {
      const response = await fetch('/api/admin/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user?.token}`
        },
        body: JSON.stringify(newUser)
      });
      
      if (response.ok) {
        const data = await response.json();
        setUsers([data, ...users]);
        setIsAddModalOpen(false);
        setNewUser({
          name: '', email: '', password: '', role: 'customer',
          phone: '', address: '', businessName: '', businessType: '', gstNumber: ''
        });
      } else {
        const data = await response.json();
        setError(data.message || 'Failed to add user');
      }
    } catch (err) {
      console.error('Error adding user:', err);
      setError('An error occurred. Please try again.');
    } finally {
      setAddLoading(false);
    }
  };

  const handleStatusToggle = async (id: string, currentStatus: string) => {
    const newStatus = currentStatus === 'active' ? 'inactive' : 'active';
    try {
      // In a real app, you'd have an endpoint like /api/admin/users/:id/status
      // For now, we'll just optimistically update the UI
      setUsers(users.map(u => u._id === id ? { ...u, status: newStatus } : u));
      if (selectedUser && selectedUser._id === id) {
        setSelectedUser({ ...selectedUser, status: newStatus });
      }
    } catch (error) {
      console.error('Error updating user status:', error);
    }
  };

  const openUserDetails = (user: any) => {
    setSelectedUser(user);
    setIsModalOpen(true);
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'admin': return 'bg-purple-100 text-purple-800';
      case 'wholesale': return 'bg-blue-100 text-blue-800';
      case 'delivery': return 'bg-amber-100 text-amber-800';
      case 'customer': return 'bg-green-100 text-green-800';
      default: return 'bg-stone-100 text-stone-800';
    }
  };

  const filteredUsers = users.filter(user => {
    const matchesSearch = 
      user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (user.phone && user.phone.includes(searchTerm));
    
    if (roleFilter === 'all') return matchesSearch;
    return matchesSearch && user.role === roleFilter;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl font-bold text-stone-900">User Management</h1>
        <button 
          onClick={() => setIsAddModalOpen(true)}
          className="px-4 py-2 bg-green-700 text-white rounded-xl hover:bg-green-800 transition-colors shadow-sm font-medium flex items-center gap-2"
        >
          <User className="h-5 w-5" />
          Add New User
        </button>
      </div>

      {/* Search and Filter */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-stone-100 flex flex-col sm:flex-row gap-4 justify-between">
        <div className="relative flex-grow max-w-md">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-stone-400" />
          </div>
          <input
            type="text"
            placeholder="Search by Name, Email, or Phone..."
            className="block w-full pl-10 pr-3 py-2 border border-stone-300 rounded-lg leading-5 bg-stone-50 placeholder-stone-500 focus:outline-none focus:bg-white focus:ring-2 focus:ring-green-500 focus:border-green-500 sm:text-sm transition-colors"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <div className="flex items-center gap-2">
          <Filter className="h-5 w-5 text-stone-400" />
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="block w-full pl-3 pr-10 py-2 text-base border-stone-300 focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm rounded-lg bg-stone-50"
          >
            <option value="all">All Roles</option>
            <option value="customer">Customer</option>
            <option value="wholesale">Wholesale</option>
            <option value="delivery">Delivery</option>
            <option value="admin">Admin</option>
          </select>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-stone-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-stone-200">
            <thead className="bg-stone-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-stone-500 uppercase tracking-wider">User</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-stone-500 uppercase tracking-wider">Contact</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-stone-500 uppercase tracking-wider">Role</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-stone-500 uppercase tracking-wider">Joined</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-stone-500 uppercase tracking-wider">Status</th>
                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-stone-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-stone-200">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center">
                    <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-green-700"></div>
                  </td>
                </tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-stone-500">No users found matching criteria</td>
                </tr>
              ) : (
                filteredUsers.map((user) => (
                  <tr key={user._id} className="hover:bg-stone-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10 bg-stone-100 rounded-full flex items-center justify-center text-stone-500 font-bold">
                          {user.name.charAt(0).toUpperCase()}
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-stone-900">{user.name}</div>
                          <div className="text-xs text-stone-500">ID: {user._id.substring(0, 8)}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-stone-900 flex items-center gap-1"><Mail className="h-3 w-3 text-stone-400" /> {user.email}</div>
                      <div className="text-xs text-stone-500 flex items-center gap-1 mt-1"><Phone className="h-3 w-3 text-stone-400" /> {user.phone || 'N/A'}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full capitalize ${getRoleColor(user.role)}`}>
                        {user.role}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-stone-500">
                      {new Date(user.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full capitalize ${
                        user.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {user.status || 'active'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button 
                        onClick={() => openUserDetails(user)}
                        className="text-blue-600 hover:text-blue-900 flex items-center justify-end gap-1 transition-colors"
                      >
                        <User className="h-4 w-4" />
                        View Profile
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* User Details Modal */}
      <AnimatePresence>
        {isModalOpen && selectedUser && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            >
              <div className="px-6 py-4 border-b border-stone-200 flex justify-between items-center sticky top-0 bg-white z-10">
                <h2 className="text-xl font-bold text-stone-900 flex items-center gap-2">
                  User Profile
                  <span className={`px-2 py-0.5 text-xs font-semibold rounded-full capitalize ${getRoleColor(selectedUser.role)}`}>
                    {selectedUser.role}
                  </span>
                </h2>
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="text-stone-400 hover:text-stone-500 p-1 rounded-full hover:bg-stone-100 transition-colors"
                >
                  <XCircle className="h-6 w-6" />
                </button>
              </div>
              
              <div className="p-6 space-y-6">
                {/* Header Info */}
                <div className="flex items-center gap-6">
                  <div className="h-24 w-24 bg-stone-100 rounded-full flex items-center justify-center text-stone-400 text-4xl font-bold shadow-inner">
                    {selectedUser.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-stone-900">{selectedUser.name}</h3>
                    <p className="text-stone-500 flex items-center gap-2 mt-1">
                      <Shield className="h-4 w-4" />
                      ID: {selectedUser._id}
                    </p>
                    <p className="text-stone-500 flex items-center gap-2 mt-1">
                      <CheckCircle className={`h-4 w-4 ${selectedUser.status === 'active' ? 'text-green-500' : 'text-red-500'}`} />
                      Status: <span className="capitalize font-medium">{selectedUser.status || 'active'}</span>
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Contact Info */}
                  <div className="bg-stone-50 p-4 rounded-xl border border-stone-200">
                    <h3 className="text-sm font-bold text-stone-900 uppercase tracking-wider mb-3 border-b border-stone-200 pb-2">Contact Details</h3>
                    <div className="space-y-3 text-sm">
                      <div className="flex items-start gap-3">
                        <Mail className="h-5 w-5 text-stone-400 mt-0.5" />
                        <div>
                          <p className="font-medium text-stone-900">Email Address</p>
                          <p className="text-stone-600">{selectedUser.email}</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <Phone className="h-5 w-5 text-stone-400 mt-0.5" />
                        <div>
                          <p className="font-medium text-stone-900">Phone Number</p>
                          <p className="text-stone-600">{selectedUser.phone || 'Not provided'}</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <MapPin className="h-5 w-5 text-stone-400 mt-0.5" />
                        <div>
                          <p className="font-medium text-stone-900">Primary Address</p>
                          <p className="text-stone-600">{selectedUser.address || 'Not provided'}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Account Info */}
                  <div className="bg-stone-50 p-4 rounded-xl border border-stone-200">
                    <h3 className="text-sm font-bold text-stone-900 uppercase tracking-wider mb-3 border-b border-stone-200 pb-2">Account Information</h3>
                    <div className="space-y-3 text-sm">
                      <div>
                        <p className="font-medium text-stone-900">Account Created</p>
                        <p className="text-stone-600">{new Date(selectedUser.createdAt).toLocaleString()}</p>
                      </div>
                      <div>
                        <p className="font-medium text-stone-900">Account Type</p>
                        <p className="text-stone-600 capitalize">{selectedUser.role}</p>
                      </div>
                      {/* Placeholder for future stats */}
                      {selectedUser.role === 'customer' && (
                        <div>
                          <p className="font-medium text-stone-900">Total Orders</p>
                          <p className="text-stone-600">12 (Mock Data)</p>
                        </div>
                      )}
                      {selectedUser.role === 'wholesale' && (
                        <div>
                          <p className="font-medium text-stone-900">Total Bulk Requests</p>
                          <p className="text-stone-600">5 (Mock Data)</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                
              </div>
              
              <div className="px-6 py-4 border-t border-stone-200 flex justify-between items-center bg-stone-50 rounded-b-2xl">
                <button
                  onClick={() => handleStatusToggle(selectedUser._id, selectedUser.status || 'active')}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors shadow-sm ${
                    selectedUser.status === 'active' 
                      ? 'bg-red-100 text-red-700 hover:bg-red-200' 
                      : 'bg-green-100 text-green-700 hover:bg-green-200'
                  }`}
                >
                  {selectedUser.status === 'active' ? 'Deactivate Account' : 'Activate Account'}
                </button>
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

      {/* Add User Modal */}
      <AnimatePresence>
        {isAddModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            >
              <div className="px-8 py-6 border-b border-stone-100 flex justify-between items-center sticky top-0 bg-white z-10">
                <h2 className="text-2xl font-bold text-stone-900">Add New User</h2>
                <button 
                  onClick={() => setIsAddModalOpen(false)}
                  className="text-stone-400 hover:text-stone-600 p-2 rounded-full hover:bg-stone-50 transition-all"
                >
                  <XCircle className="h-6 w-6" />
                </button>
              </div>
              
              <form onSubmit={handleAddUser} className="p-8 space-y-6">
                {error && (
                  <div className="p-4 bg-red-50 text-red-700 rounded-xl border border-red-100 text-sm flex items-center gap-2">
                    <XCircle className="h-5 w-5" />
                    {error}
                  </div>
                )}
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-stone-700">Full Name</label>
                    <input
                      required
                      type="text"
                      className="w-full px-4 py-2 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:bg-white transition-all outline-none"
                      placeholder="John Doe"
                      value={newUser.name}
                      onChange={e => setNewUser({...newUser, name: e.target.value})}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-stone-700">Email Address</label>
                    <input
                      required
                      type="email"
                      className="w-full px-4 py-2 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:bg-white transition-all outline-none"
                      placeholder="john@example.com"
                      value={newUser.email}
                      onChange={e => setNewUser({...newUser, email: e.target.value})}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-stone-700">Password</label>
                    <input
                      required
                      type="password"
                      className="w-full px-4 py-2 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:bg-white transition-all outline-none"
                      placeholder="••••••••"
                      value={newUser.password}
                      onChange={e => setNewUser({...newUser, password: e.target.value})}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-stone-700">Role</label>
                    <select
                      className="w-full px-4 py-2 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:bg-white transition-all outline-none"
                      value={newUser.role}
                      onChange={e => setNewUser({...newUser, role: e.target.value})}
                    >
                      <option value="customer">Customer</option>
                      <option value="wholesale">Wholesale Buyer</option>
                      <option value="delivery">Delivery Partner</option>
                      <option value="admin">Administrator</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-stone-700">Phone Number</label>
                    <input
                      type="tel"
                      className="w-full px-4 py-2 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:bg-white transition-all outline-none"
                      placeholder="9876543210"
                      value={newUser.phone}
                      onChange={e => setNewUser({...newUser, phone: e.target.value})}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-stone-700">Address</label>
                  <textarea
                    rows={2}
                    className="w-full px-4 py-2 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:bg-white transition-all outline-none resize-none"
                    placeholder="Enter full address..."
                    value={newUser.address}
                    onChange={e => setNewUser({...newUser, address: e.target.value})}
                  />
                </div>

                {newUser.role === 'wholesale' && (
                  <motion.div 
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="space-y-4 pt-4 border-t border-stone-100"
                  >
                    <h3 className="text-sm font-bold text-stone-400 uppercase tracking-widest">Wholesale Details</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-stone-600">Business Name</label>
                        <input
                          type="text"
                          className="w-full px-4 py-2 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-green-500 transition-all outline-none"
                          value={newUser.businessName}
                          onChange={e => setNewUser({...newUser, businessName: e.target.value})}
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-stone-600">GST Number</label>
                        <input
                          type="text"
                          className="w-full px-4 py-2 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-green-500 transition-all outline-none"
                          value={newUser.gstNumber}
                          onChange={e => setNewUser({...newUser, gstNumber: e.target.value})}
                        />
                      </div>
                    </div>
                  </motion.div>
                )}

                <div className="pt-6 flex gap-4">
                  <button
                    type="button"
                    onClick={() => setIsAddModalOpen(false)}
                    className="flex-1 px-6 py-3 bg-stone-100 text-stone-700 rounded-2xl font-bold hover:bg-stone-200 transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={addLoading}
                    className="flex-1 px-6 py-3 bg-green-700 text-white rounded-2xl font-bold hover:bg-green-800 transition-all shadow-lg shadow-green-200 flex items-center justify-center gap-2"
                  >
                    {addLoading ? (
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    ) : (
                      'Create Account'
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default UserManagement;
