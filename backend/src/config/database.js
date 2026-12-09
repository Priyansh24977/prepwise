import mongoose from 'mongoose';

async function connectToDB() {
  if (!process.env.MONGO_URL) throw new Error('MONGO_URL is missing from backend/.env');
  await mongoose.connect(process.env.MONGO_URL, { serverSelectionTimeoutMS: 10000 });
  console.log('MongoDB connected successfully.');
}

export default connectToDB;
