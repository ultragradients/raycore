import React from 'react';

export const Crosshair: React.FC = () => {
  return (
    <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
      <svg width="40" height="40" className="animate-pulse">
        <circle
          cx="20"
          cy="20"
          r="18"
          fill="none"
          stroke="rgba(6, 182, 212, 0.8)"
          strokeWidth="2"
        />
        <line
          x1="20"
          y1="5"
          x2="20"
          y2="15"
          stroke="rgba(6, 182, 212, 0.8)"
          strokeWidth="2"
        />
        <line
          x1="20"
          y1="25"
          x2="20"
          y2="35"
          stroke="rgba(6, 182, 212, 0.8)"
          strokeWidth="2"
        />
        <line
          x1="5"
          y1="20"
          x2="15"
          y2="20"
          stroke="rgba(6, 182, 212, 0.8)"
          strokeWidth="2"
        />
        <line
          x1="25"
          y1="20"
          x2="35"
          y2="20"
          stroke="rgba(6, 182, 212, 0.8)"
          strokeWidth="2"
        />
        <circle
          cx="20"
          cy="20"
          r="2"
          fill="rgba(6, 182, 212, 1)"
        />
      </svg>
    </div>
  );
};