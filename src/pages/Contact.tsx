import React, { useState } from 'react';
import { Mail, Phone, MapPin, Send, CheckCircle, Leaf } from 'lucide-react';
import { motion } from 'motion/react';

const Contact = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // In a real app, this would send an email/API request
    console.log('Contact form submitted:', formData);
    setSubmitted(true);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  if (submitted) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center px-4">
        <motion.div 
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-6"
        >
          <CheckCircle className="h-10 w-10 text-green-600" />
        </motion.div>
        <h2 className="text-3xl font-bold text-stone-900 mb-4 text-center">Message Sent!</h2>
        <p className="text-stone-600 text-center max-w-md">
          Thank you for reaching out. Our team will get back to you as soon as possible.
        </p>
        <button 
          onClick={() => setSubmitted(false)}
          className="mt-8 text-green-700 font-bold hover:underline"
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center mb-16">
        <h1 className="text-4xl font-extrabold text-stone-900 mb-4 italic">Get in Touch</h1>
        <p className="text-lg text-stone-600 max-w-2xl mx-auto">
          Have questions about our produce, delivery, or wholesale options? We're here to help!
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Contact Info */}
        <div className="space-y-8">
          <div className="bg-white p-8 rounded-2xl shadow-xl border border-stone-100">
            <h2 className="text-2xl font-bold text-stone-900 mb-6">Contact Information</h2>
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-green-100 rounded-xl">
                  <Mail className="h-6 w-6 text-green-700" />
                </div>
                <div>
                  <h3 className="font-bold text-stone-900">Email Us</h3>
                  <p className="text-stone-600">hello@farmdirect.com</p>
                  <p className="text-stone-600">support@farmdirect.com</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="p-3 bg-green-100 rounded-xl">
                  <Phone className="h-6 w-6 text-green-700" />
                </div>
                <div>
                  <h3 className="font-bold text-stone-900">Call Us</h3>
                  <p className="text-stone-600">+91 98765 43210</p>
                  <p className="text-stone-600">Mon-Sat: 9am - 6pm</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="p-3 bg-green-100 rounded-xl">
                  <MapPin className="h-6 w-6 text-green-700" />
                </div>
                <div>
                  <h3 className="font-bold text-stone-900">Visit Us</h3>
                  <p className="text-stone-600">FarmDirect Hub, Green Valley Road,</p>
                  <p className="text-stone-600">Coimbatore, Tamil Nadu - 641001</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-green-700 p-8 rounded-2xl text-white shadow-xl relative overflow-hidden">
            <div className="relative z-10">
              <h2 className="text-2xl font-bold mb-4">Farm-to-Door Delivery</h2>
              <p className="opacity-90 mb-6 font-medium italic">
                Experience the freshest produce delivered straight from our collective of organic farms to your doorstep.
              </p>
              <div className="flex gap-4">
                <div className="flex-1 bg-white/10 p-4 rounded-xl backdrop-blur-sm border border-white/20">
                  <p className="text-2xl font-bold italic">24h</p>
                  <p className="text-xs opacity-80">Fast Delivery</p>
                </div>
                <div className="flex-1 bg-white/10 p-4 rounded-xl backdrop-blur-sm border border-white/20">
                  <p className="text-2xl font-bold italic">100%</p>
                  <p className="text-xs opacity-80">Organic</p>
                </div>
              </div>
            </div>
            {/* Abstract Background Detail */}
            <Leaf className="absolute -bottom-10 -right-10 h-48 w-48 text-white/10 rotate-12" />
          </div>
        </div>

        {/* Contact Form */}
        <div className="bg-white p-8 rounded-2xl shadow-xl border border-stone-100">
          <h2 className="text-2xl font-bold text-stone-900 mb-6 italic">Send us a Message</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1">Your Name</label>
              <input
                type="text"
                name="name"
                required
                className="w-full px-4 py-3 border border-stone-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                placeholder="John Doe"
                value={formData.name}
                onChange={handleChange}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1">Email Address</label>
              <input
                type="email"
                name="email"
                required
                className="w-full px-4 py-3 border border-stone-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                placeholder="john@example.com"
                value={formData.email}
                onChange={handleChange}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1">Subject</label>
              <input
                type="text"
                name="subject"
                required
                className="w-full px-4 py-3 border border-stone-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                placeholder="How can we help?"
                value={formData.subject}
                onChange={handleChange}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1">Message</label>
              <textarea
                name="message"
                required
                rows={4}
                className="w-full px-4 py-3 border border-stone-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all resize-none"
                placeholder="Write your message here..."
                value={formData.message}
                onChange={handleChange}
              ></textarea>
            </div>
            <button
              type="submit"
              className="w-full bg-green-700 text-white py-4 rounded-xl font-bold text-lg hover:bg-green-800 transition-all shadow-lg flex items-center justify-center gap-2 hover:gap-3 group"
            >
              Send Message
              <Send className="h-5 w-5 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Contact;
