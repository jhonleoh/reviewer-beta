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

// Get user ranking with total points - updated to use userId when available
router.get('/ranking/:name', async (req, res) => {
  try {
    const { name } = req.params;
    const { subjectId, userId } = req.query;

    let query = {};
    let userEntries = [];

    // Get all entries for this user - prefer userId if available
    if (userId) {
      userEntries = await LeaderboardEntry.find({ userId }).sort({ timestamp: -1 });
    } else {
      userEntries = await LeaderboardEntry.find({
        name: { $regex: new RegExp(`^${name}$`, 'i') }
      }).sort({ timestamp: -1 });
    }

    // Calculate total points from ALL entries (accumulate all points)
    let totalPoints = 0;
    let bestScoreBySubject = {};
    let totalQuestions = 0;

    // Sum all points from all entries
    userEntries.forEach(entry => {
      totalPoints += entry.score;

      // Still track best scores per subject for other calculations
      if (!bestScoreBySubject[entry.subjectId] ||
          entry.percentage > bestScoreBySubject[entry.subjectId].percentage) {
        bestScoreBySubject[entry.subjectId] = entry;
      }
    });

    // Sum up the questions from best scores for consistency in percentage calculations
    Object.values(bestScoreBySubject).forEach(entry => {
      totalQuestions += entry.totalQuestions;
    });

    if (subjectId) {
      query.subjectId = subjectId;
    }

    // If we have a userId, use it for more accurate ranking
    if (userId) {
      query = { ...query, userId };
    } else {
      query = { ...query, name: { $regex: new RegExp(`^${name}$`, 'i') } };
    }

    // Get all entries matching the query, sorted by percentage
    const allEntries = await LeaderboardEntry.find(query)
      .sort({ percentage: -1 });

    // Find the user's position
    const userIndex = allEntries.findIndex(entry =>
      userId ? entry.userId === userId : entry.name.toLowerCase() === name.toLowerCase()
    );

    res.json({
      rank: userIndex === -1 ? 0 : userIndex + 1,
      total: allEntries.length,
      totalPoints,
      totalQuestions
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get user history (all entries for a specific user) - updated to use userId
router.get('/history/:name', async (req, res) => {
  try {
    const { name } = req.params;
    const { limit, userId } = req.query;

    const limitValue = parseInt(limit) || 50;
    let query = {};

    // If userId is provided, use it for more accurate user identification
    if (userId) {
      query.userId = userId;
    } else {
      query.name = { $regex: new RegExp(`^${name}$`, 'i') };
    }

    const entries = await LeaderboardEntry.find(query)
    .sort({ timestamp: -1 })
    .limit(limitValue);

    // Calculate total stats
    const bestScoreBySubject = {};
    let totalPoints = 0;

    // Sum ALL points from ALL entries
    entries.forEach(entry => {
      // Add to total points
      totalPoints += entry.score;

      // Track best score per subject for average calculation
      if (!bestScoreBySubject[entry.subjectId] ||
          entry.percentage > bestScoreBySubject[entry.subjectId].percentage) {
        bestScoreBySubject[entry.subjectId] = entry;
      }
    });

    let totalQuestions = 0;

    // Sum questions from best scores for average calculation
    Object.values(bestScoreBySubject).forEach(entry => {
      totalQuestions += entry.totalQuestions;
    });

    const averagePercentage = totalQuestions > 0 ? (totalPoints / totalQuestions) * 100 : 0;

    res.json({
      entries,
      stats: {
        totalEntries: entries.length,
        totalPoints,
        totalQuestions,
        averagePercentage,
        uniqueSubjects: Object.keys(bestScoreBySubject).length
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get top users by accumulated points - updated to better handle userIds
router.get('/top-users/:limit?', async (req, res) => {
  try {
    const limit = parseInt(req.params.limit) || 10;

    // Get all entries
    const allEntries = await LeaderboardEntry.find();

    // Group entries by user - prefer userId if available
    const userMap = {};

    allEntries.forEach(entry => {
      // Use userId if available, otherwise fall back to normalized name
      const userKey = entry.userId || entry.name.toLowerCase();

      if (!userMap[userKey]) {
        userMap[userKey] = {
          name: entry.name,
          userId: entry.userId, // Store userId if available
          entries: [],
          subjectScores: {},
          totalPoints: 0,
          totalQuestions: 0,
          latestTimestamp: entry.timestamp
        };
      }

      userMap[userKey].entries.push(entry);

      // Add points from every entry - this accumulates ALL points
      userMap[userKey].totalPoints += entry.score;

      // Update latest timestamp
      if (new Date(entry.timestamp) > new Date(userMap[userKey].latestTimestamp)) {
        userMap[userKey].latestTimestamp = entry.timestamp;
      }
    });

    // Calculate best scores for each subject (for average percentage only)
    Object.values(userMap).forEach(user => {
      user.entries.forEach(entry => {
        if (!user.subjectScores[entry.subjectId] ||
            entry.percentage > user.subjectScores[entry.subjectId].percentage) {
          user.subjectScores[entry.subjectId] = entry;
        }
      });

      // Calculate total from best scores (for average percentage)
      let totalPointsForAverage = 0;
      let totalQuestionsForAverage = 0;

      Object.values(user.subjectScores).forEach(entry => {
        totalPointsForAverage += entry.score;
        totalQuestionsForAverage += entry.totalQuestions;
      });

      // Calculate average percentage using best scores only
      user.averagePercentage = totalQuestionsForAverage > 0
        ? (totalPointsForAverage / totalQuestionsForAverage) * 100
        : 0;

      // Store total questions from best scores for consistency
      user.totalQuestions = totalQuestionsForAverage;

      // Count unique subjects
      user.subjectCount = Object.keys(user.subjectScores).length;
    });

    // Convert to array and sort by total points
    const topUsers = Object.values(userMap)
      .sort((a, b) => b.totalPoints - a.totalPoints)
      .slice(0, limit)
      .map(user => ({
        name: user.name,
        userId: user.userId, // Include userId if available
        totalPoints: user.totalPoints,
        totalQuestions: user.totalQuestions,
        averagePercentage: parseFloat(user.averagePercentage.toFixed(1)),
        subjectCount: user.subjectCount,
        latestTimestamp: user.latestTimestamp
      }));

    res.json(topUsers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Add a new leaderboard entry with strict duplicate prevention
router.post('/', async (req, res) => {
  try {
    const { name, subjectId, score, totalQuestions, percentage, userId } = req.body;

    console.log(`Received leaderboard entry request: ${name}, ${subjectId}, score: ${score}/${totalQuestions}, ${percentage}%${userId ? ', userId: ' + userId : ''}`);

    // Check for exact duplicate entry in the last 5 minutes using userId if available
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
    let duplicateQuery = {
      subjectId,
      score,
      totalQuestions,
      percentage,
      timestamp: { $gte: fiveMinutesAgo }
    };

    // If userId is provided, use it for more accurate duplicate detection
    if (userId) {
      duplicateQuery.userId = userId;
    } else {
      // Get normalized name for case-insensitive comparison
      const normalizedName = name.trim().toLowerCase();
      duplicateQuery.name = { $regex: new RegExp(`^${normalizedName}$`, 'i') };
    }

    console.log(`Checking for exact duplicates since ${fiveMinutesAgo.toISOString()}`);

    const exactDuplicate = await LeaderboardEntry.findOne(duplicateQuery);

    if (exactDuplicate) {
      console.log(`Prevented exact duplicate for ${name} on subject ${subjectId}, ID: ${exactDuplicate._id}`);
      return res.status(200).json(exactDuplicate);
    }

    // Before creating a new entry, log existing entries for this user (by userId or name)
    let existingQuery = {};
    if (userId) {
      existingQuery.userId = userId;
    } else {
      const normalizedName = name.trim().toLowerCase();
      existingQuery.name = { $regex: new RegExp(`^${normalizedName}$`, 'i') };
    }

    const existingEntries = await LeaderboardEntry.find(existingQuery)
      .sort({ timestamp: -1 })
      .limit(5);

    if (existingEntries.length > 0) {
      console.log(`Found ${existingEntries.length} existing entries for ${name}${userId ? ' (userId: ' + userId + ')' : ''}:`);
      existingEntries.forEach((entry, idx) => {
        console.log(`${idx+1}. Subject: ${entry.subjectId}, Score: ${entry.score}/${entry.totalQuestions}, Date: ${entry.timestamp}`);
      });
    } else {
      console.log(`No previous entries found for ${name}${userId ? ' (userId: ' + userId + ')' : ''}`);
    }

    // No duplicate found, always create a new entry
    // This allows users to accumulate points by playing multiple times
    const entry = new LeaderboardEntry({
      name,
      userId, // Include userId if available
      subjectId,
      score,
      totalQuestions,
      percentage
    });

    const newEntry = await entry.save();
    console.log(`Created new leaderboard entry for ${name}${userId ? ' (userId: ' + userId + ')' : ''}: ${newEntry._id}`);

    // Calculate total points for this user after adding the new entry
    const allUserEntries = await LeaderboardEntry.find(existingQuery);

    let totalPoints = 0;
    allUserEntries.forEach(entry => {
      totalPoints += entry.score;
    });

    console.log(`${name}${userId ? ' (userId: ' + userId + ')' : ''} now has a total of ${totalPoints} points from ${allUserEntries.length} entries`);

    res.status(201).json(newEntry);
  } catch (error) {
    console.error('Error adding leaderboard entry:', error);
    res.status(400).json({ message: error.message });
  }
});

export default router;
