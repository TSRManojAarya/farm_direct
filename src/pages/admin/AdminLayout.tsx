import React, { useState } from 'react';
import { Link, Outlet, useLocation, useNavigate, Routes, Route } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { 
  LayoutDashboard, 
  Package, 
  ClipboardList, 
  ShoppingCart, 
  Users, 
  Truck, 
  MessageSquare, 
  Bell, 
  Settings, 
  LogOut,
  Search,
  Menu,
  X,
  Leaf,
  BarChart3,
  RefreshCw
} from 'lucide-react';

// Import Admin Pages
import DashboardOverview from './DashboardOverview';
import ProductManagement from './ProductManagement';
import InventoryManagement from './InventoryManagement';
import OrderManagement from './OrderManagement';
import BulkOrderManagement from './BulkOrderManagement';
import UserManagement from './UserManagement';
import DeliveryManagement from './DeliveryManagement';
import Analytics from './Analytics';
import ReviewsFeedback from './ReviewsFeedback';
import NotificationsSystem from './NotificationsSystem';
import SettingsPage from './Settings';
import RecurringOrderManagement from './RecurringOrderManagement';

const AdminLayout = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  if (!user || user.role !== 'admin') {
    navigate('/login');
    return null;
  }

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const navItems = [
    { path: '/admin', icon: LayoutDashboard, label: 'Dashboard Overview' },
    { path: '/admin/products', icon: Package, label: 'Product Management' },
    { path: '/admin/inventory', icon: ClipboardList, label: 'Inventory Management' },
    { path: '/admin/orders', icon: ShoppingCart, label: 'Order Management' },
    { path: '/admin/bulk-orders', icon: ShoppingCart, label: 'Bulk Orders' },
    { path: '/admin/recurring-orders', icon: RefreshCw, label: 'Recurring Orders' },
    { path: '/admin/users', icon: Users, label: 'User Management' },
    { path: '/admin/deliveries', icon: Truck, label: 'Delivery Management' },
    // { path: '/admin/analytics', icon: BarChart3, label: 'Analytics' },
    { path: '/admin/reviews', icon: MessageSquare, label: 'Reviews & Feedback' },
    { path: '/admin/notifications', icon: Bell, label: 'Notifications' },
    { path: '/admin/settings', icon: Settings, label: 'Settings' },
  ];

  return (
    <div className="min-h-screen bg-stone-50 flex">
      {/* Mobile sidebar overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside 
        className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-green-900 text-white transform transition-transform duration-300 ease-in-out ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        } flex flex-col`}
      >
        <div className="p-6 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <Leaf className="h-8 w-8 text-green-400" />
            <span className="font-bold text-xl tracking-tight">FarmDirect</span>
          </Link>
          <button className="lg:hidden text-green-200 hover:text-white" onClick={() => setIsSidebarOpen(false)}>
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="px-6 py-4 border-b border-green-800">
          <p className="text-sm text-green-300 uppercase tracking-wider font-semibold">Admin Panel</p>
        </div>

        <nav className="flex-1 overflow-y-auto py-4 space-y-1 px-3">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-3 py-3 rounded-lg transition-colors ${
                  isActive 
                    ? 'bg-green-800 text-white font-medium' 
                    : 'text-green-100 hover:bg-green-800/50'
                }`}
                onClick={() => setIsSidebarOpen(false)}
              >
                <item.icon className={`h-5 w-5 ${isActive ? 'text-green-400' : 'text-green-300'}`} />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Topbar */}
        <header className="bg-white shadow-sm border-b border-stone-200 z-10">
          <div className="flex items-center justify-between px-4 sm:px-6 lg:px-8 h-16">
            <div className="flex items-center gap-4">
              <button 
                className="lg:hidden p-2 text-stone-500 hover:bg-stone-100 rounded-md"
                onClick={() => setIsSidebarOpen(true)}
              >
                <Menu className="h-6 w-6" />
              </button>
              
              <div className="hidden md:flex relative max-w-md w-full">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Search className="h-5 w-5 text-stone-400" />
                </div>
                <input
                  type="text"
                  placeholder="Search orders, products, users..."
                  className="block w-full pl-10 pr-3 py-2 border border-stone-300 rounded-lg leading-5 bg-stone-50 placeholder-stone-500 focus:outline-none focus:bg-white focus:ring-1 focus:ring-green-500 focus:border-green-500 sm:text-sm transition-colors"
                />
              </div>
            </div>

            <div className="flex items-center gap-4">
              <button className="p-2 text-stone-400 hover:text-stone-500 relative">
                <span className="absolute top-1 right-1 h-2 w-2 bg-red-500 rounded-full"></span>
                <Bell className="h-6 w-6" />
              </button>
              
              <div className="flex items-center gap-3 border-l border-stone-200 pl-4">
                <div className="hidden sm:block text-right">
                  <p className="text-sm font-medium text-stone-900">{user.name}</p>
                  <p className="text-xs text-stone-500">Owner / Admin</p>
                </div>
                <div className="h-9 w-9 rounded-full bg-green-100 flex items-center justify-center text-green-700 font-bold">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <button 
                  onClick={handleLogout}
                  className="ml-2 p-2 text-stone-400 hover:text-red-500 transition-colors"
                  title="Logout"
                >
                  <LogOut className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 bg-stone-50">
          <Routes>
            <Route path="/" element={<DashboardOverview />} />
            <Route path="/products" element={<ProductManagement />} />
            <Route path="/inventory" element={<InventoryManagement />} />
            <Route path="/orders" element={<OrderManagement />} />
            <Route path="/bulk-orders" element={<BulkOrderManagement />} />
            <Route path="/recurring-orders" element={<RecurringOrderManagement />} />
            <Route path="/users" element={<UserManagement />} />
            <Route path="/deliveries" element={<DeliveryManagement />} />
            {/* <Route path="/analytics" element={<Analytics />} /> */}
            <Route path="/reviews" element={<ReviewsFeedback />} />
            <Route path="/notifications" element={<NotificationsSystem />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Routes>
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
