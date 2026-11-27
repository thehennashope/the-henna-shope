import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';

export default function NotFound() {
  return (
    <main className="not-found-page">
      <div className="not-found-card">
        <span className="not-found-icon" aria-hidden="true">
          <Compass size={32} />
        </span>
        <span className="eyebrow">404 · PAGE NOT FOUND</span>
        <h1>
          We couldn’t find <em>that page.</em>
        </h1>
        <p>
          The page you’re looking for may have moved or no longer exists. Let’s
          guide you back to our collection.
        </p>
        <div className="not-found-actions">
          <Link to="/" className="button dark">
            <ArrowLeft size={16} /> Back to Home
          </Link>
          <Link to="/products" className="button outline">
            Browse Products
          </Link>
        </div>
      </div>
    </main>
  );
}
