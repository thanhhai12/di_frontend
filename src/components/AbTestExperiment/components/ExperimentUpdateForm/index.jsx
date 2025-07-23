import { useState, useEffect, useRef } from "react";
import PropTypes from "prop-types";
import { Dialog } from "primereact/dialog";
import { Button } from "primereact/button";
import { InputText } from "primereact/inputtext";
import { InputTextarea } from "primereact/inputtextarea";
import { Dropdown } from "primereact/dropdown";
import { Calendar } from "primereact/calendar";
import { Toast } from "primereact/toast";
import { ProgressSpinner } from "primereact/progressspinner";
import { getExperimentByName, updateExperiment, getExperimentById } from "../../api/experimentApi";
import { STATUS_OPTIONS, TYPE_OPTIONS, EXPERIMENT_STATUS, getStatusIcon, getTypeIcon } from "../../constants";

const ExperimentUpdateForm = ({ experimentId, onClose, onSuccess, visible = false }) => {
  const toast = useRef(null);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [error, setError] = useState(null);

  const [formData, setFormData] = useState({
    id: null, // Add ID field for updates
    name: "",
    description: "",
    status: "",
    type: "",
    start_date: null,
    end_date: null,
    variants_count: 2,
  });

  const [errors, setErrors] = useState({});

  // Load experiment data when dialog opens
  useEffect(() => {
    if (visible && experimentId) {
      loadExperimentData();
    }
  }, [visible, experimentId]);

  const loadExperimentData = async () => {
    try {
      setInitialLoading(true);
      setError(null);

      if (!experimentId) {
        throw new Error("No experiment ID provided");
      }

      let experiment;

      // If experimentId is a number, use direct ID lookup
      // If it's a string, it's likely the experiment name, so search by name
      const isNumericId = !isNaN(experimentId) && !isNaN(parseFloat(experimentId));
      
      if (isNumericId) {
        // Get experiment directly by ID
        try {
          experiment = await getExperimentById(experimentId);
        } catch (error) {
          throw new Error(`Failed to load experiment with ID ${experimentId}: ${error.message}`);
        }
      } else {
        // Fetch experiment by name
        try {
          experiment = await getExperimentByName(experimentId);
        } catch (error) {
          throw new Error(`Experiment not found: "${experimentId}"`);
        }
      }

      const formDataToSet = {
        id: experiment.id || experiment.experiment_id || null, // Store ID if available
        name: experiment.name || "",
        description: experiment.description || "",
        status: experiment.status || "draft",
        type: experiment.type || "",
        start_date: experiment.start_date ? new Date(experiment.start_date) : null,
        end_date: experiment.end_date ? new Date(experiment.end_date) : null,
        variants_count: experiment.variants_count || 2,
      };

      setFormData(formDataToSet);
    } catch (error) {
      console.error("Error loading experiment:", error);
      console.error("Experiment ID used:", experimentId);
      setError(error.message);
      toast.current?.show({
        severity: "error",
        summary: "Error",
        detail: `Failed to load experiment: ${error.message}`,
        life: 5000,
      });
    } finally {
      setInitialLoading(false);
    }
  };

  const validateForm = () => {
    const newErrors = {};

    // Name is read-only, no validation needed

    if (!formData.status) {
      newErrors.status = "Status is required";
    }

    if (!formData.type) {
      newErrors.type = "Type is required";
    }

    // Variants count is read-only, no validation needed

    if (formData.start_date && formData.end_date && formData.start_date >= formData.end_date) {
      newErrors.end_date = "End date must be after start date";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      setLoading(true);
      setError(null);

      // Prepare the data for API - exclude read-only fields
      const updateData = {
        // name: not included - read-only from BigQuery
        description: formData.description?.trim() || "",
        status: formData.status,
        type: formData.type,
        start_date: formData.start_date ? formData.start_date.toISOString().split("T")[0] : null,
        end_date: formData.end_date ? formData.end_date.toISOString().split("T")[0] : null,
        // variants_count: not included - read-only from BigQuery
      };

      // Update experiment using ID directly (simpler approach)
      try {
        if (!formData.id) {
          throw new Error('No experiment ID available for update');
        }
        
        const updateResult = await updateExperiment(formData.id, updateData);
      } catch (error) {
        // Check if it's a validation error and provide more specific message
        if (error.message.includes('validation') || error.message.includes('field')) {
          throw new Error(`Validation error: ${error.message}`);
        } else if (error.message.includes('not found') || error.message.includes('404')) {
          throw new Error(`Experiment not found (ID: ${formData.id})`);
        } else if (error.message.includes('permission') || error.message.includes('403')) {
          throw new Error('You do not have permission to update this experiment');
        } else {
          throw new Error(`Update failed: ${error.message}`);
        }
      }

      toast.current?.show({
        severity: "success",
        summary: "Success",
        detail: "Experiment updated successfully",
        life: 3000,
      });

      // Call success callback if provided
      if (onSuccess) {
        onSuccess();
      }

      // Close the dialog
      onClose();
    } catch (error) {
      console.error("Error updating experiment:", error);
      setError(error.message);
      toast.current?.show({
        severity: "error",
        summary: "Error",
        detail: error.message || "Failed to update experiment",
        life: 5000,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));

    // Clear error for this field when user starts typing
    if (errors[field]) {
      setErrors((prev) => ({
        ...prev,
        [field]: null,
      }));
    }
  };

  const handleCancel = () => {
    setFormData({
      id: null,
      name: "",
      description: "",
      status: "",
      type: "",
      start_date: null,
      end_date: null,
      variants_count: 2,
    });
    setErrors({});
    setError(null);
    onClose();
  };

  const header = (
    <div className="flex items-center gap-3 px-2 py-1">
      <div className="flex items-center justify-center h-8 w-8 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg">
        <i className="pi pi-pencil text-white text-lg"></i>
      </div>
      <div>
        <h2 className="text-xl font-semibold text-gray-900 m-0">Update Experiment</h2>
      </div>
    </div>
  );

  return (
    <>
      <Toast ref={toast} />
      <Dialog
        header={header}
        visible={visible}
        onHide={handleCancel}
        style={{ width: "600px" }}
        className="experiment-update-dialog"
        modal
        closable={!loading}
        draggable={false}
        resizable={false}
      >
        {initialLoading ? (
          <div className="flex flex-col items-center justify-center py-8">
            <ProgressSpinner size="50" strokeWidth="4" />
            <p className="mt-4 text-gray-600">Loading experiment data...</p>
          </div>
        ) : error ? (
          <div className="text-center py-8">
            <div className="flex items-center justify-center w-16 h-16 bg-red-100 rounded-full mx-auto mb-4">
              <i className="pi pi-times text-red-600 text-2xl"></i>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Failed to Load</h3>
            <p className="text-gray-600 mb-4">{error}</p>
            <Button label="Try Again" icon="pi pi-refresh" onClick={loadExperimentData} className="p-button-outlined" />
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Name Field - Read Only */}
            <div className="space-y-2">
              <label htmlFor="name" className="block text-sm font-semibold text-gray-700">
                Experiment Name <span className="text-gray-500">(from BigQuery)</span>
              </label>
              <InputText
                id="name"
                value={formData.name}
                placeholder="Experiment name from BigQuery"
                className="w-full bg-gray-50"
                disabled={true}
                readonly={true}
              />
              <small className="text-gray-500 text-xs">
                <i className="pi pi-info-circle mr-1"></i>
                This field is automatically synced from BigQuery and cannot be modified
              </small>
            </div>

            {/* Status and Type Row */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label htmlFor="status" className="block text-sm font-semibold text-gray-700">
                  Status *
                </label>
                <Dropdown
                  id="status"
                  value={formData.status}
                  options={STATUS_OPTIONS}
                  onChange={(e) => handleInputChange("status", e.value)}
                  placeholder="Select status"
                  className={`w-full ${errors.status ? "p-invalid" : ""}`}
                  disabled={loading}
                  itemTemplate={(option) => (
                    <div className="flex items-center gap-2 p-2">
                      <i className={`pi ${getStatusIcon(option.value)} text-sm`}></i>
                      <span>{option.label}</span>
                    </div>
                  )}
                  valueTemplate={(option) =>
                    option ? (
                      <div className="flex items-center gap-2">
                        <i className={`pi ${getStatusIcon(option.value)} text-sm`}></i>
                        <span>{option.label}</span>
                      </div>
                    ) : (
                      <span>Select status</span>
                    )
                  }
                />
                {errors.status && (
                  <small className="text-red-600 flex items-center gap-1">
                    <i className="pi pi-exclamation-triangle text-xs"></i>
                    {errors.status}
                  </small>
                )}
              </div>

              <div className="space-y-2">
                <label htmlFor="type" className="block text-sm font-semibold text-gray-700">
                  Type *
                </label>
                <Dropdown
                  id="type"
                  value={formData.type}
                  options={TYPE_OPTIONS}
                  onChange={(e) => handleInputChange("type", e.value)}
                  placeholder="Select type"
                  className={`w-full ${errors.type ? "p-invalid" : ""}`}
                  disabled={loading}
                  itemTemplate={(option) => (
                    <div className="flex items-center gap-2 p-2">
                      <i className={`pi ${getTypeIcon(option.value)} text-sm`}></i>
                      <span>{option.label}</span>
                    </div>
                  )}
                  valueTemplate={(option) =>
                    option ? (
                      <div className="flex items-center gap-2">
                        <i className={`pi ${getTypeIcon(option.value)} text-sm`}></i>
                        <span>{option.label}</span>
                      </div>
                    ) : (
                      <span>Select type</span>
                    )
                  }
                />
                {errors.type && (
                  <small className="text-red-600 flex items-center gap-1">
                    <i className="pi pi-exclamation-triangle text-xs"></i>
                    {errors.type}
                  </small>
                )}
              </div>
            </div>

            {/* Dates Row */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label htmlFor="startDate" className="block text-sm font-semibold text-gray-700">
                  Start Date
                </label>
                <Calendar
                  id="startDate"
                  value={formData.start_date}
                  onChange={(e) => handleInputChange("start_date", e.value)}
                  placeholder="Select start date"
                  className="w-full"
                  showIcon
                  disabled={loading}
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="endDate" className="block text-sm font-semibold text-gray-700">
                  End Date
                </label>
                <Calendar
                  id="endDate"
                  value={formData.end_date}
                  onChange={(e) => handleInputChange("end_date", e.value)}
                  placeholder="Select end date (optional)"
                  className={`w-full ${errors.end_date ? "p-invalid" : ""}`}
                  showIcon
                  disabled={loading}
                />
                {errors.end_date && (
                  <small className="text-red-600 flex items-center gap-1">
                    <i className="pi pi-exclamation-triangle text-xs"></i>
                    {errors.end_date}
                  </small>
                )}
              </div>
            </div>

            {/* Description Field - Moved to bottom */}
            <div className="space-y-2">
              <label htmlFor="description" className="block text-sm font-semibold text-gray-700">
                Description
              </label>
              <InputTextarea
                id="description"
                value={formData.description}
                onChange={(e) => handleInputChange("description", e.target.value)}
                placeholder="Enter experiment description (optional)"
                className="w-full"
                rows={3}
                disabled={loading}
              />
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
              <Button
                type="button"
                label="Cancel"
                icon="pi pi-times"
                onClick={handleCancel}
                className="p-button-outlined"
                disabled={loading}
              />
              <Button
                type="submit"
                label={loading ? "Updating..." : "Update Experiment"}
                icon={loading ? "pi pi-spin pi-spinner" : "pi pi-check"}
                className="p-button-primary"
                disabled={loading}
              />
            </div>
          </form>
        )}
      </Dialog>
    </>
  );
};

ExperimentUpdateForm.propTypes = {
  experimentId: PropTypes.string.isRequired,
  onClose: PropTypes.func.isRequired,
  onSuccess: PropTypes.func,
  visible: PropTypes.bool,
};

export default ExperimentUpdateForm;
