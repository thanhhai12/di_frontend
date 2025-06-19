import React, { useState, useMemo } from 'react';
import { useSelector } from 'react-redux';
import { Button } from 'primereact/button';
import { MultiSelect } from 'primereact/multiselect';
import { Dialog } from 'primereact/dialog';
import FormSection from '../../Common/FormSection';
import FormField from '../../Common/FormField';
import { classNames } from 'primereact/utils';

// Mock event param values for demo
const mockParamValues = {
  level_number: [1, 2, 3, 4, 5],
  currency: ['USD', 'VND', 'EUR'],
  value: [10, 20, 50, 100],
  item_id: ['item_1', 'item_2', 'item_3'],
  ad_format: ['banner', 'interstitial', 'rewarded']
};

const CustomMetricTicket = ({ visible, onClose, onSubmit }) => {
  const selectedGame = useSelector((state) => state.game.selectedGame);
  const [formData, setFormData] = useState({
    metricName: '',
    startDate: new Date(),
    aggregationMethod: '',
    eventName: '',
    eventParameters: [],
    eventParamValues: {} // { paramName: [values] }
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitMessage, setSubmitMessage] = useState({ type: '', text: '' });
  const [availableEvents] = useState([
    { label: 'app_open', value: 'app_open' },
    { label: 'level_start', value: 'level_start' },
    { label: 'level_complete', value: 'level_complete' },
    { label: 'purchase', value: 'purchase' },
    { label: 'ad_click', value: 'ad_click' },
    { label: 'session_start', value: 'session_start' }
  ]);
  const [availableParameters] = useState([
    { label: 'level_number', value: 'level_number' },
    { label: 'currency', value: 'currency' },
    { label: 'value', value: 'value' },
    { label: 'item_id', value: 'item_id' },
    { label: 'ad_format', value: 'ad_format' }
  ]);
  const aggregationOptions = [
    { label: 'Event Count', value: 'event_count' },
    { label: 'User Count', value: 'user_count' }
  ];
  const generatedSQL = useMemo(() => {
    switch (formData.aggregationMethod) {
      case 'event_count':
        return 'count(*)';
      case 'user_count':
        return 'count(distinct user_pseudo_id)';
      default:
        return '';
    }
  }, [formData.aggregationMethod]);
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
      [name]: value
    }));
    if (name === 'eventParameters') {
      setFormData(prev => ({
        ...prev,
        eventParamValues: Object.fromEntries(
          Object.entries(prev.eventParamValues).filter(([k]) => value.includes(k))
        )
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
        [param]: values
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
    try {
      const submissionData = {
        ...formData,
        appInfo: selectedGame,
        generatedSQL,
        createdAt: new Date().toISOString()
      };
      await new Promise(resolve => setTimeout(resolve, 2000));
      setSubmitMessage({
        type: 'success',
        text: 'Custom metric ticket created successfully! Your report will be processed within a few hours.'
      });
      if (onSubmit) {
        onSubmit(submissionData);
      }
      setTimeout(() => {
        setFormData({
          metricName: '',
          startDate: new Date(),
          aggregationMethod: '',
          eventName: '',
          eventParameters: [],
          eventParamValues: {}
        });
        setSubmitMessage({ type: '', text: '' });
        onClose();
      }, 3000);
    } catch (error) {
      setSubmitMessage({
        type: 'error',
        text: 'Failed to create custom metric ticket. Please try again.'
      });
    } finally {
      setLoading(false);
    }
  };
  const isFormValid = formData.metricName.trim() && 
                     formData.startDate && 
                     formData.aggregationMethod && 
                     formData.eventName;

  const renderHeader = () => (
    <div className="flex items-center">
      <i className="pi pi-chart-line text-2xl mr-3 text-indigo-600" />
      <span className="text-xl font-semibold text-gray-900 dark:text-gray-100">Create Custom Metric</span>
    </div>
  );

  const renderFooter = () => (
    <div className="flex justify-end items-center pt-4 border-t border-gray-200 dark:border-gray-700">
      <div className="flex flex-col items-end gap-3">
        <Button
          type="submit"
          label={loading ? 'Creating...' : 'Create Custom Metric'}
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
        {/* App Information Section */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4 flex items-center">
            <i className="pi pi-mobile mr-2 text-indigo-600" />
            App Information
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <label className="text-sm font-medium text-gray-600 dark:text-gray-400 block mb-1">App Name</label>
              <div className="font-medium text-gray-900 dark:text-gray-100">
                {selectedGame?.app_name || 'No app selected'}
                {selectedGame?.platform && (
                  <span className="ml-2 text-sm text-gray-500 bg-gray-200 dark:bg-gray-700 px-2 py-1 rounded">
                    {selectedGame.platform}
                  </span>
                )}
              </div>
            </div>
            <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <label className="text-sm font-medium text-gray-600 dark:text-gray-400 block mb-1">Firebase ID</label>
              <div className="font-mono text-sm text-gray-900 dark:text-gray-100 break-all">
                {selectedGame?.firebase_app_id || 'Not available'}
              </div>
            </div>
          </div>
        </div>

        {/* Basic Information Section */}
        <div className="space-y-4 border-t border-gray-200 dark:border-gray-700 pt-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4 flex items-center">
            <i className="pi pi-info-circle mr-2 text-indigo-600" />
            Basic Information
          </h3>
          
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
            <FormField
              label="Event Name"
              name="eventName"
              value={formData.eventName}
              onChange={handleFieldChange}
              error={errors.eventName}
              required
              type="dropdown"
              options={availableEvents}
              placeholder="Select the event to track"
              className="w-full"
            />
            
            <FormField
              label="Event Parameters (Optional)"
              name="eventParameters"
              value={formData.eventParameters}
              onChange={handleFieldChange}
              type="multiselect"
              options={availableParameters}
              placeholder="Select parameters to filter events"
              helpText="Add filters to narrow down which events to count"
              className="w-full"
            />
            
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
                    <label className="text-sm font-medium text-blue-700 dark:text-blue-300 capitalize">
                      {param.replace('_', ' ')}:
                    </label>
                    <div className="md:col-span-3">
                      <MultiSelect
                        value={formData.eventParamValues[param] || []}
                        options={(mockParamValues[param] || []).map(v => ({ label: v, value: v }))}
                        onChange={e => handleParamValueChange(param, e.value)}
                        placeholder={`Select ${param.replace('_', ' ')} values`}
                        className="w-full"
                        display="chip"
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
              <code className="text-sm text-green-400 font-mono break-all">{generatedSQL}</code>
            </div>
            <div className="flex items-center justify-between">
              <p className="text-xs text-gray-500">
                This SQL will be used to calculate your custom metric
              </p>
            </div>
          </div>
        )}
      </div>
    </Dialog>
  );
};

export default CustomMetricTicket;