import mongoose from 'mongoose';

const waterEntrySchema = new mongoose.Schema(
  {
    date: { type: String, required: true }, // YYYY-MM-DD
    glasses: { type: Number, default: 0, min: 0 },
  },
  { _id: false }
);

const dietGoalSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true },
    goalType: {
      type: String,
      enum: ['Weight Loss', 'Maintain', 'Muscle Gain', 'Healthy Living'],
      default: 'Healthy Living',
    },
    targetCalories: { type: Number, default: 2000, min: 0 },
    targetProtein: { type: Number, default: 80, min: 0 },
    targetCarbs: { type: Number, default: 220, min: 0 },
    targetFats: { type: Number, default: 60, min: 0 },
    targetWaterGlasses: { type: Number, default: 8, min: 1 },
    currentWeight: { type: Number, default: 0, min: 0 },
    targetWeight: { type: Number, default: 0, min: 0 },
    waterLogs: { type: [waterEntrySchema], default: [] },
  },
  { timestamps: true }
);

export default mongoose.model('DietGoal', dietGoalSchema);
