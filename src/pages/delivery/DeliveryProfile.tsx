import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { User, Phone, Mail, Truck, MapPin, Shield, CheckCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const DeliveryProfile = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    vehicleType: '',
    licenseNumber: '',
    deliveryRegion: ''
  });

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await fetch('/api/delivery-partner/profile', {
          headers: {
            Authorization: `Bearer ${user?.token}`
          }
        });
        const data = await response.json();
        if (response.ok) {
          setProfile(data);
          setFormData({
            name: data.name || '',
            phone: data.phone || '',
            vehicleType: data.vehicleType || 'Mini Truck',
            licenseNumber: data.licenseNumber || '',
            deliveryRegion: data.deliveryRegion || ''
          });
        }
      } catch (error) {
        console.error('Error fetching profile:', error);
      } finally {
        setLoading(false);
      }
    };

    if (user?.token) {
      fetchProfile();
    }
  }, [user]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMessage('');

    try {
      const response = await fetch('/api/delivery-partner/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user?.token}`
        },
        body: JSON.stringify(formData)
      });

      if (response.ok) {
        setSuccessMessage('Profile updated successfully!');
        setTimeout(() => setSuccessMessage(''), 3000);
      }
    } catch (error) {
      console.error('Error updating profile:', error);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center h-full">Loading profile...</div>;
  }

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-stone-900">My Profile</h1>
        <p className="text-stone-500 mt-1">Manage your personal and vehicle details.</p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-stone-100 overflow-hidden">
        <div className="p-6 sm:p-8 border-b border-stone-100 bg-stone-50/50 flex flex-col sm:flex-row items-center gap-6">
          <div className="h-24 w-24 bg-green-100 text-green-700 rounded-full flex items-center justify-center text-3xl font-bold shadow-inner">
            {formData.name.charAt(0).toUpperCase() || 'D'}
          </div>
          <div className="text-center sm:text-left">
            <h2 className="text-2xl font-bold text-stone-900">{formData.name}</h2>
            <p className="text-stone-500 flex items-center justify-center sm:justify-start gap-2 mt-1">
              <Shield className="h-4 w-4 text-green-500" /> Verified Delivery Partner
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6">
          {successMessage && (
            <div className="bg-green-50 text-green-800 p-4 rounded-xl flex items-center gap-3 border border-green-100">
              <CheckCircle className="h-5 w-5 text-green-500" />
              <p className="text-sm font-medium">{successMessage}</p>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-bold text-stone-700 flex items-center gap-2">
                <User className="h-4 w-4 text-stone-400" /> Full Name
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="w-full px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500"
                required
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-stone-700 flex items-center gap-2">
                <Mail className="h-4 w-4 text-stone-400" /> Email Address
              </label>
              <input
                type="email"
                value={profile?.email || ''}
                disabled
                className="w-full px-4 py-2.5 bg-stone-100 border border-stone-200 rounded-xl text-stone-500 cursor-not-allowed"
              />
              <p className="text-xs text-stone-400">Email cannot be changed.</p>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-stone-700 flex items-center gap-2">
                <Phone className="h-4 w-4 text-stone-400" /> Phone Number
              </label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                className="w-full px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500"
                required
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-stone-700 flex items-center gap-2">
                <MapPin className="h-4 w-4 text-stone-400" /> Assigned Region
              </label>
              <input
                type="text"
                name="deliveryRegion"
                value={formData.deliveryRegion}
                onChange={handleChange}
                className="w-full px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>
          </div>

          <div className="pt-6 border-t border-stone-100">
            <h3 className="text-lg font-bold text-stone-900 mb-4 flex items-center gap-2">
              <Truck className="h-5 w-5 text-stone-400" /> Vehicle Information
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-bold text-stone-700">Vehicle Type</label>
                <select
                  name="vehicleType"
                  value={formData.vehicleType}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500"
                >
                  <option value="Bike">Bike</option>
                  <option value="Scooter">Scooter</option>
                  <option value="Mini Truck">Mini Truck</option>
                  <option value="Van">Van</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-stone-700">License Number</label>
                <input
                  type="text"
                  name="licenseNumber"
                  value={formData.licenseNumber}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 uppercase"
                />
              </div>
            </div>
          </div>

          <div className="pt-6 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-3 bg-green-600 text-white rounded-xl font-bold hover:bg-green-700 transition-colors disabled:opacity-70 flex items-center gap-2"
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default DeliveryProfile;
