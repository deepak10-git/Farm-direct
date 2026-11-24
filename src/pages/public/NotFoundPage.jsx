import React from 'react';
import { Link } from 'react-router-dom';
import { Sprout, ArrowLeft, Store } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 text-center space-y-4">
      <div className="w-16 h-16 rounded-2xl bg-primary-100 text-primary-800 flex items-center justify-center">
        <Sprout className="w-8 h-8 text-secondary" />
      </div>
      <h1 className="text-4xl font-extrabold text-farm-dark">404 - Harvest Not Found</h1>
      <p className="text-sm text-farm-muted max-w-md">
        The agricultural page you were searching for does not exist or may have been relocated.
      </p>
      <div className="pt-2 flex gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary-800 text-white font-bold rounded-xl text-xs hover:bg-primary-900 transition-colors shadow-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </Link>
        <Link
          to="/marketplace"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-white border border-farm-border text-farm-dark font-bold rounded-xl text-xs hover:bg-gray-50 transition-colors shadow-sm"
        >
          <Store className="w-4 h-4 text-primary-800" />
          <span>Browse Crops</span>
        </Link>
      </div>
    </div>
  );
}
