// API configuration for the Reviewer app

// Base API URL - use environment variable in production, fallback to localhost for development
// For the authentication server, we'll use a dedicated URL
const AUTH_API_URL = import.meta.env.VITE_AUTH_API_URL || 'http://localhost:3000';
export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

// For debugging
console.log('API_BASE_URL:', API_BASE_URL);
console.log('AUTH_API_URL:', AUTH_API_URL);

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

  // Subject endpoints
  SUBJECTS: {
    BASE: `${API_BASE_URL}/subjects`,
    VERIFY_PASSWORD: `${API_BASE_URL}/subjects/verify-password`,
    GET_ALL_PASSWORDS: `${API_BASE_URL}/subjects`,
    GET_PASSWORD: (subjectId: string) => `${API_BASE_URL}/subjects/${subjectId}`,
    UPDATE_PASSWORD: `${API_BASE_URL}/subjects`,
    DELETE_PASSWORD: (subjectId: string) => `${API_BASE_URL}/subjects/${subjectId}`,
  },

  // Admin endpoints
  ADMIN: {
    LOGIN: `${API_BASE_URL}/admin/login`,
    CHANGE_PASSWORD: `${API_BASE_URL}/admin/change-password`,
  },

  // App Status endpoints
  APP_STATUS: {
    GET: `${API_BASE_URL}/app-status`,
    UPDATE: `${API_BASE_URL}/app-status/update`,
  },

  // Student endpoints - use the auth API URL specifically for student authentication
  STUDENTS: {
    AUTHENTICATE: `${AUTH_API_URL}/api/students/authenticate`,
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
    // Get admin token from localStorage if it exists
    const adminToken = localStorage.getItem('admin_token');

    // Debug token
    if (adminToken) {
      console.log('Using admin token for request');
    }

    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...(adminToken && { 'admin_token': adminToken }),
      ...options.headers,
    };

    console.log('Making API request to:', url);

    const response = await fetch(url, {
      ...options,
      headers,
    });

    if (!response.ok) {
      console.error('API error:', response.status, response.statusText);
      throw new Error(`API error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    return data as T;
  } catch (error) {
    console.error('API fetch error:', error);
    throw error;
  }
};
