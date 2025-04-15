import React, { createContext, useContext, type ReactNode, useReducer, useEffect } from 'react';
import { API_ENDPOINTS, apiFetch } from '../config/apiConfig';

// Leaderboard entry type definition
export interface LeaderboardEntry {
  id: string;
  _id?: string;
  name: string;
  subjectId: string;
  score: number;
  totalQuestions: number;
  percentage: number;
  timestamp: number | Date;
}

// User with total points type definition
export interface UserWithTotalPoints {
  name: string;
  totalPoints: number;
  totalQuestions: number;
  averagePercentage: number;
  subjectCount: number;
  entries: LeaderboardEntry[];
  latestTimestamp: number | Date;
}

// User points from the dedicated UserPoints collection
export interface UserPoints {
  name: string;
  totalPoints: number;
  totalQuestions: number;
  lastUpdated?: Date;
}

// Ranking response type
export interface RankingResponse {
  rank: number;
  total: number;
  totalPoints: number;
  userPoints?: UserPoints;
}

// History response type
export interface HistoryResponse {
  entries: LeaderboardEntry[];
  stats: {
    totalEntries: number;
    totalPoints: number;
    totalQuestions: number;
    averagePercentage: number;
    uniqueSubjects: number;
  };
}

// Entry addition response
export interface EntryAdditionResponse {
  entry: LeaderboardEntry;
  userPoints: UserPoints;
}

// State interface
interface LeaderboardState {
  entries: LeaderboardEntry[];
  usersWithTotalPoints: UserWithTotalPoints[];
  isLoading: boolean;
  error: string | null;
  lastUpdated: number;
}

// Action types
type LeaderboardAction =
  | { type: 'SET_ENTRIES'; payload: LeaderboardEntry[] }
  | { type: 'ADD_ENTRY'; payload: LeaderboardEntry }
  | { type: 'SET_USERS_WITH_TOTAL_POINTS'; payload: UserWithTotalPoints[] }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'SET_LAST_UPDATED'; payload: number };

// Initial state
const initialState: LeaderboardState = {
  entries: [],
  usersWithTotalPoints: [],
  isLoading: false,
  error: null,
  lastUpdated: Date.now(),
};

