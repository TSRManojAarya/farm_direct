import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

interface ProtectedRouteProps {
  children: React.ReactNode;
  roles?: string[];
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, roles }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-700"></div>
      </div>
    );
  }

  if (!user) {
    // Redirect to login but save the current location they were trying to go to
    // We remove the leading slash because Login.tsx expects it without the slash in some cases or adds it?
    // Let's check Login.tsx line 43: navigate(redirect ? `/${redirect}` : '/products');
    // So we should pass the path without the leading slash.
    const path = location.pathname.startsWith('/') ? location.pathname.substring(1) : location.pathname;
    return <Navigate to={`/login?redirect=${path}`} replace />;
  }

  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
