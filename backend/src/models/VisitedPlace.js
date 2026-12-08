import mongoose from 'mongoose';

const visitedPlaceSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true },
    city: { type: String, default: '', trim: true },
    country: { type: String, default: 'India', trim: true },
    category: { type: String, default: 'Vacation', trim: true },
    visitDate: { type: Date, default: Date.now },
    rating: { type: Number, min: 1, max: 5, default: 5 },
    amountSpent: { type: Number, default: 0 },
    isFavorite: { type: Boolean, default: false },
    highlights: { type: [String], default: [] },
    notes: { type: String, default: '', trim: true },
  },
  { timestamps: true }
);

visitedPlaceSchema.index({ user: 1, visitDate: -1 });

export default mongoose.model('VisitedPlace', visitedPlaceSchema);
