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

// Add a new leaderboard entry with strict duplicate prevention
router.post('/', async (req, res) => {
  try {
    const { name, subjectId, score, totalQuestions, percentage } = req.body;

    console.log(`Received leaderboard entry request: ${name}, ${subjectId}, score: ${score}/${totalQuestions}`);

    // Get normalized name for case-insensitive comparison
    const normalizedName = name.trim().toLowerCase();

    // Check for exact duplicate entry in the last 5 minutes
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
    const exactDuplicate = await LeaderboardEntry.findOne({
      // Use regex for case-insensitive match
      name: { $regex: new RegExp(`^${normalizedName}$`, 'i') },
      subjectId,
      score,
      totalQuestions,
      percentage,
      timestamp: { $gte: fiveMinutesAgo }
    });

    if (exactDuplicate) {
      console.log(`Prevented exact duplicate for ${name} on subject ${subjectId}`);
      return res.status(200).json(exactDuplicate);
    }

    // Check if the same user has submitted multiple entries for the same subject recently
    // Only allow one entry per 5 minutes for the same user/subject combination
    const recentUserEntry = await LeaderboardEntry.findOne({
      name: { $regex: new RegExp(`^${normalizedName}$`, 'i') },
      subjectId,
      timestamp: { $gte: fiveMinutesAgo }
    });

    if (recentUserEntry) {
      console.log(`User ${name} already submitted for subject ${subjectId} in the last 5 minutes. Updating instead.`);
      // Update the existing entry instead of creating a new one
      recentUserEntry.score = score;
      recentUserEntry.totalQuestions = totalQuestions;
      recentUserEntry.percentage = percentage;
      recentUserEntry.timestamp = new Date(); // Update timestamp

      const updatedEntry = await recentUserEntry.save();
      return res.status(200).json(updatedEntry);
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
    console.log(`Created new leaderboard entry for ${name}: ${newEntry._id}`);

    res.status(201).json(newEntry);
  } catch (error) {
    console.error('Error adding leaderboard entry:', error);
    res.status(400).json({ message: error.message });
  }
});

export default router;
