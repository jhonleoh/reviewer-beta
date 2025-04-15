import type React from "react";
import { createContext, useContext, useReducer, useEffect, type ReactNode } from "react";
import { API_ENDPOINTS, apiFetch } from "@/config/apiConfig";

// Define types for leaderboard entries
export interface LeaderboardEntry {
  _id?: string; // MongoDB ID
  id?: string; // Client-side ID (for legacy data)
  name: string;
  userId?: string; // Added unique user ID for identifying the same user across sessions
  subjectId: string;
  score: number;
  totalQuestions: number;
  percentage: number;
  timestamp: Date | number; // Date from server, number from client
}

// New interface for user with accumulated points
export interface UserWithTotalPoints {
  name: string;
  totalPoints: number;
  totalQuestions: number;
  averagePercentage: number;
  subjectCount: number;
  entries: LeaderboardEntry[];
  latestTimestamp: Date | number;
}

// For API responses
interface RankingResponse {
  rank: number;
  total: number;
  totalPoints?: number; // Added for accumulated points
}

// Define the leaderboard state
interface LeaderboardState {
  entries: LeaderboardEntry[];
  usersWithTotalPoints: UserWithTotalPoints[]; // New field for accumulated points
  isLoading: boolean;
  error: string | null;
  lastUpdated: number;
}

// Define action types
type Action =
  | { type: "ADD_ENTRY"; payload: LeaderboardEntry }
  | { type: "SET_ENTRIES"; payload: LeaderboardEntry[] }
  | { type: "SET_USERS_WITH_TOTAL"; payload: UserWithTotalPoints[] }
  | { type: "SET_LOADING"; payload: boolean }
  | { type: "SET_ERROR"; payload: string | null }
  | { type: "SET_LAST_UPDATED"; payload: number };

// Initial state
const initialState: LeaderboardState = {
  entries: [],
  usersWithTotalPoints: [],
  isLoading: true,
  error: null,
  lastUpdated: 0,
};

// Create context
const LeaderboardContext = createContext<{
  state: LeaderboardState;
  dispatch: React.Dispatch<Action>;
  addLeaderboardEntry: (entry: Omit<LeaderboardEntry, "_id" | "id" | "timestamp">) => Promise<void>;
  getEntriesBySubject: (subjectId: string) => Promise<LeaderboardEntry[]>;
  getTopEntries: (limit?: number) => Promise<LeaderboardEntry[]>;
  getUserRanking: (name: string, subjectId?: string, userId?: string) => Promise<RankingResponse>;
  getUserEntries: (name: string) => LeaderboardEntry[];
  getUsersWithTotalPoints: () => UserWithTotalPoints[];
  recalculateTotalPoints: () => void;
  refreshLeaderboard: () => Promise<void>;
}>({
  state: initialState,
  dispatch: () => undefined,
  addLeaderboardEntry: async () => undefined,
  getEntriesBySubject: async () => [],
  getTopEntries: async () => [],
  getUserRanking: async () => ({ rank: 0, total: 0 }),
  getUserEntries: () => [],
  getUsersWithTotalPoints: () => [],
  recalculateTotalPoints: () => undefined,
  refreshLeaderboard: async () => undefined,
});

// Reducer function
const reducer = (state: LeaderboardState, action: Action): LeaderboardState => {
  switch (action.type) {
    case "ADD_ENTRY":
      return {
        ...state,
        entries: [...state.entries, action.payload],
        lastUpdated: Date.now(),
      };
    case "SET_ENTRIES":
      return {
        ...state,
        entries: action.payload,
        lastUpdated: Date.now(),
      };
    case "SET_USERS_WITH_TOTAL":
      return {
        ...state,
        usersWithTotalPoints: action.payload,
      };
    case "SET_LOADING":
      return {
        ...state,
        isLoading: action.payload,
      };
    case "SET_ERROR":
      return {
        ...state,
        error: action.payload,
      };
    case "SET_LAST_UPDATED":
      return {
        ...state,
        lastUpdated: action.payload,
      };
    default:
      return state;
  }
};

