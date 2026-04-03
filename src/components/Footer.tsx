import React from 'react';
import { Leaf, Mail, Phone, MapPin } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-stone-900 text-stone-300 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="col-span-1 md:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <Leaf className="h-6 w-6 text-green-500" />
              <span className="font-bold text-xl text-white">FarmDirect</span>
            </div>
            <p className="text-sm text-stone-400 mb-4">
              Fresh from 200 Acres of Farm to Every Corner of India. We guarantee the freshest produce delivered straight to your door.
            </p>
          </div>
          
          <div>
            <h3 className="text-white font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-2 text-sm">
              <li><a href="/" className="hover:text-green-400 transition-colors">Home</a></li>
              <li><a href="/products" className="hover:text-green-400 transition-colors">Products</a></li>
              <li><a href="/about" className="hover:text-green-400 transition-colors">About Our Farm</a></li>
              <li><a href="/contact" className="hover:text-green-400 transition-colors">Contact Us</a></li>
            </ul>
          </div>
          
          <div>
            <h3 className="text-white font-semibold mb-4">Services</h3>
            <ul className="space-y-2 text-sm">
              <li><a href="/products" className="hover:text-green-400 transition-colors">Retail Orders</a></li>
              <li><a href="/bulk-order" className="hover:text-green-400 transition-colors">Wholesale & Bulk</a></li>
              <li><a href="/delivery" className="hover:text-green-400 transition-colors">Delivery Tracking</a></li>
              <li><a href="/guarantee" className="hover:text-green-400 transition-colors">Freshness Guarantee</a></li>
            </ul>
          </div>
          
          <div>
            <h3 className="text-white font-semibold mb-4">Contact</h3>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-green-500 shrink-0" />
                <span>Mohan's Farm, 200 Acres Estate, Maharashtra, India</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="h-5 w-5 text-green-500 shrink-0" />
                <span>+91 98765 43210</span>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="h-5 w-5 text-green-500 shrink-0" />
                <span>contact@farmdirect.in</span>
              </li>
            </ul>
          </div>
        </div>
        
        <div className="border-t border-stone-800 mt-12 pt-8 text-center text-sm text-stone-500">
          <p>&copy; {new Date().getFullYear()} FarmDirect. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
