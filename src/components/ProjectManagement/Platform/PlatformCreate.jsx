import React, { useState } from "react";
import PropTypes from "prop-types";
import Form from "../../Common/Form";
import FormField from "../../Common/FormField";
import { projectListApi } from "../Shared/api";

const PlatformCreate = ({ projectId, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    project: projectId,
    platform: "ANDROID",
    app_name: "",
    app_id: "",
    app_bundle_id: "",
    app_bundle_id_v2: "",
    firebase_app_id: "",
    app_network_ids: [],
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    let name;
    let value;

    // Check if it's a synthetic event (e.g., from input text) or a custom object { name, value } (e.g., from PrimeReact Dropdown)
    if (e && e.target) {
      name = e.target.name;
      value = e.target.value;
    } else if (e && e.name !== undefined && e.value !== undefined) {
      name = e.name;
      value = e.value;
    } else {
      console.warn("Unexpected event format in handleChange:", e);
      return;
    }

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: null,
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.app_name?.trim()) {
      newErrors.app_name = "App name is required";
    }
    if (!formData.app_id?.trim()) {
      newErrors.app_id = "App ID is required";
    }
    if (!formData.app_bundle_id?.trim()) {
      newErrors.app_bundle_id = "Bundle ID is required";
    }
    if (!formData.app_bundle_id_v2?.trim()) {
      newErrors.app_bundle_id_v2 = "Bundle ID V2 is required";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      // Ensure project ID is a number
      const submitData = {
        ...formData,
        project: Number(projectId),
        app_network_ids: formData.app_network_ids || {},
      };

      console.log("Submitting new platform data:", submitData);

      const response = await projectListApi.platforms.create(submitData);
      
      if (response && response.id) {
        // Pass the created platform data to onSuccess
        onSuccess?.(response.app_name);
        onClose();
      } else {
        throw new Error("Invalid response from server");
      }
    } catch (error) {
      console.error("Error creating platform:", error);
      // The error object thrown by projectListApi.platforms.create already contains the message
      setErrors({ submit: error.message || "Failed to create platform" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Form
      onSubmit={handleSubmit}
      isSubmitting={loading}
      error={errors.submit}
      isModal={false}
      showSubmit={false}
      onClose={onClose}
      showCancel={false}
      showCloseButton={false}
      title=""
      className="p-0"
      footer={
        <div className="flex justify-end space-x-2">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center px-3 py-1.5 text-sm font-medium rounded-md shadow-sm text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors duration-200"
          >
            <svg
              className="h-4 w-4 mr-1.5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
            </svg>
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center px-3 py-1.5 text-sm font-medium rounded-md text-white bg-indigo-600 shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
          >
            {loading ? (
              <span className="flex items-center">
                <svg className="animate-spin -ml-1 mr-1.5 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  />
                </svg>
                Creating...
              </span>
            ) : (
              <span className="flex items-center">
                <svg
                  className="w-4 h-4 mr-1.5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"></path>
                </svg>
                Create Platform
              </span>
            )}
          </button>
        </div>
      }
    >
      <div className="grid grid-cols-1 md:grid-cols-4 gap-2">
        <FormField
          label="Platform"
          name="platform"
          value={formData.platform || "ANDROID"}
          onChange={handleChange}
          error={errors.platform}
          required
          type="dropdown"
          options={[
            { value: "ANDROID", label: "Android" },
            { value: "IOS", label: "iOS" },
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
          required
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
        <FormField
          label="App Network IDs"
          name="app_network_ids"
          value={formData.app_network_ids}
          onChange={handleChange}
          error={errors.app_network_ids}
          placeholder="JSON object (e.g., {'network1': 'id1'})"
          type="textarea"
          rows={3}
          description="Optional. Enter as JSON object."
        />
      </div>
    </Form>
  );
};

PlatformCreate.propTypes = {
  projectId: PropTypes.number.isRequired,
  onClose: PropTypes.func.isRequired,
  onSuccess: PropTypes.func,
};

export default PlatformCreate;
