import React, { useState } from "react";
import {
  Routes,
  Route,
  Link,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  RefreshCw,
  History,
  User,
  Bell,
  Search,
  LogOut,
  Menu,
  X,
  Leaf,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

import DashboardOverview from "./DashboardOverview";
import BulkProductCatalog from "./BulkProductCatalog";
import BulkOrderPlacement from "./BulkOrderPlacement";
import PriceNegotiation from "./PriceNegotiation";
import OrderTracking from "./OrderTracking";
import RecurringOrders from "./RecurringOrders";
import OrderHistory from "./OrderHistory";
import WholesaleProfile from "./WholesaleProfile";

const WholesaleLayout = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const navItems = [
    { name: "Dashboard", path: "/wholesale", icon: LayoutDashboard },
    { name: "Bulk Catalog", path: "/wholesale/catalog", icon: Package },
    { name: "Place Order", path: "/wholesale/place-order", icon: ShoppingCart },
    {
      name: "Price Negotiation",
      path: "/wholesale/negotiation",
      icon: RefreshCw,
    },
    { name: "Order Tracking", path: "/wholesale/tracking", icon: Package },
    { name: "Recurring Orders", path: "/wholesale/recurring", icon: RefreshCw },
    { name: "Order History", path: "/wholesale/history", icon: History },
    { name: "Profile", path: "/wholesale/profile", icon: User },
  ];

  return (
    <div className="min-h-screen bg-stone-50 flex">
      {/* Sidebar */}
      <AnimatePresence mode="wait">
        {isSidebarOpen && (
          <motion.aside
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 256, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            className="bg-stone-900 text-stone-300 flex flex-col h-screen sticky top-0 overflow-hidden z-20"
          >
            <div className="p-6 flex items-center gap-3 border-b border-stone-800">
              <div className="h-8 w-8 bg-green-600 rounded-lg flex items-center justify-center">
                <Leaf className="h-5 w-5 text-white" />
              </div>
              <span className="text-xl font-bold text-white whitespace-nowrap">
                FarmDirect B2B
              </span>
            </div>

            <nav className="flex-1 overflow-y-auto py-4">
              <ul className="space-y-1 px-3">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = location.pathname === item.path;
                  return (
                    <li key={item.name}>
                      <Link
                        to={item.path}
                        className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${
                          isActive
                            ? "bg-green-600/10 text-green-500 font-medium"
                            : "hover:bg-stone-800 hover:text-white"
                        }`}
                      >
                        <Icon
                          className={`h-5 w-5 ${isActive ? "text-green-500" : "text-stone-400"}`}
                        />
                        <span className="whitespace-nowrap">{item.name}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <div className="p-4 border-t border-stone-800">
              <div className="flex items-center gap-3 px-3 py-2">
                <div className="h-8 w-8 rounded-full bg-stone-800 flex items-center justify-center text-stone-400">
                  <User className="h-4 w-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white truncate">
                    {user?.name || "Wholesale Buyer"}
                  </p>
                  <p className="text-xs text-stone-500 truncate">
                    {user?.email}
                  </p>
                </div>
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        {/* Top Header */}
        <header className="bg-white border-b border-stone-200 h-16 flex items-center justify-between px-4 sm:px-6 z-10">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2 rounded-lg text-stone-500 hover:bg-stone-100 transition-colors"
            >
              {isSidebarOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>

            <div className="hidden md:flex items-center relative">
              <Search className="h-4 w-4 absolute left-3 text-stone-400" />
              <input
                type="text"
                placeholder="Search products, orders..."
                className="pl-9 pr-4 py-2 bg-stone-100 border-transparent rounded-lg text-sm focus:bg-white focus:border-green-500 focus:ring-2 focus:ring-green-200 transition-all w-64"
              />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button className="p-2 rounded-lg text-stone-500 hover:bg-stone-100 transition-colors relative">
              <Bell className="h-5 w-5" />
              <span className="absolute top-1.5 right-1.5 h-2 w-2 bg-red-500 rounded-full border-2 border-white"></span>
            </button>
            <div className="h-8 w-px bg-stone-200 mx-1"></div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-3 py-2 rounded-lg text-stone-600 hover:bg-red-50 hover:text-red-600 transition-colors text-sm font-medium"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 overflow-auto bg-stone-50 p-4 sm:p-6 lg:p-8">
          <Routes>
            <Route path="/" element={<DashboardOverview />} />
            <Route path="/catalog" element={<BulkProductCatalog />} />
            <Route path="/place-order" element={<BulkOrderPlacement />} />
            <Route path="/negotiation" element={<PriceNegotiation />} />
            <Route path="/tracking" element={<OrderTracking />} />
            <Route path="/recurring" element={<RecurringOrders />} />
            <Route path="/history" element={<OrderHistory />} />
            <Route path="/profile" element={<WholesaleProfile />} />
          </Routes>
        </div>
      </main>
    </div>
  );
};

export default WholesaleLayout;
