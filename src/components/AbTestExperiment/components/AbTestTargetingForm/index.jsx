import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { Dropdown } from 'primereact/dropdown';
import { MultiSelect } from 'primereact/multiselect';

const AbTestTargetingForm = ({ formData, errors, onInputChange, loading }) => {
  // Mock data for Firebase-like targeting options
  const operatorOptions = [
    { label: 'equals', value: 'equals' },
    { label: 'not equals', value: 'not_equals' },
    { label: 'greater than', value: 'greater_than' },
    { label: 'less than', value: 'less_than' },
    { label: 'greater than or equal', value: 'greater_than_equal' },
    { label: 'less than or equal', value: 'less_than_equal' },
    { label: 'contains', value: 'contains' },
    { label: 'not contains', value: 'not_contains' }
  ];

  const buildNumberOptions = [
    { label: '1.0.0', value: '1.0.0' },
    { label: '1.0.1', value: '1.0.1' },
    { label: '1.1.0', value: '1.1.0' },
    { label: '1.2.0', value: '1.2.0' },
    { label: '2.0.0', value: '2.0.0' },
    { label: '2.1.0', value: '2.1.0' }
  ];

  const activationEventOptions = [
    { label: 'btn_explore_coin', value: 'btn_explore_coin' },
    { label: 'btn_shop_open', value: 'btn_shop_open' },
    { label: 'level_complete', value: 'level_complete' },
    { label: 'game_start', value: 'game_start' },
    { label: 'tutorial_complete', value: 'tutorial_complete' },
    { label: 'first_purchase', value: 'first_purchase' }
  ];

  // Initialize targeting data if not exists
  const targetingData = formData.targeting || {
    buildNumber: {
      operator: '',
      values: []
    },
    activationEvent: null
  };

  const handleBuildNumberOperatorChange = (value) => {
    const newTargeting = {
      ...targetingData,
      buildNumber: {
        ...targetingData.buildNumber,
        operator: value
      }
    };
    onInputChange('targeting', newTargeting);
  };

  const handleBuildNumberValuesChange = (values) => {
    const newTargeting = {
      ...targetingData,
      buildNumber: {
        ...targetingData.buildNumber,
        values: values
      }
    };
    onInputChange('targeting', newTargeting);
  };

  const handleActivationEventChange = (value) => {
    const newTargeting = {
      ...targetingData,
      activationEvent: value
    };
    onInputChange('targeting', newTargeting);
  };

  const clearActivationEvent = () => {
    handleActivationEventChange(null);
  };

  return (
    <div className="space-y-6 p-2 md:p-4 lg:p-6">
      {/* Target Users Section */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Target users</h3>
        
        {/* App Selection (Read-only, shows selected app) */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            App
          </label>
          <div className="flex items-center gap-2 p-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg">
            <div className="flex items-center justify-center w-8 h-8 bg-orange-500 rounded text-white text-sm font-semibold">
              <i className="pi pi-mobile"></i>
            </div>
            <span className="text-sm text-gray-700 dark:text-gray-300">
              {formData.app?.name || 'com.inwave.infinite.alchemy.magic.merge'}
            </span>
          </div>
        </div>

        {/* Build Number Targeting */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Build number
            </label>
            <Dropdown
              value=""
              options={[]}
              placeholder="Build number"
              className="w-full"
              disabled={true}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Operator
            </label>
            <Dropdown
              value={targetingData.buildNumber.operator}
              options={Array.isArray(operatorOptions) ? operatorOptions : []}
              placeholder="Select operator"
              className="w-full"
              onChange={(e) => handleBuildNumberOperatorChange(e.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Values
            </label>
            <MultiSelect
              value={targetingData.buildNumber.values}
              options={Array.isArray(buildNumberOptions) ? buildNumberOptions : []}
              placeholder="Select build numbers"
              className="w-full"
              onChange={(e) => handleBuildNumberValuesChange(e.value)}
              display="chip"
              maxSelectedLabels={2}
            />
          </div>
        </div>

        {/* Targeting Conditions Info */}
        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-3 md:p-4 mb-6">
          <div className="flex items-start gap-3">
            <i className="pi pi-info-circle text-blue-600 dark:text-blue-400 mt-0.5"></i>
            <div>
              <h4 className="text-sm font-medium text-blue-900 dark:text-blue-100 mb-1">
                Select targeting conditions to estimate experiment impact
              </h4>
              <p className="text-sm text-blue-700 dark:text-blue-300">
                Configure build number and activation event targeting to determine which users will be included in this experiment.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Activation Event Section */}
      <div>
        <div className="flex flex-col md:flex-row items-start md:items-center gap-2 mb-4">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
            Activation event (optional)
          </label>
          <i className="pi pi-question-circle text-gray-400 dark:text-gray-500 cursor-help" title="Event that triggers the experiment for the user"></i>
        </div>

        <div className="flex flex-col md:flex-row items-center gap-3">
          <div className="flex-1">
            <Dropdown
              value={targetingData.activationEvent}
              options={Array.isArray(activationEventOptions) ? activationEventOptions : []}
              placeholder="Select activation event"
              className="w-full"
              onChange={(e) => handleActivationEventChange(e.value)}
              showClear={true}
              emptyMessage="No activation events available"
            />
          </div>
          {targetingData.activationEvent && (
            <button
              type="button"
              onClick={clearActivationEvent}
              className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
              title="Clear activation event"
            >
              <i className="pi pi-times"></i>
            </button>
          )}
        </div>

        <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
          Users will enter the experiment when this event is triggered. Leave empty to include users immediately when they meet targeting conditions.
        </p>
      </div>

      {/* Summary Section */}
      <div className="bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-3 md:p-4">
        <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-3">Targeting Summary</h4>
        <div className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
          <div className="flex items-center gap-2">
            <i className="pi pi-mobile text-xs"></i>
            <span>App: {formData.app?.name || 'Not selected'}</span>
          </div>
          
          {targetingData.buildNumber.operator && targetingData.buildNumber.values.length > 0 && (
            <div className="flex items-center gap-2">
              <i className="pi pi-code text-xs"></i>
              <span>
                Build number {targetingData.buildNumber.operator} {targetingData.buildNumber.values.join(', ')}
              </span>
            </div>
          )}
          
          {targetingData.activationEvent && (
            <div className="flex items-center gap-2">
              <i className="pi pi-bolt text-xs"></i>
              <span>Activation event: {targetingData.activationEvent}</span>
            </div>
          )}
          
          {!targetingData.buildNumber.operator && !targetingData.activationEvent && (
            <div className="flex items-center gap-2 text-gray-400 dark:text-gray-500">
              <i className="pi pi-info-circle text-xs"></i>
              <span>No targeting conditions configured</span>
            </div>
          )}
        </div>
      </div>

      {/* Best Practices */}
      <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-3 md:p-4">
        <div className="flex items-start gap-3">
          <i className="pi pi-lightbulb text-yellow-600 dark:text-yellow-400 mt-0.5"></i>
          <div>
            <h4 className="text-sm font-medium text-yellow-900 dark:text-yellow-100 mb-2">Best Practices</h4>
            <ul className="text-sm text-yellow-800 dark:text-yellow-200 space-y-1">
              <li>• Target specific app versions to ensure feature compatibility</li>
              <li>• Use activation events to control when users enter the experiment</li>
              <li>• Consider your app's user base size when setting targeting conditions</li>
              <li>• Test targeting conditions before launching the experiment</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

AbTestTargetingForm.propTypes = {
  formData: PropTypes.shape({
    app: PropTypes.shape({
      name: PropTypes.string,
    }),
    targeting: PropTypes.shape({
      buildNumber: PropTypes.shape({
        operator: PropTypes.string,
        values: PropTypes.array,
      }),
      activationEvent: PropTypes.string,
    }),
  }),
  errors: PropTypes.object,
  onInputChange: PropTypes.func.isRequired,
  loading: PropTypes.bool,
};

AbTestTargetingForm.defaultProps = {
  formData: {},
  errors: {},
  loading: false,
};

export default AbTestTargetingForm; 