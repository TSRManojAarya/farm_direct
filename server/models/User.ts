import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { 
    type: String, 
    enum: ['customer', 'wholesale', 'delivery', 'admin'], 
    default: 'customer' 
  },
  phone: { type: String },
  address: { type: String },
  // Wholesale specific fields
  businessName: { type: String },
  businessType: { type: String },
  gstNumber: { type: String },
  // Delivery partner specific fields
  vehicleType: { type: String },
  licenseNumber: { type: String },
  deliveryRegion: { type: String },
}, { timestamps: true });

export default mongoose.model('User', userSchema);
