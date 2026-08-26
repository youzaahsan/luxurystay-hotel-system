import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

let mongoMemoryServer: MongoMemoryServer | null = null;

export const connectDB = async () => {
  try {
    let mongoUri = process.env.MONGO_URI;

    // In local development or container environments without a standalone MongoDB daemon,
    // spin up mongodb-memory-server automatically.
    if (!mongoUri || mongoUri.includes('127.0.0.1') || mongoUri.includes('localhost')) {
      try {
        console.log('Attempting connection to MongoDB server...');
        mongoose.set('strictQuery', false);
        
        // Try connecting to local mongo if running, with a short timeout
        await mongoose.connect(mongoUri || 'mongodb://127.0.0.1:27017/luxurystay', {
          serverSelectionTimeoutMS: 2000,
        });
        console.log('Connected to local MongoDB instance.');
        return;
      } catch (err) {
        console.log('Local standalone MongoDB not active. Launching embedded in-memory MongoDB engine...');
        mongoMemoryServer = await MongoMemoryServer.create();
        mongoUri = mongoMemoryServer.getUri();
      }
    }

    await mongoose.connect(mongoUri);
    console.log(`MongoDB Connected successfully at: ${mongoUri}`);
  } catch (error) {
    console.error('MongoDB connection failure:', error);
  }
};

export const closeDB = async () => {
  await mongoose.disconnect();
  if (mongoMemoryServer) {
    await mongoMemoryServer.stop();
  }
};
