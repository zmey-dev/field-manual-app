import React from 'react';

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  message?: string;
}

export default function LoadingSpinner({ size = 'md', message }: LoadingSpinnerProps) {
  const sizeClasses = { sm: 'w-5 h-5', md: 'w-8 h-8', lg: 'w-12 h-12' };
  return (
    <div className="flex flex-col items-center justify-center py-8 gap-3">
      <div className={`${sizeClasses[size]} border-2 border-calm-200 border-t-calm-500 rounded-full animate-spin`} />
      {message && <p className="text-sm text-warmGray-500">{message}</p>}
    </div>
  );
}
