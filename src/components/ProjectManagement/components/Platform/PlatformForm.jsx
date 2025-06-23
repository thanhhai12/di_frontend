/**
 * PlatformForm Component
 * Unified form component for creating and updating platforms
 */

import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import Form from '../../../Common/Form';
import FormField from '../../../Common/FormField';
import { PLATFORM_OPTIONS, DEFAULT_PLATFORM_DATA, FORM_MODES } from '../../constants';
import { validatePlatformForm, createFormDataFromPlatform } from '../../utils';
import { usePlatform } from '../../hooks';

const PlatformForm = ({ 
  mode = FORM_MODES.CREATE, 
  platform = null,
  projectId,
  onClose, 
  onSuccess,
  className = ''
}) => {
  const isEditMode = mode === FORM_MODES.EDIT;
  const { loading, error, success, createPlatform, updatePlatform, clearMessages } = usePlatform();
  
  const [formData, setFormData] = useState(() => {
    if (isEditMode && platform) {
      return createFormDataFromPlatform(platform);
    }    return {
      ...DEFAULT_PLATFORM_DATA,
      project: projectId
    };
  });
  
  const [validationErrors, setValidationErrors] = useState({});

  // Update form data when platform prop changes (for edit mode)
  useEffect(() => {
    if (isEditMode && platform) {
      setFormData(createFormDataFromPlatform(platform));
      setValidationErrors({});
    }
  }, [isEditMode, platform]);

  // Clear validation errors when form data changes
  useEffect(() => {
    if (Object.keys(validationErrors).length > 0) {
      const newErrors = { ...validationErrors };
      Object.keys(formData).forEach(key => {
        if (formData[key] && newErrors[key]) {
          delete newErrors[key];
        }
      });
      setValidationErrors(newErrors);
    }
  }, [formData, validationErrors]);

  const handleChange = (e) => {
    let name, value;

    // Handle different event formats (native events vs custom objects)
    if (e && e.target) {
      name = e.target.name;
      value = e.target.value;
    } else if (e && e.name !== undefined && e.value !== undefined) {
      name = e.name;
      value = e.value;
    } else {
      console.warn('Unexpected event format in handleChange:', e);
      return;
    }

    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e?.preventDefault();
    
    // Validate form
    const errors = validatePlatformForm(formData);
    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      return;
    }

    try {
      let result;
      if (isEditMode) {
        result = await updatePlatform(platform.id, formData);
      } else {
        result = await createPlatform(formData, projectId);
      }

      // Call success callback with result
      if (onSuccess) {
        onSuccess(result, formData.app_name);
      }

      // Close form after short delay to show success message
      setTimeout(() => {
        onClose?.();
      }, 1000);

    } catch (err) {
      // Error is already handled by the hook
      console.error('Form submission error:', err);
    }
  };

  const handleCancel = () => {
    clearMessages();
    onClose?.();
  };

  const submitButtonText = isEditMode 
    ? (loading ? 'Updating...' : 'Update Platform')
    : (loading ? 'Creating...' : 'Create Platform');

  const submitButtonIcon = isEditMode 
    ? 'M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z'
    : 'M12 4v16m8-8H4';

  return (
    <div className={`bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 ${className}`}>
      <Form
        onSubmit={handleSubmit}
        isSubmitting={loading}
        error={error}
        success={success}
        isModal={false}
        showSubmit={false}
        showCancel={false}
        showCloseButton={false}
        className="p-6"
        footer={
          <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200 dark:border-gray-700">
            <button
              type="button"
              onClick={handleCancel}
              disabled={loading}
              className="inline-flex items-center px-4 py-2 text-sm font-medium rounded-md shadow-sm text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
            >
              <svg className="h-4 w-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              onClick={handleSubmit}
              className="inline-flex items-center px-4 py-2 text-sm font-medium rounded-md text-white bg-indigo-600 shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
            >
              {loading ? (
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
              ) : (
                <svg className="h-4 w-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={submitButtonIcon} />
                </svg>
              )}
              {submitButtonText}
            </button>
          </div>
        }
      >
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              label="Platform"
              name="platform"
              value={formData.platform}
              onChange={handleChange}
              error={validationErrors.platform}
              required
              type="dropdown"
              options={PLATFORM_OPTIONS}
              placeholder="Select platform"
            />
            <FormField
              label="App Name"
              name="app_name"
              value={formData.app_name}
              onChange={handleChange}
              error={validationErrors.app_name}
              required
              placeholder="Enter app name"
              helpText="The display name of your application"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              label="App ID"
              name="app_id"
              value={formData.app_id}
              onChange={handleChange}
              error={validationErrors.app_id}
              required
              placeholder="Enter app ID"
              helpText="Unique identifier for your app"
            />
            <FormField
              label="Bundle ID"
              name="app_bundle_id"
              value={formData.app_bundle_id}
              onChange={handleChange}
              error={validationErrors.app_bundle_id}
              required
              placeholder="com.example.app"
              helpText="App's bundle identifier"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              label="Bundle ID V2"
              name="app_bundle_id_v2"
              value={formData.app_bundle_id_v2}
              onChange={handleChange}
              error={validationErrors.app_bundle_id_v2}
              placeholder="Enter bundle ID V2"
              helpText="Alternative bundle identifier (optional)"
            />
            <FormField
              label="Firebase App ID"
              name="firebase_app_id"
              value={formData.firebase_app_id}
              onChange={handleChange}
              error={validationErrors.firebase_app_id}
              placeholder="Enter Firebase app ID"
              helpText="Firebase project app identifier (optional)"
            />
          </div>

          <FormField
            label="App Network IDs"
            name="app_network_ids"
            value={formData.app_network_ids}
            onChange={handleChange}
            error={validationErrors.app_network_ids}
            placeholder='{"network1": "id1", "network2": "id2"}'
            type="textarea"
            rows={3}
            helpText="JSON object containing network identifiers (optional)"
          />
        </div>
      </Form>
    </div>
  );
};

PlatformForm.propTypes = {
  mode: PropTypes.oneOf(Object.values(FORM_MODES)),
  platform: PropTypes.shape({
    id: PropTypes.number.isRequired,
    project: PropTypes.oneOfType([
      PropTypes.number,
      PropTypes.shape({
        id: PropTypes.number.isRequired,
      })
    ]),
    platform: PropTypes.string.isRequired,
    app_name: PropTypes.string,
    app_id: PropTypes.string,
    app_bundle_id: PropTypes.string,
    app_bundle_id_v2: PropTypes.string,
    firebase_app_id: PropTypes.string,
    app_network_ids: PropTypes.object,
  }),
  projectId: PropTypes.number,
  onClose: PropTypes.func.isRequired,
  onSuccess: PropTypes.func,
  className: PropTypes.string
};

export default PlatformForm;
