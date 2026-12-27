import mongoose from 'mongoose';

const documentSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    scope: {
      type: String,
      enum: ['personal', 'company'],
      default: 'personal',
      required: true,
      index: true,
    },
    companyName: { type: String, default: '', trim: true, index: true },
    docType: { type: String, required: true, trim: true },
    title: { type: String, default: '', trim: true },
    docNumber: { type: String, default: '', trim: true },
    holderName: { type: String, default: '', trim: true },
    issuedBy: { type: String, default: '', trim: true },
    issueDate: { type: String, default: '', trim: true },
    expiryDate: { type: String, default: '', trim: true },
    fileUrl: { type: String, default: '', trim: true },
    fileName: { type: String, default: '', trim: true },
    fileMimeType: { type: String, default: '', trim: true },
    fileSize: { type: Number, default: 0 },
    fileData: { type: String, default: '', select: false },
    hasFile: { type: Boolean, default: false },
    notes: { type: String, default: '', trim: true },
    color: { type: String, default: '#3B82F6' },
    isPinned: { type: Boolean, default: false },
  },
  { timestamps: true }
);

documentSchema.index({ user: 1, scope: 1, companyName: 1 });

export default mongoose.model('Document', documentSchema);
