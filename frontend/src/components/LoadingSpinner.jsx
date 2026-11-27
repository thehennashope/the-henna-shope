import React from 'react';

export default function LoadingSpinner({ message = 'Loading...', fullScreen = false }) {
  return (
    <div
      className={fullScreen ? 'loading-state loading-state--fullscreen' : 'loading-state'}
      role="status"
      aria-live="polite"
    >
      <div className="loading-spinner" aria-hidden="true" />
      <p>{message}</p>
    </div>
  );
}
