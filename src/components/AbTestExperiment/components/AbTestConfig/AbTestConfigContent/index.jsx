import React from "react";
import AbTestStepNavigation from "../AbTestStepNavigation";
import AbTestConfigActions from "../AbTestConfigActions";

/**
 * @typedef {Object} Step
 * @property {string} title - Step title
 * @property {string} [description] - Optional step description
 */

/**
 * @typedef {Object} AbTestConfigContentProps
 * @property {Step[]} steps - Array of configuration steps
 * @property {number} currentStep - Current active step index
 * @property {Function} onStepClick - Function called when step is clicked
 * @property {React.ComponentType} CurrentStepComponent - Component to render for current step
 * @property {Object} formData - Form data object
 * @property {Object} errors - Validation errors object
 * @property {Function} onInputChange - Input change handler function
 * @property {boolean} [loading=false] - Loading state
 * @property {boolean} [funnelsLoading=false] - Funnels loading state
 * @property {Array} [funnelConfig] - Funnel configuration data
 * @property {Function} [setFunnelConfig] - Function to update funnel config
 * @property {Function} [onMetricsLoaded] - Callback when metrics are loaded
 * @property {Function} onPrevious - Previous step handler
 * @property {Function} onNext - Next step handler
 * @property {Function} onSave - Save handler
 * @property {number} totalSteps - Total number of steps
 */

/**
 * AbTestConfigContent component for rendering A/B test configuration steps
 * @param {AbTestConfigContentProps} props - Component props
 * @returns {JSX.Element} AbTestConfigContent component
 */

const AbTestConfigContent = ({
  steps,
  currentStep,
  onStepClick,
  CurrentStepComponent,
  formData,
  errors,
  onInputChange,
  loading,
  funnelsLoading,
  funnelConfig,
  setFunnelConfig,
  onMetricsLoaded,
  onPrevious,
  onNext,
  onSave,
  totalSteps,
}) => {
  return (
    <div className="max-w-7xl mx-auto px-2 sm:px-4 lg:px-8 py-2 sm:py-4">
      <div className="flex flex-col sm:flex-row gap-2 sm:gap-6 lg:gap-8">
        {/* Step Navigation */}
        <div className="hidden sm:block w-36 sm:w-48 lg:w-64 flex-shrink-0 mx-auto sm:mx-0">
          <AbTestStepNavigation steps={steps} currentStep={currentStep} onStepClick={onStepClick} />
        </div>

        {/* Step Content */}
        <div className="flex-1">
          {/* Horizontal Step Navigation for mobile */}
          <div className="flex sm:hidden mb-2">
            <AbTestStepNavigation steps={steps} currentStep={currentStep} onStepClick={onStepClick} horizontal />
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="p-4 sm:p-4 md:p-6lg:p-8 border-b border-gray-200">
              <div className="flex items-center gap-2 sm:gap-3">
                <div className="flex items-center justify-center w-8 h-8 bg-blue-500 text-white rounded-full font-semibold">
                  {currentStep}
                </div>
                <h2 className="text-base sm:text-lg font-semibold text-gray-900">{steps[currentStep - 1].title}</h2>
              </div>
            </div>

            <div className="p-2 md:p-4 lg:p-6">
              <CurrentStepComponent
                formData={formData}
                errors={errors}
                onInputChange={onInputChange}
                loading={loading || funnelsLoading}
                onMetricsLoaded={onMetricsLoaded}
                {...(CurrentStepComponent.name === "AbTestFunnelForm"
                  ? { funnels: funnelConfig, setFunnels: setFunnelConfig }
                  : {})}
              />
            </div>

            {/* Footer Actions */}
            <AbTestConfigActions
              currentStep={currentStep}
              totalSteps={totalSteps}
              loading={loading}
              onPrevious={onPrevious}
              onNext={onNext}
              onSave={onSave}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default AbTestConfigContent;
