const mongoose = require('mongoose');

module.exports = async function connectDB() {
  if (!process.env.MONGO_URI) throw new Error('MONGO_URI missing in backend/.env');
  await mongoose.connect(process.env.MONGO_URI, { maxPoolSize: 10 });
  console.log('MongoDB connected');
};
