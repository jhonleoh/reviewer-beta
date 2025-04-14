import express from 'express';
import LeaderboardEntry from '../models/leaderboardEntry.js';

const router = express.Router();

// Get all leaderboard entries
router.get('/', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 100;
    const entries = await LeaderboardEntry.find()
      .sort({ percentage: -1 })
      .limit(limit);
    res.json(entries);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get leaderboard entries by subject
router.get('/subject/:subjectId', async (req, res) => {
  try {
    const entries = await LeaderboardEntry.find({ subjectId: req.params.subjectId })
      .sort({ percentage: -1 });
    res.json(entries);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get top entries (across all subjects)
router.get('/top/:limit?', async (req, res) => {
  try {
    const limit = parseInt(req.params.limit) || 10;
    const entries = await LeaderboardEntry.find()
      .sort({ percentage: -1 })
      .limit(limit);
    res.json(entries);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get user ranking
router.get('/ranking/:name', async (req, res) => {
  try {
    const { name } = req.params;
    const { subjectId } = req.query;

    let query = {};
    if (subjectId) {
      query.subjectId = subjectId;
    }

    // Get all entries matching the query, sorted by percentage
    const allEntries = await LeaderboardEntry.find(query)
      .sort({ percentage: -1 });

    // Find the user's position
    const userIndex = allEntries.findIndex(entry =>
      entry.name.toLowerCase() === name.toLowerCase()
    );

    res.json({
      rank: userIndex === -1 ? 0 : userIndex + 1,
      total: allEntries.length
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Add a new leaderboard entry
router.post('/', async (req, res) => {
  try {
    const { name, subjectId, score, totalQuestions, percentage } = req.body;

    // Check for duplicate entry (same name, same subject, same score within the last 10 minutes)
    const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000);
    const existingEntry = await LeaderboardEntry.findOne({
      name: { $regex: new RegExp('^' + name + '$', 'i') }, // Case insensitive name match
      subjectId,
      score,
      totalQuestions,
      timestamp: { $gte: tenMinutesAgo }
    });

    if (existingEntry) {
      // A duplicate entry was found, return the existing entry
      console.log(`Duplicate entry prevented for ${name} on subject ${subjectId}`);
      return res.status(200).json(existingEntry);
    }

    // No duplicate found, create new entry
    const entry = new LeaderboardEntry({
      name,
      subjectId,
      score,
      totalQuestions,
      percentage
    });

    const newEntry = await entry.save();
    res.status(201).json(newEntry);
  } catch (error) {
    console.error('Error adding leaderboard entry:', error);
    res.status(400).json({ message: error.message });
  }
});

export default router;
