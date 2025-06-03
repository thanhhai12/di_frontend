import React, { useState } from 'react';

const JsonInput = ({ 
  value, 
  onChange, 
  error, 
  label, 
  placeholder = "Enter JSON configuration",
  className = "",
  rows = 10,
  readOnly = false
}) => {
  const [isFormatted, setIsFormatted] = useState(false);

  const formatJson = (jsonString) => {
    try {
      const parsed = JSON.parse(jsonString);
      return JSON.stringify(parsed, null, 2);
    } catch (error) {
      console.error('Error formatting JSON:', error);
      return jsonString;
    }
  };

  const handleToggleFormat = () => {
    if (value) {
      const newValue = isFormatted ? JSON.stringify(JSON.parse(value)) : formatJson(value);
      onChange(newValue);
      setIsFormatted(!isFormatted);
    }
  };

  return (
    <div className={`space-y-2 ${className}`}>
      <div className="flex items-center justify-between">
        {label && (
          <label className="block text-sm font-medium text-gray-700">
            {label}
          </label>
        )}
        <div className="flex items-center space-x-2">
          {isFormatted && (
            <span className="text-xs text-indigo-600 font-medium">
              <svg className="inline-block w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
              </svg>
              Formatted
            </span>
          )}
          <div className="flex items-center">
            <span className="text-xs text-gray-500 mr-2">Format JSON</span>
            <button
              type="button"
              onClick={handleToggleFormat}
              className={`relative inline-flex h-5 w-9 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 ${
                isFormatted ? 'bg-indigo-600' : 'bg-gray-200'
              }`}
              role="switch"
              aria-checked={isFormatted}
            >
              <span
                aria-hidden="true"
                className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                  isFormatted ? 'translate-x-4' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>
      </div>
      <div className="relative">
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={`w-full font-mono text-sm p-3 border rounded-md focus:ring-indigo-500 focus:border-indigo-500 ${
            isFormatted ? 'whitespace-pre' : ''
          } ${error ? 'border-red-300' : 'border-gray-300'} ${readOnly ? 'bg-gray-50' : ''}`}
          placeholder={placeholder}
          style={{ tabSize: 2 }}
          rows={rows}
          readOnly={readOnly}
        />
        {error && (
          <div className="absolute inset-0 bg-red-50 bg-opacity-90 rounded-md flex items-center justify-center">
            <div className="text-red-600 text-sm font-medium">
              <svg className="inline-block w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              {error}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default JsonInput; 