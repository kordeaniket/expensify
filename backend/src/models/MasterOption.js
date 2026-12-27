import mongoose from 'mongoose';

const masterOptionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    group: {
      type: String,
      enum: [
        'goal_category',
        'plan_category',
        'place_category',
        'book_genre',
        'document_type',
        'company_doc_type',
        'company_name',
        'diet_meal_type',
        'trade_strategy',
        'trade_broker',
      ],
      required: true,
      index: true,
    },
    name: { type: String, required: true, trim: true },
    color: { type: String, default: '#F2B93B' },
  },
  { timestamps: true }
);

masterOptionSchema.index({ user: 1, group: 1, name: 1 });

export default mongoose.model('MasterOption', masterOptionSchema);
