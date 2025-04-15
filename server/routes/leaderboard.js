import express from 'express';
import LeaderboardEntry from '../models/leaderboardEntry.js';
import UserPoints from '../models/userPoints.js';  // Import the new UserPoints model

const router = express.Router();

// Add a new leaderboard entry with reliable point accumulation
router.post('/', async (req, res) => {
  try {
    const { name, subjectId, score, totalQuestions, percentage } = req.body;

    console.log(`Received leaderboard entry request: ${name}, ${subjectId}, score: ${score}/${totalQuestions}, ${percentage}%`);

    // Create a new leaderboard entry
    const entry = new LeaderboardEntry({
      name,
      subjectId,
      score,
      totalQuestions,
      percentage
    });

    const newEntry = await entry.save();
    console.log(`Created new leaderboard entry for ${name}: ${newEntry._id}`);

    // Now update the UserPoints for this user (accumulating their total points)
    // Use findOneAndUpdate with upsert to create if not exists
    const normalizedName = name.trim().toLowerCase();

    // Find the user by normalized name (case-insensitive)
    let userPoints = await UserPoints.findOne({
      name: { $regex: new RegExp(`^${normalizedName}$`, 'i') }
    });

    if (userPoints) {
      // Update existing user points
      userPoints.totalPoints += score;
      userPoints.totalQuestions += totalQuestions;
      userPoints.lastUpdated = new Date();
      await userPoints.save();
      console.log(`Updated total points for ${name}: now at ${userPoints.totalPoints} points`);
    } else {
      // Create new user points record
      userPoints = new UserPoints({
        name,
        totalPoints: score,
        totalQuestions,
        lastUpdated: new Date()
      });
      await userPoints.save();
      console.log(`Created new user points record for ${name} with ${score} points`);
    }

    // Return both the new entry and current user points
    res.status(201).json({
      entry: newEntry,
      userPoints: {
        name: userPoints.name,
        totalPoints: userPoints.totalPoints,
        totalQuestions: userPoints.totalQuestions
      }
    });
  } catch (error) {
    console.error('Error adding leaderboard entry:', error);
    res.status(400).json({ message: error.message });
  }
});

// Get user total points
router.get('/user-points/:name', async (req, res) => {
  try {
    const { name } = req.params;
    const normalizedName = name.trim().toLowerCase();

    // Find user points by name
    const userPoints = await UserPoints.findOne({
      name: { $regex: new RegExp(`^${normalizedName}$`, 'i') }
    });

    if (!userPoints) {
      return res.json({
        name,
        totalPoints: 0,
        totalQuestions: 0
      });
    }

    res.json({
      name: userPoints.name,
      totalPoints: userPoints.totalPoints,
      totalQuestions: userPoints.totalQuestions
    });
  } catch (error) {
    console.error('Error fetching user points:', error);
    res.status(500).json({ message: error.message });
  }
});

// Get top users by total points
router.get('/top-users/:limit?', async (req, res) => {
  try {
    const limit = parseInt(req.params.limit) || 10;

    // Directly get users sorted by total points from UserPoints model
    const topUsers = await UserPoints
      .find()
      .sort({ totalPoints: -1 })
      .limit(limit);

    // Format and return the results
    const formattedUsers = topUsers.map(user => ({
      name: user.name,
      totalPoints: user.totalPoints,
      totalQuestions: user.totalQuestions,
      // Calculate average percentage
      averagePercentage: user.totalQuestions > 0
        ? parseFloat(((user.totalPoints / user.totalQuestions) * 100).toFixed(1))
        : 0
    }));

    res.json(formattedUsers);
  } catch (error) {
    console.error('Error fetching top users:', error);
    res.status(500).json({ message: error.message });
  }
});

// Get user ranking with total points
router.get('/ranking/:name', async (req, res) => {
  try {
    const { name } = req.params;
    const { subjectId } = req.query;
    const normalizedName = name.trim().toLowerCase();

    // First, get user's points
    const userPoints = await UserPoints.findOne({
      name: { $regex: new RegExp(`^${normalizedName}$`, 'i') }
    });

    // Default points if user not found
    const totalPoints = userPoints ? userPoints.totalPoints : 0;

    // If looking for ranking in a specific subject
    if (subjectId) {
      // Get all entries for this subject
      const allEntries = await LeaderboardEntry.find({ subjectId })
        .sort({ percentage: -1 });

      // Find the user's entry for this subject
      const userIndex = allEntries.findIndex(entry =>
        entry.name.toLowerCase() === normalizedName
      );

      return res.json({
        rank: userIndex === -1 ? 0 : userIndex + 1,
        total: allEntries.length,
        totalPoints // Include the total accumulated points
      });
    } else {
      // For overall ranking, get all users by total points
      const allUsers = await UserPoints.find().sort({ totalPoints: -1 });

      // Find user position
      const userIndex = allUsers.findIndex(user =>
        user.name.toLowerCase() === normalizedName
      );

      return res.json({
        rank: userIndex === -1 ? 0 : userIndex + 1,
        total: allUsers.length,
        totalPoints
      });
    }
  } catch (error) {
    console.error(`Error fetching ranking for ${name}:`, error);
    res.status(500).json({ message: error.message });
  }
});

// Keep the other existing routes...

// Get all leaderboard entries
router.get('/', async (req, res) => {
  try {
    const entries = await LeaderboardEntry.find().sort({ timestamp: -1 });
    res.json(entries);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get entries by subject
router.get('/subject/:subjectId', async (req, res) => {
  try {
    const { subjectId } = req.params;
    const entries = await LeaderboardEntry.find({ subjectId }).sort({ percentage: -1 });
    res.json(entries);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get top entries
router.get('/top/:limit?', async (req, res) => {
  try {
    const limit = parseInt(req.params.limit) || 10;
    const entries = await LeaderboardEntry.find().sort({ percentage: -1 }).limit(limit);
    res.json(entries);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get user history (all entries for a specific user)
router.get('/history/:name', async (req, res) => {
  try {
    const { name } = req.params;
    const { limit } = req.query;
    const normalizedName = name.trim().toLowerCase();

    const limitValue = parseInt(limit) || 50;

    // Get user's entries
    const entries = await LeaderboardEntry.find({
      name: { $regex: new RegExp(`^${normalizedName}$`, 'i') }
    })
    .sort({ timestamp: -1 })
    .limit(limitValue);

    // Get user's total points
    const userPoints = await UserPoints.findOne({
      name: { $regex: new RegExp(`^${normalizedName}$`, 'i') }
    });

    // Calculate stats
    let totalPoints = userPoints ? userPoints.totalPoints : 0;
    let totalQuestions = userPoints ? userPoints.totalQuestions : 0;
    const averagePercentage = totalQuestions > 0 ? (totalPoints / totalQuestions) * 100 : 0;

    // Count unique subjects
    const uniqueSubjects = new Set(entries.map(entry => entry.subjectId));

    res.json({
      entries,
      stats: {
        totalEntries: entries.length,
        totalPoints,
        totalQuestions,
        averagePercentage,
        uniqueSubjects: uniqueSubjects.size
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
