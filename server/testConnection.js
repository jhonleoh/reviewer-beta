import dotenv from 'dotenv';
import mongoose from 'mongoose';

// Load environment variables
dotenv.config();

// Function to test MongoDB connection
async function testConnection() {
  try {
    console.log('Testing MongoDB connection...');
    console.log(`Connection string: ${maskConnectionString(process.env.MONGODB_URI)}`);

    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);

    console.log('✅ Successfully connected to MongoDB');

    // Check if we can access the database
    const databases = await mongoose.connection.db.admin().listDatabases();
    console.log(`Available databases: ${databases.databases.map(db => db.name).join(', ')}`);

    // Get collections for the current database
    const collections = await mongoose.connection.db.listCollections().toArray();
    if (collections.length > 0) {
      console.log(`Collections in current database: ${collections.map(c => c.name).join(', ')}`);
    } else {
      console.log('No collections found in current database. This is normal for a new database.');
    }

  } catch (error) {
    console.error('❌ MongoDB connection failed:');
    console.error(error);
  } finally {
    // Close connection
    if (mongoose.connection.readyState === 1) {
      await mongoose.disconnect();
      console.log('MongoDB connection closed');
    }
  }
}

// Helper function to mask connection string for security
function maskConnectionString(uri) {
  if (!uri) return 'undefined';
  try {
    const url = new URL(uri);
    if (url.password) {
      return uri.replace(url.password, '********');
    }
    return uri;
  } catch (error) {
    return 'invalid connection string format';
  }
}

// Run the test
testConnection();
