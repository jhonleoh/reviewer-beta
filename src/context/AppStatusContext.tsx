import type React from 'react';
import { createContext, useContext, useReducer, useEffect, type ReactNode } from 'react';
import { API_ENDPOINTS, apiFetch } from '@/config/apiConfig';

// Define types for app status
export interface AppStatus {
  isOpen: boolean;
  closeMessage: string;
  updatedAt: Date | number;
}

// Define the app status state
interface AppStatusState {
  isOpen: boolean;
  closeMessage: string;
  updatedAt: number;
  isLoading: boolean;
  error: string | null;
  lastUpdated: number;
}

// Define action types
type Action =
  | { type: 'SET_APP_STATUS'; payload: AppStatus }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'SET_LAST_UPDATED'; payload: number };

// Default message to use
const defaultMessage = "We're currently undergoing maintenance. Please check back later.";

// Initial state
const initialState: AppStatusState = {
  isOpen: true,
  closeMessage: defaultMessage,
  updatedAt: Date.now(),
  isLoading: true,
  error: null,
  lastUpdated: 0,
};

// Create context
const AppStatusContext = createContext<{
  state: AppStatusState;
  dispatch: React.Dispatch<Action>;
  setAppStatus: (isOpen: boolean, message?: string) => Promise<boolean>;
  refreshAppStatus: () => Promise<void>;
}>({
  state: initialState,
  dispatch: () => undefined,
  setAppStatus: async () => false,
  refreshAppStatus: async () => undefined,
});

// Reducer function
const reducer = (state: AppStatusState, action: Action): AppStatusState => {
  switch (action.type) {
    case 'SET_APP_STATUS':
      return {
        ...state,
        isOpen: action.payload.isOpen,
        closeMessage: action.payload.closeMessage,
        updatedAt: typeof action.payload.updatedAt === 'number'
          ? action.payload.updatedAt
          : new Date(action.payload.updatedAt).getTime(),
        lastUpdated: Date.now(),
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

// Provider component
export const AppStatusProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(reducer, initialState);

  // Function to fetch app status
  const fetchAppStatus = async () => {
    dispatch({ type: 'SET_LOADING', payload: true });
    dispatch({ type: 'SET_ERROR', payload: null });

    try {
      console.log('Fetching app status from:', API_ENDPOINTS.APP_STATUS.GET);
      const data = await apiFetch<{ success: boolean; isOpen: boolean; closeMessage: string; updatedAt: string | number }>(
        API_ENDPOINTS.APP_STATUS.GET
      );

      console.log('App status response:', data);
      if (data) {
        const appStatus: AppStatus = {
          isOpen: data.isOpen,
          closeMessage: data.closeMessage || defaultMessage,
          updatedAt: data.updatedAt || Date.now(),
        };
        dispatch({ type: 'SET_APP_STATUS', payload: appStatus });
      }
    } catch (error) {
      console.error('Error fetching app status:', error);
      dispatch({ type: 'SET_ERROR', payload: 'Failed to fetch app status' });

      // Default to open if there's an error (better user experience)
      dispatch({
        type: 'SET_APP_STATUS',
        payload: {
          isOpen: true,
          closeMessage: defaultMessage,
          updatedAt: Date.now(),
        },
      });
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  // Function to refresh app status
  const refreshAppStatus = async () => {
    await fetchAppStatus();
  };

  // Function to update app status (admin only)
  const setAppStatus = async (isOpen: boolean, message?: string): Promise<boolean> => {
    const closeMessageToUse = message || state.closeMessage;
    dispatch({ type: 'SET_LOADING', payload: true });
    dispatch({ type: 'SET_ERROR', payload: null });

    try {
      console.log(`Updating app status to: isOpen=${isOpen}, message="${closeMessageToUse}"`);
      console.log('Request URL:', API_ENDPOINTS.APP_STATUS.UPDATE);

      // Create a local copy of the update for immediate UI update
      const localUpdate = {
        isOpen,
        closeMessage: closeMessageToUse,
        updatedAt: Date.now(),
      };

      // Optimistically update the UI immediately
      dispatch({ type: 'SET_APP_STATUS', payload: localUpdate });

      // Make the API call in the background
      const response = await apiFetch<{
        success: boolean;
        message: string;
        status?: {
          isOpen: boolean;
          closeMessage: string;
          updatedAt: string | number;
        };
      }>(
        API_ENDPOINTS.APP_STATUS.UPDATE,
        {
          method: 'POST',
          body: JSON.stringify({
            isOpen,
            closeMessage: closeMessageToUse,
          }),
        }
      );

      console.log('Response data:', response);

      // If we have server data, use it to update the state
      if (response.status) {
        dispatch({
          type: 'SET_APP_STATUS',
          payload: {
            isOpen: response.status.isOpen,
            closeMessage: response.status.closeMessage,
            updatedAt: response.status.updatedAt,
          },
        });
      }

      return true;
    } catch (error) {
      console.error('Error updating app status:', error);
      dispatch({ type: 'SET_ERROR', payload: 'Failed to update app status' });

      // We don't revert the UI since we already optimistically updated it
      // This is the same pattern used in LeaderboardManagement
      return false;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  // Fetch app status on mount
  useEffect(() => {
    fetchAppStatus();

    // Set up a polling interval to refresh data
    const pollInterval = setInterval(() => {
      // Only fetch if the last update was more than 5 minutes ago
      if (Date.now() - state.lastUpdated > 5 * 60 * 1000) {
        fetchAppStatus();
      }
    }, 5 * 60 * 1000); // Poll every 5 minutes

    return () => clearInterval(pollInterval);
  }, []);

  return (
    <AppStatusContext.Provider
      value={{
        state,
        dispatch,
        setAppStatus,
        refreshAppStatus,
      }}
    >
      {children}
    </AppStatusContext.Provider>
  );
};

// Custom hook to use the context
export const useAppStatus = () => {
  const context = useContext(AppStatusContext);
  if (!context) {
    throw new Error('useAppStatus must be used within an AppStatusProvider');
  }
  return context;
};
