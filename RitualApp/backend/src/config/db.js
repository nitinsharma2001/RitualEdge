const mongoose = require('mongoose');

let isInMemory = false;

const connectDB = async () => {
  try {
    let uri = process.env.MONGODB_URI;

    try {
      await mongoose.connect(uri, { serverSelectionTimeoutMS: 3000 });
      console.log(`MongoDB Connected: ${mongoose.connection.host}`);
      return;
    } catch {
      console.log('Local MongoDB not available, starting in-memory server...');
      const { MongoMemoryServer } = require('mongodb-memory-server');
      const mongod = await MongoMemoryServer.create();
      uri = mongod.getUri();
      await mongoose.connect(uri);
      isInMemory = true;
      console.log(`MongoDB In-Memory Connected`);
    }
  } catch (error) {
    console.error(`Database connection error: ${error.message}`);
    process.exit(1);
  }
};

connectDB.isInMemory = () => isInMemory;

module.exports = connectDB;
