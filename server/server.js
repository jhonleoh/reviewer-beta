import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import leaderboardRoutes from './routes/leaderboard.js';
import subjectsRoutes from './routes/subjects.js';
import adminRoutes from './routes/admin.js'; // Added admin route

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Print connection string (masked) for debugging
const connectionString = process.env.MONGODB_URI || '';
const maskedConnectionString = connectionString.replace(/:[^:]*@/, ':******@');
console.log(`Attempting MongoDB connection to: ${maskedConnectionString}`);

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/leaderboard', leaderboardRoutes);
app.use('/api/subjects', subjectsRoutes);
app.use('/api/admin', adminRoutes); // Included admin route

// Enhanced health endpoint with more reliable MongoDB connection checking
app.get('/api/health', async (req, res) => {
  const mongoStatus = mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';

  // Add an active check - try to ping the database to verify the connection is fully working
  let activePingSuccess = false;

  if (mongoStatus === 'connected') {
    try {
      // Try to actually reach the database
      await mongoose.connection.db.admin().ping();
      activePingSuccess = true;
    } catch (error) {
      console.error('MongoDB ping failed:', error.message);
      // Keep activePingSuccess as false
    }
  }

  // Only report as connected if both readyState is 1 AND ping succeeded
  const finalMongoStatus = mongoStatus === 'connected' && activePingSuccess ? 'connected' : 'disconnected';

  // Add detailed info to help with troubleshooting
  res.json({
    status: 'ok',
    message: 'Reviewer API is running',
    mongodb: finalMongoStatus,
    mongodb_details: {
      readyState: mongoose.connection.readyState,
      active_ping: activePingSuccess
    }
  });
});

// Start server regardless of MongoDB connection
const server = app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI, {
  serverSelectionTimeoutMS: 5000, // Timeout after 5s instead of 30s
})
  .then(() => {
    console.log('✅ Connected to MongoDB successfully');
  })
  .catch((error) => {
    console.error('❌ Failed to connect to MongoDB:', error.message);
    // Log detailed error information
    if (error.name === 'MongoNetworkError') {
      console.error('Network error: Please check your MongoDB server connection.');
    } else if (error.name === 'MongoParseError') {
      console.error('Parse error: Please check your MongoDB connection string format.');
    } else {
      console.error('Unknown error occurred:', error);
    }
    // Continue running the server even if MongoDB connection fails
    console.log('Server will continue to run with limited functionality');
  });

// Handle 404
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Server error:', err.stack);
  res.status(500).json({ message: 'Something went wrong on the server' });
});

// Handle graceful shutdown
process.on('SIGINT', () => {
  server.close(() => {
    console.log('Server closed');
    mongoose.connection.close(false, () => {
      console.log('MongoDB connection closed');
      process.exit(0);
    });
  });
});
