import mongoose from 'mongoose';

const bookSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true },
    author: { type: String, default: '', trim: true },
    genre: { type: String, default: 'Finance', trim: true },
    status: {
      type: String,
      enum: ['Want to Read', 'Reading', 'Completed'],
      default: 'Reading',
    },
    totalPages: { type: Number, default: 0 },
    currentPage: { type: Number, default: 0 },
    rating: { type: Number, min: 1, max: 5, default: 5 },
    price: { type: Number, default: 0 },
    isFavorite: { type: Boolean, default: false },
    color: { type: String, default: '#EC4899' },
    notes: { type: String, default: '', trim: true },
  },
  { timestamps: true }
);

bookSchema.index({ user: 1, status: 1 });

export default mongoose.model('Book', bookSchema);
