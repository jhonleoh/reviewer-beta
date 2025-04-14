import mongoose from 'mongoose';
import dotenv from 'dotenv';
import LeaderboardEntry from './models/leaderboardEntry.js';

// Load environment variables
dotenv.config();

// Sample data
const sampleEntries = [
  {
    name: "Alice",
    subjectId: "math",
    score: 9,
    totalQuestions: 10,
    percentage: 90,
    timestamp: new Date('2023-04-01T10:00:00Z')
  },
  {
    name: "Bob",
    subjectId: "math",
    score: 8,
    totalQuestions: 10,
    percentage: 80,
    timestamp: new Date('2023-04-02T11:00:00Z')
  },
  {
    name: "Charlie",
    subjectId: "math",
    score: 7,
    totalQuestions: 10,
    percentage: 70,
    timestamp: new Date('2023-04-03T12:00:00Z')
  },
  {
    name: "Diana",
    subjectId: "science",
    score: 9,
    totalQuestions: 10,
    percentage: 90,
    timestamp: new Date('2023-04-04T13:00:00Z')
  },
  {
    name: "Evan",
    subjectId: "science",
    score: 10,
    totalQuestions: 10,
    percentage: 100,
    timestamp: new Date('2023-04-05T14:00:00Z')
  },
  {
    name: "Fiona",
    subjectId: "english",
    score: 8,
    totalQuestions: 10,
    percentage: 80,
    timestamp: new Date('2023-04-06T15:00:00Z')
  },
  {
    name: "George",
    subjectId: "english",
    score: 7,
    totalQuestions: 10,
    percentage: 70,
    timestamp: new Date('2023-04-07T16:00:00Z')
  },
  {
    name: "Hannah",
    subjectId: "history",
    score: 10,
    totalQuestions: 10,
    percentage: 100,
    timestamp: new Date('2023-04-08T17:00:00Z')
  },
  {
    name: "Ian",
    subjectId: "history",
    score: 9,
    totalQuestions: 10,
    percentage: 90,
    timestamp: new Date('2023-04-09T18:00:00Z')
  },
  {
    name: "Julia",
    subjectId: "chem",
    score: 8,
    totalQuestions: 10,
    percentage: 80,
    timestamp: new Date('2023-04-10T19:00:00Z')
  }
];

// Connect to MongoDB
const seedDatabase = async () => {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    console.log('Clearing existing data...');
    await LeaderboardEntry.deleteMany({});
    console.log('Existing data cleared');

    // Insert sample data
    console.log('Inserting sample data...');
    await LeaderboardEntry.insertMany(sampleEntries);
    console.log(`${sampleEntries.length} sample entries inserted`);

    console.log('Database seeding completed!');
  } catch (error) {
    console.error('Error seeding database:', error);
  } finally {
    // Close the connection
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
};

// Run the seeder
seedDatabase();
