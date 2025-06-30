/**
 * PlatformManager Component
 * Main component that orchestrates all platform operations
 */

import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { Dialog } from 'primereact/dialog';
import PlatformForm from './PlatformForm';
import PlatformList from './PlatformList';
import AlertMessage from '../../../Common/AlertMessage';
import { FORM_MODES } from '../../constants';
import { usePlatform } from '../../hooks';

const PlatformManager = ({ 
  projectId,
  platforms: initialPlatforms = [],
  viewMode = 'table',
  showAddButton = true,
  editable = true,
  onPlatformChange,
  className = ''
}) => {
  const [platforms, setPlatforms] = useState(initialPlatforms);
  const [showForm, setShowForm] = useState(false);
  const [formMode, setFormMode] = useState(FORM_MODES.CREATE);
  const [selectedPlatform, setSelectedPlatform] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');
  
  const { loading, error, success, fetchPlatforms, clearMessages } = usePlatform();

  // Update platforms when prop changes
  useEffect(() => {
    setPlatforms(initialPlatforms);
  }, [initialPlatforms]);

  // Auto-clear success message
  useEffect(() => {
    if (successMessage) {
      const timer = setTimeout(() => setSuccessMessage(''), 3000);
      return () => clearTimeout(timer);
    }
  }, [successMessage]);

  // Show success message from hook
  useEffect(() => {
    if (success) {
      setSuccessMessage(success);
      clearMessages();
    }
  }, [success, clearMessages]);

  const refreshPlatforms = async () => {
    if (!projectId) return;

    try {
      const updatedPlatforms = await fetchPlatforms(projectId);
      setPlatforms(updatedPlatforms);
      
      // Notify parent component
      if (onPlatformChange) {
        onPlatformChange(updatedPlatforms);
      }
    } catch (err) {
      console.error('Failed to refresh platforms:', err);
    }
  };

  const handleAdd = () => {
    setFormMode(FORM_MODES.CREATE);
    setSelectedPlatform(null);
    setShowForm(true);
  };

  const handleEdit = (platform) => {
    setFormMode(FORM_MODES.EDIT);
    setSelectedPlatform(platform);
    setShowForm(true);
  };

  const handleFormClose = () => {
    setShowForm(false);
    setSelectedPlatform(null);
    clearMessages();
  };

  const handleFormSuccess = async (result, platformName) => {
    setSuccessMessage(
      formMode === FORM_MODES.CREATE 
        ? `Platform "${platformName}" created successfully`
        : `Platform "${platformName}" updated successfully`
    );
    
    // Refresh the platform list
    await refreshPlatforms();
  };

  const handleDelete = async () => {
    // Refresh after deletion
    await refreshPlatforms();
  };

  const isFormVisible = showForm && (!loading || formMode === FORM_MODES.EDIT);

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Success Message */}
      {successMessage && (
        <AlertMessage 
          type="success" 
          message={successMessage}
          onClose={() => setSuccessMessage('')}
        />
      )}

      {/* Error Message */}
      {error && (
        <AlertMessage 
          type="error" 
          message={error}
          onClose={clearMessages}
        />
      )}

      {/* Header with Add Button */}
      {showAddButton && editable && projectId && (
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">
            Platforms
          </h3>
          <button
            onClick={handleAdd}
            disabled={loading}
            className="inline-flex items-center px-3 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
          >
            <svg className="h-4 w-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
            </svg>
            Add Platform
          </button>
        </div>
      )}

      {/* Platform List */}
      <PlatformList
        platforms={platforms}
        viewMode={viewMode}
        showActions={editable}
        onEdit={editable ? handleEdit : undefined}
        onDelete={editable ? handleDelete : undefined}
        onPlatformUpdated={refreshPlatforms}
      />

      {/* Form Dialog */}
      <Dialog
        header={
          <div className="flex items-center">
            <svg className="h-6 w-6 mr-2 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              {formMode === FORM_MODES.CREATE ? 'Add New Platform' : 'Edit Platform'}
            </span>
          </div>
        }
        visible={isFormVisible}
        onHide={handleFormClose}
        modal
        className="w-full max-w-2xl"
        breakpoints={{ '960px': '75vw', '641px': '95vw' }}
        showHeader={true}
      >
        <PlatformForm
          mode={formMode}
          platform={selectedPlatform}
          projectId={projectId}
          onClose={handleFormClose}
          onSuccess={handleFormSuccess}
        />
      </Dialog>
    </div>
  );
};

PlatformManager.propTypes = {
  projectId: PropTypes.number,
  platforms: PropTypes.array,
  viewMode: PropTypes.oneOf(['table', 'cards', 'badges']),
  showAddButton: PropTypes.bool,
  editable: PropTypes.bool,
  onPlatformChange: PropTypes.func,
  className: PropTypes.string
};

export default PlatformManager;
