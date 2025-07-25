import React from 'react';

const StepNavigation = ({ steps, currentStep, onStepClick }) => {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h3 className="text-sm font-semibold text-gray-900 mb-6">Configuration Steps</h3>
      
      <div className="relative">
        {/* Vertical Line */}
        <div className="absolute left-4 top-2 bottom-2 w-0.5 bg-gray-200"></div>
        
        <div className="space-y-6">
          {steps.map((step, index) => {
            const isActive = currentStep === step.number;
            const isCompleted = currentStep > step.number;
            // Step 2 is locked
            const isLocked = step.number === 2;
            const isClickable = !isLocked;

            return (
              <button
                key={step.number}
                onClick={() => isClickable && onStepClick(step.number)}
                className={`
                  relative w-full flex items-center gap-4 text-left transition-all duration-200
                  ${isClickable ? 'cursor-pointer hover:scale-105' : 'cursor-not-allowed opacity-50'}
                  ${isLocked ? 'opacity-50 cursor-not-allowed' : ''}
                `}
                disabled={isLocked}
                tabIndex={isLocked ? -1 : 0}
              >
                {/* Step Circle */}
                <div className={`
                  relative z-10 flex items-center justify-center w-8 h-8 rounded-full font-bold text-white text-sm transition-all duration-200
                  ${isActive 
                    ? 'bg-blue-500 shadow-lg' 
                    : isCompleted
                      ? 'bg-green-500 shadow-md'
                      : 'bg-gray-300'
                  }
                `}>
                  {isCompleted ? (
                    <i className="pi pi-check text-xs"></i>
                  ) : (
                    step.number
                  )}
                </div>

                {/* Step Content */}
                <div className="flex-1 min-w-0">
                  <div className={`
                    font-semibold text-sm transition-colors duration-200
                    ${isActive ? 'text-blue-700' : isCompleted ? 'text-green-700' : 'text-gray-600'}
                  `}>
                    {step.title}
                  </div>

                  {/* Step Description - smaller and more subtle */}
                  <div className={`
                    text-xs mt-0.5 transition-colors duration-200
                    ${isActive ? 'text-blue-600' : isCompleted ? 'text-green-600' : 'text-gray-400'}
                  `}>
                    {step.number === 1 && "Basic settings"}
                    {step.number === 2 && "Targeting (not available yet)"}
                    {step.number === 3 && "Tracking goals"}
                    {step.number === 4 && "Conversion funnels"}
                  </div>
                </div>

                {/* Active Indicator - pulsing dot */}
                {isActive && (
                  <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                )}
              </button>
            );
          })}
        </div>
      </div>
      
      {/* Progress Bar */}
      <div className="mt-8">
        <div className="flex items-center justify-between text-xs text-gray-500 mb-2">
          <span>Progress</span>
          <span>{Math.round((currentStep / steps.length) * 100)}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className="bg-blue-500 h-2 rounded-full transition-all duration-500 ease-out"
            style={{ width: `${(currentStep / steps.length) * 100}%` }}
          ></div>
        </div>
      </div>
    </div>
  );
};

export default StepNavigation;
