import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PropTypes from 'prop-types';

const ProjectCreate = ({ onClose }) => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [activeSection, setActiveSection] = useState('basic'); // 'basic', 'dag'
  const [formData, setFormData] = useState({
    app_name: '',
    app_project_id: '',
    app_id: '',
    app_bundle_id: '',
    platform: 'ANDROID',
    icon_url: 'https://img.icons8.com/?size=100&id=M725CLW4L7wE&format=png&color=000000',
    description: '',
    app_property_id: '',
    firebase_app_id: '',
    dag_config: {
      user_mapping: {
        event_table_id: '',
        ga4_table_id: ''
      }
    }
  });

  const [errors, setErrors] = useState({});

  const validateForm = () => {
    const newErrors = {};
    if (!formData.app_name.trim()) newErrors.app_name = 'App name is required';
    if (!formData.app_project_id.trim()) newErrors.app_project_id = 'Project ID is required';
    if (!formData.app_id.trim()) newErrors.app_id = 'App ID is required';
    if (!formData.platform) newErrors.platform = 'Platform is required';
    if (!formData.app_property_id.trim()) newErrors.app_property_id = 'App Property ID is required';
    if (!formData.app_bundle_id.trim()) newErrors.app_bundle_id = 'App Bundle ID is required';
    if (!formData.firebase_app_id.trim()) newErrors.firebase_app_id = 'Firebase App ID is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value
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
      const response = await fetch(`${base_url}/api/game-list/create/`, {
        method: 'POST',
        headers: {
          'Authorization': `Token ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || errorData.message || 'Failed to create project');
      }

      const data = await response.json();
      navigate(`/projects/${data.id}`);
    } catch (error) {
      console.error('Error creating project:', error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const renderSectionButton = (section, label, icon) => (
    <button
      type="button"
      onClick={() => setActiveSection(section)}
      className={`flex items-center px-4 py-2 rounded-lg transition-colors duration-200 ${activeSection === section
          ? 'bg-indigo-100 text-indigo-700'
          : 'text-gray-600 hover:bg-gray-100'
        }`}
    >
      {icon}
      <span className="ml-2">{label}</span>
    </button>
  );

  return (
    <div className="fixed inset-0 bg-gray-500/50 backdrop-blur-sm flex items-center justify-center p-4 z-40">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between z-10">
          <h2 className="text-xl font-bold text-gray-900">Create New Project</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-500 focus:outline-none"
          >
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Navigation */}
        <div className="sticky top-[73px] border-b border-gray-200 px-6 py-3 bg-gray-50 z-10">
          <div className="flex space-x-2">
            {renderSectionButton('basic', 'App Configuration', (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            ))}
            {renderSectionButton('dag', 'DAG Configuration', (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />
              </svg>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {error && (
            <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-md">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* App Configuration Section */}
            {activeSection === 'basic' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      App Name
                      <span className="text-red-500 ml-1">*</span>
                    </label>
                    <input
                      type="text"
                      name="app_name"
                      value={formData.app_name}
                      onChange={handleChange}
                      required
                      placeholder="Enter application display name"
                      className={`mt-1 block w-full rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm ${errors.app_name ? 'border-red-300' : 'border-gray-300'
                        }`}
                    />
                    {errors.app_name && (
                      <p className="mt-1 text-sm text-red-600">{errors.app_name}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      App Project ID
                      <span className="text-red-500 ml-1">*</span>
                    </label>
                    <input
                      type="text"
                      name="app_project_id"
                      value={formData.app_project_id}
                      onChange={handleChange}
                      required
                      placeholder="Enter unique project identifier"
                      className={`mt-1 block w-full rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm ${errors.app_project_id ? 'border-red-300' : 'border-gray-300'
                        }`}
                    />
                    {errors.app_project_id && (
                      <p className="mt-1 text-sm text-red-600">{errors.app_project_id}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      App ID
                      <span className="text-red-500 ml-1">*</span>
                    </label>
                    <input
                      type="text"
                      name="app_id"
                      value={formData.app_id}
                      onChange={handleChange}
                      required
                      placeholder="Enter custom application ID"
                      className={`mt-1 block w-full rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm ${errors.app_id ? 'border-red-300' : 'border-gray-300'
                        }`}
                    />
                    {errors.app_id && (
                      <p className="mt-1 text-sm text-red-600">{errors.app_id}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Platform
                      <span className="text-red-500 ml-1">*</span>
                    </label>
                    <select
                      name="platform"
                      value={formData.platform}
                      onChange={handleChange}
                      required
                      className={`mt-1 block w-full rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm ${errors.platform ? 'border-red-300' : 'border-gray-300'
                        }`}
                    >
                      <option value="ANDROID">Android</option>
                      <option value="IOS">iOS</option>
                    </select>
                    {errors.platform && (
                      <p className="mt-1 text-sm text-red-600">{errors.platform}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      App Bundle ID
                      <span className="text-red-500 ml-1">*</span>
                    </label>
                    <input
                      type="text"
                      name="app_bundle_id"
                      value={formData.app_bundle_id}
                      onChange={handleChange}
                      required
                      placeholder="Enter application bundle identifier"
                      className={`mt-1 block w-full rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm ${errors.app_bundle_id ? 'border-red-300' : 'border-gray-300'
                        }`}
                    />
                    {errors.app_bundle_id && (
                      <p className="mt-1 text-sm text-red-600">{errors.app_bundle_id}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">Icon URL</label>
                    <input
                      type="url"
                      name="icon_url"
                      value={formData.icon_url}
                      onChange={handleChange}
                      placeholder="Enter URL to your application icon (optional)"
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      App Property ID
                      <span className="text-red-500 ml-1">*</span>
                    </label>
                    <input
                      type="text"
                      name="app_property_id"
                      value={formData.app_property_id}
                      onChange={handleChange}
                      required
                      placeholder="Enter your Google Analytics property ID"
                      className={`mt-1 block w-full rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm ${errors.app_property_id ? 'border-red-300' : 'border-gray-300'
                        }`}
                    />
                    {errors.app_property_id && (
                      <p className="mt-1 text-sm text-red-600">{errors.app_property_id}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Firebase App ID
                      <span className="text-red-500 ml-1">*</span>
                    </label>
                    <input
                      type="text"
                      name="firebase_app_id"
                      value={formData.firebase_app_id}
                      onChange={handleChange}
                      required
                      placeholder="Enter your Firebase application ID"
                      className={`mt-1 block w-full rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm ${errors.firebase_app_id ? 'border-red-300' : 'border-gray-300'
                        }`}
                    />
                    {errors.firebase_app_id && (
                      <p className="mt-1 text-sm text-red-600">{errors.firebase_app_id}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Description</label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    rows={3}
                    placeholder="Enter a brief description of your project"
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                  />
                </div>
              </div>
            )}

            {/* DAG Configuration Section */}
            {activeSection === 'dag' && (
              <div className="space-y-6">
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">User Mapping Configuration</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Event Table ID</label>
                      <input
                        type="text"
                        name="dag_config.user_mapping.event_table_id"
                        value={formData.dag_config.user_mapping.event_table_id}
                        onChange={handleChange}
                        placeholder="Enter ID for the events table in your database"
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">GA4 Table ID</label>
                      <input
                        type="text"
                        name="dag_config.user_mapping.ga4_table_id"
                        value={formData.dag_config.user_mapping.ga4_table_id}
                        onChange={handleChange}
                        placeholder="Enter ID for the GA4 events table"
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Form Actions */}
            <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    Creating...
                  </>
                ) : (
                  'Create Project'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

ProjectCreate.propTypes = {
  onClose: PropTypes.func.isRequired,
};

export default ProjectCreate; 