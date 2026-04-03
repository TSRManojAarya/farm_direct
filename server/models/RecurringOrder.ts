import mongoose from 'mongoose';

const recurringOrderSchema = new mongoose.Schema({
  buyerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  product: { type: String, required: true },
  quantity: { type: Number, required: true }, // in kg
  schedule: { type: String, required: true }, // e.g., 'daily', 'weekly'
  startDate: { type: Date, required: true },
  nextDeliveryDate: { type: Date },
  specialInstructions: { type: String },
  status: { 
    type: String, 
    enum: ['pending', 'approved', 'rejected', 'active', 'paused', 'cancelled'], 
    default: 'active' 
  },
}, { timestamps: true });

export default mongoose.model('RecurringOrder', recurringOrderSchema);
