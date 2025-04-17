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
import { applySourceProtection } from "@/utils/dataProtection";

import { Loader2 } from "lucide-react";
import { Toaster } from "@/components/ui/toaster";

import './flashcards.css';

// Apply source protection in production
if (process.env.NODE_ENV === 'production') {
  applySourceProtection();
}

// AppContent component for routing
const AppContent = () => {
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

function App() {
  return (
    <StateProvider>
      <PrivacyProvider>
        <LeaderboardProvider>
          <ArchiveProvider>
            <>
              <AppContent />
              <Toaster />
            </>
          </ArchiveProvider>
        </LeaderboardProvider>
      </PrivacyProvider>
    </StateProvider>
  );
}

export default App;
