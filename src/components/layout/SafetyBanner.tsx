import React, { useState } from 'react';

export default function SafetyBanner() {
  const [dismissed, setDismissed] = useState(() => {
    return sessionStorage.getItem('safety_banner_dismissed') === 'true';
  });

  if (dismissed) return null;

  const handleDismiss = () => {
    sessionStorage.setItem('safety_banner_dismissed', 'true');
    setDismissed(true);
  };

  return (
    <div className="bg-calm-50 border-b border-calm-100">
      <div className="max-w-4xl mx-auto px-4 py-3 flex items-start gap-3">
        <div className="flex-shrink-0 w-5 h-5 mt-0.5 text-calm-500">
          <svg viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M10 2a8 8 0 100 16 8 8 0 000-16zM9 7a1 1 0 112 0v4a1 1 0 11-2 0V7zm1 8a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
          </svg>
        </div>
        <p className="text-sm text-calm-800 flex-1">
          This is a safe space for your healing journey. All your data stays on your device.
          If you feel overwhelmed at any point, it is okay to pause and come back later.
        </p>
        <button
          onClick={handleDismiss}
          className="flex-shrink-0 text-calm-400 hover:text-calm-600 p-1"
          aria-label="Dismiss banner"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>
  );
}
