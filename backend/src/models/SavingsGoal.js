import mongoose from 'mongoose';

const contributionSchema = new mongoose.Schema(
  {
    amount: { type: Number, required: true },
    note: { type: String, default: '', trim: true },
    date: { type: Date, default: Date.now },
  },
  { _id: true }
);

const savingsGoalSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true },
    category: { type: String, default: 'Emergency Fund', trim: true },
    targetAmount: { type: Number, required: true },
    savedAmount: { type: Number, default: 0 },
    targetDate: { type: Date },
    priority: { type: String, enum: ['High', 'Medium', 'Low'], default: 'Medium' },
    color: { type: String, default: '#F2B93B' },
    notes: { type: String, default: '', trim: true },
    status: { type: String, enum: ['Active', 'Completed', 'Paused'], default: 'Active' },
    contributions: { type: [contributionSchema], default: [] },
  },
  { timestamps: true }
);

savingsGoalSchema.index({ user: 1, status: 1 });

export default mongoose.model('SavingsGoal', savingsGoalSchema);
