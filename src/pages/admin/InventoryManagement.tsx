import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Package, AlertTriangle, TrendingUp, RefreshCw, Search, Filter } from 'lucide-react';

const InventoryManagement = () => {
  const { user } = useAuth();
  const [inventory, setInventory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState('all'); // all, low, out

  useEffect(() => {
    fetchInventory();
  }, [user]);

  const fetchInventory = async () => {
    try {
      const response = await fetch('/api/admin/products', {
        headers: { Authorization: `Bearer ${user?.token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setInventory(data);
      } else {
        console.error('Failed to fetch inventory');
      }
    } catch (error) {
      console.error('Error fetching inventory:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStockUpdate = async (id: string, newStock: number) => {
    try {
      const response = await fetch(`/api/admin/products/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user?.token}`
        },
        body: JSON.stringify({ stock: newStock })
      });
      
      if (response.ok) {
        fetchInventory();
      } else {
        // Optimistic update for preview
        setInventory(inventory.map(item => 
          item._id === id ? { ...item, stock: newStock } : item
        ));
      }
    } catch (error) {
      console.error('Error updating stock:', error);
      setInventory(inventory.map(item => 
        item._id === id ? { ...item, stock: newStock } : item
      ));
    }
  };

  const filteredInventory = inventory.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase());
    if (filter === 'low') return matchesSearch && item.stock > 0 && item.stock <= 20;
    if (filter === 'out') return matchesSearch && item.stock === 0;
    return matchesSearch;
  });

  const totalStock = inventory.reduce((sum, item) => sum + item.stock, 0);
  const lowStockItems = inventory.filter(item => item.stock > 0 && item.stock <= 20).length;
  const outOfStockItems = inventory.filter(item => item.stock === 0).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl font-bold text-stone-900">Inventory Management</h1>
        <button 
          onClick={fetchInventory}
          className="flex items-center gap-2 px-4 py-2 bg-white border border-stone-200 rounded-lg text-stone-600 hover:bg-stone-50 transition-colors shadow-sm"
        >
          <RefreshCw className="h-4 w-4" />
          Refresh
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-stone-100 flex items-center gap-4">
          <div className="p-3 bg-blue-100 text-blue-600 rounded-xl">
            <Package className="h-6 w-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-stone-500">Total Stock (kg)</p>
            <p className="text-2xl font-bold text-stone-900">{totalStock}</p>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-stone-100 flex items-center gap-4">
          <div className="p-3 bg-amber-100 text-amber-600 rounded-xl">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-stone-500">Low Stock Items</p>
            <p className="text-2xl font-bold text-stone-900">{lowStockItems}</p>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-stone-100 flex items-center gap-4">
          <div className="p-3 bg-red-100 text-red-600 rounded-xl">
            <TrendingUp className="h-6 w-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-stone-500">Out of Stock</p>
            <p className="text-2xl font-bold text-stone-900">{outOfStockItems}</p>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-stone-100 flex flex-col sm:flex-row gap-4 justify-between">
        <div className="relative flex-grow max-w-md">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-stone-400" />
          </div>
          <input
            type="text"
            placeholder="Search inventory..."
            className="block w-full pl-10 pr-3 py-2 border border-stone-300 rounded-lg leading-5 bg-stone-50 placeholder-stone-500 focus:outline-none focus:bg-white focus:ring-2 focus:ring-green-500 focus:border-green-500 sm:text-sm transition-colors"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <div className="flex items-center gap-2">
          <Filter className="h-5 w-5 text-stone-400" />
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="block w-full pl-3 pr-10 py-2 text-base border-stone-300 focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm rounded-lg bg-stone-50"
          >
            <option value="all">All Items</option>
            <option value="low">Low Stock (≤ 20)</option>
            <option value="out">Out of Stock</option>
          </select>
        </div>
      </div>

      {/* Inventory Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-stone-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-stone-200">
            <thead className="bg-stone-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-stone-500 uppercase tracking-wider">Product Name</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-stone-500 uppercase tracking-wider">Category</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-stone-500 uppercase tracking-wider">Current Stock (kg)</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-stone-500 uppercase tracking-wider">Status</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-stone-500 uppercase tracking-wider">Quick Update</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-stone-200">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center">
                    <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-green-700"></div>
                  </td>
                </tr>
              ) : filteredInventory.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-stone-500">No inventory items found matching criteria</td>
                </tr>
              ) : (
                filteredInventory.map((item) => (
                  <tr key={item._id} className="hover:bg-stone-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-stone-900">{item.name}</div>
                      {item.lastRestocked && (
                        <div className="text-xs text-stone-500">Last restocked: {new Date(item.lastRestocked).toLocaleDateString()}</div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-stone-100 text-stone-800 capitalize">
                        {item.category}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <span className={`text-sm font-bold ${
                          item.stock === 0 ? 'text-red-600' : 
                          item.stock <= 20 ? 'text-amber-600' : 'text-green-600'
                        }`}>
                          {item.stock}
                        </span>
                        {item.stock <= 20 && item.stock > 0 && (
                          <AlertTriangle className="h-4 w-4 text-amber-500 ml-2" />
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        item.stock > 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {item.stock > 0 ? 'In Stock' : 'Out of Stock'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center gap-2">
                        <button 
                          onClick={() => handleStockUpdate(item._id, Math.max(0, item.stock - 10))}
                          className="p-1 rounded bg-stone-100 text-stone-600 hover:bg-stone-200 transition-colors"
                          title="Decrease by 10"
                        >
                          -10
                        </button>
                        <input 
                          type="number" 
                          className="w-16 px-2 py-1 text-center border border-stone-300 rounded focus:ring-green-500 focus:border-green-500"
                          value={item.stock}
                          onChange={(e) => handleStockUpdate(item._id, Number(e.target.value))}
                        />
                        <button 
                          onClick={() => handleStockUpdate(item._id, item.stock + 10)}
                          className="p-1 rounded bg-stone-100 text-stone-600 hover:bg-stone-200 transition-colors"
                          title="Increase by 10"
                        >
                          +10
                        </button>
                        <button 
                          onClick={() => handleStockUpdate(item._id, item.stock + 50)}
                          className="p-1 rounded bg-green-100 text-green-700 hover:bg-green-200 transition-colors ml-2"
                          title="Restock +50"
                        >
                          Restock
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default InventoryManagement;
