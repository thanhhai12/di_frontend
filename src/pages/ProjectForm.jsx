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
      const response = await fetch(`http://localhost:8000/api/project-list/${id}/`);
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
        ? `http://localhost:8000/api/project-list/${id}/`
        : 'http://localhost:8000/api/project-list/create';
      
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
    <div className="px-4 sm:px-6 lg:px-8 py-8 w-full max-w-9xl mx-auto">
      <div className="sm:flex sm:justify-between sm:items-center mb-8">
        <div className="mb-4 sm:mb-0">
          <h1 className="text-2xl md:text-3xl text-slate-800 font-bold">
            {isEditing ? 'Edit Project' : 'Add New Project'}
          </h1>
        </div>
      </div>

      <div className="bg-white shadow-lg rounded-sm border border-slate-200 p-6">
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                App Name *
              </label>
              <input
                type="text"
                name="app_name"
                value={formData.app_name}
                onChange={handleChange}
                required
                className="form-input w-full"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Platform *
              </label>
              <select
                name="platform"
                value={formData.platform}
                onChange={handleChange}
                required
                className="form-select w-full"
              >
                <option value="">Select Platform</option>
                <option value="ios">iOS</option>
                <option value="android">Android</option>
                <option value="web">Web</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                App ID *
              </label>
              <input
                type="text"
                name="app_id"
                value={formData.app_id}
                onChange={handleChange}
                required
                className="form-input w-full"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                App Project ID *
              </label>
              <input
                type="text"
                name="app_project_id"
                value={formData.app_project_id}
                onChange={handleChange}
                required
                className="form-input w-full"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Icon URL
              </label>
              <input
                type="text"
                name="icon_url"
                value={formData.icon_url}
                onChange={handleChange}
                className="form-input w-full"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Firebase App ID
              </label>
              <input
                type="text"
                name="firebase_app_id"
                value={formData.firebase_app_id}
                onChange={handleChange}
                className="form-input w-full"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                App Bundle ID
              </label>
              <input
                type="text"
                name="app_bundle_id"
                value={formData.app_bundle_id}
                onChange={handleChange}
                className="form-input w-full"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Adjust App Token
              </label>
              <input
                type="text"
                name="adjust_app_token"
                value={formData.adjust_app_token}
                onChange={handleChange}
                className="form-input w-full"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                App Property ID
              </label>
              <input
                type="text"
                name="app_property_id"
                value={formData.app_property_id}
                onChange={handleChange}
                className="form-input w-full"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Description
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows="3"
                className="form-textarea w-full"
              />
            </div>
          </div>

          <div className="flex justify-end mt-6 space-x-3">
            <button
              type="button"
              onClick={() => navigate('/project-list')}
              className="btn border-slate-200 hover:border-slate-300 text-slate-600"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="btn bg-indigo-500 hover:bg-indigo-600 text-white"
            >
              {loading ? 'Saving...' : isEditing ? 'Update Project' : 'Create Project'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProjectForm; 