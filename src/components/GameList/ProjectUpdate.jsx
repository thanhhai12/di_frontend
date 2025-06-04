import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import PropTypes from 'prop-types';

const ProjectUpdate = ({ project, onClose, onSuccess }) => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [expandedPlatform, setExpandedPlatform] = useState('ANDROID');
  const [formData, setFormData] = useState({
    app_project_id: '',
    app_property_id: '',
    description: '',
    icon_url: '',
    all_table_event_tid: '',
    ab_event_tid: '',
    ab_date_metric_tid: '',
    ab_cohort_metric_tid: '',
    platforms: {
      ANDROID: {
        app_name: '',
        app_id: '',
        app_bundle_id: '',
        firebase_app_id: '',
        adjust_app_token: '',
      },
      IOS: {
        app_name: '',
        app_id: '',
        app_bundle_id: '',
        firebase_app_id: '',
        adjust_app_token: '',
      }
    }
  });

  const [errors, setErrors] = useState({});

  // Initialize form with project data
  useEffect(() => {
    if (project) {
      setFormData({
        app_project_id: project.app_project_id || '',
        app_property_id: project.app_property_id || '',
        description: project.description || '',
        icon_url: project.icon_url || '',
        all_table_event_tid: project.all_table_event_tid || '',
        ab_event_tid: project.ab_event_tid || '',
        ab_date_metric_tid: project.ab_date_metric_tid || '',
        ab_cohort_metric_tid: project.ab_cohort_metric_tid || '',
        platforms: {
          ANDROID: {
            app_name: '',
            app_id: '',
            app_bundle_id: '',
            firebase_app_id: '',
            adjust_app_token: '',
          },
          IOS: {
            app_name: '',
            app_id: '',
            app_bundle_id: '',
            firebase_app_id: '',
            adjust_app_token: '',
          }
        }
      });
    }
  }, [project]);

  const validateForm = () => {
    const newErrors = {};
    if (!formData.app_project_id.trim()) newErrors.app_project_id = 'Project ID is required';
    if (!formData.app_property_id.trim()) newErrors.app_property_id = 'Property ID is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.startsWith('platforms.')) {
      const [_, platform, field] = name.split('.');
      setFormData(prev => ({
        ...prev,
        platforms: {
          ...prev.platforms,
          [platform]: {
            ...prev.platforms[platform],
            [field]: value
          }
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: null
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    setError(null);

    try {
      const token = localStorage.getItem("userToken");
      if (!token) {
        navigate('/login');
        return;
      }

      const base_url = window.env.API_URL;
      const response = await fetch(`${base_url}/api/game-list/projects/${project.id}/`, {
        method: 'PUT',
        headers: {
          'Authorization': `Token ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error('Server response:', errorData);
        
        if (errorData.error === 'ValidationError' && errorData.message) {
          const validationErrors = {};
          Object.entries(errorData.message).forEach(([field, messages]) => {
            validationErrors[field] = Array.isArray(messages) ? messages[0] : messages;
          });
          setErrors(validationErrors);
          throw new Error('Please correct the errors in the form');
        }
        
        throw new Error(errorData.detail || errorData.message || 'Failed to update project');
      }

      const data = await response.json();
      setSuccess(true);
      setTimeout(() => {
        onSuccess(data);
      }, 1500);
    } catch (error) {
      console.error('Error updating project:', error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-gray-500/50 backdrop-blur-sm flex items-center justify-center p-4 z-40">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between z-10">
          <h2 className="text-xl font-bold text-gray-900">Update Project</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-500 focus:outline-none"
          >
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {success && (
            <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-md">
              <div className="flex">
                <div className="flex-shrink-0">
                  <svg className="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-green-800">Project updated successfully!</h3>
                </div>
              </div>
            </div>
          )}

          {error && (
            <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-md">
              <div className="flex">
                <div className="flex-shrink-0">
                  <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-red-800">There were errors with your submission</h3>
                  <div className="mt-2 text-sm text-red-700">
                    <ul className="list-disc pl-5 space-y-1">
                      {Object.entries(errors).map(([field, message]) => (
                        <li key={field}>
                          <span className="font-medium">{field.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}:</span> {message}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Project Information Section */}
            <div className="space-y-6">
              <h3 className="text-lg font-medium text-gray-900">Project Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Project ID
                    <span className="text-red-500 ml-1">*</span>
                  </label>
                  <input
                    type="text"
                    name="app_project_id"
                    value={formData.app_project_id}
                    onChange={handleChange}
                    required
                    placeholder="Enter unique project identifier"
                    className={`mt-1 block w-full rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm ${errors.app_project_id ? 'border-red-300' : 'border-gray-300'}`}
                  />
                  {errors.app_project_id && (
                    <p className="mt-1 text-sm text-red-600">{errors.app_project_id}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Property ID
                    <span className="text-red-500 ml-1">*</span>
                  </label>
                  <input
                    type="text"
                    name="app_property_id"
                    value={formData.app_property_id}
                    onChange={handleChange}
                    required
                    placeholder="Enter GA4 property ID"
                    className={`mt-1 block w-full rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm ${errors.app_property_id ? 'border-red-300' : 'border-gray-300'}`}
                  />
                  {errors.app_property_id && (
                    <p className="mt-1 text-sm text-red-600">{errors.app_property_id}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Icon URL
                  </label>
                  <input
                    type="url"
                    name="icon_url"
                    value={formData.icon_url}
                    onChange={handleChange}
                    placeholder="Enter URL to your application icon"
                    className="mt-1 block w-full rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm border-gray-300"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700">
                    Description
                  </label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    rows={3}
                    placeholder="Enter project description"
                    className="mt-1 block w-full rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm border-gray-300"
                  />
                </div>
              </div>
            </div>

            {/* Table Configuration Section */}
            <div className="space-y-6">
              <h3 className="text-lg font-medium text-gray-900">Table Configuration</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    All Table Event TID
                  </label>
                  <input
                    type="text"
                    name="all_table_event_tid"
                    value={formData.all_table_event_tid}
                    onChange={handleChange}
                    placeholder="Enter all table event TID"
                    className="mt-1 block w-full rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm border-gray-300"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    AB Event TID
                  </label>
                  <input
                    type="text"
                    name="ab_event_tid"
                    value={formData.ab_event_tid}
                    onChange={handleChange}
                    placeholder="Enter AB event TID"
                    className="mt-1 block w-full rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm border-gray-300"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    AB Date Metric TID
                  </label>
                  <input
                    type="text"
                    name="ab_date_metric_tid"
                    value={formData.ab_date_metric_tid}
                    onChange={handleChange}
                    placeholder="Enter AB date metric TID"
                    className="mt-1 block w-full rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm border-gray-300"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    AB Cohort Metric TID
                  </label>
                  <input
                    type="text"
                    name="ab_cohort_metric_tid"
                    value={formData.ab_cohort_metric_tid}
                    onChange={handleChange}
                    placeholder="Enter AB cohort metric TID"
                    className="mt-1 block w-full rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm border-gray-300"
                  />
                </div>
              </div>
            </div>

            {/* Form Actions */}
            <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    Updating...
                  </>
                ) : (
                  'Update Project'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

ProjectUpdate.propTypes = {
  project: PropTypes.shape({
    id: PropTypes.number.isRequired,
    app_project_id: PropTypes.string.isRequired,
    app_property_id: PropTypes.string.isRequired,
    description: PropTypes.string,
    icon_url: PropTypes.string,
    all_table_event_tid: PropTypes.string,
    ab_event_tid: PropTypes.string,
    ab_date_metric_tid: PropTypes.string,
    ab_cohort_metric_tid: PropTypes.string,
  }).isRequired,
  onClose: PropTypes.func.isRequired,
  onSuccess: PropTypes.func.isRequired,
};

export default ProjectUpdate; 