import React, { useState, useEffect } from "react";
import PropTypes from "prop-types";
import PlatformBadge from "./PlatformBadge";
import { projectListApi } from "../Shared/api";
import PlatformCreate from './PlatformCreate';
import ConfirmDialog from '../../Common/ConfirmDialog';
import JsonInput from '../../Common/JsonInput';

const PlatformDetail = ({
  platforms,
  showTable = true,
  className = "",
  onEdit,
  onDelete,
  onAdd,
  editable = false,
  onUpdate,
  projectId,
}) => {
  const [editingPlatform, setEditingPlatform] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [platformToDelete, setPlatformToDelete] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);

  // Clear success message after 3 seconds
  useEffect(() => {
    if (successMessage) {
      const timer = setTimeout(() => {
        setSuccessMessage(null);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [successMessage]);

  const handleEdit = async (platform) => {
    if (editingPlatform?.id === platform.id) {
      // If already editing this platform, save changes
      setIsSubmitting(true);
      setError(null);
      try {
        // Create a clean payload without nested objects
        const payload = {
          project: projectId,
          platform: editingPlatform.platform,
          app_name: editingPlatform.app_name,
          app_id: editingPlatform.app_id,
          app_bundle_id: editingPlatform.app_bundle_id,
          app_bundle_id_v2: editingPlatform.app_bundle_id_v2,
          firebase_app_id: editingPlatform.firebase_app_id,
          app_network_ids: editingPlatform.app_network_ids, // Ensure it's not converted to string if it's already an array/object
        };

        // Attempt to parse app_network_ids if it's a string
        if (typeof payload.app_network_ids === 'string') {
          try {
            payload.app_network_ids = JSON.parse(payload.app_network_ids);
          } catch (e) {
            console.error("Failed to parse app_network_ids JSON:", e);
            setError("Invalid JSON format for App Network IDs.");
            setIsSubmitting(false);
            return;
          }
        }

        // Ensure app_network_ids is an object, even if empty
        if (!payload.app_network_ids) {
            payload.app_network_ids = {};
        }

        const data = await projectListApi.platforms.update(platform.id, payload);
        if (data) {
          await onUpdate(editingPlatform);
          setEditingPlatform(null);
          setSuccessMessage(`Platform "${editingPlatform.app_name}" has been successfully updated.`);
        }
      } catch (error) {
        setError(error.message || "Failed to update platform");
      } finally {
        setIsSubmitting(false);
      }
    } else {
      // Start editing this platform - only store the necessary fields
      setEditingPlatform({
        id: platform.id,
        platform: platform.platform,
        app_name: platform.app_name,
        app_id: platform.app_id,
        app_bundle_id: platform.app_bundle_id,
        app_bundle_id_v2: platform.app_bundle_id_v2,
        firebase_app_id: platform.firebase_app_id,
        app_network_ids: platform.app_network_ids || {}, // Initialize as empty object if null
      });
      setError(null);
    }
  };

  const handleFieldChange = (field, value) => {
    setEditingPlatform((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const renderEditableField = (platform, field, value) => {
    const isEditing = editingPlatform?.id === platform.id;

    if (field === "app_network_ids") {
      if (isEditing) {
        return (
          <JsonInput
            value={editingPlatform[field] || {}}
            onChange={(newValue) => handleFieldChange(field, newValue)}
            placeholder="Enter network IDs (JSON)"
            rows={3}
          />
        );
      }
      return (
        <pre className="whitespace-pre-wrap break-all text-xs dark:text-gray-300">
          {JSON.stringify(value, null, 2) === "{}" ? "-" : JSON.stringify(value, null, 2)}
        </pre>
      );
    }

    if (isEditing) {
      return (
        <input
          type="text"
          value={editingPlatform[field] || ""}
          onChange={(e) => handleFieldChange(field, e.target.value)}
          className="w-full px-2 py-1 text-sm border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white dark:placeholder-gray-400"
          placeholder={`Enter ${field.replace(/_/g, " ")}`}
        />
      );
    }

    return <span className="dark:text-gray-300">{value || "-"}</span>;
  };

  const handleAddClick = () => {
    setShowCreateForm(true);
    onAdd?.();
  };

  const handleCreateSuccess = async (platformName) => {
    setShowCreateForm(false);
    setSuccessMessage(`Platform "${platformName}" has been successfully created.`);
    
    // Ensure we have the necessary data before calling onUpdate
    if (onUpdate) {
      try {
        // Pass null or undefined to onUpdate to indicate a refresh is needed
        await onUpdate();
      } catch (error) {
        console.error("Error refreshing platform list:", error);
        setError("Failed to refresh platform list. Please try refreshing the page.");
      }
    }
  };

  const handleCloseCreate = () => {
    setShowCreateForm(false);
  };

  const handleDeleteClick = (platform) => {
    setPlatformToDelete(platform);
  };

  const confirmDelete = async () => {
    if (platformToDelete) {
      setIsSubmitting(true);
      setError(null);
      try {
        // Ensure we have a valid platform ID
        if (!platformToDelete.id) {
          throw new Error("Invalid platform: missing platform ID");
        }

        await projectListApi.platforms.delete(platformToDelete.id);
        setSuccessMessage(`Platform "${platformToDelete.app_name}" has been successfully deleted.`);
        
        // Call onUpdate to refresh the list after deletion
        if (onUpdate) {
          await onUpdate();
        }
        
        setPlatformToDelete(null);
      } catch (error) {
        setError(error.message || "Failed to delete platform.");
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  const cancelDelete = () => {
    setPlatformToDelete(null);
  };

  // If there are no platforms or all platforms are null, show a message
  if (!platforms || platforms.length === 0 || platforms.every((p) => p.platform === null)) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
        <div className="px-4 py-3 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <svg
              className="h-5 w-5 text-gray-400 dark:text-gray-500"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              No platforms configured. {editable && onAdd && "Add your first platform to get started."}
            </p>
          </div>
          {editable && projectId && (
            <button
              onClick={handleAddClick}
              className="inline-flex items-center px-2 py-1.5 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors duration-200"
            >
              <svg className="h-4 w-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
              </svg>
              Add Platform
            </button>
          )}
        </div>
        {showCreateForm && projectId && (
          <div className="mt-4 p-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Add New Platform</h3>
            <PlatformCreate
              projectId={projectId}
              onClose={handleCloseCreate}
              onSuccess={handleCreateSuccess}
            />
          </div>
        )}
      </div>
    );
  }

  if (!showTable) {
    return (
      <div className="flex flex-wrap gap-2">
        {platforms.map(
          (platform) =>
            platform.platform && <PlatformBadge key={platform.id} platform={platform.platform} size="small" />
        )}
      </div>
    );
  }

  return (
    <div className={`space-y-4 ${className}`}>
      {editable && projectId && (
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center space-x-2">
            {successMessage && (
              <div className="flex items-center px-3 py-1 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-md">
                <svg className="w-4 h-4 text-green-500 dark:text-green-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                </svg>
                <span className="text-sm text-green-700 dark:text-green-300">{successMessage}</span>
              </div>
            )}
          </div>
          <button
            onClick={handleAddClick}
            className="inline-flex items-center px-2 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors duration-200"
          >
            <svg className="h-5 w-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
            </svg>
            Add Platform
          </button>
        </div>
      )}
      {showCreateForm && projectId && (
        <div className="mt-4 p-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Add New Platform</h3>
          <PlatformCreate
            projectId={projectId}
            onClose={handleCloseCreate}
            onSuccess={handleCreateSuccess}
          />
        </div>
      )}
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
          <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-300">
            <tr>
              <th className="px-4 py-3">Platform</th>
              <th className="px-4 py-3">App Full Name</th>
              <th className="px-4 py-3">App ID</th>
              <th className="px-4 py-3">Bundle ID</th>
              <th className="px-4 py-3">Bundle ID V2</th>
              <th className="px-4 py-3">Firebase App ID</th>
              {editable && <th className="px-4 py-3 text-right">Actions</th>}
            </tr>
          </thead>
          <tbody>
            {platforms.map(
              (platform) =>
                platform.platform && (
                  <tr
                    key={platform.id}
                    className="bg-white dark:bg-gray-800 border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700"
                  >
                    <td className="px-4 py-3">
                      <PlatformBadge platform={platform.platform} size="small" />
                    </td>
                    <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">
                      {renderEditableField(platform, "app_full_name", platform.app_full_name)}
                    </td>
                    <td className="px-4 py-3 text-gray-600 dark:text-gray-300">
                      {renderEditableField(platform, "app_id", platform.app_id)}
                    </td>
                    <td className="px-4 py-3 text-gray-600 dark:text-gray-300">
                      {renderEditableField(platform, "app_bundle_id", platform.app_bundle_id)}
                    </td>
                    <td className="px-4 py-3 text-gray-600 dark:text-gray-300">
                      {renderEditableField(platform, "app_bundle_id_v2", platform.app_bundle_id_v2)}
                    </td>
                    <td className="px-4 py-3 text-gray-600 dark:text-gray-300">
                      {renderEditableField(platform, "firebase_app_id", platform.firebase_app_id)}
                    </td>
                    {editable && (
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end space-x-2">
                          <button
                            onClick={() => handleEdit(platform)}
                            className={`text-indigo-600 hover:text-indigo-900 dark:text-indigo-400 dark:hover:text-indigo-300 ${
                              isSubmitting && editingPlatform?.id === platform.id ? "opacity-50" : ""
                            }`}
                            title="Edit Platform"
                            disabled={isSubmitting && editingPlatform?.id === platform.id}
                          >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2"
                                d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                              />
                            </svg>
                          </button>
                          {isSubmitting && editingPlatform?.id === platform.id && (
                            <svg className="animate-spin h-5 w-5 text-indigo-500" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                            </svg>
                          )}
                          {onDelete && (
                            <button
                              onClick={() => handleDeleteClick(platform)}
                              className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300 transition-colors duration-200"
                              title="Delete Platform"
                              disabled={isSubmitting}
                            >
                              {isSubmitting && platformToDelete?.id === platform.id ? (
                                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                </svg>
                              ) : (
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="2"
                                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                                  />
                                </svg>
                              )}
                            </button>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                )
            )}
          </tbody>
        </table>
      </div>
      {error && (
        <div className="mt-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-md">
          <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
        </div>
      )}

      <ConfirmDialog
        visible={!!platformToDelete}
        onHide={cancelDelete}
        onConfirm={confirmDelete}
        title="Delete Platform"
        message={platformToDelete ? `Are you sure you want to delete the platform "${platformToDelete.app_name}"? This action cannot be undone.` : ""}
        confirmLabel="Delete"
        cancelLabel="Cancel"
        type="danger"
        loading={isSubmitting}
      />
    </div>
  );
};

PlatformDetail.propTypes = {
  platforms: PropTypes.array,
  showTable: PropTypes.bool,
  className: PropTypes.string,
  onEdit: PropTypes.func,
  onDelete: PropTypes.func,
  onAdd: PropTypes.func,
  editable: PropTypes.bool,
  onUpdate: PropTypes.func,
  projectId: PropTypes.number,
};

export default PlatformDetail;
