import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

const ProjectForm = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditing = Boolean(id);

  const [formData, setFormData] = useState({
    app_name: '',
    icon_url: '',
    description: '',
    app_project_id: '',
    app_id: '',
    firebase_app_id: '',
    app_bundle_id: '',
    adjust_app_token: '',
    app_property_id: '',
    platform: '',
    all_table_event_tid: '',
    ab_event_tid: '',
    ab_date_metric_tid: '',
    ab_cohort_metric_tid: '',
    dag_config: null
  });

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isEditing) {
      fetchProject();
    }
  }, [id]);

  const fetchProject = async () => {
    try {
      const response = await fetch(`http://localhost:8000/api/project/${id}/`);
      const data = await response.json();
      setFormData(data);
    } catch (error) {
      console.error('Error fetching project:', error);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const url = isEditing 
        ? `http://localhost:8000/api/project/${id}/`
        : 'http://localhost:8000/api/project/create/';
      
      const method = isEditing ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        navigate('/project-list');
      } else {
        const error = await response.json();
        console.error('Error saving project:', error);
      }
    } catch (error) {
      console.error('Error saving project:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-8 w-full max-w-5xl mx-auto">
      <div className="sm:flex sm:justify-between sm:items-center mb-6">
        <div className="mb-4 sm:mb-0">
          <h1 className="text-2xl font-bold text-slate-800">
            {isEditing ? 'Edit Project' : 'Add New Project'}
          </h1>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="bg-white shadow-sm rounded-lg border border-gray-200">
        <div className="p-6 space-y-6">
          {/* App Config Section */}
          <div>
            <h2 className="text-base font-semibold text-gray-900 mb-4">App Configuration</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  App Name *
                </label>
                <input
                  type="text"
                  name="app_name"
                  value={formData.app_name}
                  onChange={handleChange}
                  required
                  className="form-input w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Platform *
                </label>
                <select
                  name="platform"
                  value={formData.platform}
                  onChange={handleChange}
                  required
                  className="form-select w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                >
                  <option value="">Select Platform</option>
                  <option value="IOS">IOS</option>
                  <option value="ANDROID">ANDROID</option>
                  <option value="WEB">WEB</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  App ID *
                </label>
                <input
                  type="text"
                  name="app_id"
                  value={formData.app_id}
                  onChange={handleChange}
                  required
                  className="form-input w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  App Bundle ID
                </label>
                <input
                  type="text"
                  name="app_bundle_id"
                  value={formData.app_bundle_id}
                  onChange={handleChange}
                  className="form-input w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Icon URL
                </label>
                <input
                  type="text"
                  name="icon_url"
                  value={formData.icon_url}
                  onChange={handleChange}
                  className="form-input w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                />
              </div>
            </div>
          </div>

          {/* MMP Config Section */}
          <div>
            <h2 className="text-base font-semibold text-gray-900 mb-4">MMP Configuration</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Adjust App Token
                </label>
                <input
                  type="text"
                  name="adjust_app_token"
                  value={formData.adjust_app_token}
                  onChange={handleChange}
                  className="form-input w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                />
              </div>
            </div>
          </div>

          {/* Firebase Config Section */}
          <div>
            <h2 className="text-base font-semibold text-gray-900 mb-4">Firebase Configuration</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Firebase App ID
                </label>
                <input
                  type="text"
                  name="firebase_app_id"
                  value={formData.firebase_app_id}
                  onChange={handleChange}
                  className="form-input w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  App Project ID *
                </label>
                <input
                  type="text"
                  name="app_project_id"
                  value={formData.app_project_id}
                  onChange={handleChange}
                  required
                  className="form-input w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  App Property ID
                </label>
                <input
                  type="text"
                  name="app_property_id"
                  value={formData.app_property_id}
                  onChange={handleChange}
                  className="form-input w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                />
              </div>
            </div>
          </div>

          {/* Bigquery Config Section */}
          <div>
            <h2 className="text-base font-semibold text-gray-900 mb-4">Bigquery Configuration</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  All Table Event TID
                </label>
                <input
                  type="text"
                  name="all_table_event_tid"
                  value={formData.all_table_event_tid}
                  onChange={handleChange}
                  className="form-input w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  AB Event TID
                </label>
                <input
                  type="text"
                  name="ab_event_tid"
                  value={formData.ab_event_tid}
                  onChange={handleChange}
                  className="form-input w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  AB Date Metric TID
                </label>
                <input
                  type="text"
                  name="ab_date_metric_tid"
                  value={formData.ab_date_metric_tid}
                  onChange={handleChange}
                  className="form-input w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  AB Cohort Metric TID
                </label>
                <input
                  type="text"
                  name="ab_cohort_metric_tid"
                  value={formData.ab_cohort_metric_tid}
                  onChange={handleChange}
                  className="form-input w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                />
              </div>
            </div>
          </div>

          {/* Other Section */}
          <div>
            <h2 className="text-base font-semibold text-gray-900 mb-4">Additional Information</h2>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows="3"
                className="form-textarea w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
              />
            </div>
          </div>
        </div>

        <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex justify-end space-x-3">
          <button
            type="button"
            onClick={() => navigate('/project-list')}
            className="px-4 py-2 rounded-md text-sm font-medium bg-white text-gray-700 border border-gray-300 hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2 rounded-md text-sm font-medium bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {loading ? 'Saving...' : isEditing ? 'Update Project' : 'Create Project'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ProjectForm; 