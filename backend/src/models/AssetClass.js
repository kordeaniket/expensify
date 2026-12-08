import mongoose from 'mongoose';

const assetClassSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true },
    color: { type: String, default: '#16C5D8' },
  },
  { timestamps: true }
);

assetClassSchema.index({ user: 1, name: 1 });

export default mongoose.model('AssetClass', assetClassSchema);