// Reducer function
const reducer = (state: LeaderboardState, action: LeaderboardAction): LeaderboardState => {
  switch (action.type) {
    case 'SET_ENTRIES':
      return {
        ...state,
        entries: action.payload,
        lastUpdated: Date.now(),
      };
    case 'ADD_ENTRY':
      return {
        ...state,
        entries: [action.payload, ...state.entries],
        lastUpdated: Date.now(),
      };
    case 'SET_USERS_WITH_TOTAL_POINTS':
      return {
        ...state,
        usersWithTotalPoints: action.payload,
      };
    case 'SET_LOADING':
      return {
        ...state,
        isLoading: action.payload,
      };
    case 'SET_ERROR':
      return {
        ...state,
        error: action.payload,
      };
    case 'SET_LAST_UPDATED':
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
    if (state.entries.length > 0) {
      const usersWithTotalPoints = calculateUsersWithTotalPoints(state.entries);
      dispatch({ type: 'SET_USERS_WITH_TOTAL_POINTS', payload: usersWithTotalPoints });
    }
  }, [state.entries]);

  // Fetch leaderboard data on mount
  useEffect(() => {
    fetchLeaderboardEntries();

    // Poll for updates every 5 minutes
    const pollInterval = setInterval(() => {
      fetchLeaderboardEntries();
    }, 5 * 60 * 1000);

    return () => clearInterval(pollInterval);
  }, []);

  // Function to refresh leaderboard data
  const refreshLeaderboard = async () => {
    await fetchLeaderboardEntries();
  };

  // Fetch leaderboard data from API
  const fetchLeaderboardEntries = async () => {
    dispatch({ type: 'SET_LOADING', payload: true });

    try {
      const entries = await apiFetch<LeaderboardEntry[]>(API_ENDPOINTS.LEADERBOARD.GET_ALL);
      console.log(`Fetched ${entries.length} leaderboard entries`);

      dispatch({ type: 'SET_ENTRIES', payload: entries });
      dispatch({ type: 'SET_ERROR', payload: null });
    } catch (error) {
      console.error('Error fetching leaderboard entries:', error);

      // Try to load from localStorage as fallback
      try {
        const storedEntries = localStorage.getItem('leaderboardEntries');
        if (storedEntries) {
          const entries = JSON.parse(storedEntries) as LeaderboardEntry[];
          dispatch({ type: 'SET_ENTRIES', payload: entries });
        }
      } catch (storageError) {
        console.error('Error loading from localStorage:', storageError);
      }

      dispatch({ type: 'SET_ERROR', payload: 'Failed to fetch leaderboard data' });
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  // Get user points from API - direct access to the dedicated UserPoints collection
  const getUserPoints = async (name: string): Promise<UserPoints> => {
    try {
      return await apiFetch<UserPoints>(
        API_ENDPOINTS.LEADERBOARD.GET_USER_POINTS(name)
      );
    } catch (error) {
      console.error(`Error fetching user points for ${name}:`, error);
      // Return default values if API call fails
      return {
        name,
        totalPoints: 0,
        totalQuestions: 0
      };
    }
  };

  // Add a new leaderboard entry via API with reliable point accumulation
  const addLeaderboardEntry = async (entry: Omit<LeaderboardEntry, "_id" | "id" | "timestamp">) => {
    // First, check for exact duplicates in the very recent entries (last 30 seconds)
    // This is just to prevent accidental double-submissions, not to prevent legitimate replays
    const thirtySecondsAgo = Date.now() - 30 * 1000;

    const exactDuplicate = state.entries.some(existingEntry =>
      existingEntry.name.toLowerCase() === entry.name.toLowerCase() &&
      existingEntry.subjectId === entry.subjectId &&
      existingEntry.score === entry.score &&
      existingEntry.totalQuestions === entry.totalQuestions &&
      existingEntry.percentage === entry.percentage &&
      // Only check very recent entries
      ((typeof existingEntry.timestamp === 'number' && existingEntry.timestamp > thirtySecondsAgo) ||
       (existingEntry.timestamp instanceof Date && existingEntry.timestamp.getTime() > thirtySecondsAgo))
    );

    if (exactDuplicate) {
      console.log('Prevented exact duplicate entry submission (within the last 30 seconds)');
      return; // Don't even start the loading process
    }

    dispatch({ type: 'SET_LOADING', payload: true });

    // Generate a local entry immediately to improve user experience
    const localEntry = {
      ...entry,
      id: crypto.randomUUID(),
      timestamp: Date.now(),
    };

    // Update state immediately with the local entry
    dispatch({ type: 'ADD_ENTRY', payload: localEntry as LeaderboardEntry });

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

      // The server will now return both the new entry and updated user points
      const response = await apiFetch<EntryAdditionResponse>(
        API_ENDPOINTS.LEADERBOARD.ADD_ENTRY,
        {
          method: 'POST',
          body: JSON.stringify(entry),
        }
      );

      console.log('Successfully added entry to leaderboard:', response);
      console.log(`User ${entry.name} now has ${response.userPoints.totalPoints} total points`);

      // If the API call was successful, replace the localEntry with the server entry
      dispatch({ type: 'SET_ENTRIES', payload: state.entries.map(e =>
        (e.id === localEntry.id) ? response.entry : e
      )});

      // Refresh data asynchronously (but don't wait for it)
      setTimeout(() => {
        fetchLeaderboardEntries().catch(console.error);
      }, 2000); // Delayed refresh to allow UI to remain responsive

      return response; // Return the response for use in components

    } catch (error) {
      console.error("Error adding leaderboard entry:", error);
      dispatch({ type: 'SET_ERROR', payload: "Failed to add entry to leaderboard" });
      // No need to add locally again since we already did it
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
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
      return [];
    }
  };

  // Get top entries
  const getTopEntries = async (limit = 10): Promise<LeaderboardEntry[]> => {
    try {
      return await apiFetch<LeaderboardEntry[]>(
        API_ENDPOINTS.LEADERBOARD.GET_TOP(limit)
      );
    } catch (error) {
      console.error(`Error fetching top ${limit} entries:`, error);
      return [];
    }
  };

  // Get user history
  const getUserHistory = async (
    name: string,
    limit = 50
  ): Promise<HistoryResponse> => {
    try {
      return await apiFetch<HistoryResponse>(
        API_ENDPOINTS.LEADERBOARD.GET_USER_HISTORY(name, limit)
      );
    } catch (error) {
      console.error(`Error fetching history for ${name}:`, error);
      return {
        entries: [],
        stats: {
          totalEntries: 0,
          totalPoints: 0,
          totalQuestions: 0,
          averagePercentage: 0,
          uniqueSubjects: 0
        }
      };
    }
  };

  // Get user ranking - now using the dedicated UserPoints system
  const getUserRanking = async (
    name: string,
    subjectId?: string
  ): Promise<RankingResponse> => {
    try {
      const response = await apiFetch<RankingResponse>(
        API_ENDPOINTS.LEADERBOARD.GET_RANKING(name, subjectId)
      );

      // If totalPoints is not provided (which shouldn't happen with the new system),
      // fetch user points directly
      if (!response.totalPoints) {
        const userPoints = await getUserPoints(name);
        response.totalPoints = userPoints.totalPoints;
        response.userPoints = userPoints;
      }

      return response;
    } catch (error) {
      console.error(`Error fetching ranking for ${name}:`, error);

      // Fallback to calculating ranking from local state if API fails
      let rank = 0;
      let total = 0;
      let totalPoints = 0;

      try {
        // Get user points from API as fallback
        const userPoints = await getUserPoints(name);
        totalPoints = userPoints.totalPoints;

        if (subjectId) {
          // For subject-specific ranking, still use entries
          const entries = await getEntriesBySubject(subjectId);
          total = entries.length;

          // Sort by percentage and find user's position
          const sortedEntries = [...entries].sort(
            (a, b) => Number(b.percentage) - Number(a.percentage)
          );

          const userEntryIndex = sortedEntries.findIndex(
            entry => entry.name.toLowerCase() === name.toLowerCase()
          );

          rank = userEntryIndex === -1 ? 0 : userEntryIndex + 1;
        } else {
          // For overall ranking, try to get top users
          try {
            const topUsers = await apiFetch<UserPoints[]>(
              API_ENDPOINTS.LEADERBOARD.GET_TOP_USERS(100)
            );

            total = topUsers.length;

            const userIndex = topUsers.findIndex(
              user => user.name.toLowerCase() === name.toLowerCase()
            );

            rank = userIndex === -1 ? 0 : userIndex + 1;
          } catch (topUsersError) {
            console.error("Error fetching top users for ranking fallback:", topUsersError);
          }
        }
      } catch (fallbackError) {
        console.error("Error in ranking fallback:", fallbackError);
      }

      return {
        rank,
        total,
        totalPoints
      };
    }
  };

  // Get top users with total points
  const getUsersWithTotalPoints = async (limit = 10): Promise<UserWithTotalPoints[]> => {
    try {
      // Get users directly from the UserPoints collection via the top-users endpoint
      const topUsers = await apiFetch<any[]>(
        API_ENDPOINTS.LEADERBOARD.GET_TOP_USERS(limit)
      );

      // Convert the API response to the UserWithTotalPoints format
      return topUsers.map(user => ({
        name: user.name,
        totalPoints: user.totalPoints,
        totalQuestions: user.totalQuestions || 0,
        averagePercentage: user.averagePercentage || 0,
        subjectCount: user.subjectCount || 0,
        entries: [], // We don't have entries in this context
        latestTimestamp: user.lastUpdated || Date.now()
      }));
    } catch (error) {
      console.error(`Error fetching top ${limit} users:`, error);

      // Fallback to local state
      return state.usersWithTotalPoints.slice(0, limit);
    }
  };

  // Context value
  const value = {
    ...state,
    refreshLeaderboard,
    addLeaderboardEntry,
    getEntriesBySubject,
    getTopEntries,
    getUserHistory,
    getUserRanking,
    getUsersWithTotalPoints,
    getUserPoints
  };

  return (
    <LeaderboardContext.Provider value={value}>
      {children}
    </LeaderboardContext.Provider>
  );
};

