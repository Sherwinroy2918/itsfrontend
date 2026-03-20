import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './components/shared/ProtectedRoute';
import Navigation from './components/shared/Navigation';
import Login from './components/auth/Login';
import Signup from './components/auth/Signup';
import UserList from './components/admin/UserList';
import ProjectDashboard from './components/owner/ProjectDashboard';
import ProjectForm from './components/owner/ProjectForm';
import AssigneeDashboard from './components/assignee/AssigneeDashboard';

// Placeholder components
const Unauthorized = () => <div>Unauthorized Access</div>;

function App() {
  return (
    <BrowserRouter>
      <Navigation />
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/unauthorized" element={<Unauthorized />} />

        {/* Protected Routes by Role */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={['ADMIN']}>
              <UserList />
            </ProtectedRoute>
          }
        />
        
        <Route
          path="/owner"
          element={
            <ProtectedRoute allowedRoles={['PROJECT_OWNER']}>
              <ProjectDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/owner/create-project"
          element={
            <ProtectedRoute allowedRoles={['PROJECT_OWNER']}>
              <ProjectForm />
            </ProtectedRoute>
          }
        />

        <Route
          path="/assignee"
          element={
            <ProtectedRoute allowedRoles={['ASSIGNEE']}>
              <AssigneeDashboard />
            </ProtectedRoute>
          }
        />

        {/* Root Redirect based on session */}
        <Route path="/" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
