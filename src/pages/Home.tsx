import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Leaf, Truck, ShieldCheck, Clock } from 'lucide-react';

const Home = () => {
  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-green-900 text-white py-20 lg:py-32 overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <img 
            src="https://images.unsplash.com/photo-1500937386664-56d1dfef3854?q=80&w=2070&auto=format&fit=crop" 
            alt="Farm background" 
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-3xl"
          >
            <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight mb-6">
              Fresh from 200 Acres of Farm to Every Corner of India.
            </h1>
            <p className="text-xl md:text-2xl text-green-100 mb-10">
              Direct farm supply to customers, shops, and wholesalers. If a product is unavailable, we plant it for you.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link to="/products" className="bg-white text-green-800 px-8 py-4 rounded-lg font-bold text-lg text-center hover:bg-green-50 transition-colors shadow-lg">
                Shop Fresh Produce
              </Link>
              <Link to="/bulk-order" className="bg-green-700 border-2 border-green-500 text-white px-8 py-4 rounded-lg font-bold text-lg text-center hover:bg-green-600 transition-colors shadow-lg">
                Request Bulk Order
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-stone-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-stone-900 mb-4">Why Choose FarmDirect?</h2>
            <p className="text-lg text-stone-600 max-w-2xl mx-auto">We cut out the middlemen to bring you the freshest produce directly from our 200-acre estate.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { icon: Leaf, title: "100% Fresh", desc: "Harvested daily and delivered straight to your doorstep." },
              { icon: Truck, title: "Nationwide Delivery", desc: "We deliver to every corner of India with our dedicated fleet." },
              { icon: ShieldCheck, title: "Quality Guarantee", desc: "Rigorous quality checks ensure only the best produce reaches you." },
              { icon: Clock, title: "Plant-to-Order", desc: "If it's out of stock, we'll plant and harvest it specifically for your order." }
            ].map((feature, idx) => (
              <motion.div 
                key={idx}
                whileHover={{ y: -10 }}
                className="bg-white p-8 rounded-2xl shadow-sm border border-stone-100 text-center"
              >
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <feature.icon className="h-8 w-8 text-green-600" />
                </div>
                <h3 className="text-xl font-bold text-stone-900 mb-3">{feature.title}</h3>
                <p className="text-stone-600">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
