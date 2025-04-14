import type React from "react";
import { createContext, useContext, useReducer, useEffect, type ReactNode } from "react";
import { API_ENDPOINTS, apiFetch } from "@/config/apiConfig";

// Define types for leaderboard entries
export interface LeaderboardEntry {
  _id?: string; // MongoDB ID
  id?: string; // Client-side ID (for legacy data)
  name: string;
  subjectId: string;
  score: number;
  totalQuestions: number;
  percentage: number;
  timestamp: Date | number; // Date from server, number from client
}

// For API responses
interface RankingResponse {
  rank: number;
  total: number;
}

// Define the leaderboard state
interface LeaderboardState {
  entries: LeaderboardEntry[];
  isLoading: boolean;
  error: string | null;
  lastUpdated: number;
}

// Define action types
type Action =
  | { type: "ADD_ENTRY"; payload: LeaderboardEntry }
  | { type: "SET_ENTRIES"; payload: LeaderboardEntry[] }
  | { type: "SET_LOADING"; payload: boolean }
  | { type: "SET_ERROR"; payload: string | null }
  | { type: "SET_LAST_UPDATED"; payload: number };

// Initial state
const initialState: LeaderboardState = {
  entries: [],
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
  getUserRanking: (name: string, subjectId?: string) => Promise<RankingResponse>;
  refreshLeaderboard: () => Promise<void>;
}>({
  state: initialState,
  dispatch: () => undefined,
  addLeaderboardEntry: async () => undefined,
  getEntriesBySubject: async () => [],
  getTopEntries: async () => [],
  getUserRanking: async () => ({ rank: 0, total: 0 }),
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

// Provider component
export const LeaderboardProvider = ({ children }: { children: ReactNode }) => {
  const [state, dispatch] = useReducer(reducer, initialState);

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

  // Function to refresh leaderboard data
  const refreshLeaderboard = async () => {
    await fetchLeaderboardEntries();
  };

  // Add a new leaderboard entry via API - with improved duplicate prevention
  const addLeaderboardEntry = async (entry: Omit<LeaderboardEntry, "_id" | "id" | "timestamp">) => {
    // First, check for exact duplicates in the most recent entries (last 5 minutes)
    const fiveMinutesAgo = Date.now() - 5 * 60 * 1000;

    const exactDuplicate = state.entries.some(existingEntry =>
      existingEntry.name.toLowerCase() === entry.name.toLowerCase() &&
      existingEntry.subjectId === entry.subjectId &&
      existingEntry.score === entry.score &&
      existingEntry.totalQuestions === entry.totalQuestions &&
      existingEntry.percentage === entry.percentage &&
      // Only check recent entries
      ((typeof existingEntry.timestamp === 'number' && existingEntry.timestamp > fiveMinutesAgo) ||
       (existingEntry.timestamp instanceof Date && existingEntry.timestamp.getTime() > fiveMinutesAgo))
    );

    if (exactDuplicate) {
      console.log('Prevented exact duplicate entry submission');
      return; // Don't even start the loading process
    }

    dispatch({ type: "SET_LOADING", payload: true });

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

      // Add to state after successful API call
      dispatch({ type: "ADD_ENTRY", payload: newEntry });

      // Store entries with the most recent first, and limit to 50
      const updatedEntries = [newEntry, ...state.entries]
        .sort((a, b) => {
          const timeA = typeof a.timestamp === 'number' ? a.timestamp : new Date(a.timestamp).getTime();
          const timeB = typeof b.timestamp === 'number' ? b.timestamp : new Date(b.timestamp).getTime();
          return timeB - timeA; // Most recent first
        })
        .slice(0, 50); // Limit to 50 entries for performance

      localStorage.setItem("leaderboardEntries", JSON.stringify(updatedEntries));

      // Refresh data asynchronously (but don't wait for it)
      setTimeout(() => {
        fetchLeaderboardEntries().catch(console.error);
      }, 1000);

    } catch (error) {
      console.error("Error adding leaderboard entry:", error);
      dispatch({ type: "SET_ERROR", payload: "Failed to add entry to leaderboard" });

      // Only add locally if we're sure it's not a duplicate
      if (!exactDuplicate) {
        // Fallback to local storage if API fails
        const localEntry = {
          ...entry,
          id: crypto.randomUUID(),
          timestamp: Date.now(),
        };

        // Store with most recent first, and limit to 50
        const updatedEntries = [localEntry as LeaderboardEntry, ...state.entries]
          .sort((a, b) => {
            const timeA = typeof a.timestamp === 'number' ? a.timestamp : new Date(a.timestamp).getTime();
            const timeB = typeof b.timestamp === 'number' ? b.timestamp : new Date(b.timestamp).getTime();
            return timeB - timeA; // Most recent first
          })
          .slice(0, 50); // Limit to 50 entries

        localStorage.setItem("leaderboardEntries", JSON.stringify(updatedEntries));
        dispatch({ type: "ADD_ENTRY", payload: localEntry as LeaderboardEntry });
      }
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

  // Get user ranking
  const getUserRanking = async (
    name: string,
    subjectId?: string
  ): Promise<RankingResponse> => {
    try {
      return await apiFetch<RankingResponse>(
        API_ENDPOINTS.LEADERBOARD.GET_RANKING(name, subjectId)
      );
    } catch (error) {
      console.error(`Error fetching ranking for ${name}:`, error);

      // Fallback to calculating ranking from state.entries if API fails
      let filteredEntries = state.entries;

      if (subjectId) {
        filteredEntries = filteredEntries.filter(entry => entry.subjectId === subjectId);
      }

      const sortedEntries = [...filteredEntries].sort(
        (a, b) => Number(b.percentage) - Number(a.percentage)
      );

      const userEntryIndex = sortedEntries.findIndex(
        entry => entry.name.toLowerCase() === name.toLowerCase()
      );

      return {
        rank: userEntryIndex === -1 ? 0 : userEntryIndex + 1,
        total: sortedEntries.length
      };
    }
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
