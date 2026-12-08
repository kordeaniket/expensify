import mongoose from 'mongoose';

const paymentModeSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true },
    modeType: {
      type: String,
      enum: ['UPI / QR Code', 'Credit Card', 'Debit Card', 'Cash', 'Net Banking', 'Wallet'],
      default: 'UPI / QR Code',
    },
    color: { type: String, default: '#16C5D8' },
  },
  { timestamps: true }
);

paymentModeSchema.index({ user: 1, name: 1 });

export default mongoose.model('PaymentMode', paymentModeSchema);
