import { useEffect } from "react";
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

import { StateProvider } from "@/context/StateContext";
import { ArchiveProvider } from "@/context/ArchiveContext";
import { PrivacyProvider } from "@/context/PrivacyContext";
import { LeaderboardProvider } from "@/context/LeaderboardContext";
import { AppStatusProvider } from "@/context/AppStatusContext";
import { useAppStatus } from "@/context/AppStatusContext";
import { applySourceProtection } from "@/utils/dataProtection";

import AppClosedScreen from "@/components/AppClosedScreen";
import { Loader2 } from "lucide-react";
import { Toaster } from "@/components/ui/toaster";

import './flashcards.css';

// Apply source protection in production
if (process.env.NODE_ENV === 'production') {
  applySourceProtection();
}

// Loading component for initial app loading
const LoadingScreen = () => (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
    <div className="text-center">
      <Loader2 className="w-12 h-12 mx-auto mb-4 text-primary animate-spin" />
      <p className="text-lg font-medium text-white">Loading application...</p>
    </div>
  </div>
);

// AppContent component to access useAppStatus hook
const AppContent = () => {
  const { state } = useAppStatus();
  const { isOpen, isLoading } = state;

  // Show loading screen while the app status is being fetched
  if (isLoading) {
    return <LoadingScreen />;
  }

  // If app is closed, only admin route should be accessible, rest show closed screen
  return (
    <Router>
      {!isOpen && <AppClosedScreen />}
      <Routes>
        {/* Admin route - always accessible */}
        <Route
          path="/admin"
          element={
            <AdminRoute>
              <Admin />
            </AdminRoute>
          }
        />

        {/* Status pages - always accessible */}
        <Route path="/status" element={<Layout><Status /></Layout>} />
        <Route path="/api-status" element={<Layout><StatusPage /></Layout>} />

        {/* Regular routes - only accessible when app is open */}
        {isOpen && (
          <>
            <Route path="/" element={<Layout><Portal /></Layout>} />
            <Route path="/subject/:subjectId" element={<Layout><Subject /></Layout>} />
            <Route path="/practice/:subjectId" element={<Layout><Practice /></Layout>} />
            <Route path="/flashcards/:subjectId" element={<Layout><Flashcards /></Layout>} />
            <Route path="/leaderboard" element={<Layout><Leaderboard /></Layout>} />
            <Route path="/leaderboard/:subjectId" element={<Layout><Leaderboard /></Layout>} />
            <Route path="/archive" element={<Layout><Archive /></Layout>} />
          </>
        )}

        {/* Wild card route for 404 */}
        <Route path="*" element={isOpen ? <Layout><NotFound /></Layout> : <AppClosedScreen />} />
      </Routes>
    </Router>
  );
};

function App() {
  return (
    <StateProvider>
      <PrivacyProvider>
        <LeaderboardProvider>
          <ArchiveProvider>
            <AppStatusProvider>
              <AppContent />
              <Toaster />
            </AppStatusProvider>
          </ArchiveProvider>
        </LeaderboardProvider>
      </PrivacyProvider>
    </StateProvider>
  );
}

export default App;