// Helper to calculate total points for users
const calculateUsersWithTotalPoints = (entries: LeaderboardEntry[]): UserWithTotalPoints[] => {
  // Group by user name
  const userEntries: Record<string, LeaderboardEntry[]> = {};

  entries.forEach(entry => {
    const normalizedName = entry.name.toLowerCase();
    if (!userEntries[normalizedName]) {
      userEntries[normalizedName] = [];
    }
    userEntries[normalizedName].push(entry);
  });

  // Calculate accumulated stats for each user
  const usersWithTotal: UserWithTotalPoints[] = Object.entries(userEntries).map(([normalizedName, userEntryList]) => {
    // Sort entries by timestamp (most recent first)
    const sortedEntries = [...userEntryList].sort((a, b) => {
      const timeA = typeof a.timestamp === 'number' ? a.timestamp : new Date(a.timestamp).getTime();
      const timeB = typeof b.timestamp === 'number' ? b.timestamp : new Date(b.timestamp).getTime();
      return timeB - timeA;
    });

    // Get unique subjects (to avoid counting duplicates for averages)
    const uniqueSubjects = new Set(sortedEntries.map(entry => entry.subjectId));

    // Calculate total points from ALL entries
    let totalPoints = 0;
    sortedEntries.forEach(entry => {
      totalPoints += entry.score;
    });

    // For average percentage, still use best score per subject
    // Take the best score for each subject for averages
    const bestScoreBySubject: Record<string, LeaderboardEntry> = {};
    let totalQuestionsForAverage = 0;
    let totalPointsForAverage = 0;

    sortedEntries.forEach(entry => {
      if (!bestScoreBySubject[entry.subjectId] ||
          entry.percentage > bestScoreBySubject[entry.subjectId].percentage) {
        bestScoreBySubject[entry.subjectId] = entry;
      }
    });

    // Calculate average scores using best scores
    Object.values(bestScoreBySubject).forEach(entry => {
      totalPointsForAverage += entry.score;
      totalQuestionsForAverage += entry.totalQuestions;
    });

    // Get the latest timestamp
    const latestEntry = sortedEntries[0];
    const latestTimestamp = latestEntry ? latestEntry.timestamp : Date.now();

    return {
      name: sortedEntries[0].name, // Use the original casing from the first entry
      totalPoints, // This includes ALL points from all entries
      totalQuestions: totalQuestionsForAverage, // Keep this as best scores for calculation purposes
      averagePercentage: totalQuestionsForAverage > 0 ? (totalPointsForAverage / totalQuestionsForAverage) * 100 : 0,
      subjectCount: uniqueSubjects.size,
      entries: sortedEntries,
      latestTimestamp
    };
  });

  // Sort by total points (descending)
  return usersWithTotal.sort((a, b) => b.totalPoints - a.totalPoints);
};

