import type React from 'react';
import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import { API_BASE_URL, API_ENDPOINTS, apiFetch } from '@/config/apiConfig';

interface AppStatusContextType {
  isAppOpen: boolean;
  closeMessage: string;
  isLoading: boolean;
  setAppStatus: (isOpen: boolean, message?: string) => Promise<boolean>;
}

const defaultMessage = "We're currently undergoing maintenance. Please check back later.";

// Create the context with default values
const AppStatusContext = createContext<AppStatusContextType>({
  isAppOpen: true,
  closeMessage: defaultMessage,
  isLoading: true,
  setAppStatus: async () => false,
});

// Custom hook to use the context
export const useAppStatus = () => useContext(AppStatusContext);

// Provider component
export const AppStatusProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isAppOpen, setIsAppOpen] = useState<boolean>(true);
  const [closeMessage, setCloseMessage] = useState<string>(defaultMessage);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Fetch app status from API
  const fetchAppStatus = async () => {
    try {
      setIsLoading(true);
      console.log('Fetching app status from:', API_ENDPOINTS.APP_STATUS.GET);
      const response = await fetch(API_ENDPOINTS.APP_STATUS.GET);
      const data = await response.json();

      console.log('App status response:', data);
      if (data.success) {
        setIsAppOpen(data.isOpen);
        if (data.closeMessage) setCloseMessage(data.closeMessage);
      }
    } catch (error) {
      console.error('Error fetching app status:', error);
      // Default to open if there's an error (better user experience)
      setIsAppOpen(true);
    } finally {
      setIsLoading(false);
    }
  };

  // Load status on mount
  useEffect(() => {
    fetchAppStatus();

    // Poll for status updates every 5 minutes
    const intervalId = setInterval(fetchAppStatus, 5 * 60 * 1000);

    return () => clearInterval(intervalId);
  }, []);

  // Function to update app status (admin only)
  const setAppStatus = async (isOpen: boolean, message?: string): Promise<boolean> => {
    try {
      const closeMessageToUse = message || closeMessage;
      console.log(`Updating app status to: isOpen=${isOpen}, message="${closeMessageToUse}"`);
      console.log('Request URL:', API_ENDPOINTS.APP_STATUS.UPDATE);

      // Use the apiFetch utility with proper error handling, same as LeaderboardManagement
      const data = await apiFetch(
        API_ENDPOINTS.APP_STATUS.UPDATE,
        {
          method: 'POST',
          body: JSON.stringify({
            isOpen,
            closeMessage: closeMessageToUse
          })
        }
      );

      console.log('Response data:', data);

      // Update local state immediately based on the response
      if (data.status) {
        setIsAppOpen(data.status.isOpen);
        setCloseMessage(data.status.closeMessage);
      } else if (typeof data.isOpen === 'boolean') {
        // Handle the case where the response structure is different
        setIsAppOpen(data.isOpen);
        if (data.closeMessage) setCloseMessage(data.closeMessage);
      }

      return true;
    } catch (error) {
      console.error('Error updating app status:', error);
      return false;
    }
  };

  return (
    <AppStatusContext.Provider
      value={{
        isAppOpen,
        closeMessage,
        isLoading,
        setAppStatus,
      }}
    >
      {children}
    </AppStatusContext.Provider>
  );
};
