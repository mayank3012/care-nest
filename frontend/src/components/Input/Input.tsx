import React from 'react';
import type { InputHTMLAttributes } from 'react';
import './Input.scss';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

export const Input: React.FC<InputProps> = ({ 
  label, 
  error, 
  className = '', 
  ...props 
}) => {
  return (
    <div className={`input-wrapper ${className}`}>
      <label className="input-label">
        {label}
        <input
          className={`input-field outline-2 placeholder:text-gray-600 ${error ? 'has-error' : ''}`}
          {...props}
        />
      </label>
      {error && <span className="input-error">{error}</span>}
    </div>
  );
};
