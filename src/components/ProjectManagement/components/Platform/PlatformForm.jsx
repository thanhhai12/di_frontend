/**
 * PlatformForm Component
 * Unified form component for creating and updating platforms
 */

import React, { useState, useEffect } from "react";
import PropTypes from "prop-types";
import { Dropdown } from "primereact/dropdown";
import { InputText } from "primereact/inputtext";
import { Button } from "primereact/button";
import { Message } from "primereact/message";
import { Divider } from "primereact/divider";
import JsonBlock from "@/components/Common/CodeBlocks/JsonBlock";
import { PLATFORM_OPTIONS, DEFAULT_PLATFORM_DATA, FORM_MODES } from "@/components/ProjectManagement/constants";
import { validatePlatformForm, createFormDataFromPlatform } from "@/components/ProjectManagement/utils";
import { usePlatform } from "@/components/ProjectManagement/hooks";

const PlatformForm = ({ mode = FORM_MODES.CREATE, platform = null, projectId, onClose, onSuccess, className = "" }) => {
  const isEditMode = mode === FORM_MODES.EDIT;
  const { loading, error, success, createPlatform, updatePlatform, clearMessages } = usePlatform();

  const [formData, setFormData] = useState(() => {
    if (isEditMode && platform) {
      return createFormDataFromPlatform(platform);
    }
    return {
      ...DEFAULT_PLATFORM_DATA,
      project: projectId,
    };
  });

  const [validationErrors, setValidationErrors] = useState({});

  // Update form data when platform prop changes (for edit mode)
  useEffect(() => {
    if (isEditMode && platform) {
      setFormData(createFormDataFromPlatform(platform));
      setValidationErrors({});
    }
  }, [isEditMode, platform]);

  // Clear validation errors when form data changes
  useEffect(() => {
    if (Object.keys(validationErrors).length > 0) {
      const newErrors = { ...validationErrors };
      Object.keys(formData).forEach((key) => {
        if (formData[key] && newErrors[key]) {
          delete newErrors[key];
        }
      });
      setValidationErrors(newErrors);
    }
  }, [formData, validationErrors]);

  const handleChange = (e) => {
    let name, value;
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
  };

  // Special handler for JSON input
  const handleJsonChange = (value) => {
    setFormData((prev) => ({
      ...prev,
      app_network_ids: value,
    }));
  };

  const handleSubmit = async (e) => {
    e?.preventDefault();
    const errors = validatePlatformForm(formData);
    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      return;
    }
    try {
      let result;
      if (isEditMode) {
        result = await updatePlatform(platform.id, formData);
      } else {
        result = await createPlatform(formData, projectId);
      }
      if (onSuccess) {
        onSuccess(result, formData.app_name);
      }
      setTimeout(() => {
        onClose?.();
      }, 1000);
    } catch (err) {
      console.error("Form submission error:", err);
    }
  };

  const handleCancel = () => {
    clearMessages();
    onClose?.();
  };

  const submitButtonText = isEditMode
    ? loading
      ? "Saving..."
      : "Save Platform"
    : loading
    ? "Creating..."
    : "Save Platform";

  return (
    <form onSubmit={handleSubmit} className={`w-full max-w-5xl mx-auto px-0 md:px-4 ${className}`}>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Platform Dropdown */}
        <div className="flex flex-col gap-1">
          <label htmlFor="platform" className="font-medium text-gray-700 dark:text-gray-200 mb-1">
            Platform <span className="text-red-500">*</span>
          </label>
          <Dropdown
            id="platform"
            name="platform"
            value={formData.platform}
            options={PLATFORM_OPTIONS}
            onChange={(e) => handleChange({ name: "platform", value: e.value })}
            placeholder="Select platform"
            className={`w-full ${validationErrors.platform ? "p-invalid" : ""}`}
            required
            aria-describedby={validationErrors.platform ? "platform-error" : undefined}
          />
          {validationErrors.platform && (
            <span id="platform-error" className="text-xs text-red-500 mt-1">
              {validationErrors.platform}
            </span>
          )}
        </div>
        {/* App Name */}
        <div className="flex flex-col gap-1">
          <label htmlFor="app_name" className="font-medium text-gray-700 dark:text-gray-200 mb-1">
            App Name <span className="text-red-500">*</span>
          </label>
          <InputText
            id="app_name"
            name="app_name"
            value={formData.app_name}
            onChange={handleChange}
            className={`w-full ${validationErrors.app_name ? "p-invalid" : ""}`}
            placeholder="Enter app name"
            required
            aria-describedby={validationErrors.app_name ? "app_name-error" : undefined}
          />
          {validationErrors.app_name && (
            <span id="app_name-error" className="text-xs text-red-500 mt-1">
              {validationErrors.app_name}
            </span>
          )}
        </div>
        {/* App ID */}
        <div className="flex flex-col gap-1">
          <label htmlFor="app_id" className="font-medium text-gray-700 dark:text-gray-200 mb-1">
            App ID <span className="text-red-500">*</span>
          </label>
          <InputText
            id="app_id"
            name="app_id"
            value={formData.app_id}
            onChange={handleChange}
            className={`w-full ${validationErrors.app_id ? "p-invalid" : ""}`}
            placeholder="Enter app ID"
            required
            aria-describedby={validationErrors.app_id ? "app_id-error" : undefined}
          />
          {validationErrors.app_id && (
            <span id="app_id-error" className="text-xs text-red-500 mt-1">
              {validationErrors.app_id}
            </span>
          )}
        </div>
        {/* Bundle ID */}
        <div className="flex flex-col gap-1">
          <label htmlFor="app_bundle_id" className="font-medium text-gray-700 dark:text-gray-200 mb-1">
            Bundle ID <span className="text-red-500">*</span>
          </label>
          <InputText
            id="app_bundle_id"
            name="app_bundle_id"
            value={formData.app_bundle_id}
            onChange={handleChange}
            className={`w-full ${validationErrors.app_bundle_id ? "p-invalid" : ""}`}
            placeholder="com.example.app"
            required
            aria-describedby={validationErrors.app_bundle_id ? "app_bundle_id-error" : undefined}
          />
          {validationErrors.app_bundle_id && (
            <span id="app_bundle_id-error" className="text-xs text-red-500 mt-1">
              {validationErrors.app_bundle_id}
            </span>
          )}
        </div>
        {/* Bundle ID V2 */}
        <div className="flex flex-col gap-1">
          <label htmlFor="app_bundle_id_v2" className="font-medium text-gray-700 dark:text-gray-200 mb-1">
            Bundle ID V2
          </label>
          <InputText
            id="app_bundle_id_v2"
            name="app_bundle_id_v2"
            value={formData.app_bundle_id_v2}
            onChange={handleChange}
            className={`w-full ${validationErrors.app_bundle_id_v2 ? "p-invalid" : ""}`}
            placeholder="Enter bundle ID V2"
            aria-describedby={validationErrors.app_bundle_id_v2 ? "app_bundle_id_v2-error" : undefined}
          />
          {validationErrors.app_bundle_id_v2 && (
            <span id="app_bundle_id_v2-error" className="text-xs text-red-500 mt-1">
              {validationErrors.app_bundle_id_v2}
            </span>
          )}
        </div>
        {/* Firebase App ID */}
        <div className="flex flex-col gap-1">
          <label htmlFor="firebase_app_id" className="font-medium text-gray-700 dark:text-gray-200 mb-1">
            Firebase App ID
          </label>
          <InputText
            id="firebase_app_id"
            name="firebase_app_id"
            value={formData.firebase_app_id}
            onChange={handleChange}
            className={`w-full ${validationErrors.firebase_app_id ? "p-invalid" : ""}`}
            placeholder="Enter Firebase app ID"
            aria-describedby={validationErrors.firebase_app_id ? "firebase_app_id-error" : undefined}
          />
          {validationErrors.firebase_app_id && (
            <span id="firebase_app_id-error" className="text-xs text-red-500 mt-1">
              {validationErrors.firebase_app_id}
            </span>
          )}
        </div>
      </div>
      {/* App Network IDs (JSON) */}
      <div className="mt-6">
        <label htmlFor="app_network_ids" className="font-medium text-gray-700 dark:text-gray-200 mb-1 block">
          App Network IDs (JSON)
        </label>
        <JsonBlock
          id="app_network_ids"
          name="app_network_ids"
          value={
            typeof formData.app_network_ids === "string"
              ? formData.app_network_ids
              : JSON.stringify(formData.app_network_ids || {}, null, 2)
          }
          onChange={handleJsonChange}
          placeholder='{"network1": "id1", "network2": "id2"}'
          rows={4}
          error={validationErrors.app_network_ids}
          className={`w-full font-mono ${validationErrors.app_network_ids ? "p-invalid" : ""}`}
        />
        {validationErrors.app_network_ids && (
          <span className="text-xs text-red-500 mt-1">{validationErrors.app_network_ids}</span>
        )}
      </div>
      <Divider className="!my-6" />
      {Object.values(validationErrors).length > 0 && (
        <Message severity="error" text={Object.values(validationErrors).join(" | ")} className="w-full mb-2" />
      )}
      {error && <Message severity="error" text={error} className="w-full mb-2" />}
      {success && <Message severity="success" text={success} className="w-full mb-2" />}
      <div className="flex justify-end gap-3 mt-8">
        <Button
          type="button"
          label="Cancel"
          icon="pi pi-times"
          className="p-button-outlined p-button-secondary"
          onClick={handleCancel}
          disabled={loading}
        />
        <Button
          type="submit"
          label={submitButtonText}
          icon="pi pi-check"
          className="p-button-primary"
          loading={loading}
          disabled={loading}
        />
      </div>
    </form>
  );
};

PlatformForm.propTypes = {
  mode: PropTypes.oneOf(Object.values(FORM_MODES)),
  platform: PropTypes.shape({
    id: PropTypes.number.isRequired,
    project: PropTypes.oneOfType([
      PropTypes.number,
      PropTypes.shape({
        id: PropTypes.number.isRequired,
      }),
    ]),
    platform: PropTypes.string.isRequired,
    app_name: PropTypes.string,
    app_id: PropTypes.string,
    app_bundle_id: PropTypes.string,
    app_bundle_id_v2: PropTypes.string,
    firebase_app_id: PropTypes.string,
    app_network_ids: PropTypes.object,
  }),
  projectId: PropTypes.number,
  onClose: PropTypes.func.isRequired,
  onSuccess: PropTypes.func,
  className: PropTypes.string,
};

export default PlatformForm;
