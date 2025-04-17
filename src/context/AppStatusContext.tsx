import type React from 'react';
import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import { API_BASE_URL } from '@/config/apiConfig';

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
      const response = await fetch(`${API_BASE_URL}/app-status`);
      const data = await response.json();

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
      // Get admin token from localStorage
      const adminToken = localStorage.getItem('admin_token');
      if (!adminToken) {
        console.error('No admin token found');
        return false;
      }

      // Update status via API
      const response = await fetch(`${API_BASE_URL}/app-status/update`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'admin_token': adminToken
        },
        body: JSON.stringify({
          isOpen,
          closeMessage: message || closeMessage
        })
      });

      const data = await response.json();

      if (data.success) {
        setIsAppOpen(data.status.isOpen);
        setCloseMessage(data.status.closeMessage);
        return true;
      } else {
        console.error('Failed to update app status:', data.message);
        return false;
      }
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
