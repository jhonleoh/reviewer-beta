import { useEffect } from "react";
import { Routes, Route, BrowserRouter } from "react-router-dom";

import Layout from "./components/Layout";
import Portal from "./pages/Portal";
import Subject from "./pages/Subject";
import Practice from "./pages/Practice";
import Flashcards from "./pages/Flashcards";
import Archive from "./pages/Archive";
import Leaderboard from "./pages/Leaderboard";
import Status from "./pages/Status";
import NotFound from "./pages/NotFound";
import Admin from "./pages/Admin";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminRoute from "./components/AdminRoute";

import { StateProvider } from "./context/StateContext";
import { ArchiveProvider } from "./context/ArchiveContext";
import { PrivacyProvider } from "./context/PrivacyContext";
import { LeaderboardProvider } from "./context/LeaderboardContext";
import { applySourceProtection } from "./utils/dataProtection";

import './flashcards.css';

function App() {
  // Apply source protection on mount
  useEffect(() => {
    applySourceProtection();
  }, []);

  return (
    <StateProvider>
      <PrivacyProvider>
        <ArchiveProvider>
          <LeaderboardProvider>
            <BrowserRouter>
              <Layout>
                <Routes>
                  <Route path="/" element={<Portal />} />
                  <Route path="/subject/:subjectId" element={<Subject />} />
                  <Route
                    path="/practice/:subjectId"
                    element={
                      <ProtectedRoute>
                        <Practice />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/flashcards/:subjectId"
                    element={
                      <ProtectedRoute>
                        <Flashcards />
                      </ProtectedRoute>
                    }
                  />
                  <Route path="/archive" element={<Archive />} />
                  <Route path="/leaderboard" element={<Leaderboard />} />
                  <Route path="/status" element={<Status />} />
                  <Route
                    path="/admin"
                    element={
                      <AdminRoute>
                        <Admin />
                      </AdminRoute>
                    }
                  />
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </Layout>
            </BrowserRouter>
          </LeaderboardProvider>
        </ArchiveProvider>
      </PrivacyProvider>
    </StateProvider>
  );
}

export default App;
