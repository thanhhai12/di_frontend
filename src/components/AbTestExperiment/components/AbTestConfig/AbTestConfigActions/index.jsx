import React from "react";
import { Button } from "primereact/button";

/**
 * @typedef {Object} AbTestConfigActionsProps
 * @property {number} currentStep - Current step
 * @property {number} totalSteps - Total steps
 * @property {boolean} loading - Loading state
 * @property {Function} onPrevious - Callback function to go to previous step
 * @property {Function} onNext - Callback function to go to next step
 * @property {Function} onSave - Callback function to save
 */
const AbTestConfigActions = ({ currentStep, totalSteps, loading, onPrevious, onNext, onSave }) => {
  return (
    <div className="flex justify-between items-center p-4 sm:p-6 border-t border-gray-200 bg-gray-50">
      <Button
        label="Previous"
        icon="pi pi-chevron-left"
        className="p-button-outlined p-button-sm"
        onClick={onPrevious}
        disabled={currentStep === 1 || loading}
      />

      <div className="flex items-center gap-2 text-xs sm:text-sm text-gray-500">
        Step {currentStep} of {totalSteps}
      </div>

      {currentStep < totalSteps ? (
        <Button
          label="Next"
          icon="pi pi-chevron-right"
          className="p-button-primary p-button-sm"
          onClick={onNext}
          disabled={loading}
        />
      ) : (
        <Button
          label={loading ? "Saving..." : "Finish"}
          icon={loading ? "pi pi-spin pi-spinner" : "pi pi-check"}
          className="p-button-primary p-button-sm"
          onClick={onSave}
          disabled={loading}
        />
      )}
    </div>
  );
};

export default AbTestConfigActions;
