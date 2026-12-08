import mongoose from 'mongoose';

let cachedPromise = null;

export default async function connectDB() {
  if (mongoose.connection.readyState === 1) return;
  if (!process.env.MONGO_URI) throw new Error('MONGO_URI missing in backend/.env');
  if (!cachedPromise) {
    cachedPromise = mongoose.connect(process.env.MONGO_URI, { maxPoolSize: 10 }).then(() => {
      console.log('MongoDB connected');
    });
  }
  await cachedPromise;
}
