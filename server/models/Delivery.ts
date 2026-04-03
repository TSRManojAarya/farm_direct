import mongoose from 'mongoose';

const deliverySchema = new mongoose.Schema({
  orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true },
  deliveryPartnerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: { 
    type: String, 
    enum: ['Assigned', 'Picked from warehouse', 'Out for delivery', 'Delivered', 'Delivery failed'], 
    default: 'Assigned' 
  },
  deliveryProof: {
    url: { type: String },
    notes: { type: String },
    uploadedAt: { type: Date }
  },
  deliveryTime: { type: Date }
}, { timestamps: true });

export default mongoose.model('Delivery', deliverySchema);
