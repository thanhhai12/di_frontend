import React, { useState } from 'react';

const ProjectForm = ({ onSubmit, initialData = null }) => {
  const [formData, setFormData] = useState(initialData || {
    // Basic Information
    app_name: '',
    description: '',
    platform: '',
    icon_url: '',
    app_id: '',
    app_project_id: '',
    app_bundle_id: '',
    firebase_app_id: '',
    
    // AB-Reporting Configuration
    all_table_event_tid: '',
    ab_event_tid: '',
    ab_date_metric_tid: '',
    ab_cohort_metric_tid: '',
    
    // GA4 Configuration
    app_property_id: '',
    
    // MMP Configuration
    adjust_app_token: '',
    
    // DAGs Configuration
    dag_config: null
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-4xl mx-auto p-6 bg-white rounded-lg shadow">
      {/* Basic Information */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-gray-800">Basic Information</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">App Name</label>
            <input
              type="text"
              name="app_name"
              value={formData.app_name}
              onChange={handleChange}
              required
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Platform</label>
            <select
              name="platform"
              value={formData.platform}
              onChange={handleChange}
              required
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
            >
              <option value="">Select Platform</option>
              <option value="ios">iOS</option>
              <option value="android">Android</option>
              <option value="web">Web</option>
            </select>
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700">Description</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows="3"
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">App ID</label>
            <input
              type="text"
              name="app_id"
              value={formData.app_id}
              onChange={handleChange}
              required
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Project ID</label>
            <input
              type="text"
              name="app_project_id"
              value={formData.app_project_id}
              onChange={handleChange}
              required
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Bundle ID</label>
            <input
              type="text"
              name="app_bundle_id"
              value={formData.app_bundle_id}
              onChange={handleChange}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Firebase App ID</label>
            <input
              type="text"
              name="firebase_app_id"
              value={formData.firebase_app_id}
              onChange={handleChange}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Icon URL</label>
            <input
              type="text"
              name="icon_url"
              value={formData.icon_url}
              onChange={handleChange}
              required
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
            />
          </div>
        </div>
      </div>

      {/* AB-Reporting Configuration */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-gray-800">AB-Reporting Configuration</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">All Table Event TID</label>
            <input
              type="text"
              name="all_table_event_tid"
              value={formData.all_table_event_tid}
              onChange={handleChange}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">AB Event TID</label>
            <input
              type="text"
              name="ab_event_tid"
              value={formData.ab_event_tid}
              onChange={handleChange}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">AB Date Metric TID</label>
            <input
              type="text"
              name="ab_date_metric_tid"
              value={formData.ab_date_metric_tid}
              onChange={handleChange}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">AB Cohort Metric TID</label>
            <input
              type="text"
              name="ab_cohort_metric_tid"
              value={formData.ab_cohort_metric_tid}
              onChange={handleChange}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
            />
          </div>
        </div>
      </div>

      {/* GA4 Configuration */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-gray-800">GA4 Configuration</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Property ID</label>
            <input
              type="text"
              name="app_property_id"
              value={formData.app_property_id}
              onChange={handleChange}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
            />
          </div>
        </div>
      </div>

      {/* MMP Configuration */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-gray-800">MMP Configuration</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Adjust App Token</label>
            <input
              type="text"
              name="adjust_app_token"
              value={formData.adjust_app_token}
              onChange={handleChange}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
            />
          </div>
        </div>
      </div>

      {/* DAGs Configuration */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-gray-800">DAGs Configuration</h2>
        <div className="grid grid-cols-1 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">DAG Config (JSON)</label>
            <textarea
              name="dag_config"
              value={formData.dag_config ? JSON.stringify(formData.dag_config, null, 2) : ''}
              onChange={(e) => {
                try {
                  const value = e.target.value ? JSON.parse(e.target.value) : null;
                  setFormData(prev => ({ ...prev, dag_config: value }));
                } catch (error) {
                  // Invalid JSON, don't update
                }
              }}
              rows="6"
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 font-mono"
              placeholder="Enter DAG configuration as JSON"
            />
          </div>
        </div>
      </div>

      <div className="flex justify-end space-x-4">
        <button
          type="button"
          onClick={() => setFormData(initialData || {
            app_name: '',
            description: '',
            platform: '',
            icon_url: '',
            app_id: '',
            app_project_id: '',
            app_bundle_id: '',
            firebase_app_id: '',
            all_table_event_tid: '',
            ab_event_tid: '',
            ab_date_metric_tid: '',
            ab_cohort_metric_tid: '',
            app_property_id: '',
            adjust_app_token: '',
            dag_config: null
          })}
          className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
        >
          Reset
        </button>
        <button
          type="submit"
          className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 border border-transparent rounded-md shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
        >
          Submit
        </button>
      </div>
    </form>
  );
};

export default ProjectForm; 