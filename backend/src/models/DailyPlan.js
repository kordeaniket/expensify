import mongoose from 'mongoose';

const subtaskSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    done: { type: Boolean, default: false },
  },
  { _id: true }
);

const dailyPlanSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '', trim: true },
    date: { type: Date, required: true, default: Date.now, index: true },
    timeSlot: { type: String, default: '09:00 AM', trim: true },
    category: { type: String, default: 'Work', trim: true },
    priority: { type: String, enum: ['High', 'Medium', 'Low'], default: 'Medium' },
    estimatedBudget: { type: Number, default: 0 },
    isCompleted: { type: Boolean, default: false },
    completedAt: { type: Date },
    color: { type: String, default: '#8B5CF6' },
    subtasks: { type: [subtaskSchema], default: [] },
  },
  { timestamps: true }
);

dailyPlanSchema.index({ user: 1, date: 1, isCompleted: 1 });

export default mongoose.model('DailyPlan', dailyPlanSchema);
