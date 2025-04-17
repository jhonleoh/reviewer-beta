// API configuration for the Reviewer app

// Base API URL - use environment variable in production, fallback to localhost for development
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

// API endpoints
export const API_ENDPOINTS = {
  // Leaderboard endpoints
  LEADERBOARD: {
    BASE: `${API_BASE_URL}/leaderboard`, // Base endpoint for leaderboard operations
    GET_ALL: `${API_BASE_URL}/leaderboard`,
    GET_BY_SUBJECT: (subjectId: string) => `${API_BASE_URL}/leaderboard/subject/${subjectId}`,
    GET_TOP: (limit = 10) => `${API_BASE_URL}/leaderboard/top/${limit}`,
    GET_RANKING: (name: string, subjectId?: string) => {
      const baseUrl = `${API_BASE_URL}/leaderboard/ranking/${encodeURIComponent(name)}`;
      return subjectId ? `${baseUrl}?subjectId=${encodeURIComponent(subjectId)}` : baseUrl;
    },
    GET_USER_HISTORY: (name: string, limit = 50) =>
      `${API_BASE_URL}/leaderboard/history/${encodeURIComponent(name)}?limit=${limit}`,
    GET_TOP_USERS: (limit = 10) =>
      `${API_BASE_URL}/leaderboard/top-users/${limit}`,
    ADD_ENTRY: `${API_BASE_URL}/leaderboard`,
    UPDATE_ENTRY: (id: string) => `${API_BASE_URL}/leaderboard/${id}`,
    DELETE_ENTRY: (id: string) => `${API_BASE_URL}/leaderboard/${id}`,
  },

  // Health check endpoint
  HEALTH: `${API_BASE_URL}/health`
};

// API fetch wrapper with error handling
export const apiFetch = async <T>(
  url: string,
  options: RequestInit = {}
): Promise<T> => {
  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.status} ${response.statusText}`);
    }

    return await response.json() as T;
  } catch (error) {
    console.error('API fetch error:', error);
    throw error;
  }
};
