import React, { Suspense, lazy } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import NavBar from "./components/NavBar";
import ProtectedRoute from "./components/ProtectedRoute";
import LoginPage from "./pages/LoginPage";
import BookParcelPage from "./pages/BookParcelPage";
import MyParcelsPage from "./pages/MyParcelsPage";

const AgentPanel = lazy(() => import("./pages/AgentPanel"));

export default function App() {
  return (
    <div className="app-shell">
      <NavBar />
      <main className="main-content">
        <Routes>
          <Route path="/" element={<LoginPage />} />
          <Route
            path="/book"
            element={<ProtectedRoute><BookParcelPage /></ProtectedRoute>}
          />
          <Route
            path="/my-parcels"
            element={<ProtectedRoute><MyParcelsPage /></ProtectedRoute>}
          />
          <Route
            path="/agent"
            element={
              <ProtectedRoute requiredRole="agent">
                <Suspense fallback={<div className="loading-panel"><span className="spinner" />Loading agent tools…</div>}>
                  <AgentPanel />
                </Suspense>
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <footer className="site-footer">
        <span>© 2026 SwiftParcel Logistics</span>
        <span>Moving what matters, with care.</span>
      </footer>
    </div>
  );
}
