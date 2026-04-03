import React, { useState } from 'react';
import { Settings as SettingsIcon, Save, Store, CreditCard, Mail, Shield } from 'lucide-react';

const Settings = () => {
  const [activeTab, setActiveTab] = useState('general');
  const [isSaving, setIsSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  // Mock settings state
  const [settings, setSettings] = useState({
    storeName: 'FarmDirect',
    contactEmail: 'support@farmdirect.com',
    contactPhone: '+91 98765 43210',
    address: '200 Acres Farm, Village, Maharashtra, India',
    currency: 'INR',
    taxRate: '5',
    deliveryFee: '50',
    freeDeliveryThreshold: '500',
    enableCod: true,
    enableOnlinePayment: true,
    smtpHost: 'smtp.example.com',
    smtpPort: '587',
    smtpUser: 'notifications@farmdirect.com',
    adminEmailNotifications: true
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    setSettings(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSuccessMessage('');

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      setSuccessMessage('Settings saved successfully!');
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (error) {
      console.error('Error saving settings:', error);
      alert('Failed to save settings.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex items-center gap-3 mb-8">
        <div className="p-3 bg-stone-100 text-stone-700 rounded-xl shadow-inner">
          <SettingsIcon className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-stone-900">Platform Settings</h1>
          <p className="text-stone-500 text-sm">Manage your store configuration and preferences.</p>
        </div>
      </div>

      {successMessage && (
        <div className="p-4 bg-green-50 border border-green-200 text-green-800 rounded-xl flex items-center gap-3 animate-in fade-in slide-in-from-top-4">
          <CheckCircle className="h-5 w-5" />
          <p className="font-medium">{successMessage}</p>
        </div>
      )}

      <div className="flex flex-col md:flex-row gap-8">
        {/* Sidebar Navigation */}
        <div className="w-full md:w-64 flex-shrink-0">
          <nav className="space-y-1 bg-white p-2 rounded-2xl shadow-sm border border-stone-100">
            {[
              { id: 'general', label: 'General Info', icon: Store },
              { id: 'payment', label: 'Payments & Fees', icon: CreditCard },
              { id: 'email', label: 'Email Configuration', icon: Mail },
              { id: 'security', label: 'Security', icon: Shield },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-xl transition-colors ${
                  activeTab === tab.id
                    ? 'bg-green-50 text-green-700'
                    : 'text-stone-600 hover:bg-stone-50 hover:text-stone-900'
                }`}
              >
                <tab.icon className={`h-5 w-5 ${activeTab === tab.id ? 'text-green-600' : 'text-stone-400'}`} />
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Settings Content */}
        <div className="flex-grow bg-white rounded-2xl shadow-sm border border-stone-100 overflow-hidden">
          <form onSubmit={handleSave}>
            <div className="p-6 sm:p-8">
              
              {/* General Settings */}
              {activeTab === 'general' && (
                <div className="space-y-6 animate-in fade-in">
                  <h2 className="text-lg font-bold text-stone-900 border-b border-stone-100 pb-4">Store Information</h2>
                  
                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label htmlFor="storeName" className="block text-sm font-medium text-stone-700">Store Name</label>
                      <input
                        type="text"
                        name="storeName"
                        id="storeName"
                        value={settings.storeName}
                        onChange={handleInputChange}
                        className="mt-1 block w-full border border-stone-300 rounded-lg shadow-sm py-2 px-3 focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm"
                      />
                    </div>

                    <div>
                      <label htmlFor="contactEmail" className="block text-sm font-medium text-stone-700">Contact Email</label>
                      <input
                        type="email"
                        name="contactEmail"
                        id="contactEmail"
                        value={settings.contactEmail}
                        onChange={handleInputChange}
                        className="mt-1 block w-full border border-stone-300 rounded-lg shadow-sm py-2 px-3 focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm"
                      />
                    </div>

                    <div>
                      <label htmlFor="contactPhone" className="block text-sm font-medium text-stone-700">Contact Phone</label>
                      <input
                        type="text"
                        name="contactPhone"
                        id="contactPhone"
                        value={settings.contactPhone}
                        onChange={handleInputChange}
                        className="mt-1 block w-full border border-stone-300 rounded-lg shadow-sm py-2 px-3 focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label htmlFor="address" className="block text-sm font-medium text-stone-700">Business Address</label>
                      <textarea
                        id="address"
                        name="address"
                        rows={3}
                        value={settings.address}
                        onChange={handleInputChange}
                        className="mt-1 block w-full border border-stone-300 rounded-lg shadow-sm py-2 px-3 focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm resize-none"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Payment Settings */}
              {activeTab === 'payment' && (
                <div className="space-y-6 animate-in fade-in">
                  <h2 className="text-lg font-bold text-stone-900 border-b border-stone-100 pb-4">Payments & Fees</h2>
                  
                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                    <div>
                      <label htmlFor="currency" className="block text-sm font-medium text-stone-700">Currency</label>
                      <select
                        id="currency"
                        name="currency"
                        value={settings.currency}
                        onChange={handleInputChange}
                        className="mt-1 block w-full bg-white border border-stone-300 rounded-lg shadow-sm py-2 px-3 focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm"
                      >
                        <option value="INR">INR (₹)</option>
                        <option value="USD">USD ($)</option>
                      </select>
                    </div>

                    <div>
                      <label htmlFor="taxRate" className="block text-sm font-medium text-stone-700">Default Tax Rate (%)</label>
                      <input
                        type="number"
                        name="taxRate"
                        id="taxRate"
                        value={settings.taxRate}
                        onChange={handleInputChange}
                        className="mt-1 block w-full border border-stone-300 rounded-lg shadow-sm py-2 px-3 focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm"
                      />
                    </div>

                    <div>
                      <label htmlFor="deliveryFee" className="block text-sm font-medium text-stone-700">Standard Delivery Fee</label>
                      <input
                        type="number"
                        name="deliveryFee"
                        id="deliveryFee"
                        value={settings.deliveryFee}
                        onChange={handleInputChange}
                        className="mt-1 block w-full border border-stone-300 rounded-lg shadow-sm py-2 px-3 focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm"
                      />
                    </div>

                    <div>
                      <label htmlFor="freeDeliveryThreshold" className="block text-sm font-medium text-stone-700">Free Delivery Threshold</label>
                      <input
                        type="number"
                        name="freeDeliveryThreshold"
                        id="freeDeliveryThreshold"
                        value={settings.freeDeliveryThreshold}
                        onChange={handleInputChange}
                        className="mt-1 block w-full border border-stone-300 rounded-lg shadow-sm py-2 px-3 focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm"
                      />
                    </div>

                    <div className="sm:col-span-2 space-y-4 pt-4 border-t border-stone-100">
                      <h3 className="text-sm font-bold text-stone-900">Accepted Payment Methods</h3>
                      <div className="flex items-center">
                        <input
                          id="enableCod"
                          name="enableCod"
                          type="checkbox"
                          checked={settings.enableCod}
                          onChange={handleInputChange}
                          className="h-4 w-4 text-green-600 focus:ring-green-500 border-stone-300 rounded"
                        />
                        <label htmlFor="enableCod" className="ml-2 block text-sm text-stone-900">
                          Cash on Delivery (COD)
                        </label>
                      </div>
                      <div className="flex items-center">
                        <input
                          id="enableOnlinePayment"
                          name="enableOnlinePayment"
                          type="checkbox"
                          checked={settings.enableOnlinePayment}
                          onChange={handleInputChange}
                          className="h-4 w-4 text-green-600 focus:ring-green-500 border-stone-300 rounded"
                        />
                        <label htmlFor="enableOnlinePayment" className="ml-2 block text-sm text-stone-900">
                          Online Payments (Razorpay/Stripe)
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Email Settings */}
              {activeTab === 'email' && (
                <div className="space-y-6 animate-in fade-in">
                  <h2 className="text-lg font-bold text-stone-900 border-b border-stone-100 pb-4">Email Configuration (SMTP)</h2>
                  
                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label htmlFor="smtpHost" className="block text-sm font-medium text-stone-700">SMTP Host</label>
                      <input
                        type="text"
                        name="smtpHost"
                        id="smtpHost"
                        value={settings.smtpHost}
                        onChange={handleInputChange}
                        className="mt-1 block w-full border border-stone-300 rounded-lg shadow-sm py-2 px-3 focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm"
                      />
                    </div>

                    <div>
                      <label htmlFor="smtpPort" className="block text-sm font-medium text-stone-700">SMTP Port</label>
                      <input
                        type="text"
                        name="smtpPort"
                        id="smtpPort"
                        value={settings.smtpPort}
                        onChange={handleInputChange}
                        className="mt-1 block w-full border border-stone-300 rounded-lg shadow-sm py-2 px-3 focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm"
                      />
                    </div>

                    <div>
                      <label htmlFor="smtpUser" className="block text-sm font-medium text-stone-700">SMTP Username</label>
                      <input
                        type="text"
                        name="smtpUser"
                        id="smtpUser"
                        value={settings.smtpUser}
                        onChange={handleInputChange}
                        className="mt-1 block w-full border border-stone-300 rounded-lg shadow-sm py-2 px-3 focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm"
                      />
                    </div>
                    
                    <div className="sm:col-span-2 pt-4 border-t border-stone-100">
                      <div className="flex items-center">
                        <input
                          id="adminEmailNotifications"
                          name="adminEmailNotifications"
                          type="checkbox"
                          checked={settings.adminEmailNotifications}
                          onChange={handleInputChange}
                          className="h-4 w-4 text-green-600 focus:ring-green-500 border-stone-300 rounded"
                        />
                        <label htmlFor="adminEmailNotifications" className="ml-2 block text-sm text-stone-900">
                          Receive email notifications for new orders and bulk requests
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Security Settings */}
              {activeTab === 'security' && (
                <div className="space-y-6 animate-in fade-in">
                  <h2 className="text-lg font-bold text-stone-900 border-b border-stone-100 pb-4">Security Preferences</h2>
                  
                  <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
                    <Shield className="h-5 w-5 text-amber-600 mt-0.5" />
                    <div>
                      <h3 className="text-sm font-bold text-amber-800">Password Requirements</h3>
                      <p className="text-sm text-amber-700 mt-1">
                        Enforce strong passwords for all admin and staff accounts. Minimum 8 characters, including numbers and special characters.
                      </p>
                    </div>
                  </div>
                  
                  <div className="pt-4">
                    <button type="button" className="px-4 py-2 border border-stone-300 text-stone-700 rounded-lg font-medium hover:bg-stone-50 transition-colors shadow-sm">
                      Change Admin Password
                    </button>
                  </div>
                </div>
              )}

            </div>
            
            <div className="px-6 py-4 bg-stone-50 border-t border-stone-100 flex justify-end">
              <button
                type="submit"
                disabled={isSaving}
                className="px-6 py-2 bg-green-700 text-white rounded-lg font-bold hover:bg-green-800 transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {isSaving ? (
                  <>
                    <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" />
                    Save Changes
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

// Mock CheckCircle since it wasn't imported
const CheckCircle = ({ className }: { className?: string }) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>;

export default Settings;
