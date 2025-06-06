import React from 'react';
import { ProgressBar as PrimeProgressBar } from 'primereact/progressbar';

const ProgressBar = ({ 
  value, 
  steps = [], 
  currentStep = 0,
  showValue = true,
  className = '',
  height = 'h-2'
}) => {
  return (
    <div className={`mb-4 ${className}`}>
      {/* Progress Header */}
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium text-gray-700">
          {steps[currentStep]?.label || 'Progress'}
        </span>
        {showValue && (
          <span className="text-sm font-medium text-gray-700">{value}%</span>
        )}
      </div>

      {/* Progress Bar */}
      <PrimeProgressBar 
        value={value} 
        showValue={false}
        className={`${height} [&_.p-progressbar-value]:!bg-green-500`}
      />

      {/* Step Labels */}
      {steps.length > 0 && (
        <div className="flex justify-between mt-1">
          {steps.map((step, index) => (
            <span 
              key={index}
              className={`text-xs ${
                index <= currentStep ? 'text-green-600 font-medium' : 'text-gray-400'
              }`}
            >
              {step.label}
            </span>
          ))}
        </div>
      )}
    </div>
  );
};

export default ProgressBar;
