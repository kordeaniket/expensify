import mongoose from 'mongoose';

const assetSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true },
    assetClass: { type: String, required: true, default: 'Savings Account Balance', trim: true },
    currentValue: { type: Number, required: true, default: 0 },
    weightGrams: { type: Number, default: 0, min: 0 },
    description: { type: String, default: '', trim: true },
  },
  { timestamps: true }
);

assetSchema.index({ user: 1, assetClass: 1 });

export default mongoose.model('Asset', assetSchema);
