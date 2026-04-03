import mongoose from 'mongoose';

const bulkOrderSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  businessName: { type: String, required: true },
  product: { type: String, required: true },
  quantity: { type: Number, required: true }, // in kg
  location: { type: String, required: true },
  requiredDeliveryDate: { type: Date, required: true },
  contact: {
    name: { type: String, required: true },
    phone: { type: String, required: true },
    email: { type: String, required: true }
  },
  status: { 
    type: String, 
    enum: ['pending', 'approved', 'rejected', 'delivered'], 
    default: 'pending' 
  },
  negotiatedPrice: { type: Number },
  requestedPrice: { type: Number },
  negotiationStatus: { 
    type: String, 
    enum: ['none', 'requested', 'countered', 'accepted', 'rejected'], 
    default: 'none' 
  },
  lastMessage: { type: String }
}, { timestamps: true });

export default mongoose.model('BulkOrder', bulkOrderSchema);
