import React from 'react';
import { Link } from 'react-router-dom';
import '../styles/home.css';

export default function NotFoundPage() {
  return (
    <div className="home-page min-h-screen flex flex-col items-center justify-center bg-dark-gradient text-center">
      <h1 className="text-7xl font-bold mb-6 highlight animate-glow">404</h1>
      <h2 className="text-2xl font-semibold mb-4">Page Not Found</h2>
      <p className="mb-8 text-lg text-gray-400">Sorry, the page you are looking for does not exist or has been moved.</p>
      <Link to="/" className="btn-accent-gradient px-8 py-3 rounded-lg font-bold text-lg shadow-lg transition-all hover:scale-105">
        Go Home
      </Link>
    </div>
  );
}
