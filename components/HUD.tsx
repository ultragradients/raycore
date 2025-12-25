import React from 'react';

interface HUDProps {
  children: React.ReactNode;
}

export const HUD: React.FC<HUDProps> = ({ children }) => {
  return (
    <div className="absolute inset-0 pointer-events-none">
      {children}
    </div>
  );
};