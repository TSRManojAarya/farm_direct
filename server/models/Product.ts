import mongoose from 'mongoose';

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  category: { type: String, enum: ['fruit', 'vegetable', 'seasonal'], required: true },
  price: { type: Number, required: true }, // Price per kg
  description: { type: String },
  stock: { type: Number, default: 0 }, // Available stock in kg
  harvestDate: { type: Date },
  image: { type: String }, // URL to image
  status: { type: String, enum: ['available', 'pre-order'], default: 'available' },
  rating: { type: Number, default: 0 },
  numReviews: { type: Number, default: 0 }
}, { timestamps: true });

export default mongoose.model('Product', productSchema);
