import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  products: [{
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    quantity: { type: Number, required: true },
    price: { type: Number, required: true }
  }],
  totalAmount: { type: Number, required: true },
  deliveryAddress: { type: String, required: true },
  paymentMethod: { type: String, enum: ['COD', 'Online'], required: true },
  orderStatus: { 
    type: String, 
    enum: ['pending', 'preparing', 'shipped', 'delivered', 'cancelled'], 
    default: 'pending' 
  },
  deliverySlot: { type: String },
  transactionId: { type: String }
}, { timestamps: true });

export default mongoose.model('Order', orderSchema);