// Provider component
export const LeaderboardProvider = ({ children }: { children: ReactNode }) => {
  const [state, dispatch] = useReducer(reducer, initialState);

  // Calculate accumulated points whenever entries change
  useEffect(() => {
    recalculateTotalPoints();
  }, [state.entries]);

  // Function to recalculate total points
  const recalculateTotalPoints = () => {
    const usersWithTotal = calculateUsersWithTotalPoints(state.entries);
    dispatch({ type: "SET_USERS_WITH_TOTAL", payload: usersWithTotal });
  };

  // Load all leaderboard entries from the API on mount
  const fetchLeaderboardEntries = async () => {
    dispatch({ type: "SET_LOADING", payload: true });
    dispatch({ type: "SET_ERROR", payload: null });

    try {
      const entries = await apiFetch<LeaderboardEntry[]>(API_ENDPOINTS.LEADERBOARD.GET_ALL);
      dispatch({ type: "SET_ENTRIES", payload: entries });
    } catch (error) {
      console.error("Error fetching leaderboard data:", error);
      dispatch({ type: "SET_ERROR", payload: "Failed to fetch leaderboard data" });

      // If API fails, try to use local storage as a fallback
      try {
        const savedEntries = localStorage.getItem("leaderboardEntries");
        if (savedEntries) {
          const parsedEntries = JSON.parse(savedEntries);
          dispatch({ type: "SET_ENTRIES", payload: parsedEntries });
        }
      } catch (localError) {
        console.error("Error loading local leaderboard data:", localError);
      }
    } finally {
      dispatch({ type: "SET_LOADING", payload: false });
    }
  };

  // Function to refresh leaderboard data
  const refreshLeaderboard = async () => {
    await fetchLeaderboardEntries();
  };

  // Fetch leaderboard data on mount
  useEffect(() => {
    fetchLeaderboardEntries();

    // Set up a polling interval to refresh data
    const pollInterval = setInterval(() => {
      // Only fetch if the last update was more than 30 seconds ago
      if (Date.now() - state.lastUpdated > 30000) {
        fetchLeaderboardEntries();
      }
    }, 30000); // Poll every 30 seconds

    return () => clearInterval(pollInterval);
  }, []);

  // Add a new leaderboard entry via API - with improved duplicate prevention and faster state updates
  const addLeaderboardEntry = async (entry: Omit<LeaderboardEntry, "_id" | "id" | "timestamp">) => {
    // First, check for exact duplicates in the very recent entries (last 1 minute)
    // This is just to prevent accidental double-submissions, not to prevent legitimate new entries
    const oneMinuteAgo = Date.now() - 1 * 60 * 1000;

    // Enhanced duplicate check that considers userId if available
    const exactDuplicate = state.entries.some(existingEntry => {
      // If both entries have userIds, use that for comparison first
      if (entry.userId && existingEntry.userId) {
        // If different users, not a duplicate
        if (entry.userId !== existingEntry.userId) return false;
      } else {
        // Otherwise, fall back to name (case-insensitive)
        if (existingEntry.name.toLowerCase() !== entry.name.toLowerCase()) return false;
      }

      // Now check other fields for an exact match
      return existingEntry.subjectId === entry.subjectId &&
        existingEntry.score === entry.score &&
        existingEntry.totalQuestions === entry.totalQuestions &&
        existingEntry.percentage === entry.percentage &&
        // Only check very recent entries
        ((typeof existingEntry.timestamp === 'number' && existingEntry.timestamp > oneMinuteAgo) ||
         (existingEntry.timestamp instanceof Date && existingEntry.timestamp.getTime() > oneMinuteAgo));
    });

    if (exactDuplicate) {
      console.log('Prevented exact duplicate entry submission (within the last minute)');
      return; // Don't even start the loading process
    }

    dispatch({ type: "SET_LOADING", payload: true });

    // Generate a local entry immediately to improve user experience
    const localEntry = {
      ...entry,
      id: crypto.randomUUID(),
      timestamp: Date.now(),
    };

    // Update state immediately with the local entry
    dispatch({ type: "ADD_ENTRY", payload: localEntry as LeaderboardEntry });

    // Also update local storage right away
    try {
      const updatedEntries = [localEntry as LeaderboardEntry, ...state.entries]
        .sort((a, b) => {
          const timeA = typeof a.timestamp === 'number' ? a.timestamp : new Date(a.timestamp).getTime();
          const timeB = typeof b.timestamp === 'number' ? b.timestamp : new Date(b.timestamp).getTime();
          return timeB - timeA; // Most recent first
        })
        .slice(0, 50); // Limit to 50 entries

      localStorage.setItem("leaderboardEntries", JSON.stringify(updatedEntries));
    } catch (storageError) {
      console.error("Error updating local storage:", storageError);
    }

    // Now make the API call in the background
    try {
      console.log('Submitting leaderboard entry to API:', entry);

      const newEntry = await apiFetch<LeaderboardEntry>(
        API_ENDPOINTS.LEADERBOARD.ADD_ENTRY,
        {
          method: 'POST',
          body: JSON.stringify(entry),
        }
      );

      console.log('Successfully added entry to leaderboard:', newEntry);

      // If the API call was successful, replace the localEntry with the server entry
      dispatch({ type: "SET_ENTRIES", payload: state.entries.map(e =>
        (e.id === localEntry.id) ? newEntry : e
      )});

      // Refresh data asynchronously (but don't wait for it)
      setTimeout(() => {
        fetchLeaderboardEntries().catch(console.error);
      }, 5000); // Delayed refresh to allow UI to remain responsive

    } catch (error) {
      console.error("Error adding leaderboard entry:", error);
      dispatch({ type: "SET_ERROR", payload: "Failed to add entry to leaderboard" });
      // No need to add locally again since we already did it
    } finally {
      dispatch({ type: "SET_LOADING", payload: false });
    }
  };

  // Get entries for a specific subject
  const getEntriesBySubject = async (subjectId: string): Promise<LeaderboardEntry[]> => {
    try {
      return await apiFetch<LeaderboardEntry[]>(
        API_ENDPOINTS.LEADERBOARD.GET_BY_SUBJECT(subjectId)
      );
    } catch (error) {
      console.error(`Error fetching entries for subject ${subjectId}:`, error);

      // Fallback to filtering state.entries if API fails
      return state.entries
        .filter((entry) => entry.subjectId === subjectId)
        .sort((a, b) => Number(b.percentage) - Number(a.percentage));
    }
  };

  // Get top entries overall
  const getTopEntries = async (limit = 10): Promise<LeaderboardEntry[]> => {
    try {
      return await apiFetch<LeaderboardEntry[]>(
        API_ENDPOINTS.LEADERBOARD.GET_TOP(limit)
      );
    } catch (error) {
      console.error(`Error fetching top ${limit} entries:`, error);

      // Fallback to filtering state.entries if API fails
      return [...state.entries]
        .sort((a, b) => Number(b.percentage) - Number(a.percentage))
        .slice(0, limit);
    }
  };

  // Get user ranking - now including total points
  const getUserRanking = async (
    name: string,
    subjectId?: string,
    userId?: string
  ): Promise<RankingResponse> => {
    try {
      // Construct the API endpoint URL with any provided parameters
      let endpoint = API_ENDPOINTS.LEADERBOARD.GET_RANKING(name, subjectId);

      // Add userId to the URL if provided
      if (userId) {
        endpoint += endpoint.includes('?') ? `&userId=${userId}` : `?userId=${userId}`;
      }

      const response = await apiFetch<RankingResponse>(endpoint);

      // Add total points if not provided by the API
      if (!response.totalPoints) {
        // Use userId in the filter if available for more accurate matching
        const filterPredicate = userId
          ? (entry: LeaderboardEntry) => entry.userId === userId
          : (entry: LeaderboardEntry) => entry.name.toLowerCase() === name.toLowerCase();

        // Calculate total points from all entries by this user
        const userEntries = state.entries.filter(filterPredicate);

        // Sum up ALL points from ALL entries
        let totalPoints = 0;
        userEntries.forEach(entry => {
          totalPoints += entry.score;
        });

        response.totalPoints = totalPoints;
      }

      return response;
    } catch (error) {
      console.error(`Error fetching ranking for ${name}:`, error);

      // Fallback to calculating ranking from state.entries if API fails
      let filteredEntries = state.entries;

      // For overall ranking with total points
      // Calculate from all entries by the user - using userId if available
      const filterPredicate = userId
        ? (entry: LeaderboardEntry) => entry.userId === userId
        : (entry: LeaderboardEntry) => entry.name.toLowerCase() === name.toLowerCase();

      const userEntries = state.entries.filter(filterPredicate);

      // Sum up ALL points
      let totalPoints = 0;
      userEntries.forEach(entry => {
        totalPoints += entry.score;
      });

      if (subjectId) {
        filteredEntries = filteredEntries.filter(entry => entry.subjectId === subjectId);
      }

      const sortedEntries = [...filteredEntries].sort(
        (a, b) => Number(b.percentage) - Number(a.percentage)
      );

      // Find user's index in sorted entries - use userId if available
      const userEntryIndex = sortedEntries.findIndex(entry =>
        userId ? entry.userId === userId : entry.name.toLowerCase() === name.toLowerCase()
      );

      return {
        rank: userEntryIndex === -1 ? 0 : userEntryIndex + 1,
        total: sortedEntries.length,
        totalPoints
      };
    }
  };

  // Get all entries for a specific user
  const getUserEntries = (name: string): LeaderboardEntry[] => {
    const normalizedName = name.toLowerCase();

    const userWithTotal = state.usersWithTotalPoints.find(
      user => user.name.toLowerCase() === normalizedName
    );

    if (userWithTotal) {
      return userWithTotal.entries;
    }

    // Fallback to filtering entries directly
    return state.entries.filter(
      entry => entry.name.toLowerCase() === normalizedName
    ).sort((a, b) => {
      const timeA = typeof a.timestamp === 'number' ? a.timestamp : new Date(a.timestamp).getTime();
      const timeB = typeof b.timestamp === 'number' ? b.timestamp : new Date(b.timestamp).getTime();
      return timeB - timeA; // Most recent first
    });
  };

  // Get all users with their total points
  const getUsersWithTotalPoints = (): UserWithTotalPoints[] => {
    return state.usersWithTotalPoints;
  };

  return (
    <LeaderboardContext.Provider
      value={{
        state,
        dispatch,
        addLeaderboardEntry,
        getEntriesBySubject,
        getTopEntries,
        getUserRanking,
        getUserEntries,
        getUsersWithTotalPoints,
        recalculateTotalPoints,
        refreshLeaderboard,
      }}
    >
      {children}
    </LeaderboardContext.Provider>
  );
};

// Custom hook to use the context
export const useLeaderboard = () => {
  const context = useContext(LeaderboardContext);
  if (!context) {
    throw new Error("useLeaderboard must be used within a LeaderboardProvider");
  }
  return context;
};
