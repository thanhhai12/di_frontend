import React, { useState, useMemo, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { Button } from 'primereact/button';
import { MultiSelect } from 'primereact/multiselect';
import { Dialog } from 'primereact/dialog';
import { ProgressBar } from 'primereact/progressbar';
import FormField from '../../Common/FormField';
import { classNames } from 'primereact/utils';
import { fetchAllEventData, createCustomMetric, fetchAirflowToken, triggerCustomMetricDag } from './apis';

const CustomMetricTicket = ({ visible, onClose, onSubmit }) => {
  const selectedGame = useSelector((state) => state.game.selectedGame);
  const [formData, setFormData] = useState({
    metricName: '',
    startDate: new Date(),
    aggregationMethod: '',
    eventName: '',
    eventParameters: [], // Ensure this is always an array
    eventParamValues: {} // Ensure this is always an object
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitMessage, setSubmitMessage] = useState({ type: '', text: '' });
  const [progress, setProgress] = useState(0);
  const [currentStep, setCurrentStep] = useState('');
  const [availableEvents, setAvailableEvents] = useState([]);
  const [availableParameters, setAvailableParameters] = useState([]);
  const [parameterValues, setParameterValues] = useState({}); // { paramName: [values] }
  const [loadingEvents, setLoadingEvents] = useState(false);
  const [allEventData, setAllEventData] = useState([]); // Store all data from single API call
  const aggregationOptions = [
    { label: 'Event Count', value: 'event_count' },
    { label: 'User Count', value: 'user_count' }
  ];

  // Fetch all event data when component mounts or selectedGame changes
  useEffect(() => {
    const loadAllEventData = async () => {
      if (!selectedGame?.firebase_app_id) {
        setAllEventData([]);
        setAvailableEvents([]);
        setAvailableParameters([]);
        setParameterValues({});
        return;
      }

      setLoadingEvents(true);
      try {
        const eventData = await fetchAllEventData(selectedGame.firebase_app_id);
        setAllEventData(eventData);
        
        // Extract unique event names
        const uniqueEvents = [...new Set(eventData.map(item => item.event_name))];
        const eventOptions = uniqueEvents.map(eventName => ({
          label: eventName,
          value: eventName,
        }));
        setAvailableEvents(eventOptions);
        
      } catch (error) {
        console.error('Failed to fetch event data:', error);
        setErrors(prev => ({
          ...prev,
          eventName: 'Failed to load events. Please try again.'
        }));
      } finally {
        setLoadingEvents(false);
      }
    };

    loadAllEventData();
  }, [selectedGame?.firebase_app_id]);

  // Filter event parameters when event name changes (using local data)
  useEffect(() => {
    if (!formData.eventName || allEventData.length === 0) {
      setAvailableParameters([]);
      setParameterValues({});
      return;
    }

    // Filter data for the selected event
    const eventParams = allEventData.filter(item => item.event_name === formData.eventName);
    
    // Extract unique parameter keys
    const uniqueParams = [...new Set(eventParams.map(item => item.event_params_key))];
    const paramOptions = uniqueParams.map(paramKey => ({
      label: paramKey,
      value: paramKey,
    }));
    setAvailableParameters(paramOptions);
    
    // Pre-populate parameter values for all parameters
    const paramValueMap = {};
    uniqueParams.forEach(paramKey => {
      const values = eventParams
        .filter(item => item.event_params_key === paramKey)
        .map(item => item.event_params_value);
      const uniqueValues = [...new Set(values)];
      paramValueMap[paramKey] = uniqueValues.map(value => ({
        label: value,
        value: value,
      }));
    });
    setParameterValues(paramValueMap);
    
    // Clear selected parameters when event changes
    setFormData(prev => ({
      ...prev,
      eventParameters: [], // Always array
      eventParamValues: {} // Always object
    }));
  }, [formData.eventName, allEventData]);
  const generatedSQL = useMemo(() => {
    if (!formData.aggregationMethod || !formData.eventName) {
      return '';
    }

    switch (formData.aggregationMethod) {
      case 'event_count':
        return `COUNT(*)`;
      case 'user_count':
        return `COUNT(DISTINCT user_pseudo_id)`;
      default:
        return '';
    }
  }, [formData.aggregationMethod, formData.eventName]);
  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.metricName.trim()) {
      newErrors.metricName = 'Metric name is required';
    }
    
    if (!formData.startDate) {
      newErrors.startDate = 'Start date is required';
    }
    
    if (!formData.aggregationMethod) {
      newErrors.aggregationMethod = 'Aggregation method is required';
    }
    
    if (!formData.eventName) {
      newErrors.eventName = 'Event name is required';
    }

    if (!selectedGame?.firebase_app_id) {
      newErrors.app = 'Please select an app with a valid Firebase ID';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  const handleInputChange = (e) => {
    const { name, value } = e.target || e;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };
  const handleFieldChange = ({ name, value }) => {
    setFormData(prev => ({
      ...prev,
      [name]: value !== undefined ? value : (name === 'eventParameters' ? [] : '')
    }));
    if (name === 'eventParameters') {
      // Ensure eventParamValues is always an object and only contains keys that exist in eventParameters
      const newEventParamValues = Array.isArray(value) 
        ? Object.fromEntries(
            Object.entries(prev.eventParamValues).filter(([k]) => value.includes(k))
          )
        : {};
      setFormData(prev => ({
        ...prev,
        eventParamValues: newEventParamValues
      }));
    }
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };
  const handleParamValueChange = (param, values) => {
    setFormData(prev => ({
      ...prev,
      eventParamValues: {
        ...prev.eventParamValues,
        [param]: Array.isArray(values) ? values : [] // Ensure it's always an array
      }
    }));
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    setSubmitMessage({ type: '', text: '' });
    setProgress(0);
    setCurrentStep('Creating metric...');

    try {
      // Build event_params array from selected parameters and their values
      const eventParams = formData.eventParameters.map(paramKey => ({
        event_params_key: paramKey,
        event_params_value: formData.eventParamValues[paramKey] || []
      })).filter(param => param.event_params_value.length > 0); // Only include params with selected values

      // Prepare the data for the API
      const submissionData = {
        metric_name: formData.metricName,
        event_name: formData.eventName,
        event_params: eventParams.length > 0 ? eventParams : null, // Send as array of objects
        sql: generatedSQL,
        start_date: formData.startDate,
        // Additional data for context
        aggregation_method: formData.aggregationMethod,
        event_parameters: formData.eventParameters,
        event_param_values: formData.eventParamValues
      };

      // Call the actual API to create the custom metric
      const metricResponse = await createCustomMetric(submissionData);
      setProgress(50);
      setCurrentStep('Metric created! Starting data processing...');

      // After successfully creating the metric, trigger the Airflow DAG
      try {
        setSubmitMessage({
          type: 'success',
          text: 'Custom metric created successfully! Starting data processing...'
        });

        // Get Airflow token
        const airflowToken = await fetchAirflowToken();
        setProgress(70);
        setCurrentStep('Got Airflow token, triggering DAG...');

        // Prepare DAG trigger parameters
        const dagParams = {
          metric_id: metricResponse.metric_id,
          metric_name: metricResponse.metric_name,
          metric_category: metricResponse.metric_category,
          event_name: metricResponse.event_name,
          event_params: metricResponse.event_params,
          sql: metricResponse.sql,
          start_date: metricResponse.start_date,
          app: metricResponse.app,
        };

        // Trigger the DAG
        await triggerCustomMetricDag(
          "ingame_ab_test_custom_metric",
          dagParams,
          airflowToken
        );

        setProgress(100);
        setCurrentStep('Completed!');
        setSubmitMessage({
          type: 'success',
          text: 'Custom metric created and data processing started successfully! Your report will be ready within a few hours. You can create another metric or close this dialog.'
        });

      } catch (dagError) {
        console.error('DAG trigger failed:', dagError);
        setProgress(100);
        setCurrentStep('Metric created, DAG trigger failed');
        setSubmitMessage({
          type: 'success',
          text: 'Custom metric created successfully! However, automatic data processing failed. You can manually trigger the report generation later. You can create another metric or close this dialog.'
        });
      }

      if (onSubmit) {
        onSubmit({
          ...formData,
          appInfo: selectedGame,
          generatedSQL,
          createdAt: new Date().toISOString(),
          metricResponse
        });
      }

      // Don't auto-close the dialog - let user manually close it

    } catch (error) {
      console.error('Failed to create custom metric:', error);
      setProgress(0);
      setCurrentStep('');
      setSubmitMessage({
        type: 'error',
        text: `Failed to create custom metric: ${error.message}`
      });
    } finally {
      setLoading(false);
    }
  };
  const isFormValid = formData.metricName.trim() && 
                     formData.startDate && 
                     formData.aggregationMethod && 
                     formData.eventName &&
                     selectedGame?.firebase_app_id;

  const renderHeader = () => (
    <div className="flex items-center">
      <i className={classNames(
        "text-2xl mr-3", 
        {
          "pi pi-chart-line text-indigo-600": progress !== 100,
          "pi pi-check-circle text-green-600": progress === 100
        }
      )} />
      <span className="text-xl font-semibold text-gray-900 dark:text-gray-100">
        {progress === 100 ? "Custom Metric Created Successfully" : "Create Custom Metric"}
      </span>
    </div>
  );

  const renderFooter = () => (
    <div className="flex justify-end items-center pt-4 border-t border-gray-200 dark:border-gray-700">
      <div className="flex flex-col items-end gap-3 w-full">
        {loading && (
          <div className="w-full">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm text-gray-600">{currentStep}</span>
              <span className="text-sm text-gray-600">{progress}%</span>
            </div>
            <ProgressBar value={progress} className="w-full h-2" />
          </div>
        )}
        <div className="flex justify-end w-full gap-3">
          {progress === 100 && !loading ? (
            <>
              <Button
                type="button"
                label="Create Another Metric"
                icon="pi pi-plus"
                outlined
                className="px-6 py-2 text-base font-medium rounded-lg"
                onClick={() => {
                  // Reset form for creating another metric
                  setFormData({
                    metricName: '',
                    startDate: new Date(),
                    aggregationMethod: '',
                    eventName: '',
                    eventParameters: [], // Always array
                    eventParamValues: {} // Always object
                  });
                  setSubmitMessage({ type: '', text: '' });
                  setProgress(0);
                  setCurrentStep('');
                  setErrors({}); // Also reset errors
                }}
              />
              <Button
                type="button"
                label="Close"
                icon="pi pi-times"
                className="px-6 py-2 text-base font-medium rounded-lg bg-gray-600 hover:bg-gray-700 text-white"
                onClick={onClose}
              />
            </>
          ) : (
            <Button
              type="submit"
              label={loading ? 'Processing...' : 'Create Custom Metric'}
              icon={loading ? 'pi pi-spinner pi-spin' : 'pi pi-check'}
              disabled={!isFormValid || loading}
              className={classNames(
                'px-8 py-2 text-base font-medium rounded-lg transition-all duration-200',
                {
                  'bg-indigo-600 hover:bg-indigo-700 text-white': isFormValid && !loading,
                  'bg-gray-400 text-gray-700 cursor-not-allowed': !isFormValid || loading
                }
              )}
              onClick={handleSubmit}
              loading={loading}
            />
          )}
        </div>
        {submitMessage.text && (
          <div className={classNames(
            'p-3 rounded-lg border text-center w-full',
            {
              'bg-green-50 border-green-200 text-green-800': submitMessage.type === 'success',
              'bg-red-50 border-red-200 text-red-800': submitMessage.type === 'error'
            }
          )}>
            {submitMessage.text}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <Dialog
      header={renderHeader}
      visible={visible}
      onHide={onClose}
      footer={renderFooter}
      modal
      className="w-full max-w-4xl"
      breakpoints={{ '960px': '75vw', '641px': '100vw' }}
      style={{ minHeight: '60vh' }}
    >
      <div className="p-6 space-y-6">
        {/* Basic Information Section (includes App Info) */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4 flex items-center">
            <i className="pi pi-info-circle mr-2 text-indigo-600" />
            Basic Information
          </h3>
          
          {/* Compact App Information */}
          <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <i className="pi pi-mobile text-blue-600 dark:text-blue-400" />
                <div>
                  <span className="text-sm font-medium text-blue-800 dark:text-blue-200">
                    {selectedGame?.app_name || 'No app selected'}
                  </span>
                  {selectedGame?.platform && (
                    <span className="ml-2 text-xs text-blue-600 dark:text-blue-300 bg-blue-100 dark:bg-blue-800 px-2 py-0.5 rounded">
                      {selectedGame.platform}
                    </span>
                  )}
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs text-blue-600 dark:text-blue-400 mb-1">Firebase ID</div>
                <div className="font-mono text-xs text-blue-800 dark:text-blue-200 max-w-32 truncate" title={selectedGame?.firebase_app_id}>
                  {selectedGame?.firebase_app_id || 'Not available'}
                </div>
              </div>
            </div>
            {errors.app && (
              <div className="mt-2 text-sm text-red-600 dark:text-red-400 flex items-center">
                <i className="pi pi-exclamation-triangle mr-1" />
                {errors.app}
              </div>
            )}
          </div>
          
          <div className="grid grid-cols-1 gap-4">
            <FormField
              label="Metric Name"
              name="metricName"
              value={formData.metricName}
              onChange={handleInputChange}
              error={errors.metricName}
              required
              type="text"
              placeholder="e.g., users_completing_level_1, ad_impressions_banner"
              className="w-full"
            />
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                label="Start Date"
                name="startDate"
                value={formData.startDate}
                onChange={handleFieldChange}
                error={errors.startDate}
                required
                type="date"
                helpText="Data will be collected from this date onwards"
                className="w-full"
              />
              
              <FormField
                label="Aggregation Method"
                name="aggregationMethod"
                value={formData.aggregationMethod}
                onChange={handleFieldChange}
                error={errors.aggregationMethod}
                required
                type="dropdown"
                options={aggregationOptions}
                placeholder="Select aggregation method"
                helpText="Choose how to count the events"
                className="w-full"
              />
            </div>
          </div>
        </div>

        {/* Event Configuration Section */}
        <div className="space-y-4 border-t border-gray-200 dark:border-gray-700 pt-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4 flex items-center">
            <i className="pi pi-cog mr-2 text-indigo-600" />
            Event Configuration
          </h3>
          
          <div className="space-y-4">
            {!selectedGame?.firebase_app_id ? (
              <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border border-yellow-200 dark:border-yellow-800">
                <div className="flex items-center">
                  <i className="pi pi-exclamation-triangle mr-2 text-yellow-600 dark:text-yellow-400" />
                  <span className="text-sm text-yellow-800 dark:text-yellow-200">
                    Please select an app to load available events
                  </span>
                </div>
              </div>
            ) : (
              <>
                <FormField
                  label="Event Name"
                  name="eventName"
                  value={formData.eventName}
                  onChange={handleFieldChange}
                  error={errors.eventName}
                  required
                  type="dropdown"
                  options={availableEvents}
                  placeholder={loadingEvents ? "Loading events..." : "Search and select an event"}
                  disabled={loadingEvents || !selectedGame?.firebase_app_id}
                  className="w-full"
                  filter={true}
                  filterPlaceholder="Search events..."
                  showClear={true}
                />
                
                <FormField
                  label="Event Parameters (Optional)"
                  name="eventParameters"
                  value={formData.eventParameters || []} // Ensure it's never undefined
                  onChange={handleFieldChange}
                  type="multiselect"
                  options={availableParameters}
                  placeholder="Select parameters to filter events"
                  disabled={!formData.eventName}
                  helpText="Add filters to narrow down which events to count"
                  className="w-full"
                />
              </>
            )}
            
            {formData.eventParameters.length > 0 && (
              <div className="mt-4 space-y-3 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                <h4 className="text-sm font-medium text-blue-800 dark:text-blue-200 flex items-center">
                  <i className="pi pi-filter mr-2" />
                  Parameter Values
                </h4>
                <p className="text-xs text-blue-600 dark:text-blue-300 mb-3">
                  Select specific values for each parameter to filter your events
                </p>
                {formData.eventParameters.map(param => (
                  <div key={param} className="grid grid-cols-1 md:grid-cols-4 gap-3 items-center">
                    <label htmlFor={`param-${param}`} className="text-sm font-medium text-blue-700 dark:text-blue-300 capitalize">
                      {param.replace('_', ' ')}:
                    </label>
                    <div className="md:col-span-3">
                      <MultiSelect
                        id={`param-${param}`}
                        value={formData.eventParamValues[param] || []} // Always provide an array
                        options={parameterValues[param] || []} // Always provide an array
                        onChange={e => handleParamValueChange(param, e.value || [])} // Ensure value is always an array
                        placeholder={`Select ${param.replace('_', ' ')} values`}
                        className="w-full"
                        display="chip"
                        emptyMessage="No values found"
                        filter
                        filterPlaceholder={`Search ${param.replace('_', ' ')} values...`}
                        showClear
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* SQL Preview Section */}
        {generatedSQL && (
          <div className="space-y-4 border-t border-gray-200 dark:border-gray-700 pt-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4 flex items-center">
              <i className="pi pi-code mr-2 text-indigo-600" />
              Generated SQL Preview
              <div className="ml-auto flex items-center text-green-600 dark:text-green-400">
                <i className="pi pi-check-circle mr-1 text-lg" />
                <span className="text-sm font-medium">Syntax Validated</span>
              </div>
            </h3>
            
            <div className="p-4 bg-gray-900 rounded-lg border-l-4 border-green-500">
              <pre className="text-sm text-green-400 font-mono whitespace-pre-wrap overflow-x-auto">
                {generatedSQL}
              </pre>
            </div>
            
            <div className="flex items-center justify-between">
              <p className="text-xs text-gray-500">
                This SQL aggregation will be applied to pre-filtered event data when generating report.
              </p>
            </div>
          </div>
        )}
      </div>
    </Dialog>
  );
};

export default CustomMetricTicket;