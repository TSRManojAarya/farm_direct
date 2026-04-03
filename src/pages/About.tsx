import React from 'react';
import { motion } from 'motion/react';
import { Leaf, Globe, ShieldCheck, Truck, Users, Sprout } from 'lucide-react';

const About = () => {
  return (
    <div className="flex flex-col min-h-screen bg-stone-50">
      {/* Hero Section */}
      <section className="relative bg-green-900 text-white py-24 overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <img 
            src="https://images.unsplash.com/photo-1500937386664-56d1dfef3854?q=80&w=2070&auto=format&fit=crop" 
            alt="Farm background" 
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight mb-6">
              About FarmDirect
            </h1>
            <p className="text-xl md:text-2xl text-green-100 max-w-3xl mx-auto">
              From our 200 acres of fertile land directly to your table. We are redefining global freshness.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Our Story Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row items-center gap-16">
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="lg:w-1/2"
            >
              <img 
                src="https://images.unsplash.com/photo-1595841696677-6489ff3f8cd1?q=80&w=2000&auto=format&fit=crop" 
                alt="Our Farm" 
                className="rounded-3xl shadow-2xl"
                referrerPolicy="no-referrer"
              />
            </motion.div>
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="lg:w-1/2 space-y-6"
            >
              <h2 className="text-3xl md:text-4xl font-bold text-stone-900">Our 200-Acre Legacy</h2>
              <p className="text-lg text-stone-600 leading-relaxed">
                At FarmDirect, we believe that everyone deserves access to the freshest, highest-quality produce. That's why we cultivate our vast 200-acre estate with care, passion, and sustainable farming practices. 
              </p>
              <p className="text-lg text-stone-600 leading-relaxed">
                Having 200 acres means we have no issues meeting demand. Whether you are a single household or a large wholesale buyer, our land provides an abundant, continuous supply of nature's finest fruits and vegetables.
              </p>
              <div className="flex items-center gap-4 pt-4">
                <div className="h-16 w-16 bg-green-100 rounded-full flex items-center justify-center shrink-0">
                  <Sprout className="h-8 w-8 text-green-700" />
                </div>
                <div>
                  <h4 className="font-bold text-stone-900 text-xl">Sustainable Farming</h4>
                  <p className="text-stone-600">Nurturing the soil for future generations.</p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Global Delivery Section */}
      <section className="py-20 bg-green-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="max-w-3xl mx-auto mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-stone-900 mb-6">Faster Than You Think. Worldwide.</h2>
            <p className="text-lg text-stone-600">
              What you order reaches you faster than you can imagine. Our logistics network is optimized to deliver farm-fresh produce globally without compromising on quality or speed.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <motion.div 
              whileHover={{ y: -10 }}
              className="bg-white p-8 rounded-2xl shadow-sm border border-green-100"
            >
              <Globe className="h-12 w-12 text-green-600 mx-auto mb-6" />
              <h3 className="text-xl font-bold text-stone-900 mb-3">Global Reach</h3>
              <p className="text-stone-600">From our farm in India to destinations worldwide, we bridge the gap between local farming and global tables.</p>
            </motion.div>
            
            <motion.div 
              whileHover={{ y: -10 }}
              className="bg-white p-8 rounded-2xl shadow-sm border border-green-100"
            >
              <Truck className="h-12 w-12 text-green-600 mx-auto mb-6" />
              <h3 className="text-xl font-bold text-stone-900 mb-3">Express Logistics</h3>
              <p className="text-stone-600">Our dedicated fleet and international partners ensure your produce travels in climate-controlled environments.</p>
            </motion.div>

            <motion.div 
              whileHover={{ y: -10 }}
              className="bg-white p-8 rounded-2xl shadow-sm border border-green-100"
            >
              <ShieldCheck className="h-12 w-12 text-green-600 mx-auto mb-6" />
              <h3 className="text-xl font-bold text-stone-900 mb-3">Guaranteed Freshness</h3>
              <p className="text-stone-600">Speed means freshness. We guarantee that your order arrives as crisp and nutritious as the day it was harvested.</p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Trust Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-green-800 rounded-3xl overflow-hidden shadow-2xl flex flex-col md:flex-row">
            <div className="md:w-1/2 p-12 md:p-16 flex flex-col justify-center">
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">A Name You Can Trust</h2>
              <p className="text-green-100 text-lg mb-8 leading-relaxed">
                Trust is the foundation of FarmDirect. We are fully transparent about our farming methods, our pricing, and our delivery times. When you buy from us, you are buying directly from the source. No middlemen, no hidden delays, just pure, honest agriculture.
              </p>
              <ul className="space-y-4">
                {[
                  '100% Organic Certified Practices',
                  'Direct Farm-to-Table Transparency',
                  'Secure & Encrypted Transactions',
                  '24/7 Customer Support'
                ].map((item, i) => (
                  <li key={i} className="flex items-center gap-3 text-white">
                    <CheckCircle className="h-6 w-6 text-green-400 shrink-0" />
                    <span className="font-medium">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="md:w-1/2 relative min-h-[400px]">
              <img 
                src="https://images.unsplash.com/photo-1557844352-761f2565b576?q=80&w=2000&auto=format&fit=crop" 
                alt="Farmer holding fresh produce" 
                className="absolute inset-0 w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-white border-t border-stone-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div>
              <p className="text-4xl font-extrabold text-green-700 mb-2">200</p>
              <p className="text-stone-600 font-medium">Acres of Farmland</p>
            </div>
            <div>
              <p className="text-4xl font-extrabold text-green-700 mb-2">50+</p>
              <p className="text-stone-600 font-medium">Crop Varieties</p>
            </div>
            <div>
              <p className="text-4xl font-extrabold text-green-700 mb-2">24h</p>
              <p className="text-stone-600 font-medium">Harvest to Dispatch</p>
            </div>
            <div>
              <p className="text-4xl font-extrabold text-green-700 mb-2">10k+</p>
              <p className="text-stone-600 font-medium">Happy Customers</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

// Need to import CheckCircle since it's used in the list
import { CheckCircle } from 'lucide-react';

export default About;
