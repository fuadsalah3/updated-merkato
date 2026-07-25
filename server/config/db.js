import mongoose from 'mongoose';
import { resolveSrvToDirectUri } from './dns.js';

const connectDB = async () => {
  try {
    const uri = process.env.MONGO_URI;

    let conn;
    try {
      const directUri = await resolveSrvToDirectUri(uri);
      conn = await mongoose.connect(directUri, {
        serverSelectionTimeoutMS: 15000,
      });
    } catch (srvError) {
      console.warn('SRV resolution failed, falling back to original URI:', srvError.message);
      conn = await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 15000,
      });
    }

    console.log(`MongoDB connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB connection error: ${error.message}`);
    process.exit(1);
  }
};

export default connectDB;
