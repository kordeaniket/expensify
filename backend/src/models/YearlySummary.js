import mongoose from 'mongoose';

const yearlySummarySchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    year: { type: Number, required: true, min: 1990, max: 2100 },
    totalIncome: { type: Number, required: true, default: 0, min: 0 },
    totalExpense: { type: Number, required: true, default: 0, min: 0 },
    notes: { type: String, default: '', trim: true },
  },
  { timestamps: true }
);

yearlySummarySchema.index({ user: 1, year: 1 }, { unique: true });

export default mongoose.model('YearlySummary', yearlySummarySchema);
