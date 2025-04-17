import { createContext, useContext, type ReactNode, useState, useEffect } from "react";
import {
  verifySubjectPassword,
  setSubjectPrivacy,
  getSubjectById,
  type Subject
} from "@/data/subjects";
import { API_ENDPOINTS, apiFetch } from "@/config/apiConfig";

// Store authenticated subjects in local storage to persist between page reloads
const LOCAL_STORAGE_KEY = "reviewer-app-authenticated-subjects";

interface PrivacyContextType {
  // Check if a subject is private
  isSubjectPrivate: (subjectId: string) => boolean;

  // Check if the user has access to a private subject
  hasAccessToSubject: (subjectId: string) => boolean;

  // Authenticate with password to access a private subject
  authenticateSubject: (subjectId: string, password: string) => Promise<boolean>;

  // Revoke access to a subject (logout)
  revokeSubjectAccess: (subjectId: string) => void;

  // Clear all authenticated subjects
  clearAllAuthentications: () => void;

  // Set a subject as private (with password)
  makeSubjectPrivate: (subjectId: string, password: string) => boolean;

  // Make a private subject public (remove password protection)
  makeSubjectPublic: (subjectId: string, confirmPassword: string) => boolean;
}

const PrivacyContext = createContext<PrivacyContextType | undefined>(undefined);

export function PrivacyProvider({ children }: { children: ReactNode }) {
  // Keep track of which private subjects the user has authenticated for
  const [authenticatedSubjects, setAuthenticatedSubjects] = useState<string[]>([]);

  // Load authenticated subjects from local storage on initial mount
  useEffect(() => {
    const storedSubjects = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (storedSubjects) {
      try {
        const parsed = JSON.parse(storedSubjects);
        if (Array.isArray(parsed)) {
          setAuthenticatedSubjects(parsed);
        }
      } catch (e) {
        console.error("Failed to parse authenticated subjects from localStorage");
      }
    }
  }, []);

  // Update localStorage when authenticatedSubjects changes
  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(authenticatedSubjects));
  }, [authenticatedSubjects]);

  // Check if a subject is private
  const isSubjectPrivate = (subjectId: string): boolean => {
    try {
      const subject = getSubjectById(subjectId);
      return !!subject?.isPrivate;
    } catch (e) {
      console.error("Error checking if subject is private:", e);
      return false;
    }
  };

  // Check if user has authenticated for this subject
  const hasAccessToSubject = (subjectId: string): boolean => {
    if (!isSubjectPrivate(subjectId)) {
      return true; // Public subjects are always accessible
    }

    return authenticatedSubjects.includes(subjectId);
  };

  // Authenticate with password - now using server-side verification
  const authenticateSubject = async (subjectId: string, password: string): Promise<boolean> => {
    try {
      // First, try server-side verification
      const response = await apiFetch<{success: boolean, message: string}>(
        API_ENDPOINTS.SUBJECTS.VERIFY_PASSWORD,
        {
          method: 'POST',
          body: JSON.stringify({ subjectId, password })
        }
      );

      let isAuthenticated = response.success;

      // If server verification fails, fall back to client-side verification
      // This ensures backward compatibility
      if (!isAuthenticated) {
        isAuthenticated = verifySubjectPassword(subjectId, password);
      }

      if (isAuthenticated) {
        setAuthenticatedSubjects(prev => {
          if (prev.includes(subjectId)) {
            return prev; // Already authenticated
          }
          return [...prev, subjectId];
        });
      }

      return isAuthenticated;
    } catch (error) {
      console.error("Error authenticating with server:", error);

      // Fall back to client-side verification if server is unavailable
      const isAuthenticated = verifySubjectPassword(subjectId, password);

      if (isAuthenticated) {
        setAuthenticatedSubjects(prev => {
          if (prev.includes(subjectId)) {
            return prev; // Already authenticated
          }
          return [...prev, subjectId];
        });
      }

      return isAuthenticated;
    }
  };

  // Revoke access to a subject
  const revokeSubjectAccess = (subjectId: string): void => {
    setAuthenticatedSubjects(prev => prev.filter(id => id !== subjectId));
  };

  // Clear all authenticated subjects (logout)
  const clearAllAuthentications = (): void => {
    setAuthenticatedSubjects([]);
    localStorage.removeItem(LOCAL_STORAGE_KEY);
  };

  // Make a subject private with password protection
  const makeSubjectPrivate = (subjectId: string, password: string): boolean => {
    try {
      const result = setSubjectPrivacy(subjectId, true, password);
      // Automatically authenticate for the subject you just made private
      if (result) {
        setAuthenticatedSubjects(prev => {
          if (prev.includes(subjectId)) {
            return prev;
          }
          return [...prev, subjectId];
        });
        return true;
      }
      return false;
    } catch (e) {
      console.error("Error making subject private:", e);
      return false;
    }
  };

  // Make a subject public (remove password protection)
  const makeSubjectPublic = (subjectId: string, confirmPassword: string): boolean => {
    // Verify the password before allowing removal of privacy
    const isPasswordCorrect = verifySubjectPassword(subjectId, confirmPassword);

    if (isPasswordCorrect) {
      const result = setSubjectPrivacy(subjectId, false);
      if (result) {
        // Remove from authenticated subjects as it's now public
        revokeSubjectAccess(subjectId);
        return true;
      }
    }

    return false;
  };

  const value = {
    isSubjectPrivate,
    hasAccessToSubject,
    authenticateSubject,
    revokeSubjectAccess,
    clearAllAuthentications,
    makeSubjectPrivate,
    makeSubjectPublic,
  };

  return (
    <PrivacyContext.Provider value={value}>
      {children}
    </PrivacyContext.Provider>
  );
}

// Custom hook to use the privacy context
export function usePrivacy() {
  const context = useContext(PrivacyContext);
  if (context === undefined) {
    throw new Error("usePrivacy must be used within a PrivacyProvider");
  }
  return context;
}
