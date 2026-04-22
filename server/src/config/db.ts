import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { MongoMemoryServer } from 'mongodb-memory-server';

// Fix dotenv path relative to this file's compilation
dotenv.config({ path: '../../.env' }); 

const connectDB = async (): Promise<void> => {
  try {
    const uri = process.env.MONGODB_URI as string;
    
    try {
      if (uri && uri.includes('mongodb+srv')) {
         const conn = await mongoose.connect(uri);
         console.log(`✅ MongoDB Connected to Cloud: ${conn.connection.host}`);
         return;
      }
      
      // Try connecting to the provided local URI with a short timeout
      const conn = await mongoose.connect(uri || 'mongodb://127.0.0.1:27017/uservault-pro', { 
        serverSelectionTimeoutMS: 2000 
      });
      console.log(`✅ MongoDB Connected Local: ${conn.connection.host}`);
    } catch (err) {
      console.log('⚠️ Local MongoDB not found. Starting In-Memory MongoDB Server...');
      const mongoServer = await MongoMemoryServer.create();
      const memoryUri = mongoServer.getUri();
      const conn = await mongoose.connect(memoryUri);
      console.log(`✅ In-Memory MongoDB Connected: ${conn.connection.host}`);
    }
  } catch (error: any) {
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
    process.exit(1);
  }
};

export default connectDB;
