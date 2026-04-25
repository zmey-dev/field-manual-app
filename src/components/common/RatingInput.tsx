import React from 'react';

interface RatingInputProps {
  value: number;
  onChange: (value: number) => void;
  max?: number;
  label?: string;
}

export default function RatingInput({ value, onChange, max = 10, label }: RatingInputProps) {
  return (
    <div>
      {label && <label className="block text-sm font-medium text-warmGray-700 mb-2">{label}</label>}
      <div className="flex items-center gap-1.5">
        {Array.from({ length: max }, (_, i) => i + 1).map(n => (
          <button
            key={n}
            type="button"
            onClick={() => onChange(n)}
            className={`w-8 h-8 rounded-lg text-sm font-medium transition-all duration-150 ${
              n <= value
                ? 'bg-calm-500 text-white shadow-sm'
                : 'bg-warmGray-100 text-warmGray-500 hover:bg-warmGray-200'
            }`}
            aria-label={`Rate ${n} out of ${max}`}
          >
            {n}
          </button>
        ))}
      </div>
    </div>
  );
}
