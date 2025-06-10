import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import PropTypes from 'prop-types';
import FormField from '../../Common/FormField';
import Form from '../../Common/Form';

const ProjectUpdate = ({ project, onClose, onSuccess }) => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [formData, setFormData] = useState({
    app_project_id: '',
    app_property_id: '',
    description: '',
    icon_url: '',
    all_table_event_tid: '',
    ab_event_tid: '',
    ab_date_metric_tid: '',
    ab_cohort_metric_tid: '',
  });

  const [errors, setErrors] = useState({});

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
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: null
      }));
    }
  };

  const handleSubmit = async (e) => {
    if (e && typeof e.preventDefault === 'function') {
      e.preventDefault();
    }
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

  const renderFormContent = () => (
    <div className="space-y-4">
      {/* Project Information Section */}
      <div className="bg-gray-50 dark:bg-gray-800/50 rounded-lg p-4">
        <h3 className="text-base font-medium mb-3 text-gray-700 dark:text-gray-200 flex items-center">
          <i className="pi pi-info-circle mr-2 text-indigo-500"></i>
          Project Information
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <FormField
            label="Project ID"
            name="app_project_id"
            value={formData.app_project_id}
            onChange={handleChange}
            error={errors.app_project_id}
            required
            placeholder="Enter unique project identifier"
            className="bg-white dark:bg-gray-700"
          />
          <FormField
            label="Property ID"
            name="app_property_id"
            value={formData.app_property_id}
            onChange={handleChange}
            error={errors.app_property_id}
            required
            placeholder="Enter GA4 property ID"
            className="bg-white dark:bg-gray-700"
          />
          <FormField
            label="Icon URL"
            name="icon_url"
            value={formData.icon_url}
            onChange={handleChange}
            type="url"
            placeholder="Enter URL to your application icon"
            className="bg-white dark:bg-gray-700"
          />
          <FormField
            label="Description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            type="textarea"
            rows={2}
            placeholder="Enter project description"
            className="md:col-span-2 bg-white dark:bg-gray-700"
          />
        </div>
      </div>

      {/* Table Configuration Section */}
      <div className="bg-gray-50 dark:bg-gray-800/50 rounded-lg p-4">
        <h3 className="text-base font-medium mb-3 text-gray-700 dark:text-gray-200 flex items-center">
          <i className="pi pi-table mr-2 text-indigo-500"></i>
          Table Configuration
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <FormField
            label="All Table Event TID"
            name="all_table_event_tid"
            value={formData.all_table_event_tid}
            onChange={handleChange}
            placeholder="Enter all table event TID"
            className="bg-white dark:bg-gray-700"
          />
          <FormField
            label="AB Event TID"
            name="ab_event_tid"
            value={formData.ab_event_tid}
            onChange={handleChange}
            placeholder="Enter AB event TID"
            className="bg-white dark:bg-gray-700"
          />
          <FormField
            label="AB Date Metric TID"
            name="ab_date_metric_tid"
            value={formData.ab_date_metric_tid}
            onChange={handleChange}
            placeholder="Enter AB date metric TID"
            className="bg-white dark:bg-gray-700"
          />
          <FormField
            label="AB Cohort Metric TID"
            name="ab_cohort_metric_tid"
            value={formData.ab_cohort_metric_tid}
            onChange={handleChange}
            placeholder="Enter AB cohort metric TID"
            className="bg-white dark:bg-gray-700"
          />
        </div>
      </div>
    </div>
  );

  return (
    <Form
      title="Update Project"
      onSubmit={handleSubmit}
      onClose={onClose}
      loading={loading}
      error={error}
      submitLabel="Update Project"
      size="lg"
      submitIcon="pi pi-save"
      cancelIcon="pi pi-times"
      loadingText="Updating..."
      childrenClassName="py-3"
      className="max-h-[90vh] overflow-y-auto"
    >
      {renderFormContent()}
    </Form>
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