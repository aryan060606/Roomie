
import React from "react";
import { Routes, Route } from "react-router-dom";

import PublicLayout from "./layouts/PublicLayout";
import LandingPage from "./pages/public/LandingPage";
import LoginPage from "./pages/public/LoginPage";
import RegisterPage from "./pages/public/RegisterPage";
import ForgotPasswordPage from "./pages/public/ForgotPasswordPage";
import ResetPasswordPage from "./pages/public/ResetPasswordPage";
import NotFoundPage from "./pages/public/NotFoundPage";
import VerifyEmailPage from "./pages/public/VerifyEmailPage";

import TenantDashboard from "./pages/tenant/TenantDashboard";
import PropertySearch from "./pages/tenant/PropertySearch";
import PropertyDetails from "./pages/tenant/PropertyDetails";
import SavedProperties from "./pages/tenant/SavedProperties";
import RoommateDiscovery from "./pages/tenant/RoommateDiscovery";
import RoommateProfile from "./pages/tenant/RoommateProfile";
import Applications from "./pages/tenant/Applications";
import ApplicationDetails from "./pages/tenant/ApplicationDetails";
import ChatPage from "./pages/tenant/ChatPage";
import TenantProfile from "./pages/tenant/TenantProfile";
import EditTenantProfile from "./pages/tenant/EditTenantProfile";
import CreateReport from "./pages/tenant/CreateReport";

import AddProperty from "./pages/owner/AddProperty";
import Applicants from "./pages/owner/Applicants";
import OwnerApplicationDetails from "./pages/owner/ApplicationDetails";
import EditOwnerProfile from "./pages/owner/EditOwnerProfile";
import EditProperty from "./pages/owner/EditProperty";
import ManageProperties from "./pages/owner/ManageProperties";
import OwnerChatPage from "./pages/owner/OwnerChatPage";
import OwnerDashboard from "./pages/owner/ownerdashboard";
import OwnerInbox from "./pages/owner/OwnerInbox";
import OwnerProfile from "./pages/owner/OwnerProfile";
import OwnerPropertyDetails from "./pages/owner/OwnerPropertyDetails";

import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminProfile from "./pages/admin/AdminProfile";
import ListingManagement from "./pages/admin/ListingManagement";
import ReportManagement from "./pages/admin/ReportManagement";
import ReviewListing from "./pages/admin/ReviewListing";
import ReviewReport from "./pages/admin/ReviewReport";
import UserDetails from "./pages/admin/UserDetails";
import UserManagement from "./pages/admin/UserManagement";

import TenantLayout from "./layouts/TenantLayout";
import OwnerLayout from "./layouts/OwnerLayout";
import AdminLayout from "./layouts/AdminLayout";

import ProtectedRoute from "./routes/ProtectedRoute";

