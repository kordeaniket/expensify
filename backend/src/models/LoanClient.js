import mongoose from 'mongoose';

const ledgerEntrySchema = new mongoose.Schema(
  {
    entryType: {
      type: String,
      enum: ['principal_given', 'interest_received', 'principal_received'],
      required: true,
    },
    amount: { type: Number, required: true },
    date: { type: Date, default: Date.now },
    paymentMode: { type: String, default: 'Cash', trim: true },
    note: { type: String, default: '', trim: true },
    transactionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Transaction' },
  },
  { _id: true }
);

const loanClientSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    clientName: { type: String, required: true, trim: true },
    mobile: { type: String, default: '', trim: true },
    address: { type: String, default: '', trim: true },
    principalGiven: { type: Number, required: true, default: 0 },
    interestRate: { type: Number, required: true, default: 2 },
    rateType: { type: String, enum: ['monthly', 'yearly'], default: 'monthly' },
    startDate: { type: Date, default: Date.now },
    dueDate: { type: Date },
    status: { type: String, enum: ['Active', 'Settled'], default: 'Active' },
    notes: { type: String, default: '', trim: true },
    ledger: { type: [ledgerEntrySchema], default: [] },
  },
  { timestamps: true }
);

loanClientSchema.index({ user: 1, status: 1 });

export default mongoose.model('LoanClient', loanClientSchema);
