import React, { useMemo } from "react";
import PropTypes from "prop-types";
import { Stepper } from "primereact/stepper";
import { StepperPanel } from "primereact/stepperpanel";
import { conditionOptions } from "../../../constants";

const FunnelStepIndicator = React.memo(({ steps = [], title = "Funnel Steps", uniqueId = "" }) => {
  // Memoize the steps to prevent unnecessary re-renders
  const memoizedSteps = useMemo(() => steps, [steps]);

  // Helper function to format operator labels
  const formatOperator = (operator) => {
    const option = conditionOptions.find((opt) => opt.value === operator);
    return option ? option.label : operator;
  };

  // Helper function to format parameter values
  const formatValue = (value) => {
    if (Array.isArray(value)) {
      return value.join(", ");
    }
    return String(value);
  };

  // Helper function to build step header with responsive design
  const buildStepHeader = (step, stepIndex) => {
    const eventName = step.event_name || step.event || "Unknown Event";
    const displayStepIndex = step.step_index !== undefined ? step.step_index : stepIndex;

    return (
      <div className="flex flex-col sm:flex-row lg:flex-row sm:items-center gap-1 sm:gap-2 lg:gap-3 w-full">
        {/* Step number and event info - always visible */}
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <span className="text-blue-600 dark:text-blue-400 font-semibold text-sm sm:text-base lg:text-base whitespace-nowrap">
            Step {displayStepIndex + 1}
          </span>
          <span className="text-gray-500 dark:text-gray-400 text-xs sm:text-sm lg:text-sm whitespace-nowrap">
            Event
          </span>
          <span className="font-semibold text-gray-900 dark:text-white text-sm sm:text-base lg:text-base truncate">
            {eventName}
          </span>
        </div>

        {/* Parameters section - responsive layout */}
        {step.event_params && step.event_params.length > 0 && (
          <div className="flex flex-wrap items-center gap-1 sm:gap-2 lg:gap-2 text-xs sm:text-sm lg:text-sm">
            <span className="text-gray-500 dark:text-gray-400 whitespace-nowrap">where</span>
            {step.event_params.map((param, paramIndex) => {
              // Ensure all values are strings to prevent [object Object] keys
              const paramKey = param.key || param.param || "Unknown Param";
              const paramValue = Array.isArray(param.value) ? param.value.join(", ") : String(param.value || '');
              const paramOperator = String(param.operator || '=');
              
              return (
                <React.Fragment key={param.id || `${uniqueId}-step-${displayStepIndex}-param-${paramIndex}`}>
                  <span className="font-medium text-blue-600 dark:text-blue-400 whitespace-nowrap">
                    {paramKey}
                  </span>
                  <span className="text-gray-500 dark:text-gray-400 whitespace-nowrap">
                    {formatOperator(paramOperator)}
                  </span>
                  <span className="font-semibold text-gray-900 dark:text-white break-words max-w-[120px] sm:max-w-[200px] lg:max-w-none">
                    {paramValue}
                  </span>
                  {paramIndex < step.event_params.length - 1 && (
                    <span className="text-gray-500 dark:text-gray-400 whitespace-nowrap mx-1">and</span>
                  )}
                </React.Fragment>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  if (!memoizedSteps || memoizedSteps.length === 0) {
    return (
      <div className="w-full bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4 sm:p-6">
        <div className="text-center">
          <i className="pi pi-chart-funnel text-3xl sm:text-4xl text-gray-400 mb-2 sm:mb-3"></i>
          <h3 className="text-base sm:text-lg font-semibold text-gray-700 dark:text-gray-300 mb-1 sm:mb-2">{title}</h3>
          <p className="text-sm sm:text-base text-gray-500 dark:text-gray-400">No funnel steps configured yet.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-2 sm:p-4 lg:p-4">
      <Stepper
        orientation="vertical"
        className="w-full"
        activeStep={0}
        readOnly={false}
        pt={{
          root: {
            className: "w-full",
          },
          step: {
            className: "mb-3 sm:mb-4 lg:mb-4",
          },
          stepHeader: {
            className:
              "flex items-start sm:items-center lg:items-center gap-2 sm:gap-3 lg:gap-3 p-2 sm:p-3 lg:p-3 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 min-h-[60px] sm:min-h-[50px] lg:min-h-0",
          },
          stepNumber: {
            className:
              "w-6 h-6 sm:w-7 sm:h-7 lg:w-8 lg:h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-semibold text-xs sm:text-sm lg:text-sm flex-shrink-0",
          },
          stepTitle: {
            className: "text-gray-900 dark:text-white font-medium text-sm sm:text-base lg:text-base flex-1 min-w-0",
          },
          stepContent: {
            className: "mt-2 sm:mt-3 lg:mt-3 ml-7 sm:ml-9 lg:ml-11",
          },
        }}
      >
        {memoizedSteps.map((step, stepIndex) => {
          // Create a more robust key that includes all necessary information
          const stepKey = `${uniqueId}-step-${step.step_index || stepIndex}-${String(step.event_name || "unknown").replace(/[^a-zA-Z0-9]/g, '_')}`;
          
          return (
            <StepperPanel
              key={stepKey}
              header={buildStepHeader(step, stepIndex)}
            >
              {/* Empty content since everything is in the header */}
            </StepperPanel>
          );
        })}
      </Stepper>
    </div>
  );
});

// Add display name for the memoized component
FunnelStepIndicator.displayName = "FunnelStepIndicator";

FunnelStepIndicator.propTypes = {
  steps: PropTypes.arrayOf(
    PropTypes.shape({
      step_index: PropTypes.number,
      event_name: PropTypes.string,
      event_params: PropTypes.arrayOf(
        PropTypes.shape({
          id: PropTypes.string,
          key: PropTypes.string,
          value: PropTypes.oneOfType([PropTypes.string, PropTypes.number, PropTypes.array]),
          operator: PropTypes.string,
        })
      ),
    })
  ),
  title: PropTypes.string,
  uniqueId: PropTypes.string,
};

FunnelStepIndicator.defaultProps = {
  steps: [],
  title: "Funnel Steps",
  uniqueId: "",
};

export default FunnelStepIndicator;
