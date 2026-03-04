'use client';

import { useEffect, useState } from 'react';
import SwaggerUI from 'swagger-ui-react';
import 'swagger-ui-react/swagger-ui.css';

export default function ApiDocsPage() {
  const [spec, setSpec] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/openapi.json')
      .then((res) => res.json())
      .then((data) => {
        setSpec(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Failed to load API spec:', err);
        setError('Failed to load API documentation');
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-theme-primary"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">Loading API documentation...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <p className="text-red-600 dark:text-red-400">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-4 px-4 py-2 bg-theme-primary text-white rounded-lg hover:bg-theme-primary-hover transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900">
      {/* Header */}
      <div className="bg-gradient-to-br from-[#503291] to-[#9a78d6] text-white py-8 px-4">
        <div className="container mx-auto">
          <h1 className="text-3xl font-bold mb-2">Event Management System API</h1>
          <p className="text-white/90">
            Comprehensive REST API documentation for mobile and web applications
          </p>
          <div className="flex gap-4 mt-4">
            <a
              href="/api/openapi.json"
              download
              className="inline-flex items-center gap-2 px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg transition-colors"
            >
              <span className="material-symbols-outlined text-xl">download</span>
              Download OpenAPI Spec
            </a>
            <a
              href="/"
              className="inline-flex items-center gap-2 px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg transition-colors"
            >
              <span className="material-symbols-outlined text-xl">home</span>
              Back to Home
            </a>
          </div>
        </div>
      </div>

      {/* Swagger UI */}
      <div className="container mx-auto px-4 py-8">
        {spec && <SwaggerUI spec={spec} />}
      </div>

      {/* Custom Styles */}
      <style jsx global>{`
        .swagger-ui .topbar {
          display: none;
        }

        .swagger-ui .info {
          margin: 0;
        }

        .swagger-ui .scheme-container {
          background: #fafafa;
          padding: 20px;
          border-radius: 8px;
        }

        .dark .swagger-ui {
          filter: invert(0.9) hue-rotate(180deg);
        }

        .dark .swagger-ui img {
          filter: invert(1) hue-rotate(180deg);
        }
      `}</style>
    </div>
  );
}
