import dotenv from 'dotenv';
import mongoose from 'mongoose';

// Load environment variables
dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI;
if (!MONGODB_URI) {
  console.error('MongoDB URI is not defined in the environment variables');
  process.exit(1);
}

// Mask the connection string for logging
const maskedUri = MONGODB_URI.replace(/:[^:]*@/, ':****@');
console.log(`Attempting connection to MongoDB: ${maskedUri}`);

// Set a shorter timeout
const connectOpts = {
  serverSelectionTimeoutMS: 5000,
  connectTimeoutMS: 5000,
};

async function testConnection() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI, connectOpts);

    console.log('✅ Connected to MongoDB Successfully!');

    // List available databases
    const adminDb = mongoose.connection.db.admin();
    const dbInfo = await adminDb.listDatabases();
    console.log(`Available databases: ${dbInfo.databases.map(db => db.name).join(', ')}`);

    // Success!
    return true;
  } catch (error) {
    console.error('❌ MongoDB Connection Error:', error.message);

    // More detailed diagnostics
    if (error.name === 'MongoServerSelectionError') {
      console.error('Server selection timed out. Possible causes:');
      console.error('- Network connectivity issues');
      console.error('- MongoDB Atlas whitelist restrictions');
      console.error('- Incorrect connection string');
    }

    if (error.name === 'MongoParseError') {
      console.error('Connection string parse error. Please check the format.');
    }

    if (error.cause?.code === 'ENOTFOUND') {
      console.error(`Hostname not found: ${error.cause.hostname}`);
    }

    if (error.message.includes('authentication failed')) {
      console.error('Authentication failed. Check username and password.');
    }

    return false;
  } finally {
    // Always disconnect
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
      console.log('Disconnected from MongoDB');
    }
  }
}

// Run the test
testConnection()
  .then(success => {
    console.log(`Test ${success ? 'PASSED' : 'FAILED'}`);
    process.exit(success ? 0 : 1);
  })
  .catch(err => {
    console.error('Unexpected error:', err);
    process.exit(1);
  });
