import { Star } from 'lucide-react';
import React from 'react';

interface StarDisplayProps {
  rating: number;
  size?: 'sm' | 'md';
}

export function StarDisplay({ rating, size = 'sm' }: StarDisplayProps) {
  const dim = size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4';
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= Math.round(rating);
        return (
          <Star
            key={star}
            className={`${dim} ${
              filled ? 'fill-amber-400 text-amber-400' : 'fill-transparent text-zinc-600'
            }`}
            aria-hidden="true"
          />
        );
      })}
    </span>
  );
}

interface StarInputProps {
  value: number;
  onChange: (value: number) => void;
  idPrefix?: string;
}

/**
 * Keyboard-accessible 1-to-5 star rating picker using native radio semantics + Arrow key navigation.
 */
export function StarInput({ value, onChange, idPrefix = 'rating' }: StarInputProps) {
  const handleKeyDown = (e: React.KeyboardEvent, star: number) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      onChange(Math.min(5, star + 1));
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      onChange(Math.max(1, star - 1));
    }
  };

  return (
    <div role="radiogroup" aria-label="Star rating" className="inline-flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => {
        const active = star <= value;
        const checked = star === value;
        return (
          <button
            key={star}
            id={`${idPrefix}-star-${star}`}
            type="button"
            role="radio"
            aria-checked={checked}
            aria-label={`${star} ${star === 1 ? 'star' : 'stars'}`}
            onClick={() => onChange(star)}
            onKeyDown={(e) => handleKeyDown(e, star)}
            className="p-1.5 rounded-md focus-visible:outline-2 focus-visible:outline-amber-400 hover:bg-[#232834] transition-colors cursor-pointer"
          >
            <Star
              className={`w-6 h-6 transition-colors ${
                active ? 'fill-amber-400 text-amber-400' : 'fill-transparent text-zinc-600'
              }`}
              aria-hidden="true"
            />
          </button>
        );
      })}
      <span className="ml-2 text-xs text-zinc-400 font-mono-num">
        {value > 0 ? `${value} / 5` : 'Select rating'}
      </span>
    </div>
  );
}
