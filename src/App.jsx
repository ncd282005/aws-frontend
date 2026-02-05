import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import "./App.css";
import { AuthProvider } from "./contexts/AuthContext";
import { ClientProvider } from "./contexts/ClientContext";
import { SnackbarProvider } from "./contexts/SnackbarContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Login from "./pages/Login";
import Dashboard from "./Tabs/Dashboard/Dashboard";
import Analytics from "./Tabs/Analytics/Analytics";
import Setup from "./Tabs/Setup/Setup";
import Admin from "./Tabs/Admin/Admin";
import Layout from "./components/Layout/Layout";
import BrandAndProfile from "./Tabs/Admin/components/BrandAndProfile";
import TeamUserManagement from "./Tabs/Admin/components/TeamAndUserManagement";
import SyncData from "./Tabs/ManageCatalog/ManageCatalog";
import ManageCategory from "./Tabs/ManageCatalog/ManageCategory";
import ManageProducts from "./Tabs/ManageCatalog/ManageProducts";
import NudgeQuality from "./Tabs/ManageCatalog/NudgeQuality";
import AppearanceTheme from "./pages/ManageExperience/components/AppearanceTheme";
import AssistedKnowledge from "./pages/ManageExperience/components/AssistedKnowledge";
import Clients from "./pages/Clients";
import AnalyticsPage from "./pages/Analytics";

function App() {
  return (
    <AuthProvider>
      <ClientProvider>
        <SnackbarProvider>
          <Router>
            <div className="w-full h-full bg-white">
              <Routes>
                {/* Public route */}
                <Route path="/login" element={<Login />} />
                
                {/* Protected routes */}
                <Route
                  path="/"
                  element={
                    <ProtectedRoute>
                      <Navigate to="/clients" replace />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/dashboard"
                  element={
                    <ProtectedRoute>
                      <Layout activeTab="dashboard">
                        <Dashboard />
                      </Layout>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/analytics"
                  element={
                    <ProtectedRoute>
                      <Layout activeTab="analytics">
                        <Analytics />
                      </Layout>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/setup"
                  element={
                    <ProtectedRoute>
                      <Layout activeTab="setup">
                        <Setup />
                      </Layout>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin"
                  element={
                    <ProtectedRoute>
                      <Layout activeTab="admin">
                        <Admin />
                      </Layout>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/brand-profile"
                  element={
                    <ProtectedRoute>
                      <Layout activeTab="admin">
                        <BrandAndProfile />
                      </Layout>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/team-user-management"
                  element={
                    <ProtectedRoute>
                      <Layout activeTab="admin">
                        <TeamUserManagement />
                      </Layout>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/clients"
                  element={
                    <ProtectedRoute>
                      <Layout activeTab="clients">
                        <Clients />
                      </Layout>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/manage-catalog/sync"
                  element={
                    <ProtectedRoute>
                      <Layout activeTab="manage-catalog">
                        <SyncData />
                      </Layout>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/manage-catalog/manage-category"
                  element={
                    <ProtectedRoute>
                      <Layout activeTab="manage-catalog">
                        <ManageCategory />
                      </Layout>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/manage-catalog/manage-products"
                  element={
                    <ProtectedRoute>
                      <Layout activeTab="manage-catalog">
                        <ManageProducts />
                      </Layout>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/manage-catalog/manage-products/nudge-quality"
                  element={
                    <ProtectedRoute>
                      <Layout activeTab="manage-catalog">
                        <NudgeQuality />
                      </Layout>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/manage-experience/appearance-theme"
                  element={
                    <ProtectedRoute>
                      <Layout activeTab="manage-experience">
                        <AppearanceTheme />
                      </Layout>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/manage-experience/assisted-knowledge"
                  element={
                    <ProtectedRoute>
                      <Layout activeTab="manage-experience">
                        <AssistedKnowledge />
                      </Layout>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/charts"
                  element={
                    <ProtectedRoute>
                      <Navigate to="/charts/overview" replace />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/charts/overview"
                  element={
                    <ProtectedRoute>
                      <Layout activeTab="charts">
                        <AnalyticsPage />
                      </Layout>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/charts/intent"
                  element={
                    <ProtectedRoute>
                      <Layout activeTab="charts">
                        <AnalyticsPage />
                      </Layout>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/charts/journey"
                  element={
                    <ProtectedRoute>
                      <Layout activeTab="charts">
                        <AnalyticsPage />
                      </Layout>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/charts/impact"
                  element={
                    <ProtectedRoute>
                      <Layout activeTab="charts">
                        <AnalyticsPage />
                      </Layout>
                    </ProtectedRoute>
                  }
                />
                {/* Catch all - redirect to login */}
                <Route path="*" element={<Navigate to="/login" replace />} />
              </Routes>
            </div>
          </Router>
        </SnackbarProvider>
      </ClientProvider>
    </AuthProvider>
  );
}

export default App;
