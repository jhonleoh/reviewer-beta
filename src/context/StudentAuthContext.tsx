import { createContext, useContext, useState, useEffect, type ReactNode } from "react";
import { API_ENDPOINTS, apiFetch } from "../config/apiConfig";

// Define types for the student data
export interface Student {
  studentNumber: string;
  name: string;
}

interface StudentAuthContextType {
  currentStudent: Student | null;
  isAuthenticated: boolean;
  login: (studentNumber: string) => Promise<{ success: boolean; errorMessage?: string }>;
  logout: () => void;
}

// Create the context
const StudentAuthContext = createContext<StudentAuthContextType | undefined>(undefined);

// Provider component
export const StudentAuthProvider = ({ children }: { children: ReactNode }) => {
  const [currentStudent, setCurrentStudent] = useState<Student | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Check if user is already logged in on first load
  useEffect(() => {
    const storedStudentData = localStorage.getItem("currentStudent");
    if (storedStudentData) {
      try {
        const studentData = JSON.parse(storedStudentData);
        setCurrentStudent(studentData);
        setIsAuthenticated(true);
      } catch (error) {
        // Invalid stored data, clear it
        localStorage.removeItem("currentStudent");
      }
    }
  }, []);

  // Login function - verify student number using server API
  const login = async (studentNumber: string): Promise<{ success: boolean; errorMessage?: string }> => {
    try {
      // Call the server API to authenticate the student
      const response = await fetch(API_ENDPOINTS.STUDENTS.AUTHENTICATE, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ studentNumber }),
      });

      const data = await response.json();

      if (data.success && data.student) {
        // Store student data in localStorage for persistence
        localStorage.setItem("currentStudent", JSON.stringify(data.student));
        // Store studentName for backward compatibility with existing code (optional, depends on your needs)
        localStorage.setItem("studentName", data.student.name);

        // Update state
        setCurrentStudent(data.student);
        setIsAuthenticated(true);

        return { success: true };
      } else {
        return {
          success: false,
          errorMessage: data.errorMessage || "Authentication failed"
        };
      }
    } catch (error) {
      console.error("Error during student authentication:", error);
      return {
        success: false,
        errorMessage: "Network error. Please check your connection and try again."
      };
    }
  };

  // Logout function
  const logout = () => {
    localStorage.removeItem("currentStudent");
    localStorage.removeItem("studentName"); // Also remove the potentially stored name
    localStorage.removeItem("checkpointPassed"); // Clear checkpoint status too if used elsewhere

    setCurrentStudent(null);
    setIsAuthenticated(false);
  };

  return (
    <StudentAuthContext.Provider value={{ currentStudent, isAuthenticated, login, logout }}>
      {children}
    </StudentAuthContext.Provider>
  );
};

// Custom hook to use the student auth context
export const useStudentAuth = () => {
  const context = useContext(StudentAuthContext);
  if (!context) {
    throw new Error("useStudentAuth must be used within a StudentAuthProvider");
  }
  return context;
};
