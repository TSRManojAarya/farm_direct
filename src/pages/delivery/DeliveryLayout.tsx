import React, { useState } from 'react';
import { Routes, Route, Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LayoutDashboard, 
  Package, 
  History, 
  User, 
  LogOut,
  Bell,
  Menu,
  X,
  Truck
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

import DashboardOverview from './DashboardOverview';
import AssignedDeliveries from './AssignedDeliveries';
import DeliveryHistory from './DeliveryHistory';
import DeliveryProfile from './DeliveryProfile';

const DeliveryLayout = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const navItems = [
    { path: '/delivery', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/delivery/assigned', icon: Package, label: 'Assigned Deliveries' },
    { path: '/delivery/history', icon: History, label: 'Delivery History' },
    { path: '/delivery/profile', icon: User, label: 'My Profile' },
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-stone-50 flex">
      {/* Mobile sidebar overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <AnimatePresence mode="wait">
        <motion.aside
          initial={{ x: -280 }}
          animate={{ x: isSidebarOpen ? 0 : (window.innerWidth >= 1024 ? 0 : -280) }}
          transition={{ duration: 0.3 }}
          className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-stone-900 text-stone-300 flex flex-col h-screen overflow-hidden ${
            isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
          }`}
        >
          <div className="p-6 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 bg-green-500 rounded-lg flex items-center justify-center shrink-0">
                <Truck className="h-5 w-5 text-stone-900" />
              </div>
              <span className="text-xl font-bold text-white tracking-tight whitespace-nowrap">FarmDirect</span>
            </div>
            <button className="lg:hidden text-stone-400 hover:text-white" onClick={() => setIsSidebarOpen(false)}>
              <X className="h-6 w-6" />
            </button>
          </div>

          <div className="px-6 py-2 border-b border-stone-800">
            <p className="text-xs text-stone-500 uppercase tracking-wider font-bold">Delivery Partner</p>
          </div>

          <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path || 
                             (item.path !== '/delivery' && location.pathname.startsWith(item.path));
              
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setIsSidebarOpen(false)}
                  className={`flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200 ${
                    isActive 
                      ? 'bg-green-600/10 text-green-400 font-medium' 
                      : 'hover:bg-stone-800 hover:text-white'
                  }`}
                >
                  <Icon className={`h-5 w-5 ${isActive ? 'text-green-400' : 'text-stone-400'}`} />
                  <span className="whitespace-nowrap">{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="p-4 border-t border-stone-800">
            <button
              onClick={handleLogout}
              className="flex items-center gap-3 px-3 py-3 w-full rounded-xl text-stone-400 hover:bg-stone-800 hover:text-white transition-all duration-200"
            >
              <LogOut className="h-5 w-5" />
              <span>Logout</span>
            </button>
          </div>
        </motion.aside>
      </AnimatePresence>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden h-screen">
        {/* Top Bar */}
        <header className="bg-white border-b border-stone-200 h-16 flex items-center justify-between px-4 sm:px-6 sticky top-0 z-10 shrink-0">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="lg:hidden p-2 -ml-2 text-stone-500 hover:bg-stone-100 rounded-lg transition-colors"
            >
              <Menu className="h-6 w-6" />
            </button>
            <h1 className="text-lg font-bold text-stone-900 hidden sm:block">
              {navItems.find(item => location.pathname === item.path || (item.path !== '/delivery' && location.pathname.startsWith(item.path)))?.label || 'Dashboard'}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <button className="p-2 text-stone-400 hover:text-stone-600 hover:bg-stone-100 rounded-full transition-colors relative">
              <Bell className="h-5 w-5" />
              <span className="absolute top-1.5 right-1.5 h-2 w-2 bg-red-500 rounded-full border-2 border-white"></span>
            </button>
            
            <div className="h-8 w-px bg-stone-200 mx-1"></div>
            
            <Link to="/delivery/profile" className="flex items-center gap-3 hover:bg-stone-50 p-1.5 rounded-xl transition-colors">
              <div className="hidden sm:block text-right">
                <p className="font-bold text-stone-900 leading-none text-sm">{user?.name}</p>
                <p className="text-stone-500 text-xs mt-1">Delivery Partner</p>
              </div>
              <div className="h-8 w-8 bg-green-100 text-green-700 rounded-full flex items-center justify-center font-bold text-sm">
                {user?.name?.charAt(0).toUpperCase() || 'D'}
              </div>
            </Link>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 bg-stone-50">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="h-full max-w-5xl mx-auto"
          >
            <Routes>
              <Route path="/" element={<DashboardOverview />} />
              <Route path="/assigned" element={<AssignedDeliveries />} />
              <Route path="/history" element={<DeliveryHistory />} />
              <Route path="/profile" element={<DeliveryProfile />} />
            </Routes>
          </motion.div>
        </main>
      </div>
    </div>
  );
};

export default DeliveryLayout;
