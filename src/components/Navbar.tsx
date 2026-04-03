import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { ShoppingCart, Leaf, User, LogOut, Menu, Search, Package, X } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const { cart } = useCart();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery)}`);
      setIsMenuOpen(false);
    }
  };

  const cartItemsCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <nav className="bg-green-700 text-white shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center gap-4">
          <div className="flex items-center shrink-0">
            <Link to="/" className="flex items-center gap-2">
              <Leaf className="h-8 w-8 text-green-300" />
              <span className="font-bold text-xl tracking-tight hidden sm:block">FarmDirect</span>
            </Link>
          </div>
          
          <div className="flex-1 max-w-md hidden md:block">
            <form onSubmit={handleSearch} className="relative">
              <input
                type="text"
                placeholder="Search fresh products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-full text-stone-900 focus:outline-none focus:ring-2 focus:ring-green-300"
              />
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-stone-400" />
            </form>
          </div>

          <div className="hidden md:flex items-center space-x-6 shrink-0">
            <Link to="/about" className="hover:text-green-200 transition-colors font-medium">About Us</Link>
            <Link to="/products" className="hover:text-green-200 transition-colors font-medium">Products</Link>
            
            {user?.role === 'wholesale' && (
              <Link to="/bulk-order" className="hover:text-green-200 transition-colors font-medium">Bulk Order</Link>
            )}
            
            {user?.role === 'admin' && (
              <Link to="/admin" className="hover:text-green-200 transition-colors font-medium">Dashboard</Link>
            )}
            
            {user?.role === 'delivery' && (
              <Link to="/delivery" className="hover:text-green-200 transition-colors font-medium">Deliveries</Link>
            )}
          </div>

          <div className="flex items-center space-x-2 sm:space-x-4 shrink-0">
            <Link to="/cart" className="relative p-2 hover:bg-green-600 rounded-full transition-colors flex items-center">
              <ShoppingCart className="h-6 w-6" />
              {cartItemsCount > 0 && (
                <span className="absolute top-0 right-0 bg-red-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center transform translate-x-1 -translate-y-1">
                  {cartItemsCount}
                </span>
              )}
            </Link>
            
            {user ? (
              <div className="flex items-center gap-2 sm:gap-4">
                <Link to="/orders" className="p-2 hover:bg-green-600 rounded-full transition-colors" title="My Orders">
                  <Package className="h-6 w-6" />
                </Link>
                <Link to="/profile" className="flex items-center gap-1 hover:text-green-200 p-2 hover:bg-green-600 rounded-full sm:rounded-md transition-colors" title="Profile">
                  <User className="h-5 w-5" />
                  <span className="hidden md:inline font-medium">{user.name.split(' ')[0]}</span>
                </Link>
                <button onClick={handleLogout} className="p-2 hover:bg-green-600 rounded-full transition-colors" title="Logout">
                  <LogOut className="h-5 w-5" />
                </button>
              </div>
            ) : (
              <Link to="/login" className="bg-white text-green-700 px-4 py-2 rounded-full font-bold hover:bg-green-50 transition-colors shadow-sm">
                Login
              </Link>
            )}
            
            <button 
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="md:hidden p-2 hover:bg-green-600 rounded-md transition-colors"
            >
              {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <div className={`md:hidden overflow-hidden transition-all duration-300 ease-in-out ${isMenuOpen ? 'max-h-screen border-t border-green-600' : 'max-h-0'}`}>
        <div className="px-4 pt-2 pb-6 space-y-2 bg-green-700">
          <div className="mb-4">
            <form onSubmit={handleSearch} className="relative">
              <input
                type="text"
                placeholder="Search fresh products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-xl text-stone-900 focus:outline-none"
              />
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-stone-400" />
            </form>
          </div>
          
          <Link to="/about" onClick={() => setIsMenuOpen(false)} className="block px-3 py-2 rounded-md hover:bg-green-600 transition-colors font-medium">About Us</Link>
          <Link to="/products" onClick={() => setIsMenuOpen(false)} className="block px-3 py-2 rounded-md hover:bg-green-600 transition-colors font-medium">Products</Link>
          
          {user?.role === 'wholesale' && (
            <Link to="/bulk-order" onClick={() => setIsMenuOpen(false)} className="block px-3 py-2 rounded-md hover:bg-green-600 transition-colors font-medium text-green-100">Bulk Order</Link>
          )}
          
          {user?.role === 'admin' && (
            <Link to="/admin" onClick={() => setIsMenuOpen(false)} className="block px-3 py-2 rounded-md hover:bg-green-600 transition-colors font-medium text-green-100">Admin Dashboard</Link>
          )}
          
          {user?.role === 'delivery' && (
            <Link to="/delivery" onClick={() => setIsMenuOpen(false)} className="block px-3 py-2 rounded-md hover:bg-green-600 transition-colors font-medium text-green-100">Deliveries</Link>
          )}

          {!user && (
            <Link to="/login" onClick={() => setIsMenuOpen(false)} className="block px-3 py-2 rounded-md bg-white text-green-700 font-bold text-center mt-4">
              Login / Register
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