// Create context
const LeaderboardContext = createContext<ReturnType<typeof useLeaderboardProvider> | null>(null);

// Hook to use the context
export const useLeaderboard = () => {
  const context = useContext(LeaderboardContext);
  if (!context) {
    throw new Error('useLeaderboard must be used within a LeaderboardProvider');
  }
  return context;
};

// Internal hook to create the provider value
function useLeaderboardProvider() {
  const [state, dispatch] = useReducer(reducer, initialState);

  // ... All the functions would be here
  // This is just for TypeScript type inference

  return {
    entries: state.entries,
    usersWithTotalPoints: state.usersWithTotalPoints,
    isLoading: state.isLoading,
    error: state.error,
    lastUpdated: state.lastUpdated,
    refreshLeaderboard: async () => {},
    addLeaderboardEntry: async () => {},
    getEntriesBySubject: async () => [] as LeaderboardEntry[],
    getTopEntries: async () => [] as LeaderboardEntry[],
    getUserHistory: async () => ({ entries: [], stats: { totalEntries: 0, totalPoints: 0, totalQuestions: 0, averagePercentage: 0, uniqueSubjects: 0 } }),
    getUserRanking: async () => ({ rank: 0, total: 0, totalPoints: 0 }),
    getUsersWithTotalPoints: async () => [] as UserWithTotalPoints[],
    getUserPoints: async () => ({ name: '', totalPoints: 0, totalQuestions: 0 })
  };
}
