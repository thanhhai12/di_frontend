import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import PlatformBadge from '../../components/GameList/PlatformBadge';

const InfoCard = ({ title, children, className = '' }) => (
  <div className={`bg-white rounded-lg shadow-sm border border-gray-200 p-4 ${className}`}>
    <h3 className="text-sm font-medium text-gray-500 mb-3">{title}</h3>
    {children}
  </div>
);

const PlatformConfigTable = ({ platforms, onUpdate, onDelete }) => {
  const [editingPlatform, setEditingPlatform] = useState(null);
  const [formData, setFormData] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [localInputValues, setLocalInputValues] = useState({});

  const handleEdit = (platform) => {
    setEditingPlatform(platform);
    const initialValues = {
      app_name: platform.app_name || '',
      app_id: platform.app_id || '',
      app_bundle_id: platform.app_bundle_id || '',
      firebase_app_id: platform.firebase_app_id || '',
      adjust_app_token: platform.adjust_app_token || '',
    };
    setFormData(initialValues);
    setLocalInputValues(initialValues);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setLocalInputValues(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsSubmitting(true);
    try {
      await onUpdate({ ...editingPlatform, ...localInputValues });
      setEditingPlatform(null);
      setFormData({});
      setLocalInputValues({});
    } catch (error) {
      console.error('Error updating platform:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setEditingPlatform(null);
    setFormData({});
    setLocalInputValues({});
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSubmit(e);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      handleCancel(e);
    }
  };

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200 text-sm">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-4 py-2 text-left font-semibold text-gray-700 whitespace-nowrap">Platform</th>
            <th className="px-4 py-2 text-left font-semibold text-gray-700 whitespace-nowrap">App Name</th>
            <th className="px-4 py-2 text-left font-semibold text-gray-700 whitespace-nowrap">App ID</th>
            <th className="px-4 py-2 text-left font-semibold text-gray-700 whitespace-nowrap">Bundle ID</th>
            <th className="px-4 py-2 text-left font-semibold text-gray-700 whitespace-nowrap">Firebase App ID</th>
            <th className="px-4 py-2 text-left font-semibold text-gray-700 whitespace-nowrap">Adjust App Token</th>
            <th className="px-4 py-2 text-left font-semibold text-gray-700 whitespace-nowrap">Actions</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-100">
          {platforms.map((p) => (
            <tr key={`${p.id}-${p.platform}`}>
              <td className="px-4 py-2"><PlatformBadge platform={p.platform} /></td>
              <td className="px-4 py-2">
                {editingPlatform?.id === p.id ? (
                  <input
                    type="text"
                    name="app_name"
                    value={localInputValues.app_name || ''}
                    onChange={handleInputChange}
                    onKeyDown={handleKeyDown}
                    className="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                    disabled={isSubmitting}
                    autoFocus
                  />
                ) : (
                  p.app_name
                )}
              </td>
              <td className="px-4 py-2">
                {editingPlatform?.id === p.id ? (
                  <input
                    type="text"
                    name="app_id"
                    value={localInputValues.app_id || ''}
                    onChange={handleInputChange}
                    onKeyDown={handleKeyDown}
                    className="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                    disabled={isSubmitting}
                  />
                ) : (
                  p.app_id
                )}
              </td>
              <td className="px-4 py-2">
                {editingPlatform?.id === p.id ? (
                  <input
                    type="text"
                    name="app_bundle_id"
                    value={localInputValues.app_bundle_id || ''}
                    onChange={handleInputChange}
                    onKeyDown={handleKeyDown}
                    className="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                    disabled={isSubmitting}
                  />
                ) : (
                  p.app_bundle_id || '-'
                )}
              </td>
              <td className="px-4 py-2">
                {editingPlatform?.id === p.id ? (
                  <input
                    type="text"
                    name="firebase_app_id"
                    value={localInputValues.firebase_app_id || ''}
                    onChange={handleInputChange}
                    onKeyDown={handleKeyDown}
                    className="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                    disabled={isSubmitting}
                  />
                ) : (
                  p.firebase_app_id || '-'
                )}
              </td>
              <td className="px-4 py-2">
                {editingPlatform?.id === p.id ? (
                  <input
                    type="text"
                    name="adjust_app_token"
                    value={localInputValues.adjust_app_token || ''}
                    onChange={handleInputChange}
                    onKeyDown={handleKeyDown}
                    className="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                    disabled={isSubmitting}
                  />
                ) : (
                  p.adjust_app_token || '-'
                )}
              </td>
              <td className="px-4 py-2">
                <div className="flex space-x-2">
                  {editingPlatform?.id === p.id ? (
                    <>
                      <button
                        onClick={handleSubmit}
                        disabled={isSubmitting}
                        className="text-green-600 hover:text-green-900 disabled:opacity-50"
                        title="Save Changes"
                        type="button"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                        </svg>
                      </button>
                      <button
                        onClick={handleCancel}
                        disabled={isSubmitting}
                        className="text-gray-600 hover:text-gray-900 disabled:opacity-50"
                        title="Cancel"
                        type="button"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={() => handleEdit(p)}
                        className="text-indigo-600 hover:text-indigo-900"
                        title="Edit Configuration"
                        type="button"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                      </button>
                      <button
                        onClick={() => onDelete(p)}
                        className="text-red-600 hover:text-red-900"
                        title="Delete Configuration"
                        type="button"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

const DagConfigForm = ({ dagType, config, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState(config || {});
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (config) {
      setFormData(config);
    }
  }, [config]);

  const handleChange = (field, value) => {
    try {
      // Handle JSON string input
      if (typeof value === 'string' && (value.startsWith('{') || value.startsWith('['))) {
        try {
          value = JSON.parse(value);
        } catch (e) {
          // If parsing fails, keep as string
          console.warn('Invalid JSON input, keeping as string:', e);
        }
      }

      setFormData(prev => ({
        ...prev,
        [field]: value
      }));

      // Clear error when field is modified
      if (errors[field]) {
        setErrors(prev => ({
          ...prev,
          [field]: null
        }));
      }
    } catch (error) {
      console.error('Error handling field change:', error);
      setErrors(prev => ({
        ...prev,
        [field]: 'Invalid input format'
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    let isValid = true;

    dagType.fields.forEach(field => {
      if (field.required && !formData[field.code]) {
        newErrors[field.code] = 'This field is required';
        isValid = false;
      }
    });

    setErrors(newErrors);
    return isValid;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit(formData);
    } catch (error) {
      console.error('Error submitting form:', error);
      setErrors(prev => ({
        ...prev,
        _form: error.message || 'Failed to save configuration'
      }));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <h3 className="text-lg font-medium text-gray-900 mb-4">{dagType.name} Configuration</h3>
        {errors._form && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
            <p className="text-sm text-red-600">{errors._form}</p>
          </div>
        )}
        {dagType.fields.map(field => (
          <div key={field.code} className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {field.name}
              {field.required && <span className="text-red-500 ml-1">*</span>}
            </label>
            {field.field_type.field_type === 'object' ? (
              <div className="space-y-2">
                {Object.entries(field.validation_rules.properties || {}).map(([key, rules]) => (
                  <div key={key} className="flex items-center space-x-2">
                    <span className="text-sm text-gray-500 w-24">{key}:</span>
                    <input
                      type="text"
                      value={formData[field.code]?.[key] || ''}
                      onChange={(e) => handleChange(field.code, {
                        ...formData[field.code],
                        [key]: e.target.value
                      })}
                      className="flex-1 rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                    />
                  </div>
                ))}
              </div>
            ) : (
              <input
                type={field.field_type.field_type === 'date' ? 'date' : 'text'}
                value={formData[field.code] || ''}
                onChange={(e) => handleChange(field.code, e.target.value)}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                required={field.required}
              />
            )}
            {errors[field.code] && (
              <p className="mt-1 text-sm text-red-600">{errors[field.code]}</p>
            )}
          </div>
        ))}
      </div>
      <div className="flex justify-end space-x-3">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          disabled={isSubmitting}
        >
          Cancel
        </button>
        <button
          type="submit"
          className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Saving...' : 'Save'}
        </button>
      </div>
    </form>
  );
};

const DagConfigSection = ({ projectId }) => {
  const [dagConfigs, setDagConfigs] = useState([]);
  const [dagTypes, setDagTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editingConfig, setEditingConfig] = useState(null);
  const [newConfig, setNewConfig] = useState(null);
  const [configError, setConfigError] = useState(null);
  const [expandedConfigs, setExpandedConfigs] = useState({});

  useEffect(() => {
    fetchDagConfigs();
    fetchDagTypes();
  }, [projectId]);

  const fetchDagConfigs = async () => {
    try {
      const token = localStorage.getItem("userToken");
      const base_url = window.env.API_URL;
      const response = await fetch(
        `${base_url}/api/dag-configs/?project=${projectId}`,
        {
          headers: {
            'Authorization': `Token ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );
      if (!response.ok) throw new Error('Failed to fetch DAG configurations');
      const data = await response.json();
      setDagConfigs(data.results || []);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchDagTypes = async () => {
    try {
      const token = localStorage.getItem("userToken");
      const base_url = window.env.API_URL;
      const response = await fetch(
        `${base_url}/api/dag-configs/types/`,
        {
          headers: {
            'Authorization': `Token ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );
      if (!response.ok) throw new Error('Failed to fetch DAG types');
      const data = await response.json();
      setDagTypes(data);
    } catch (error) {
      setError(error.message);
    }
  };

  const validateJson = (jsonString) => {
    try {
      const parsed = JSON.parse(jsonString);
      return { isValid: true, data: parsed };
    } catch (error) {
      return { isValid: false, error: error.message };
    }
  };

  const handleEditConfig = (config) => {
    setEditingConfig({
      ...config,
      config: JSON.stringify(config.config, null, 2)
    });
    setConfigError(null);
  };

  const handleToggleConfig = (configId) => {
    setExpandedConfigs(prev => ({
      ...prev,
      [configId]: !prev[configId]
    }));
  };

  const handleAddConfig = () => {
    setNewConfig({
      project: projectId,
      dag_type: dagTypes[0]?.id, // Default to first DAG type
      config: '{}'
    });
    setConfigError(null);
  };

  const handleSaveConfig = async (config, isNew = false) => {
    const { isValid, data, error } = validateJson(config.config);
    if (!isValid) {
      setConfigError(error);
      return;
    }

    try {
      const token = localStorage.getItem("userToken");
      const base_url = window.env.API_URL;
      const url = isNew 
        ? `${base_url}/api/dag-configs/`
        : `${base_url}/api/dag-configs/${config.id}/`;
      
      const response = await fetch(url, {
        method: isNew ? 'POST' : 'PATCH',
        headers: {
          'Authorization': `Token ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...config,
          config: data
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to save configuration');
      }

      await fetchDagConfigs();
      setEditingConfig(null);
      setNewConfig(null);
      setConfigError(null);
    } catch (error) {
      setConfigError(error.message);
    }
  };

  if (loading) return <div className="p-4 text-center">Loading DAG configurations...</div>;
  if (error) return <div className="p-4 text-center text-red-500">Error: {error}</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-medium text-gray-900">DAG Configurations</h3>
        <button
          onClick={handleAddConfig}
          className="inline-flex items-center px-3 py-1.5 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700"
        >
          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
          Add DAG Configuration
        </button>
      </div>

      {/* New Configuration Form */}
      {newConfig && (
        <div className="bg-white shadow sm:rounded-lg p-4">
          <div className="flex justify-between items-center mb-4">
            <div className="flex-1">
              <h4 className="text-md font-medium text-gray-900">New DAG Configuration</h4>
              <select
                value={newConfig.dag_type}
                onChange={(e) => setNewConfig({ ...newConfig, dag_type: e.target.value })}
                className="mt-2 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
              >
                {dagTypes.map(type => (
                  <option key={type.id} value={type.id}>
                    {type.name}
                  </option>
                ))}
              </select>
            </div>
            <button
              onClick={() => setNewConfig(null)}
              className="text-gray-400 hover:text-gray-500"
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          <textarea
            value={newConfig.config}
            onChange={(e) => setNewConfig({ ...newConfig, config: e.target.value })}
            className="w-full h-64 font-mono text-sm p-2 border rounded-md"
            placeholder="Enter JSON configuration"
          />
          {configError && (
            <p className="mt-2 text-sm text-red-600">{configError}</p>
          )}
          <div className="mt-4 flex justify-end space-x-3">
            <button
              onClick={() => setNewConfig(null)}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              onClick={() => handleSaveConfig(newConfig, true)}
              className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700"
            >
              Save Configuration
            </button>
          </div>
        </div>
      )}

      {/* Edit Configuration Form */}
      {editingConfig && (
        <div className="bg-white shadow sm:rounded-lg p-4">
          <div className="flex justify-between items-center mb-4">
            <h4 className="text-md font-medium text-gray-900">
              Edit {editingConfig.dag_type.name} Configuration
            </h4>
            <button
              onClick={() => setEditingConfig(null)}
              className="text-gray-400 hover:text-gray-500"
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          <textarea
            value={editingConfig.config}
            onChange={(e) => setEditingConfig({ ...editingConfig, config: e.target.value })}
            className="w-full h-64 font-mono text-sm p-2 border rounded-md"
          />
          {configError && (
            <p className="mt-2 text-sm text-red-600">{configError}</p>
          )}
          <div className="mt-4 flex justify-end space-x-3">
            <button
              onClick={() => setEditingConfig(null)}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              onClick={() => handleSaveConfig(editingConfig)}
              className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700"
            >
              Save Changes
            </button>
          </div>
        </div>
      )}

      {/* Existing Configurations */}
      <div className="bg-white shadow overflow-hidden sm:rounded-md">
        <ul className="divide-y divide-gray-200">
          {dagConfigs.map((config) => (
            <li key={config.id}>
              <div className="px-4 py-4 sm:px-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <p className="text-sm font-medium text-indigo-600 truncate">
                      {config.dag_type.name}
                    </p>
                    <p className="ml-2 text-sm text-gray-500">
                      ({config.dag_type.code})
                    </p>
                  </div>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleToggleConfig(config.id)}
                      className="text-gray-400 hover:text-gray-500"
                      title={expandedConfigs[config.id] ? "Collapse" : "Expand"}
                    >
                      <svg 
                        className={`w-5 h-5 transform transition-transform duration-200 ${expandedConfigs[config.id] ? 'rotate-180' : ''}`}
                        fill="none" 
                        viewBox="0 0 24 24" 
                        stroke="currentColor"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>
                    <button
                      onClick={() => handleEditConfig(config)}
                      className="text-indigo-600 hover:text-indigo-900"
                    >
                      Edit
                    </button>
                  </div>
                </div>
                {expandedConfigs[config.id] && (
                  <div className="mt-2">
                    <pre className="text-sm text-gray-500 bg-gray-50 p-2 rounded-md overflow-x-auto">
                      {JSON.stringify(config.config, null, 2)}
                    </pre>
                  </div>
                )}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

const PlatformConfigSection = ({ platforms, onEdit, onDelete }) => {
  return (
    <div className="bg-white rounded-lg shadow">
      <div className="px-6 py-4 border-b border-gray-200">
        <h3 className="text-lg font-medium text-gray-900">Platform Configuration</h3>
      </div>
      <div className="p-6">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left text-gray-500">
            <thead className="text-xs text-gray-700 uppercase bg-gray-50">
              <tr>
                <th className="px-4 py-3">Platform</th>
                <th className="px-4 py-3">App Name</th>
                <th className="px-4 py-3">App ID</th>
                <th className="px-4 py-3">Bundle ID</th>
                <th className="px-4 py-3">Firebase App ID</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {platforms.map((platform) => (
                <tr key={platform.id} className="bg-white border-b hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <PlatformBadge platform={platform.platform} size="small" />
                  </td>
                  <td className="px-4 py-3 font-medium text-gray-900">{platform.app_name}</td>
                  <td className="px-4 py-3 text-gray-600">{platform.app_id}</td>
                  <td className="px-4 py-3 text-gray-600">{platform.app_bundle_id || '-'}</td>
                  <td className="px-4 py-3 text-gray-600">{platform.firebase_app_id || '-'}</td>
                  <td className="px-4 py-3">
                    <div className="flex space-x-2">
                      <button
                        onClick={() => onEdit(platform)}
                        className="text-blue-600 hover:text-blue-800"
                        title="Edit"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                      </button>
                      <button
                        onClick={() => onDelete(platform.id)}
                        className="text-red-600 hover:text-red-800"
                        title="Delete"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

const ProjectDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [platforms, setPlatforms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showUpdatePlatform, setShowUpdatePlatform] = useState(false);
  const [selectedPlatform, setSelectedPlatform] = useState(null);
  const userProfile = useSelector((state) => state.user.userProfile);
  const [dagTypes, setDagTypes] = useState([]);
  const [selectedDagType, setSelectedDagType] = useState(null);
  const [showDagForm, setShowDagForm] = useState(false);
  const [editingDagConfig, setEditingDagConfig] = useState(null);
  const [dagConfigs, setDagConfigs] = useState([]);

  useEffect(() => {
    if (!userProfile) {
      navigate('/login');
      return;
    }
    fetchProjectDetails();
    fetchDagTypes();
    fetchDagConfigs();
    // eslint-disable-next-line
  }, [id, userProfile, navigate]);

  const fetchProjectDetails = async () => {
    try {
      const token = localStorage.getItem("userToken");
      if (!token) {
        navigate('/login');
        return;
      }

      const base_url = window.env.API_URL;
      // Fetch project info
      const response = await fetch(`${base_url}/api/game-list/${id}/`, {
        headers: {
          'Authorization': `Token ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || `HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      setProject(data);

      // Fetch platform-specific configs for this project only
      const platRes = await fetch(`${base_url}/api/game-list/project-platforms/?project=${id}`, {
        headers: {
          'Authorization': `Token ${token}`,
          'Content-Type': 'application/json',
        },
      });
      if (platRes.ok) {
        let platData = await platRes.json();
        console.log('Project platforms:', platData);
        // Handle paginated response
        if (platData && platData.results) {
          setPlatforms(platData.results);
        } else if (!Array.isArray(platData)) {
          console.log('Project platforms: is not in expected format, using empty array');
          setPlatforms([]);
        } else {
          setPlatforms(platData);
        }
      } else {
        console.log('Platform request failed:', await platRes.text());
        setPlatforms([]);
      }

      setLoading(false);
    } catch (error) {
      setError(error.message || 'Failed to fetch project details. Please try again.');
      setLoading(false);
    }
  };

  const fetchDagTypes = async () => {
    try {
      const token = localStorage.getItem("userToken");
      const base_url = window.env.API_URL;
      const response = await fetch(`${base_url}/api/dag-configs/types/`, {
        headers: {
          'Authorization': `Token ${token}`,
          'Content-Type': 'application/json',
        },
      });
      if (response.ok) {
        const data = await response.json();
        setDagTypes(data);
      }
    } catch (error) {
      console.error('Error fetching DAG types:', error);
    }
  };

  const fetchDagConfigs = async () => {
    try {
      const token = localStorage.getItem("userToken");
      const base_url = window.env.API_URL;
      const response = await fetch(`${base_url}/api/dag-configs/?project=${id}`, {
        headers: {
          'Authorization': `Token ${token}`,
          'Content-Type': 'application/json',
        },
      });
      if (response.ok) {
        const data = await response.json();
        console.log('Fetched DAG configs:', data);
        setDagConfigs(data.results || []);
      }
    } catch (error) {
      console.error('Error fetching DAG configs:', error);
    }
  };

  const handleUpdatePlatform = (platform) => {
    setSelectedPlatform(platform);
    setShowUpdatePlatform(true);
  };

  const handleDeletePlatform = async (platform) => {
    if (!window.confirm('Are you sure you want to delete this platform configuration?')) {
      return;
    }

    try {
      const token = localStorage.getItem("userToken");
      if (!token) {
        navigate('/login');
        return;
      }

      const base_url = window.env.API_URL;
      const response = await fetch(`${base_url}/api/game-list/project-platforms/${platform.id}/`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Token ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Failed to delete platform configuration');
      }

      // Refresh project details
      fetchProjectDetails();
    } catch (error) {
      setError(error.message);
    }
  };

  const handleCreateDagConfig = async (formData) => {
    try {
      const token = localStorage.getItem("userToken");
      const base_url = window.env.API_URL;
      const response = await fetch(`${base_url}/api/dag-configs/`, {
        method: 'POST',
        headers: {
          'Authorization': `Token ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          project: id,
          dag_type_id: selectedDagType.id,
          dag_id: `${project.app_project_id}_${selectedDagType.code}`,
          config: formData
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create DAG configuration');
      }

      setShowDagForm(false);
      setSelectedDagType(null);
      await fetchDagConfigs();
    } catch (error) {
      console.error('Error creating DAG config:', error);
      throw error; // Propagate error to form component
    }
  };

  const handleUpdateDagConfig = async (formData) => {
    try {
      const token = localStorage.getItem("userToken");
      const base_url = window.env.API_URL;
      const response = await fetch(`${base_url}/api/dag-configs/${editingDagConfig.id}/`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Token ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          config: formData
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update DAG configuration');
      }

      setShowDagForm(false);
      setEditingDagConfig(null);
      await fetchDagConfigs();
    } catch (error) {
      console.error('Error updating DAG config:', error);
      throw error; // Propagate error to form component
    }
  };

  const handleDeleteDagConfig = async (config) => {
    try {
      const token = localStorage.getItem("userToken");
      const base_url = window.env.API_URL;
      const response = await fetch(`${base_url}/api/dag-configs/${config.id}/`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Token ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to delete DAG configuration');
      }

      await fetchDagConfigs();
    } catch (error) {
      console.error('Error deleting DAG config:', error);
      // Show error message to user
      alert('Failed to delete DAG configuration: ' + error.message);
    }
  };

  const handleEditDagConfig = (config) => {
    setEditingDagConfig(config);
    setSelectedDagType(config.dag_type);
    setShowDagForm(true);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 px-4 sm:px-6 lg:px-8 py-8">
        <div className="max-w-9xl mx-auto">
          <div className="flex items-center justify-center h-[60vh]">
            <div className="flex flex-col items-center space-y-4">
              <div className="animate-spin rounded-full h-12 w-12 border-4 border-indigo-500 border-t-transparent"></div>
              <p className="text-gray-600 text-sm">Loading project details...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 px-4 sm:px-6 lg:px-8 py-8">
        <div className="max-w-9xl mx-auto">
          <div className="bg-white rounded-lg shadow-sm border border-red-100 p-6">
            <div className="flex items-center space-x-3 text-red-600 mb-4">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              <h3 className="text-lg font-semibold">Error Loading Project</h3>
            </div>
            <p className="text-gray-600 mb-4">{error}</p>
            <button
              onClick={fetchProjectDetails}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors duration-200"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="min-h-screen bg-gray-50 px-4 sm:px-6 lg:px-8 py-8">
        <div className="max-w-9xl mx-auto">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="text-center">
              <h3 className="text-lg font-medium text-gray-900">Project Not Found</h3>
              <p className="mt-2 text-sm text-gray-500">The project you're looking for doesn't exist or you don't have permission to view it.</p>
              <button
                onClick={() => navigate('/projects')}
                className="mt-4 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors duration-200"
              >
                Back to Projects
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 sm:px-6 lg:px-8 py-8">
      <div className="max-w-9xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => navigate('/projects')}
                className="inline-flex items-center text-gray-500 hover:text-gray-700 transition-colors duration-200"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
              </button>
              <h1 className="text-xl md:text-2xl font-bold text-gray-900">Project Details</h1>
            </div>
            {userProfile?.role === 'admin' && (
              <button
                onClick={() => navigate(`/projects/${id}/edit`)}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors duration-200"
              >
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
                Edit Project
              </button>
            )}
          </div>
        </div>

        {/* Main Content */}
        <div className="space-y-6">
          {/* Basic Information */}
          <InfoCard title="Basic Information">
            <div className="flex items-start space-x-4">
              {project.icon_url && (
                <img
                  className="h-25 w-25 rounded-lg object-cover border border-gray-200"
                  src={project.icon_url}
                  alt={project.app_name}
                />
              )}
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-semibold text-gray-900">{project.app_project_id}</h2>
                </div>
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-gray-500">Property ID: {project.app_property_id}</h2>
                </div>
                <p className="mt-1 text-sm text-gray-500">{project.description}</p>

                {/* Timestamps */}
                <div className="mt-4">
                  <div className="flex items-center space-x-4">
                    <div className="flex-1">
                      <h4 className="text-xs font-medium text-gray-500 uppercase tracking-wider">Created At</h4>
                      <p className="mt-1 text-sm text-gray-900">
                        {new Date(project.created_at).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                    <div className="flex-1">
                      <h4 className="text-xs font-medium text-gray-500 uppercase tracking-wider">Last Updated</h4>
                      <p className="mt-1 text-sm text-gray-900">
                        {new Date(project.updated_at).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </InfoCard>

          {/* Platform Configurations - Full Width */}
          <InfoCard title="Platform Configurations">
            {platforms.length === 0 ? (
              <div className="text-gray-500 text-sm">No platform configurations found for this project.</div>
            ) : (
              <PlatformConfigSection
                platforms={platforms}
                onEdit={handleUpdatePlatform}
                onDelete={handleDeletePlatform}
              />
            )}
          </InfoCard>

          {/* Bottom Row - Table IDs and DAG Config */}
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
            {/* Table IDs - 40% width */}
            <div className="lg:col-span-2">
              <InfoCard title="Table IDs">
                <div className="space-y-4">
                  <div>
                    <h4 className="text-xs font-medium text-gray-500 uppercase tracking-wider">All Table Event</h4>
                    <p className="mt-1 text-sm text-gray-900 break-all">{project.all_table_event_tid || '-'}</p>
                  </div>
                  <div>
                    <h4 className="text-xs font-medium text-gray-500 uppercase tracking-wider">AB Event</h4>
                    <p className="mt-1 text-sm text-gray-900 break-all">{project.ab_event_tid || '-'}</p>
                  </div>
                  <div>
                    <h4 className="text-xs font-medium text-gray-500 uppercase tracking-wider">AB Date Metric</h4>
                    <p className="mt-1 text-sm text-gray-900 break-all">{project.ab_date_metric_tid || '-'}</p>
                  </div>
                  <div>
                    <h4 className="text-xs font-medium text-gray-500 uppercase tracking-wider">AB Cohort Metric</h4>
                    <p className="mt-1 text-sm text-gray-900 break-all">{project.ab_cohort_metric_tid || '-'}</p>
                  </div>
                </div>
              </InfoCard>
            </div>

            {/* DAG Configuration - 60% width */}
            <div className="lg:col-span-3">
              <InfoCard title="DAG Configuration">
                <DagConfigSection projectId={id} />
              </InfoCard>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProjectDetail;