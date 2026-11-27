import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';

export default function ProtectedUserRoute({ children }) {
  const { customerUser, customerSessionChecked } = useAuth();

  if (!customerSessionChecked) {
    return <LoadingSpinner fullScreen message="Checking your session..." />;
  }

  if (!customerUser) {
    return <Navigate to="/login" replace />;
  }

  return children;
}
