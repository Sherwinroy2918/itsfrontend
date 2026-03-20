import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const userId = sessionStorage.getItem('userId');
  const userRole = sessionStorage.getItem('role');
  const location = useLocation();

  if (!userId) {
    // If not logged in, redirect to login page
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(userRole)) {
    // If user's role is not allowed, redirect to their specific dashboard or a generic unauthorized page
    // For now, redirecting to a dashboard based on their role might be better or just a back home
    let redirectPath = '/';
    if (userRole === 'ADMIN') redirectPath = '/admin';
    else if (userRole === 'PROJECT_OWNER') redirectPath = '/owner';
    else if (userRole === 'ASSIGNEE') redirectPath = '/assignee';

    return <Navigate to={redirectPath} replace />;
  }

  return children;
};

export default ProtectedRoute;
