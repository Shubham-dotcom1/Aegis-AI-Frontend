import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { getStoredSession, isAdminSession } from '../services/apiClient';

/**
 * Requires an authenticated JWT session to access dashboard routes.
 */
export function RequireAuth({ children }) {
  const location = useLocation();
  const session = getStoredSession();

  if (!session?.access_token) {
    return <Navigate to={`/auth?redirect=${encodeURIComponent(location.pathname)}`} replace />;
  }

  return children;
}

/**
 * Silently redirects non-admin users away from restricted routes without revealing
 * administrative endpoints or roles.
 */
export function RequireAdmin({ children }) {
  const session = getStoredSession();

  if (!isAdminSession(session)) {
    return <Navigate to="/dashboard/apps" replace />;
  }

  return children;
}
