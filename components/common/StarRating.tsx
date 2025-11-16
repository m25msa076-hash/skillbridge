
import React, { useState } from 'react';

interface StarRatingProps {
  count?: number;
  value: number;
  onChange: (value: number) => void;
}

const Star: React.FC<{ filled: boolean; onClick: () => void }> = ({ filled, onClick }) => (
  <svg
    onClick={onClick}
    className={`w-8 h-8 cursor-pointer ${filled ? 'text-yellow-400' : 'text-gray-300'}`}
    fill="currentColor"
    viewBox="0 0 20 20"
  >
    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.957a1 1 0 00.95.69h4.162c.969 0 1.371 1.24.588 1.81l-3.368 2.446a1 1 0 00-.364 1.118l1.287 3.957c.3.921-.755 1.688-1.54 1.118l-3.368-2.446a1 1 0 00-1.176 0l-3.368 2.446c-.784.57-1.838-.197-1.54-1.118l1.287-3.957a1 1 0 00-.364-1.118L2.064 9.384c-.783-.57-.38-1.81.588-1.81h4.162a1 1 0 00.95-.69L9.049 2.927z" />
  </svg>
);

const StarRating: React.FC<StarRatingProps> = ({ count = 5, value, onChange }) => {
  const [hoverValue, setHoverValue] = useState<number | undefined>(undefined);

  return (
    <div className="flex items-center space-x-1">
      {Array.from({ length: count }, (_, i) => i + 1).map((starValue) => (
        <div
          key={starValue}
          onMouseEnter={() => setHoverValue(starValue)}
          onMouseLeave={() => setHoverValue(undefined)}
        >
          <Star
            filled={(hoverValue || value) >= starValue}
            onClick={() => onChange(starValue)}
          />
        </div>
      ))}
    </div>
  );
};

export default StarRating;
