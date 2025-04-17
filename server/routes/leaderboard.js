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

// Get leaderboard entries by subject - return only the best score per user
router.get('/subject/:subjectId', async (req, res) => {
  try {
    // First, get all entries for this subject
    const allEntries = await LeaderboardEntry.find({ subjectId: req.params.subjectId });

    // Filter to keep only the best score per user
    const bestScoreByUser = {};

    allEntries.forEach(entry => {
      const normalizedName = entry.name.toLowerCase();
      if (!bestScoreByUser[normalizedName] ||
          entry.percentage > bestScoreByUser[normalizedName].percentage) {
        bestScoreByUser[normalizedName] = entry;
      }
    });

    // Convert the object to array and sort by percentage
    const bestScores = Object.values(bestScoreByUser)
      .sort((a, b) => b.percentage - a.percentage);

    res.json(bestScores);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get top entries (across all subjects) - return only the best score per user
router.get('/top/:limit?', async (req, res) => {
  try {
    const limit = parseInt(req.params.limit) || 10;

    // First get all entries
    const allEntries = await LeaderboardEntry.find();

    // Use a map to store the best score for each user
    const bestScoreByUser = {};

    allEntries.forEach(entry => {
      const normalizedName = entry.name.toLowerCase();

      if (!bestScoreByUser[normalizedName] ||
          entry.percentage > bestScoreByUser[normalizedName].percentage) {
        bestScoreByUser[normalizedName] = entry;
      }
    });

    // Convert to array, sort by percentage, and limit
    const topEntries = Object.values(bestScoreByUser)
      .sort((a, b) => b.percentage - a.percentage)
      .slice(0, limit);

    res.json(topEntries);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get user ranking with total points
router.get('/ranking/:name', async (req, res) => {
  try {
    const { name } = req.params;
    const { subjectId } = req.query;

    // Get all entries for this user
    const userEntries = await LeaderboardEntry.find({
      name: { $regex: new RegExp(`^${name}$`, 'i') }
    }).sort({ timestamp: -1 });

    // Calculate total points from ALL entries (accumulate all points)
    let totalPoints = 0;
    const bestScoreBySubject = {};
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

    // Build query based on whether we're looking at a specific subject or all subjects
    const query = subjectId ? { subjectId } : {};

    // Get all entries matching the query
    const allEntries = await LeaderboardEntry.find(query);

    // Filter to keep only the best score per user
    const bestScoreByUser = {};

    allEntries.forEach(entry => {
      const normalizedName = entry.name.toLowerCase();
      if (!bestScoreByUser[normalizedName] ||
          entry.percentage > bestScoreByUser[normalizedName].percentage) {
        bestScoreByUser[normalizedName] = entry;
      }
    });

    // Convert to array and sort by percentage
    const uniqueEntries = Object.values(bestScoreByUser)
      .sort((a, b) => b.percentage - a.percentage);

    // Find the user's position in the unique entries list
    const userIndex = uniqueEntries.findIndex(entry =>
      entry.name.toLowerCase() === name.toLowerCase()
    );

    // Always make sure we have a valid rank and total
    const rank = userIndex === -1 ? 0 : userIndex + 1;
    const total = uniqueEntries.length || 1; // Ensure we never return 0 for total

    res.json({
      rank,
      total,
      totalPoints,
      totalQuestions
    });
  } catch (error) {
    console.error("Error calculating user ranking:", error);
    // Provide a fallback response in case of error
    res.status(200).json({
      rank: 1,
      total: 1,
      totalPoints: 0,
      totalQuestions: 0
    });
  }
});

// Get user history (all entries for a specific user)
router.get('/history/:name', async (req, res) => {
  try {
    const { name } = req.params;
    const { limit } = req.query;

    const limitValue = parseInt(limit) || 50;

    const entries = await LeaderboardEntry.find({
      name: { $regex: new RegExp(`^${name}$`, 'i') }
    })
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

// Get top users by accumulated points
router.get('/top-users/:limit?', async (req, res) => {
  try {
    const limit = parseInt(req.params.limit) || 10;

    // Get all entries
    const allEntries = await LeaderboardEntry.find();

    // Group entries by user
    const userMap = {};

    allEntries.forEach(entry => {
      const normalizedName = entry.name.toLowerCase();
      if (!userMap[normalizedName]) {
        userMap[normalizedName] = {
          name: entry.name,
          entries: [],
          subjectScores: {},
          totalPoints: 0,
          totalQuestions: 0,
          latestTimestamp: entry.timestamp
        };
      }

      userMap[normalizedName].entries.push(entry);

      // Add points from every entry - this accumulates ALL points
      userMap[normalizedName].totalPoints += entry.score;

      // Update latest timestamp
      if (new Date(entry.timestamp) > new Date(userMap[normalizedName].latestTimestamp)) {
        userMap[normalizedName].latestTimestamp = entry.timestamp;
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

// Add a new leaderboard entry with minimal duplicate prevention to allow accumulated scores
router.post('/', async (req, res) => {
  try {
    const { name, subjectId, score, totalQuestions, percentage } = req.body;

    console.log(`Received leaderboard entry request: ${name}, ${subjectId}, score: ${score}/${totalQuestions}, ${percentage}%`);

    // Get normalized name for case-insensitive comparison
    const normalizedName = name.trim().toLowerCase();

    // Only check for exact duplicate entry in the last 30 seconds (same score, same time)
    // This allows users to accumulate points by playing multiple times, but prevents accidental duplicates
    const thirtySecondsAgo = new Date(Date.now() - 30 * 1000);

    console.log(`Checking for exact duplicates since ${thirtySecondsAgo.toISOString()}`);

    const exactDuplicate = await LeaderboardEntry.findOne({
      // Use regex for case-insensitive match
      name: { $regex: new RegExp(`^${normalizedName}$`, 'i') },
      subjectId,
      score,
      totalQuestions,
      percentage,
      timestamp: { $gte: thirtySecondsAgo }
    });

    if (exactDuplicate) {
      console.log(`Prevented exact duplicate for ${name} on subject ${subjectId}, ID: ${exactDuplicate._id}`);
      return res.status(200).json(exactDuplicate);
    }

    // Before creating a new entry, log existing entries for this user
    const existingEntries = await LeaderboardEntry.find({
      name: { $regex: new RegExp(`^${normalizedName}$`, 'i') },
    }).sort({ timestamp: -1 }).limit(5);

    if (existingEntries.length > 0) {
      console.log(`Found ${existingEntries.length} existing entries for ${name}:`);
      existingEntries.forEach((entry, idx) => {
        console.log(`${idx+1}. Subject: ${entry.subjectId}, Score: ${entry.score}/${entry.totalQuestions}, Date: ${entry.timestamp}`);
      });
    } else {
      console.log(`No previous entries found for ${name}`);
    }

    // No duplicate found, always create a new entry
    // This allows users to accumulate points by playing multiple times
    const entry = new LeaderboardEntry({
      name,
      subjectId,
      score,
      totalQuestions,
      percentage
    });

    const newEntry = await entry.save();
    console.log(`Created new leaderboard entry for ${name}: ${newEntry._id}`);

    // Calculate total points for this user after adding the new entry
    const allUserEntries = await LeaderboardEntry.find({
      name: { $regex: new RegExp(`^${normalizedName}$`, 'i') },
    });

    let totalPoints = 0;
    allUserEntries.forEach(entry => {
      totalPoints += entry.score;
    });

    console.log(`${name} now has a total of ${totalPoints} points from ${allUserEntries.length} entries`);

    res.status(201).json(newEntry);
  } catch (error) {
    console.error('Error adding leaderboard entry:', error);
    res.status(400).json({ message: error.message });
  }
});

// NEW ENDPOINT: Update an existing leaderboard entry
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, subjectId, score, totalQuestions, percentage } = req.body;

    console.log(`Received update request for entry ${id}: ${name}, ${subjectId}, score: ${score}/${totalQuestions}, ${percentage}%`);

    // Find the entry to update
    const entry = await LeaderboardEntry.findById(id);
    if (!entry) {
      return res.status(404).json({ message: 'Entry not found' });
    }

    // Update fields
    entry.name = name;
    entry.subjectId = subjectId;
    entry.score = score;
    entry.totalQuestions = totalQuestions;
    entry.percentage = percentage;

    // Save the updated entry
    const updatedEntry = await entry.save();
    console.log(`Updated leaderboard entry: ${updatedEntry._id}`);

    res.json(updatedEntry);
  } catch (error) {
    console.error('Error updating leaderboard entry:', error);
    res.status(400).json({ message: error.message });
  }
});

// NEW ENDPOINT: Delete a leaderboard entry
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    console.log(`Received delete request for entry ${id}`);

    // Find the entry to delete
    const entry = await LeaderboardEntry.findById(id);
    if (!entry) {
      return res.status(404).json({ message: 'Entry not found' });
    }

    // Delete the entry
    await LeaderboardEntry.findByIdAndDelete(id);
    console.log(`Deleted leaderboard entry: ${id}`);

    res.json({ message: 'Entry deleted successfully' });
  } catch (error) {
    console.error('Error deleting leaderboard entry:', error);
    res.status(500).json({ message: error.message });
  }
});

export default router;
