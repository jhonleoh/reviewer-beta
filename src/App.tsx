import { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import Layout from "@/components/Layout";
import Portal from "@/pages/Portal";
import Subject from "@/pages/Subject";
import Practice from "@/pages/Practice";
import Flashcards from "@/pages/Flashcards";
import Archive from "@/pages/Archive";
import Leaderboard from "@/pages/Leaderboard";
import Status from "@/pages/Status";
import StatusPage from "@/pages/StatusPage";
import NotFound from "@/pages/NotFound";
import Admin from "@/pages/Admin";
import ProtectedRoute from "@/components/ProtectedRoute";
import AdminRoute from "@/components/AdminRoute";
import StudentNumberInput from "@/components/StudentNumberInput";

import { StateProvider } from "@/context/StateContext";
import { ArchiveProvider } from "@/context/ArchiveContext";
import { PrivacyProvider } from "@/context/PrivacyContext";
import { LeaderboardProvider } from "@/context/LeaderboardContext";
import { StudentAuthProvider, useStudentAuth } from "@/context/StudentAuthContext";
import { applySourceProtection } from "@/utils/dataProtection";

import { Loader2 } from "lucide-react";
import { Toaster } from "@/components/ui/toaster";

import './flashcards.css';

// Apply source protection in production
if (process.env.NODE_ENV === 'production') {
  applySourceProtection();
}

// AppContent component for routing
const AppContent = ({ checkpointPassed }: { checkpointPassed: boolean }) => {
  // If checkpoint is not passed, don't render the routes
  if (!checkpointPassed) {
    return null;
  }

  return (
    <Router>
      <Routes>
        {/* Admin route */}
        <Route
          path="/admin"
          element={
            <AdminRoute>
              <Admin />
            </AdminRoute>
          }
        />

        {/* Status pages */}
        <Route path="/status" element={<Layout><Status /></Layout>} />
        <Route path="/api-status" element={<Layout><StatusPage /></Layout>} />

        {/* Regular routes */}
        <Route path="/" element={<Layout><Portal /></Layout>} />
        <Route path="/subject/:subjectId" element={<Layout><Subject /></Layout>} />
        <Route path="/practice/:subjectId" element={<Layout><Practice /></Layout>} />
        <Route path="/flashcards/:subjectId" element={<Layout><Flashcards /></Layout>} />
        <Route path="/leaderboard" element={<Layout><Leaderboard /></Layout>} />
        <Route path="/leaderboard/:subjectId" element={<Layout><Leaderboard /></Layout>} />
        <Route path="/archive" element={<Layout><Archive /></Layout>} />

        {/* Wild card route for 404 */}
        <Route path="*" element={<Layout><NotFound /></Layout>} />
      </Routes>
    </Router>
  );
};

// Main App with authentication flow
const AuthenticatedApp = () => {
  const [checkpointPassed, setCheckpointPassed] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const { isAuthenticated } = useStudentAuth();

  useEffect(() => {
    // Check if the user has already passed the checkpoint
    const passed = localStorage.getItem("checkpointPassed") === "true";
    setCheckpointPassed(isAuthenticated || passed);
    setIsLoading(false);
  }, [isAuthenticated]);

  const handleAccessGranted = () => {
    setCheckpointPassed(true);
  };

  if (isLoading) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-black">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <>
      {!checkpointPassed && (
        <StudentNumberInput onAccessGranted={handleAccessGranted} />
      )}
      <AppContent checkpointPassed={checkpointPassed} />
      <Toaster />
    </>
  );
};

function App() {
  return (
    <StateProvider>
      <PrivacyProvider>
        <LeaderboardProvider>
          <ArchiveProvider>
            <StudentAuthProvider>
              <AuthenticatedApp />
            </StudentAuthProvider>
          </ArchiveProvider>
        </LeaderboardProvider>
      </PrivacyProvider>
    </StateProvider>
  );
}

export default App;
