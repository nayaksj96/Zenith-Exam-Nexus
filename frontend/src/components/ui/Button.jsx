import React from 'react';

export const Button = ({ children, variant = 'primary', isLoading = false, className = '', ...props }) => {
  const baseClasses = 'px-6 py-3 font-bold rounded-lg transition-all duration-300 ease-in-out transform focus:outline-none focus:ring-4 focus:ring-opacity-50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center';

  const variantClasses = {
    primary: 'bg-gradient-to-r from-brand-primary to-brand-secondary text-white hover:scale-105 hover:shadow-lg hover:shadow-brand-secondary/50 focus:ring-brand-primary',
    secondary: 'bg-dark-surface border-2 border-brand-primary text-brand-primary hover:bg-brand-primary hover:text-white focus:ring-brand-primary',
    danger: 'bg-gradient-to-r from-red-500 to-danger text-white hover:scale-105 hover:shadow-lg hover:shadow-red-500/50 focus:ring-danger',
  };

  return (
    <button
      className={`${baseClasses} ${variantClasses[variant]} ${className}`}
      disabled={isLoading}
      {...props}
    >
      {isLoading ? (
        <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
      ) : (
        children
      )}
    </button>
  );
};