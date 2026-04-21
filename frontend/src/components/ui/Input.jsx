import React from 'react';

export const Input = ({ label, id, className = '', ...props }) => {
  return (
    <div className="w-full">
      <label htmlFor={id} className="block text-sm font-medium text-medium-text mb-2">{label}</label>
      <input
        id={id}
        className={`w-full bg-dark-surface border-2 border-brand-secondary/50 rounded-lg px-4 py-3 text-light-text placeholder-medium-text/70 caret-light-text focus:outline-none focus:ring-2 focus:ring-accent-cyan focus:border-accent-cyan transition-all duration-300 ${className}`}
        {...props}
      />
    </div>
  );
};
