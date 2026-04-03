import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { Search, Filter, ShoppingBag, ArrowRight, Package } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const BulkProductCatalog = () => {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch("/api/wholesale/products", {
          headers: {
            Authorization: `Bearer ${user?.token}`,
          },
        });
        const data = await response.json();
        if (response.ok) {
          setProducts(data);
        }
      } catch (error) {
        console.error("Error fetching products:", error);
      } finally {
        setLoading(false);
      }
    };

    if (user?.token) {
      fetchProducts();
    }
  }, [user]);

  const categories = ["All", ...new Set(products.map((p: any) => p.category))];

  const filteredProducts = products.filter((product: any) => {
    const matchesSearch = product.name
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    const matchesCategory =
      categoryFilter === "All" || product.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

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
        Loading catalog...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
        <div>
          <h1 className="text-2xl font-bold text-stone-900">
            Bulk Product Catalog
          </h1>
          <p className="text-stone-500 mt-1">
            Browse fresh farm produce available for wholesale.
          </p>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-stone-100 flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-stone-400" />
          <input
            type="text"
            placeholder="Search products..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:bg-white transition-all"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto pb-2 md:pb-0">
          <Filter className="h-5 w-5 text-stone-400 shrink-0" />
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setCategoryFilter(category as string)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                categoryFilter === category
                  ? "bg-stone-900 text-white"
                  : "bg-stone-100 text-stone-600 hover:bg-stone-200"
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      {/* Product Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredProducts.map((product: any, index) => (
          <motion.div
            key={product._id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            className="bg-white rounded-2xl shadow-sm border border-stone-100 overflow-hidden hover:shadow-md transition-shadow group flex flex-col"
          >
            <div className="aspect-[4/3] relative overflow-hidden bg-stone-100">
              <img
                src={
                  product.image ||
                  `https://picsum.photos/seed/${product.name}/400/300`
                }
                alt={product.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                referrerPolicy="no-referrer"
              />
              <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-lg text-xs font-bold text-stone-900 shadow-sm">
                {product.category}
              </div>
            </div>

            <div className="p-5 flex-1 flex flex-col">
              <div className="flex justify-between items-start mb-2">
                <h3 className="text-lg font-bold text-stone-900 line-clamp-1">
                  {product.name}
                </h3>
                <span className="text-lg font-bold text-green-700">
                  {formatCurrency(product.price)}
                  <span className="text-sm text-stone-500 font-normal">
                    /kg
                  </span>
                </span>
              </div>

              <p className="text-sm text-stone-500 line-clamp-2 mb-4 flex-1">
                {product.description}
              </p>

              <div className="grid grid-cols-2 gap-2 mb-4 text-sm bg-stone-50 p-3 rounded-xl">
                <div>
                  <span className="block text-stone-400 text-xs">
                    Available Stock
                  </span>
                  <span className="font-medium text-stone-900">
                    {product.stock} kg
                  </span>
                </div>
                <div>
                  <span className="block text-stone-400 text-xs">
                    Min. Order
                  </span>
                  <span className="font-medium text-stone-900">50 kg</span>
                </div>
              </div>

              <div className="flex gap-2 mt-auto">
                <Link
                  to={`/wholesale/place-order?product=${encodeURIComponent(product.name)}`}
                  className="flex-1 bg-green-700 hover:bg-green-800 text-white py-2.5 rounded-xl text-sm font-medium transition-colors flex items-center justify-center gap-2"
                >
                  <ShoppingBag className="h-4 w-4" />
                  Order Bulk
                </Link>
                <Link
                  to={`/wholesale/negotiation?product=${encodeURIComponent(product.name)}`}
                  className="px-3 py-2.5 bg-stone-100 hover:bg-stone-200 text-stone-700 rounded-xl transition-colors flex items-center justify-center"
                  title="Negotiate Price"
                >
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {filteredProducts.length === 0 && (
        <div className="text-center py-12 bg-white rounded-2xl border border-stone-100">
          <Package className="h-12 w-12 text-stone-300 mx-auto mb-3" />
          <h3 className="text-lg font-medium text-stone-900">
            No products found
          </h3>
          <p className="text-stone-500">
            Try adjusting your search or filters.
          </p>
        </div>
      )}
    </div>
  );
};

export default BulkProductCatalog;