function App() {
  return (
    <Routes>
      <Route
        path="/"
        element={
          <PublicLayout>
            <LandingPage />
          </PublicLayout>
        }
      />

      <Route
        path="/login"
        element={
          <PublicLayout>
            <LoginPage />
          </PublicLayout>
        }
      />

      <Route
        path="/register"
        element={
          <PublicLayout>
            <RegisterPage />
          </PublicLayout>
        }
      />

      <Route
        path="/forgot-password"
        element={
          <PublicLayout>
            <ForgotPasswordPage />
          </PublicLayout>
        }
      />

      <Route
        path="/reset-password"
        element={
          <PublicLayout>
            <ResetPasswordPage />
          </PublicLayout>
        }
      />

      <Route
        path="/tenant/dashboard"
        element={
          <ProtectedRoute allowedRole="tenant">
            <TenantLayout>
              <TenantDashboard />
            </TenantLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/tenant/properties"
        element={
          <ProtectedRoute allowedRole="tenant">
            <TenantLayout>
              <PropertySearch />
            </TenantLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/tenant/properties/:id"
        element={
          <ProtectedRoute allowedRole="tenant">
            <TenantLayout>
              <PropertyDetails />
            </TenantLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/tenant/saved-properties"
        element={
          <ProtectedRoute allowedRole="tenant">
            <TenantLayout>
              <SavedProperties />
            </TenantLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/tenant/roommates"
        element={
          <ProtectedRoute allowedRole="tenant">
            <TenantLayout>
              <RoommateDiscovery />
            </TenantLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/tenant/roommates/:id"
        element={
          <ProtectedRoute allowedRole="tenant">
            <TenantLayout>
              <RoommateProfile />
            </TenantLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/tenant/applications"
        element={
          <ProtectedRoute allowedRole="tenant">
            <TenantLayout>
              <Applications />
            </TenantLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/tenant/applications/:id"
        element={
          <ProtectedRoute allowedRole="tenant">
            <TenantLayout>
              <ApplicationDetails />
            </TenantLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/tenant/chat"
        element={
          <ProtectedRoute allowedRole="tenant">
            <TenantLayout>
              <ChatPage />
            </TenantLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/tenant/profile"
        element={
          <ProtectedRoute allowedRole="tenant">
            <TenantLayout>
              <TenantProfile />
            </TenantLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/tenant/edit-profile"
        element={
          <ProtectedRoute allowedRole="tenant">
            <TenantLayout>
              <EditTenantProfile />
            </TenantLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/tenant/create-report"
        element={
          <ProtectedRoute allowedRole="tenant">
            <TenantLayout>
              <CreateReport />
            </TenantLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/owner/dashboard"
        element={
          <ProtectedRoute allowedRole="owner">
            <OwnerLayout>
              <OwnerDashboard />
            </OwnerLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/owner/properties/add"
        element={
          <ProtectedRoute allowedRole="owner">
            <OwnerLayout>
              <AddProperty />
            </OwnerLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/owner/properties"
        element={
          <ProtectedRoute allowedRole="owner">
            <OwnerLayout>
              <ManageProperties />
            </OwnerLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/owner/properties/edit/:id"
        element={
          <ProtectedRoute allowedRole="owner">
            <OwnerLayout>
              <EditProperty />
            </OwnerLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/owner/properties/:id"
        element={
          <ProtectedRoute allowedRole="owner">
            <OwnerLayout>
              <OwnerPropertyDetails />
            </OwnerLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/owner/applicants"
        element={
          <ProtectedRoute allowedRole="owner">
            <OwnerLayout>
              <Applicants />
            </OwnerLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/owner/applications/:id"
        element={
          <ProtectedRoute allowedRole="owner">
            <OwnerLayout>
              <OwnerApplicationDetails />
            </OwnerLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/owner/inbox"
        element={
          <ProtectedRoute allowedRole="owner">
            <OwnerLayout>
              <OwnerInbox />
            </OwnerLayout>
          </ProtectedRoute>
        }
      />

      <Route
  path="/owner/chat/:id"
  element={
    <ProtectedRoute allowedRole="owner">
      <OwnerLayout>
        <OwnerChatPage />
      </OwnerLayout>
    </ProtectedRoute>
  }
/>

      <Route
        path="/owner/profile"
        element={
          <ProtectedRoute allowedRole="owner">
            <OwnerLayout>
              <OwnerProfile />
            </OwnerLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/owner/edit-profile"
        element={
          <ProtectedRoute allowedRole="owner">
            <OwnerLayout>
              <EditOwnerProfile />
            </OwnerLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/dashboard"
        element={
          <ProtectedRoute allowedRole="admin">
            <AdminLayout>
              <AdminDashboard />
            </AdminLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/users"
        element={
          <ProtectedRoute allowedRole="admin">
            <AdminLayout>
              <UserManagement />
            </AdminLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/users/:id"
        element={
          <ProtectedRoute allowedRole="admin">
            <AdminLayout>
              <UserDetails />
            </AdminLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/listings"
        element={
          <ProtectedRoute allowedRole="admin">
            <AdminLayout>
              <ListingManagement />
            </AdminLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/listings/:id"
        element={
          <ProtectedRoute allowedRole="admin">
            <AdminLayout>
              <ReviewListing />
            </AdminLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/reports"
        element={
          <ProtectedRoute allowedRole="admin">
            <AdminLayout>
              <ReportManagement />
            </AdminLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/reports/:id"
        element={
          <ProtectedRoute allowedRole="admin">
            <AdminLayout>
              <ReviewReport />
            </AdminLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/profile"
        element={
          <ProtectedRoute allowedRole="admin">
            <AdminLayout>
              <AdminProfile />
            </AdminLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="*"
        element={
          <PublicLayout>
            <NotFoundPage />
          </PublicLayout>
        }
      />

      <Route
        path="/verify-email"
        element={
          <PublicLayout>
            <VerifyEmailPage />
          </PublicLayout>
        }
      />
    </Routes>
  );
}

export default App;
