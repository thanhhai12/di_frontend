import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import Form from '../../Common/Form';
import FormField from '../../Common/FormField';
import Notification from '../../Common/Notification';
import { projectListApi } from '../Shared/api';

const PlatformUpdate = ({ platform, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    project: platform.project.id,
    platform: platform.platform,
    app_name: platform.app_name,
    app_id: platform.app_id,
    app_bundle_id: platform.app_bundle_id,
    app_bundle_id_v2: platform.app_bundle_id_v2 || '',
    firebase_app_id: platform.firebase_app_id || '',
    app_network_ids: platform.app_network_ids || [],
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showNotification, setShowNotification] = useState(false);

  useEffect(() => {
    setFormData({
      project: platform.project.id,
      platform: platform.platform,
      app_name: platform.app_name,
      app_id: platform.app_id,
      app_bundle_id: platform.app_bundle_id,
      app_bundle_id_v2: platform.app_bundle_id_v2 || '',
      firebase_app_id: platform.firebase_app_id || '',
      app_network_ids: platform.app_network_ids || [],
    });
  }, [platform]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: null
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.app_name?.trim()) {
      newErrors.app_name = 'App name is required';
    }
    if (!formData.app_id?.trim()) {
      newErrors.app_id = 'App ID is required';
    }
    if (!formData.app_bundle_id?.trim()) {
      newErrors.app_bundle_id = 'Bundle ID is required';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      await projectListApi.platforms.update(platform.id, formData);
      setShowNotification(true);
      onSuccess?.();
      // Close the modal after a short delay to show the notification
      setTimeout(() => {
        onClose();
      }, 1000);
    } catch (error) {
      if (error.message) {
        setErrors({ submit: error.message });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {showNotification && (
        <Notification
          message={`Platform "${platform.app_name}" updated successfully`}
          type="success"
          onClose={() => setShowNotification(false)}
          duration={5000}
        />
      )}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-4">
        <Form onSubmit={handleSubmit} isSubmitting={loading} error={errors.submit}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              label="Platform"
              name="platform"
              value={formData.platform}
              onChange={handleChange}
              error={errors.platform}
              required
              type="select"
              options={[
                { value: 'ANDROID', label: 'Android' },
                { value: 'IOS', label: 'iOS' },
              ]}
            />
            <FormField
              label="App Name"
              name="app_name"
              value={formData.app_name}
              onChange={handleChange}
              error={errors.app_name}
              required
              placeholder="Enter app name"
            />
            <FormField
              label="App ID"
              name="app_id"
              value={formData.app_id}
              onChange={handleChange}
              error={errors.app_id}
              required
              placeholder="Enter app ID"
            />
            <FormField
              label="Bundle ID"
              name="app_bundle_id"
              value={formData.app_bundle_id}
              onChange={handleChange}
              error={errors.app_bundle_id}
              required
              placeholder="Enter bundle ID"
            />
            <FormField
              label="Bundle ID V2"
              name="app_bundle_id_v2"
              value={formData.app_bundle_id_v2}
              onChange={handleChange}
              error={errors.app_bundle_id_v2}
              placeholder="Enter bundle ID V2"
            />
            <FormField
              label="Firebase App ID"
              name="firebase_app_id"
              value={formData.firebase_app_id}
              onChange={handleChange}
              error={errors.firebase_app_id}
              placeholder="Enter Firebase app ID"
            />
          </div>
          <div className="mt-4 flex justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors duration-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
            >
              {loading ? 'Updating...' : 'Update Platform'}
            </button>
          </div>
        </Form>
      </div>
    </>
  );
};

PlatformUpdate.propTypes = {
  platform: PropTypes.shape({
    id: PropTypes.number.isRequired,
    project: PropTypes.shape({
      id: PropTypes.number.isRequired,
    }).isRequired,
    platform: PropTypes.string.isRequired,
    app_name: PropTypes.string.isRequired,
    app_id: PropTypes.string.isRequired,
    app_bundle_id: PropTypes.string.isRequired,
    app_bundle_id_v2: PropTypes.string,
    firebase_app_id: PropTypes.string,
    app_network_ids: PropTypes.arrayOf(PropTypes.string),
  }).isRequired,
  onClose: PropTypes.func.isRequired,
  onSuccess: PropTypes.func,
};

export default PlatformUpdate; 