import React from 'react';

const sizeClasses = { small: 'w-4 h-4 border-2', medium: 'w-8 h-8 border-[3px]', large: 'w-10 h-10 border-[3px]' };

const LoadingSpinner = ({ size = 'medium', className = '', light = false }) => (
  <div className={`flex justify-center items-center ${className}`} role="status" aria-label="Loading">
    <div
      className={`${sizeClasses[size]} rounded-full animate-spin ${
        light ? 'border-white/30 border-t-white' : 'border-slate-200 border-t-primary-600'
      }`}
    />
  </div>
);

export default LoadingSpinner;
