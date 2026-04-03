import React, { useState } from 'react';
import { Bell, Send, Users, AlertCircle, CheckCircle, Info } from 'lucide-react';

const NotificationsSystem = () => {
  const [notificationType, setNotificationType] = useState('all'); // all, customers, wholesale, delivery
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [priority, setPriority] = useState('normal'); // normal, high
  const [isSending, setIsSending] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  const handleSendNotification = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSending(true);
    setSuccessMessage('');

    try {
      // In a real app, you'd call an API endpoint here
      // await fetch('/api/admin/notifications', { method: 'POST', body: JSON.stringify({ type: notificationType, title, message, priority }) });
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      setSuccessMessage('Notification sent successfully!');
      setTitle('');
      setMessage('');
      setPriority('normal');
      setNotificationType('all');
      
      setTimeout(() => setSuccessMessage(''), 5000);
    } catch (error) {
      console.error('Error sending notification:', error);
      alert('Failed to send notification.');
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center gap-3 mb-8">
        <div className="p-3 bg-green-100 text-green-700 rounded-xl">
          <Bell className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-stone-900">Push Notifications</h1>
          <p className="text-stone-500 text-sm">Send announcements and alerts to your users.</p>
        </div>
      </div>

      {successMessage && (
        <div className="p-4 bg-green-50 border border-green-200 text-green-800 rounded-xl flex items-center gap-3 animate-in fade-in slide-in-from-top-4">
          <CheckCircle className="h-5 w-5" />
          <p className="font-medium">{successMessage}</p>
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-sm border border-stone-100 overflow-hidden">
        <div className="p-6 border-b border-stone-100 bg-stone-50">
          <h2 className="text-lg font-bold text-stone-900 flex items-center gap-2">
            <Send className="h-5 w-5 text-stone-500" />
            Compose New Message
          </h2>
        </div>
        
        <form onSubmit={handleSendNotification} className="p-6 space-y-6">
          {/* Target Audience */}
          <div>
            <label className="block text-sm font-bold text-stone-700 mb-3">Target Audience</label>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { id: 'all', label: 'All Users', icon: Users },
                { id: 'customer', label: 'Retail Customers', icon: User },
                { id: 'wholesale', label: 'Wholesale Buyers', icon: Package },
                { id: 'delivery', label: 'Delivery Partners', icon: Truck }
              ].map((type) => (
                <label 
                  key={type.id}
                  className={`flex items-center gap-3 p-4 rounded-xl border cursor-pointer transition-all ${
                    notificationType === type.id 
                      ? 'border-green-500 bg-green-50 ring-1 ring-green-500' 
                      : 'border-stone-200 hover:border-stone-300 hover:bg-stone-50'
                  }`}
                >
                  <input 
                    type="radio" 
                    name="audience" 
                    value={type.id} 
                    checked={notificationType === type.id}
                    onChange={(e) => setNotificationType(e.target.value)}
                    className="sr-only"
                  />
                  <type.icon className={`h-5 w-5 ${notificationType === type.id ? 'text-green-600' : 'text-stone-400'}`} />
                  <span className={`font-medium ${notificationType === type.id ? 'text-green-900' : 'text-stone-700'}`}>
                    {type.label}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* Message Content */}
          <div className="space-y-4">
            <div>
              <label htmlFor="title" className="block text-sm font-bold text-stone-700 mb-1">Notification Title</label>
              <input
                type="text"
                id="title"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Fresh Mangoes Arrived!"
                className="w-full px-4 py-3 border border-stone-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-shadow"
              />
            </div>
            
            <div>
              <label htmlFor="message" className="block text-sm font-bold text-stone-700 mb-1">Message Body</label>
              <textarea
                id="message"
                required
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Type your message here..."
                className="w-full px-4 py-3 border border-stone-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent resize-none transition-shadow"
              ></textarea>
              <p className="text-xs text-stone-500 mt-2 flex items-center gap-1">
                <Info className="h-3 w-3" /> Keep it concise. Max 150 characters recommended for push notifications.
              </p>
            </div>
          </div>

          {/* Priority & Submit */}
          <div className="pt-6 border-t border-stone-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <label className="block text-sm font-bold text-stone-700 mb-2">Priority Level</label>
              <div className="flex items-center gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input 
                    type="radio" 
                    name="priority" 
                    value="normal" 
                    checked={priority === 'normal'}
                    onChange={(e) => setPriority(e.target.value)}
                    className="text-green-600 focus:ring-green-500"
                  />
                  <span className="text-sm font-medium text-stone-700">Normal</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input 
                    type="radio" 
                    name="priority" 
                    value="high" 
                    checked={priority === 'high'}
                    onChange={(e) => setPriority(e.target.value)}
                    className="text-red-600 focus:ring-red-500"
                  />
                  <span className="text-sm font-medium text-stone-700 flex items-center gap-1">
                    <AlertCircle className="h-4 w-4 text-red-500" /> High Alert
                  </span>
                </label>
              </div>
            </div>
            
            <button
              type="submit"
              disabled={isSending || !title || !message}
              className="w-full sm:w-auto px-8 py-3 bg-green-700 text-white rounded-xl font-bold hover:bg-green-800 transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isSending ? (
                <>
                  <div className="h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Sending...
                </>
              ) : (
                <>
                  <Send className="h-5 w-5" />
                  Send Notification
                </>
              )}
            </button>
          </div>
        </form>
      </div>
      
      {/* Recent Notifications Placeholder */}
      <div className="bg-white rounded-2xl shadow-sm border border-stone-100 p-6">
        <h3 className="text-lg font-bold text-stone-900 mb-4">Recent Broadcasts</h3>
        <div className="text-center py-8 text-stone-500">
          <Bell className="h-12 w-12 mx-auto text-stone-300 mb-3" />
          <p>Notification history will appear here.</p>
        </div>
      </div>
    </div>
  );
};

// Mock components for icons not imported
const User = ({ className }: { className?: string }) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>;
const Package = ({ className }: { className?: string }) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><line x1="16.5" y1="9.4" x2="7.5" y2="4.21"></line><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path><polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline><line x1="12" y1="22.08" x2="12" y2="12"></line></svg>;
const Truck = ({ className }: { className?: string }) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><rect x="1" y="3" width="15" height="13"></rect><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"></polygon><circle cx="5.5" cy="18.5" r="2.5"></circle><circle cx="18.5" cy="18.5" r="2.5"></circle></svg>;

export default NotificationsSystem;
