import type { ReactElement } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from './AuthContext';

export function ProtectedRoute(): ReactElement {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <p className="page">Loading...</p>;
  }
  return user ? <Outlet /> : <Navigate to="/login" replace />;
}
