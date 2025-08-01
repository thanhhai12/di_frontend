import React from "react";
import PropTypes from "prop-types";
import { Tooltip } from "primereact/tooltip";

const AbTestStepNavigation = ({ steps, currentStep, onStepClick, horizontal = false }) => {
  if (horizontal) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-2 w-full flex flex-col items-center">
        <h3 className="text-xs font-semibold text-gray-900 mb-2">Configuration Steps</h3>
        <Tooltip target=".step-tooltip" position="top" />
        <div className="flex flex-row items-center justify-center w-full gap-2 relative">
          {steps.map((step, index) => {
            const isActive = currentStep === step.number;
            const isCompleted = currentStep > step.number;
            const isLocked = step.number === 2;
            const isClickable = !isLocked;
            const stepLabel = step.title;
            let stepDesc = "";
            if (step.number === 1) stepDesc = "Basic settings";
            if (step.number === 2) stepDesc = "Targeting (not available yet)";
            if (step.number === 3) stepDesc = "Tracking goals";
            if (step.number === 4) stepDesc = "Conversion funnels";
            return (
              <button
                key={step.number}
                onClick={() => isClickable && onStepClick(step.number)}
                className={`
                  step-tooltip
                  relative flex flex-col items-center justify-center transition-all duration-200
                  ${isClickable ? "cursor-pointer hover:scale-105" : "cursor-not-allowed opacity-50"}
                  ${isLocked ? "opacity-50 cursor-not-allowed" : ""}
                `}
                disabled={isLocked}
                tabIndex={isLocked ? -1 : 0}
                data-pr-tooltip={`Step ${step.number}: ${stepLabel}\n${stepDesc}`}
              >
                <div
                  className={`
                    flex items-center justify-center w-8 h-8 rounded-full font-bold text-white text-sm transition-all duration-200
                    ${isActive ? "bg-blue-500 shadow-lg" : isCompleted ? "bg-green-500 shadow-md" : "bg-gray-300"}
                  `}
                >
                  {isCompleted ? <i className="pi pi-check text-xs"></i> : step.number}
                </div>
                {/* Active Indicator - pulsing dot */}
                {isActive && <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-pulse mt-1"></div>}
              </button>
            );
          })}
        </div>
        {/* Progress bar for mobile */}
        <div className="w-full mt-2">
          <div className="flex flex-row justify-between items-center text-xs text-gray-500 mb-1 px-1">
            <span>Progress</span>
            <span>{Math.round((currentStep / steps.length) * 100)}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
            <div
              className="bg-blue-500 h-2 rounded-full transition-all duration-500 ease-out"
              style={{ width: `${(currentStep / steps.length) * 100}%` }}
            ></div>
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 sm:p-6 w-max sm:w-full mx-auto">
      <h3 className="text-sm font-semibold text-gray-900 mb-6">Configuration Steps</h3>
      <Tooltip target=".step-tooltip" position="top" />
      <div className="relative">
        {/* Vertical Line */}
        <div className="absolute left-4 top-2 bottom-2 w-0.5 bg-gray-200"></div>
        <div className="space-y-6">
          {steps.map((step, index) => {
            const isActive = currentStep === step.number;
            const isCompleted = currentStep > step.number;
            const isLocked = step.number === 2;
            const isClickable = !isLocked;
            const stepLabel = step.title;
            let stepDesc = "";
            if (step.number === 1) stepDesc = "Basic settings";
            if (step.number === 2) stepDesc = "Targeting (not available yet)";
            if (step.number === 3) stepDesc = "Tracking goals";
            if (step.number === 4) stepDesc = "Conversion funnels";
            return (
              <button
                key={step.number}
                onClick={() => isClickable && onStepClick(step.number)}
                className={`
                  relative w-full flex items-center gap-4 text-left transition-all duration-200
                  ${isClickable ? "cursor-pointer hover:scale-105" : "cursor-not-allowed opacity-50"}
                  ${isLocked ? "opacity-50 cursor-not-allowed" : ""}
                `}
                disabled={isLocked}
                tabIndex={isLocked ? -1 : 0}
              >
                {/* Step Circle */}
                <div
                  className={`
                    step-tooltip
                    relative z-10 flex items-center justify-center w-8 h-8 rounded-full font-bold text-white text-sm transition-all duration-200
                    ${isActive ? "bg-blue-500 shadow-lg" : isCompleted ? "bg-green-500 shadow-md" : "bg-gray-300"}
                  `}
                  data-pr-tooltip={`Step ${step.number}: ${stepLabel}\n${stepDesc}`}
                >
                  {isCompleted ? <i className="pi pi-check text-xs"></i> : step.number}
                </div>
                {/* Step Content: show on sm+ screens, hide on mobile */}
                <div className="flex-1 min-w-0 hidden sm:block">
                  <div
                    className={`
                    font-semibold text-sm transition-colors duration-200
                    ${isActive ? "text-blue-700" : isCompleted ? "text-green-700" : "text-gray-600"}
                  `}
                  >
                    {step.title}
                  </div>
                  {/* Step Description - smaller and more subtle */}
                  <div
                    className={`
                    text-xs mt-0.5 transition-colors duration-200
                    ${isActive ? "text-blue-600" : isCompleted ? "text-green-600" : "text-gray-400"}
                  `}
                  >
                    {stepDesc}
                  </div>
                </div>
                {/* Active Indicator - pulsing dot */}
                {isActive && <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>}
              </button>
            );
          })}
        </div>
      </div>
      {/* Progress Bar or Circle */}
      <div className="mt-8 w-full min-w-0">
        {/* On small screens, show a filled circle. On sm+ show progress bar */}
        <div className="flex flex-col xs:flex-row xs:items-center xs:justify-between text-xs text-gray-500 mb-2 w-full min-w-0">
          <span>Progress</span>
          <span className="hidden sm:inline">{Math.round((currentStep / steps.length) * 100)}%</span>
        </div>
        {/* Progress indicator: circle for mobile, bar for sm+ */}
        <div className="flex sm:hidden justify-center items-center">
          <div className="w-4 h-4 rounded-full bg-blue-500 flex items-center justify-center">
            <span className="text-white text-[10px] font-bold">{Math.round((currentStep / steps.length) * 100)}</span>
          </div>
        </div>
        <div className="w-full min-w-0 bg-gray-200 rounded-full h-2 overflow-hidden hidden sm:block">
          <div
            className="bg-blue-500 h-2 rounded-full transition-all duration-500 ease-out"
            style={{ width: `${(currentStep / steps.length) * 100}%` }}
          ></div>
        </div>
      </div>
    </div>
  );
};

AbTestStepNavigation.propTypes = {
  steps: PropTypes.arrayOf(
    PropTypes.shape({
      number: PropTypes.number.isRequired,
      title: PropTypes.string.isRequired,
    })
  ).isRequired,
  currentStep: PropTypes.number.isRequired,
  onStepClick: PropTypes.func.isRequired,
  horizontal: PropTypes.bool,
};

AbTestStepNavigation.defaultProps = {
  horizontal: false,
};

export default AbTestStepNavigation;
