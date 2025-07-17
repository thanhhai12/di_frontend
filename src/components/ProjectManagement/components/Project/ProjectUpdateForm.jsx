import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import PropTypes from "prop-types";
import { Dialog } from "primereact/dialog";
import { Button } from "primereact/button";
import { InputText } from "primereact/inputtext";
import { InputTextarea } from "primereact/inputtextarea";
import { Toast } from "primereact/toast";
import { Badge } from "primereact/badge";

const ProjectUpdateForm = ({ project, onClose, onSuccess, visible = true }) => {
  const navigate = useNavigate();
  const toast = React.useRef(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [iconFile, setIconFile] = useState(null);
  const [isUploadingFile, setIsUploadingFile] = useState(false);
  const fileInputRef = useRef(null);
  const [formData, setFormData] = useState({
    app_project_id: "",
    app_property_id: "",
    description: "",
    icon_url: "",
    all_table_event_tid: "",
    ab_event_tid: "",
    ab_date_metric_tid: "",
    ab_cohort_metric_tid: "",
    excluded_events: [],
  });

  const [errors, setErrors] = useState({});
  const [excludedEventInput, setExcludedEventInput] = useState("");

  useEffect(() => {
    if (project) {
      setFormData({
        app_project_id: project.app_project_id || "",
        app_property_id: project.app_property_id || "",
        description: project.description || "",
        icon_url: project.icon_url || "",
        all_table_event_tid: project.all_table_event_tid || "",
        ab_event_tid: project.ab_event_tid || "",
        ab_date_metric_tid: project.ab_date_metric_tid || "",
        ab_cohort_metric_tid: project.ab_cohort_metric_tid || "",
        excluded_events: project.excluded_events || [],
      });
    }
  }, [project]);

  const validateForm = () => {
    const newErrors = {};
    if (!formData.app_project_id.trim()) newErrors.app_project_id = "Project ID is required";
    if (!formData.app_property_id.trim()) newErrors.app_property_id = "Property ID is required";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: null,
      }));
    }
  };

  // Helper functions for excluded events
  const addExcludedEvent = (eventName) => {
    if (eventName.trim() && !formData.excluded_events.includes(eventName.trim())) {
      setFormData(prev => ({
        ...prev,
        excluded_events: [...prev.excluded_events, eventName.trim()]
      }));
      setExcludedEventInput("");
    }
  };

  const removeExcludedEvent = (eventName) => {
    setFormData(prev => ({
      ...prev,
      excluded_events: prev.excluded_events.filter(event => event !== eventName)
    }));
  };

  const handleExcludedEventKeyPress = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addExcludedEvent(excludedEventInput);
    }
  };

  const handleSubmit = async (e) => {
    if (e && typeof e.preventDefault === "function") {
      e.preventDefault();
    }
    if (!validateForm()) return;

    setLoading(true);
    setError(null);

    try {
      const token = localStorage.getItem("userToken");
      if (!token) {
        navigate("/login");
        return;
      }
      const base_url = window.env.API_URL;

      // Step 0: upload icon file if provided
      let iconUrl = formData.icon_url;
      if (iconFile && isUploadingFile) {
        const formData = new FormData();
        formData.append("file", iconFile);
        const uploadResponse = await fetch(`${base_url}/api/game-list/projects/icon-upload`, {
          method: "POST",
          headers: {
            Authorization: `Token ${token}`,
          },
          body: formData,
        });
        if (uploadResponse.ok) {
          const uploadData = await uploadResponse.json();
          iconUrl = uploadData.file_url;
        }
      }

      const response = await fetch(`${base_url}/api/game-list/projects/${project.id}/`, {
        method: "PUT",
        headers: {
          Authorization: `Token ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ ...formData, icon_url: iconUrl }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error("Server response:", errorData);

        if (errorData.error === "ValidationError" && errorData.message) {
          const validationErrors = {};
          Object.entries(errorData.message).forEach(([field, messages]) => {
            validationErrors[field] = Array.isArray(messages) ? messages[0] : messages;
          });
          setErrors(validationErrors);
          throw new Error("Please correct the errors in the form");
        }

        throw new Error(errorData.detail || errorData.message || "Failed to update project");
      }
      const data = await response.json();

      // Show success message
      toast.current.show({
        severity: "success",
        summary: "Success",
        detail: "Project updated successfully!",
        life: 3000,
      });

      setTimeout(() => {
        onSuccess(data);
      }, 1500);
    } catch (error) {
      console.error("Error updating project:", error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };
  const renderFormContent = () => (
    <div className="space-y-6">
      {/* Project Information Section */}
      <div className="bg-gray-50 dark:bg-gray-800/50 p-4 rounded-lg">
        <h3 className="text-lg font-medium mb-4 text-gray-700 dark:text-gray-200 flex items-center">
          <i className="pi pi-info-circle mr-2 text-indigo-500"></i>
          Project Information
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="p-field">
            <label htmlFor="app_project_id" className="block text-sm font-medium text-gray-700 mb-1">
              <i className="pi pi-id-card mr-1 text-indigo-500"></i>
              Project ID <span className="text-red-500">*</span>
            </label>
            <InputText
              id="app_project_id"
              name="app_project_id"
              value={formData.app_project_id}
              onChange={handleChange}
              placeholder="Enter unique project identifier"
              className={`w-full ${errors.app_project_id ? "p-invalid" : ""}`}
            />
            {errors.app_project_id && <small className="p-error">{errors.app_project_id}</small>}
          </div>
          <div className="p-field">
            <label htmlFor="app_property_id" className="block text-sm font-medium text-gray-700 mb-1 flex items-center">
              <i className="pi pi-key mr-1 text-indigo-500"></i>
              Property ID <span className="text-red-500">*</span>
            </label>
            <InputText
              id="app_property_id"
              name="app_property_id"
              value={formData.app_property_id}
              onChange={handleChange}
              placeholder="Enter GA4 property ID"
              className={`w-full ${errors.app_property_id ? "p-invalid" : ""}`}
            />
            {errors.app_property_id && <small className="p-error">{errors.app_property_id}</small>}
          </div>
          {/* --- Radio Button Field to Choose Input Type --- */}
          <div className="p-field mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">Icon Source</label>
            <div className="flex items-center space-x-4 px-2">
              <div className="flex items-center">
                <input
                  id="source_url"
                  name="icon_source"
                  type="radio"
                  checked={!isUploadingFile}
                  onChange={() => {
                    setIsUploadingFile(false);
                  }}
                  className="h-4 w-4 text-indigo-600 border-gray-300 focus:ring-indigo-500"
                />
                <label htmlFor="source_url" className="ml-2 block text-sm text-gray-900">
                  Icon URL
                </label>
              </div>
              <div className="flex items-center">
                <input
                  id="source_upload"
                  name="icon_source"
                  type="radio"
                  checked={isUploadingFile}
                  onChange={() => {
                    setIsUploadingFile(true);
                  }}
                  className="h-4 w-4 text-indigo-600 border-gray-300 focus:ring-indigo-500"
                />
                <label htmlFor="source_upload" className="ml-2 block text-sm text-gray-900">
                  Upload Icon
                </label>
              </div>
            </div>
          </div>

          {/* --- Conditionally Rendered Input Fields --- */}
          {isUploadingFile ? (
            // ## Icon File Upload Field ##
            <div className="p-field">
              <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center">
                <i className="pi pi-image mr-1 text-indigo-500"></i>
                Icon File
              </label>
              <div className="flex items-center space-x-3 mt-1">
                <button
                  type="button"
                  onClick={() => fileInputRef.current.click()}
                  className="w-[120px] px-4 py-2 bg-white text-sm font-medium text-gray-700 border border-gray-300 rounded-md shadow-sm hover:bg-gray-50"
                >
                  Choose File
                </button>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={e => setIconFile(e.target.files[0])}
                  className="hidden" // The actual input is hidden
                  accept="image/*" // Optional: restrict to image files
                />
                <span className="text-sm text-gray-500">
                  {iconFile ? iconFile.name : 'No file selected.'}
                </span>
              </div>
            </div>
          ) : (
            // ## Icon URL Field (Unchanged from your snippet) ##
            <div className="p-field">
              <label htmlFor="icon_url" className="block text-sm font-medium text-gray-700 mb-1 flex items-center">
                <i className="pi pi-image mr-1 text-indigo-500"></i>
                Icon URL
              </label>
              <InputText
                id="icon_url"
                name="icon_url"
                value={formData.icon_url}
                onChange={handleChange}
                placeholder="Enter URL to your application icon (optional)"
                className="w-full"
                autoComplete="on"
              />
            </div>
          )}
          <div className="p-field">
            <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1 flex items-center">
              <i className="pi pi-file-edit mr-1 text-indigo-500"></i>
              Description
            </label>
            <InputTextarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Enter project description"
              rows={2}
              className="w-full"
            />
          </div>
        </div>

        {/* Excluded Events Section */}
        <div className="mt-6">
          <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
            <i className="pi pi-ban mr-1 text-red-500"></i>
            Excluded Events
          </label>
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <div className="flex gap-2 mb-3">
              <InputText
                value={excludedEventInput}
                onChange={(e) => setExcludedEventInput(e.target.value)}
                onKeyPress={handleExcludedEventKeyPress}
                placeholder="Enter event name to exclude"
                className="flex-1"
              />
              <Button
                type="button"
                label="Add"
                icon="pi pi-plus"
                onClick={() => addExcludedEvent(excludedEventInput)}
                disabled={!excludedEventInput.trim() || formData.excluded_events.includes(excludedEventInput.trim())}
                className="p-button-sm"
              />
            </div>

            {formData.excluded_events.length > 0 && (
              <div className="space-y-2">
                <div className="flex flex-wrap gap-2">
                  {formData.excluded_events.slice(0, 10).map((event, index) => (
                    <Badge
                      key={index}
                      value={
                        <div className="flex items-center gap-1">
                          <span>{event}</span>
                          <button
                            type="button"
                            onClick={() => removeExcludedEvent(event)}
                            className="ml-1 text-white hover:text-red-200 focus:outline-none"
                            title="Remove event"
                          >
                            <i className="pi pi-times text-xs"></i>
                          </button>
                        </div>
                      }
                      severity="warning"
                      className="text-sm"
                    />
                  ))}
                  {formData.excluded_events.length > 10 && (
                    <Badge
                      value={`+${formData.excluded_events.length - 10} more`}
                      severity="info"
                      className="text-sm"
                    />
                  )}
                </div>
                <small className="text-gray-500 block">
                  {formData.excluded_events.length} event{formData.excluded_events.length !== 1 ? 's' : ''} excluded from automated data pipelines
                </small>
              </div>
            )}

            {formData.excluded_events.length === 0 && (
              <p className="text-gray-500 text-sm italic">No events excluded. All events will be included in automated data pipelines.</p>
            )}
          </div>
        </div>
      </div>

      {/* Table Configuration Section */}
      <div className="bg-gray-50 dark:bg-gray-800/50 p-4 rounded-lg">
        <h3 className="text-lg font-medium mb-4 text-gray-700 dark:text-gray-200 flex items-center">
          <i className="pi pi-table mr-2 text-indigo-500"></i>
          Table Configuration
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {" "}
          <div className="p-field">
            <label
              htmlFor="all_table_event_tid"
              className="block text-sm font-medium text-gray-700 mb-1 flex items-center"
            >
              <i className="pi pi-database mr-1 text-indigo-500"></i>
              All Table Event TID
            </label>
            <InputText
              id="all_table_event_tid"
              name="all_table_event_tid"
              value={formData.all_table_event_tid}
              onChange={handleChange}
              placeholder="Enter all table event TID"
              className="w-full"
            />
          </div>{" "}
          <div className="p-field">
            <label htmlFor="ab_event_tid" className="block text-sm font-medium text-gray-700 mb-1 flex items-center">
              <i className="pi pi-chart-line mr-1 text-indigo-500"></i>
              AB Event TID
            </label>
            <InputText
              id="ab_event_tid"
              name="ab_event_tid"
              value={formData.ab_event_tid}
              onChange={handleChange}
              placeholder="Enter AB event TID"
              className="w-full"
            />
          </div>{" "}
          <div className="p-field">
            <label
              htmlFor="ab_date_metric_tid"
              className="block text-sm font-medium text-gray-700 mb-1 flex items-center"
            >
              <i className="pi pi-calendar mr-1 text-indigo-500"></i>
              AB Date Metric TID
            </label>
            <InputText
              id="ab_date_metric_tid"
              name="ab_date_metric_tid"
              value={formData.ab_date_metric_tid}
              onChange={handleChange}
              placeholder="Enter AB date metric TID"
              className="w-full"
            />
          </div>{" "}
          <div className="p-field">
            <label
              htmlFor="ab_cohort_metric_tid"
              className="block text-sm font-medium text-gray-700 mb-1 flex items-center"
            >
              <i className="pi pi-users mr-1 text-indigo-500"></i>
              AB Cohort Metric TID
            </label>
            <InputText
              id="ab_cohort_metric_tid"
              name="ab_cohort_metric_tid"
              value={formData.ab_cohort_metric_tid}
              onChange={handleChange}
              placeholder="Enter AB cohort metric TID"
              className="w-full"
            />
          </div>
        </div>
      </div>
    </div>
  );
  return (
    <>
      <Toast ref={toast} position="top-right" className="z-[9999]" />
      <Dialog
        header="Update Project"
        visible={visible}
        onHide={onClose}
        style={{ width: "90vw", maxWidth: "800px" }}
        maximizable
        modal
        contentStyle={{ height: "auto", minHeight: "400px", maxHeight: "80vh" }}
        footer={
          <div className="flex justify-end items-center space-x-2">
            <Button label="Cancel" icon="pi pi-times" onClick={onClose} outlined disabled={loading} />
            <Button
              label={loading ? "Updating..." : "Update Project"}
              icon={loading ? "pi pi-spin pi-spinner" : "pi pi-save"}
              onClick={handleSubmit}
              disabled={loading}
              severity="success"
            />
          </div>
        }
      >
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
            <p className="text-red-600 text-sm">{error}</p>
          </div>
        )}

        <div className="h-full overflow-y-auto">{renderFormContent()}</div>
      </Dialog>
    </>
  );
};

ProjectUpdateForm.propTypes = {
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
    excluded_events: PropTypes.array,
  }).isRequired,
  onClose: PropTypes.func.isRequired,
  onSuccess: PropTypes.func.isRequired,
  visible: PropTypes.bool,
};

export default ProjectUpdateForm;
