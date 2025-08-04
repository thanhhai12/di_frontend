import React from "react";
import { Button } from "primereact/button";

/**
 * @typedef {Object} AbTestConfigHeaderProps
 * @property {Object} formData - Form data
 * @property {Function} onCancel - Callback function to cancel
 * @property {boolean} loading - Loading state
 */
const AbTestConfigHeader = ({ formData, onCancel, loading }) => {
  return (
    <div className="relative border-b border-gray-200 dark:border-gray-800 dark:bg-gray-900 px-2 py-2 sm:px-2 md:px-4 lg:px-8">
      <div className="max-w-7xl mx-auto px-2 sm:px-2 md:px-4 lg:px-8">
        <div className="flex flex-wrap items-start justify-between gap-2 min-h-[40px]">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <Button
              icon="pi pi-arrow-left"
              className="p-button-text p-button-plain"
              onClick={onCancel}
              tooltip="Back to experiments"
            />
            <div className="min-w-0 flex flex-col pl-2">
              <h1 className="text-base sm:text-xl font-semibold text-gray-900 dark:text-gray-100 truncate">
                Experiment Configuration
              </h1>
              <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-300 truncate">
                {formData.experiment_key || "Configure your A/B test experiment"}
              </p>
            </div>
          </div>

          {/* Cancel button */}
          <div className="flex items-center gap-2 flex-shrink-0">
            <Button
              label="Cancel"
              icon="pi pi-times"
              className="p-button-danger p-button-sm min-w-0 w-auto"
              onClick={onCancel}
              disabled={loading}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default AbTestConfigHeader; 