import mongoose from 'mongoose';

const transactionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, trim: true },
    amount: { type: Number, required: true },
    type: { type: String, enum: ['income', 'expense'], default: 'expense' },
    category: { type: String, default: 'General' },
    subcategory: { type: String, default: '' },
    paymentMode: { type: String, default: 'Cash' },
    receivedIn: { type: String, default: 'Card' },
    date: { type: Date, default: Date.now },
    note: String,
  },
  { timestamps: true }
);
transactionSchema.index({ user: 1, date: -1 });

export default mongoose.model('Transaction', transactionSchema);
