import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const familyMemberSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    mobile: { type: String, required: true, trim: true },
  },
  { _id: true }
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    mobile: { type: String, trim: true, index: true },
    password: { type: String, required: true, select: false },
    currency: { type: String, default: 'INR' },
    familyMembers: { type: [familyMemberSchema], default: [] },
  },
  { timestamps: true }
);

userSchema.index({ 'familyMembers.mobile': 1 });

userSchema.pre('save', async function (next) {
  if (this.isModified('password')) this.password = await bcrypt.hash(this.password, 10);
  next();
});
userSchema.methods.matchPassword = function (plain) {
  return bcrypt.compare(plain, this.password);
};

export default mongoose.model('User', userSchema);
