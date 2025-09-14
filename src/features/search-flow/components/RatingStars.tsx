import React from 'react';
import { Star } from 'lucide-react';

export default function RatingStars({ value, size = 16 }: { value: number; size?: number }) {
  const full = Math.floor(value);
  const half = value - full >= 0.5;
  const empty = 5 - full - (half ? 1 : 0);

  return (
    <div className="inline-flex items-center gap-1" aria-label={`דירוג ${value.toFixed(1)}`}>
      {[...Array(full)].map((_, i) => (
        <Star key={`f-${i}`} className="text-yellow-400 fill-current" width={size} height={size} />
      ))}
      {half && (
        <Star className="text-yellow-400 [clip-path:inset(0_50%_0_0)] fill-current" width={size} height={size} />
      )}
      {[...Array(empty)].map((_, i) => (
        <Star key={`e-${i}`} className="text-gray-300" width={size} height={size} />
      ))}
      <span className="text-xs text-gray-600 mr-1">{value.toFixed(1)}</span>
    </div>
  );
}
