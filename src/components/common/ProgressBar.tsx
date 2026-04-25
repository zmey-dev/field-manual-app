import React from 'react';

interface ProgressBarProps {
  value: number;
  max: number;
  label?: string;
  showPercentage?: boolean;
  color?: string;
}

export default function ProgressBar({ value, max, label, showPercentage = true, color = 'bg-calm-500' }: ProgressBarProps) {
  const percentage = Math.round((value / max) * 100);
  return (
    <div className="w-full">
      {(label || showPercentage) && (
        <div className="flex justify-between items-center mb-1">
          {label && <span className="text-sm text-warmGray-600">{label}</span>}
          {showPercentage && <span className="text-sm text-warmGray-500">{percentage}%</span>}
        </div>
      )}
      <div className="w-full bg-warmGray-100 rounded-full h-2 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ease-out ${color}`}
          style={{ width: `${percentage}%` }}
          role="progressbar"
          aria-valuenow={value}
          aria-valuemin={0}
          aria-valuemax={max}
        />
      </div>
    </div>
  );
}
