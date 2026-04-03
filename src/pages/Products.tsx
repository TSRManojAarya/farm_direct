import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { ShoppingCart, Search, Filter, ArrowUpDown, Heart } from 'lucide-react';

interface Product {
  _id: string;
  name: string;
  category: string;
  price: number;
  description: string;
  stock: number;
  harvestDate: string;
  image: string;
  status: string;
}

const Products = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const location = useLocation();
  const navigate = useNavigate();
  
  // Parse search query from URL
  const searchParams = new URLSearchParams(location.search);
  const initialSearch = searchParams.get('search') || '';
  
  const [searchTerm, setSearchTerm] = useState(initialSearch);
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [maxPrice, setMaxPrice] = useState(1000);
  const [sortBy, setSortBy] = useState('default');
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();

  useEffect(() => {
    // Sync search term state when URL changes
    const currentSearch = new URLSearchParams(location.search).get('search') || '';
    setSearchTerm(currentSearch);
  }, [location.search]);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchTerm(value);
    
    // Update URL without reloading
    const newParams = new URLSearchParams(location.search);
    if (value) {
      newParams.set('search', value);
    } else {
      newParams.delete('search');
    }
    navigate(`/products?${newParams.toString()}`, { replace: true });
  };

  useEffect(() => {
    // Fetch products from API
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const response = await fetch(`/api/products?page=${page}&limit=8`);
        if (response.ok) {
          const data = await response.json();
          // The API now returns { products: [], page: 1, pages: 1, total: 1 }
          if (data.products) {
            setProducts(data.products);
            setTotalPages(data.pages);
          } else {
            setProducts(data);
          }
        }
      } catch (error) {
        console.error('Error fetching products:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [page]);

  const filteredProducts = products
    .filter(product => {
      const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = categoryFilter === 'all' || product.category === categoryFilter;
      const matchesPrice = product.price <= maxPrice;
      return matchesSearch && matchesCategory && matchesPrice;
    })
    .sort((a, b) => {
      if (sortBy === 'price-low') return a.price - b.price;
      if (sortBy === 'price-high') return b.price - a.price;
      return 0;
    });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-10 gap-4">
        <h1 className="text-3xl font-bold text-stone-900">Farm Fresh Produce</h1>
        
        <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-auto">
          <div className="relative flex-1 sm:flex-none sm:w-64">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-stone-400 h-5 w-5" />
            <input
              type="text"
              placeholder="Search produce..."
              className="pl-10 pr-4 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent w-full"
              value={searchTerm}
              onChange={handleSearchChange}
            />
          </div>
          
          <div className="flex gap-4 w-full sm:w-auto">
            <div className="relative flex-1 sm:flex-none">
              <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-stone-400 h-5 w-5" />
              <select
                className="pl-10 pr-8 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent appearance-none bg-white w-full"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                <option value="all">All Categories</option>
                <option value="fruit">Fruits</option>
                <option value="vegetable">Vegetables</option>
                <option value="seasonal">Seasonal Crops</option>
              </select>
            </div>

            <div className="relative flex-1 sm:flex-none">
              <ArrowUpDown className="absolute left-3 top-1/2 transform -translate-y-1/2 text-stone-400 h-5 w-5" />
              <select
                className="pl-10 pr-8 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent appearance-none bg-white w-full"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="default">Sort By</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
              </select>
            </div>

            <div className="flex flex-col gap-1 flex-1 sm:flex-none sm:w-48">
              <div className="flex justify-between text-xs font-bold text-stone-500 px-1">
                <span>Price Range</span>
                <span>Max: ₹{maxPrice}</span>
              </div>
              <input 
                type="range" 
                min="0" 
                max="1000" 
                step="10"
                value={maxPrice}
                onChange={(e) => setMaxPrice(parseInt(e.target.value))}
                className="w-full h-2 bg-stone-200 rounded-lg appearance-none cursor-pointer accent-green-600"
              />
            </div>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-700"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {filteredProducts.map((product) => (
            <motion.div
              key={product._id}
              whileHover={{ y: -5 }}
              className="bg-white rounded-2xl shadow-sm border border-stone-200 overflow-hidden flex flex-col"
            >
              <Link to={`/products/${product._id}`} className="relative h-48 overflow-hidden block">
                <img 
                  src={product.image || 'https://images.unsplash.com/photo-1542838132-92c53300491e?q=80&w=1000&auto=format&fit=crop'} 
                  alt={product.name}
                  className="w-full h-full object-cover transition-transform duration-500 hover:scale-110"
                  referrerPolicy="no-referrer"
                />
                {product.status === 'pre-order' && (
                  <div className="absolute top-4 right-4 bg-amber-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-md">
                    Pre-Order
                  </div>
                )}
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    toggleWishlist({
                      productId: product._id,
                      name: product.name,
                      price: product.price,
                      image: product.image
                    });
                  }}
                  className={`absolute top-4 left-4 p-2 rounded-full shadow-md transition-all ${
                    isInWishlist(product._id) 
                      ? 'bg-red-500 text-white' 
                      : 'bg-white text-stone-400 hover:text-red-500'
                  }`}
                >
                  <Heart className={`h-5 w-5 ${isInWishlist(product._id) ? 'fill-current' : ''}`} />
                </button>
              </Link>
              
              <div className="p-6 flex-grow flex flex-col">
                <div className="flex justify-between items-start mb-2">
                  <Link to={`/products/${product._id}`}>
                    <h3 className="text-xl font-bold text-stone-900 hover:text-green-700 transition-colors">{product.name}</h3>
                  </Link>
                  <span className="text-lg font-bold text-green-700">₹{product.price}/kg</span>
                </div>
                
                <p className="text-stone-500 text-sm mb-4 line-clamp-2 flex-grow">{product.description}</p>
                
                <div className="bg-stone-50 p-3 rounded-lg mb-4 text-xs text-stone-600 space-y-1">
                  <p><span className="font-semibold">Status:</span> {product.status === 'available' ? `${product.stock} kg available` : 'Harvesting soon'}</p>
                  <p><span className="font-semibold">Harvest:</span> {new Date(product.harvestDate).toLocaleDateString()}</p>
                </div>
                
                <button
                  onClick={() => addToCart({
                    productId: product._id,
                    name: product.name,
                    price: product.price,
                    quantity: 1,
                    image: product.image
                  })}
                  className="w-full bg-green-700 text-white py-3 rounded-xl font-semibold flex items-center justify-center gap-2 hover:bg-green-800 transition-colors"
                >
                  <ShoppingCart className="h-5 w-5" />
                  Add to Cart
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Pagination Controls */}
      {!loading && totalPages > 1 && (
        <div className="mt-12 flex justify-center items-center gap-4">
          <button
            disabled={page === 1}
            onClick={() => {
              setPage(p => Math.max(1, p - 1));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="px-6 py-2 border border-stone-300 rounded-xl font-medium hover:bg-stone-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Previous
          </button>
          <div className="flex items-center gap-2">
            {[...Array(totalPages)].map((_, i) => (
              <button
                key={i}
                onClick={() => {
                  setPage(i + 1);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`w-10 h-10 rounded-xl font-medium transition-all ${
                  page === i + 1 
                    ? 'bg-green-700 text-white shadow-md' 
                    : 'bg-white border border-stone-200 text-stone-600 hover:border-green-500'
                }`}
              >
                {i + 1}
              </button>
            ))}
          </div>
          <button
            disabled={page === totalPages}
            onClick={() => {
              setPage(p => Math.min(totalPages, p + 1));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="px-6 py-2 border border-stone-300 rounded-xl font-medium hover:bg-stone-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default Products;
