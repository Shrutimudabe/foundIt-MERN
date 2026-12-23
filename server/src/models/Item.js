import mongoose from 'mongoose';
const itemSchema = new mongoose.Schema({
  type: { type: String, enum: ['lost', 'found'], required: true, index: true },
  title: { type: String, required: true, trim: true, minlength: 3, maxlength: 100 },
  description: { type: String, required: true, trim: true, minlength: 10, maxlength: 1000 },
  category: { type: String, required: true, enum: ['Electronics','Accessories','Bags','Documents','Clothing','Keys','Books','Other'], index: true },
  location: { type: String, required: true, trim: true, maxlength: 120 },
  eventDate: { type: Date, required: true },
  imageUrl: { type: String, default: '' },
  status: { type: String, enum: ['open','claimed','resolved'], default: 'open', index: true },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true }
}, { timestamps: true });
itemSchema.index({ title: 'text', description: 'text', location: 'text' });
export default mongoose.model('Item', itemSchema);
