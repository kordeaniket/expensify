import mongoose from 'mongoose';

const categorySchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true },
    type: { type: String, enum: ['expense', 'income'], default: 'expense' },
    color: { type: String, default: '#F43F5E' },
    subcategories: { type: [String], default: [] },
  },
  { timestamps: true }
);

categorySchema.index({ user: 1, type: 1, name: 1 });

export default mongoose.model('Category', categorySchema);
