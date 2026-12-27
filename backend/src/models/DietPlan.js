import mongoose from 'mongoose';

const dietPlanSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    planMode: {
      type: String,
      enum: ['daily', 'weekly'],
      default: 'daily',
      required: true,
      index: true,
    },
    date: { type: String, default: '', trim: true, index: true }, // YYYY-MM-DD for daily
    dayOfWeek: {
      type: String,
      enum: ['', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      default: '',
      index: true,
    },
    mealType: { type: String, required: true, trim: true, default: 'Breakfast' },
    title: { type: String, required: true, trim: true },
    foodItems: { type: String, default: '', trim: true },
    time: { type: String, default: '', trim: true },
    calories: { type: Number, default: 0, min: 0 },
    protein: { type: Number, default: 0, min: 0 },
    carbs: { type: Number, default: 0, min: 0 },
    fats: { type: Number, default: 0, min: 0 },
    fiber: { type: Number, default: 0, min: 0 },
    completed: { type: Boolean, default: false },
    color: { type: String, default: '#10B981' },
    notes: { type: String, default: '', trim: true },
  },
  { timestamps: true }
);

dietPlanSchema.index({ user: 1, planMode: 1, date: 1 });
dietPlanSchema.index({ user: 1, planMode: 1, dayOfWeek: 1 });

export default mongoose.model('DietPlan', dietPlanSchema);
