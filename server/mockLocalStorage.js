import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// In-memory storage (simulating MongoDB)
let leaderboardEntries = [];

// Try to load from localStorage (not available in node, but showing the concept)
console.log('Note: This is a mock server using in-memory storage instead of MongoDB');
console.log('In a browser environment, this would use localStorage');

// Sample data
const sampleEntries = [
  {
    _id: "1",
    name: "Alice",
    subjectId: "math",
    score: 9,
    totalQuestions: 10,
    percentage: 90,
    timestamp: new Date('2023-04-01T10:00:00Z')
  },
  {
    _id: "2",
    name: "Bob",
    subjectId: "math",
    score: 8,
    totalQuestions: 10,
    percentage: 80,
    timestamp: new Date('2023-04-02T11:00:00Z')
  },
  {
    _id: "3",
    name: "Charlie",
    subjectId: "math",
    score: 7,
    totalQuestions: 10,
    percentage: 70,
    timestamp: new Date('2023-04-03T12:00:00Z')
  },
  {
    _id: "4",
    name: "Diana",
    subjectId: "science",
    score: 9,
    totalQuestions: 10,
    percentage: 90,
    timestamp: new Date('2023-04-04T13:00:00Z')
  },
  {
    _id: "5",
    name: "Evan",
    subjectId: "science",
    score: 10,
    totalQuestions: 10,
    percentage: 100,
    timestamp: new Date('2023-04-05T14:00:00Z')
  }
];

// Initialize with sample data
leaderboardEntries = [...sampleEntries];

// Leaderboard routes
const leaderboardRouter = express.Router();

// Get all leaderboard entries
leaderboardRouter.get('/', (req, res) => {
  const limit = parseInt(req.query.limit) || 100;
  const sortedEntries = [...leaderboardEntries]
    .sort((a, b) => b.percentage - a.percentage)
    .slice(0, limit);

  res.json(sortedEntries);
});

// Get leaderboard entries by subject
leaderboardRouter.get('/subject/:subjectId', (req, res) => {
  const entries = leaderboardEntries
    .filter(entry => entry.subjectId === req.params.subjectId)
    .sort((a, b) => b.percentage - a.percentage);

  res.json(entries);
});

// Get top entries
leaderboardRouter.get('/top/:limit?', (req, res) => {
  const limit = parseInt(req.params.limit) || 10;
  const entries = [...leaderboardEntries]
    .sort((a, b) => b.percentage - a.percentage)
    .slice(0, limit);

  res.json(entries);
});

// Get user ranking
leaderboardRouter.get('/ranking/:name', (req, res) => {
  const { name } = req.params;
  const { subjectId } = req.query;

  let filteredEntries = [...leaderboardEntries];

  if (subjectId) {
    filteredEntries = filteredEntries.filter(entry => entry.subjectId === subjectId);
  }

  const sortedEntries = filteredEntries.sort((a, b) => b.percentage - a.percentage);
  const userIndex = sortedEntries.findIndex(entry =>
    entry.name.toLowerCase() === name.toLowerCase()
  );

  res.json({
    rank: userIndex === -1 ? 0 : userIndex + 1,
    total: sortedEntries.length
  });
});

// Add a new leaderboard entry
leaderboardRouter.post('/', (req, res) => {
  const { name, subjectId, score, totalQuestions, percentage } = req.body;

  if (!name || !subjectId || score === undefined || !totalQuestions || percentage === undefined) {
    return res.status(400).json({ message: "Missing required fields" });
  }

  const newEntry = {
    _id: Date.now().toString(), // Simple ID generation
    name,
    subjectId,
    score,
    totalQuestions,
    percentage,
    timestamp: new Date()
  };

  leaderboardEntries.push(newEntry);
  res.status(201).json(newEntry);
});

// Register routes
app.use('/api/leaderboard', leaderboardRouter);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Mock API is running (using in-memory storage)' });
});

// Start server
app.listen(PORT, () => {
  console.log(`Mock server is running on port ${PORT}`);
  console.log(`API available at http://localhost:${PORT}/api`);
});
