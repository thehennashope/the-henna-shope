import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';

export default function ProtectedAdminRoute({ children }) {
  const { adminUser, adminSessionChecked } = useAuth();

  if (!adminSessionChecked) {
    return <LoadingSpinner fullScreen message="Verifying admin session..." />;
  }

  if (!adminUser) {
    return <Navigate to="/admin" replace />;
  }

  return children;
}
