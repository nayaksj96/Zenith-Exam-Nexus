import React from 'react';

export const Card = ({ children, className = '' }) => {
  return (
    <div className={`bg-dark-card border border-brand-secondary/30 rounded-2xl shadow-lg backdrop-blur-xs p-6 ${className}`}>
      {children}
    </div>
  );
};