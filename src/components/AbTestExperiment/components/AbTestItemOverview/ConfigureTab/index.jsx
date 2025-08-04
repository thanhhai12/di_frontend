import React, { useState, useCallback, useEffect } from "react";
import { Button } from "primereact/button";
import { Dialog } from "primereact/dialog";
import { Toast } from "primereact/toast";
import { TabPanel } from "primereact/tabview";
import { useRef } from "react";

/**
 * @typedef {Object} ConfigureTabProps
 * @property {string} title - Tab title
 * @property {string} icon - Icon class name
 * @property {string} description - Tab description
 * @property {string} buttonLabel - Button label
 * @property {string} dialogTitle - Dialog title
 * @property {Function} onConfigure - Configuration handler
 * @property {React.ReactNode} formComponent - Form component to render in dialog
 * @property {Object} formProps - Props to pass to form component
 * @property {Function} onSave - Save handler
 * @property {boolean} [loading=false] - Loading state
 * @property {Function} [onClose] - Close handler
 * @property {boolean} [autoOpen=false] - Whether to auto-open dialog when component mounts
 * @property {boolean} [showTabContent=true] - Whether to show the tab content (button and description)
 * @property {boolean} [isActiveTab=false] - Whether this tab is currently active (for auto-opening on tab activation)
 * @property {string} [tabKey] - Unique key for the TabPanel
 * @property {React.ReactNode} [headerTemplate] - Custom header template for the TabPanel
 * @property {string} [headerClassName] - CSS class for the header
 * @property {boolean} [renderAsTabPanel=true] - Whether to render as TabPanel or just content
 */

/**
 * ConfigureTab component for reusable configuration tabs
 * @param {ConfigureTabProps} props - Component props
 * @returns {JSX.Element} ConfigureTab component
 */
const ConfigureTab = ({
  title,
  icon,
  description,
  buttonLabel,
  dialogTitle,
  onConfigure,
  formComponent: FormComponent,
  formProps = {},
  onSave,
  loading = false,
  onClose,
  autoOpen = false,
  showTabContent = true,
  isActiveTab = false,
  tabKey,
  headerTemplate,
  headerClassName,
  renderAsTabPanel = true,
}) => {
  const toast = useRef(null);
  const [showDialog, setShowDialog] = useState(autoOpen);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});
  const [hasBeenOpened, setHasBeenOpened] = useState(false);
  const [manualClick, setManualClick] = useState(false);
  const [dialogClosed, setDialogClosed] = useState(false);

  // Handle configure click
  const handleConfigureClick = useCallback(
    (event) => {
      // Prevent default behavior if it's a click event
      if (event && event.preventDefault) {
        event.preventDefault();
      }

      setManualClick(true);
      setShowDialog(true);
      setHasBeenOpened(true);
      setDialogClosed(false);
      setErrors({});

      // Call onConfigure if provided
      if (onConfigure) {
        onConfigure();
      }
    },
    [onConfigure]
  );

  // Auto-open dialog when component mounts if autoOpen is true
  useEffect(() => {
    if (autoOpen && !dialogClosed) {
      setShowDialog(true);
      setErrors({});
      if (onConfigure) {
        onConfigure();
      }
    }
  }, [autoOpen, onConfigure, dialogClosed]);

  // Auto-open dialog when tab becomes active (for tab-based usage)
  useEffect(() => {
    if (isActiveTab && !showDialog && !hasBeenOpened && !dialogClosed) {
      setShowDialog(true);
      setHasBeenOpened(true);
      setErrors({});
      if (onConfigure) {
        onConfigure();
      }
    } else if (!isActiveTab) {
      // Reset the flags when tab becomes inactive
      setHasBeenOpened(false);
      setManualClick(false);
      setDialogClosed(false);
    }
  }, [isActiveTab, showDialog, hasBeenOpened, onConfigure, dialogClosed]);

  // Handle save
  const handleSave = useCallback(async () => {
    if (!onSave) return;

    try {
      setSaving(true);
      setErrors({});

      await onSave();

      // Close dialog on success
      setShowDialog(false);
      setDialogClosed(true); // Mark dialog as closed after successful save

      // Show success toast
      if (toast.current) {
        toast.current.show({
          severity: "success",
          summary: "Success",
          detail: `${title} updated successfully`,
          life: 3000,
        });
      }
    } catch (error) {
      console.error(`Error saving ${title.toLowerCase()}:`, error);
      setErrors({
        general: error.message || `Failed to save ${title.toLowerCase()}. Please try again.`,
      });
    } finally {
      setSaving(false);
    }
  }, [onSave, title]);

  // Handle close dialog
  const handleCloseDialog = useCallback(() => {
    setShowDialog(false);
    setErrors({});
    setHasBeenOpened(false); // Reset so tab can be clicked again
    setManualClick(false);
    setDialogClosed(true); // Mark dialog as closed on manual close
    if (onClose) {
      onClose();
    }
  }, [onClose]);

  // Handle dialog hide (when user clicks outside or presses escape)
  const handleDialogHide = useCallback(() => {
    setShowDialog(false);
    setErrors({});
    setHasBeenOpened(false); // Reset so tab can be clicked again
    setManualClick(false);
    setDialogClosed(true); // Mark dialog as closed on auto-hide
    if (onClose) {
      onClose();
    }
  }, [onClose]);

  // Default header template if none provided
  const defaultHeaderTemplate = (
    <div className="flex items-center gap-2 cursor-pointer text-blue-800 dark:text-blue-400">
      <i className={`${icon} text-sm`}></i>
      <span className="font-medium">{buttonLabel}</span>
    </div>
  );

  // Tab content
  const tabContent = (
    <>
      <Toast ref={toast} />

      {/* Tab Content - Only show if showTabContent is true */}
      {showTabContent && (
        <div className="p-8 text-center">
          <div className="text-gray-400 mb-4">
            <i className={`${icon} text-4xl mb-4 block`}></i>
            <p className="text-lg">{description}</p>
          </div>
          <Button
            icon="pi pi-plus"
            label={buttonLabel}
            className="p-button-primary"
            onClick={handleConfigureClick}
            disabled={loading}
            aria-label={`Configure ${title.toLowerCase()}`}
          />
        </div>
      )}

      {/* Configuration Dialog */}
      <Dialog
        visible={showDialog}
        onHide={handleDialogHide}
        header={dialogTitle}
        className="w-full max-w-4xl"
        modal
        closeOnEscape={!saving}
        closable={!saving}
        dismissableMask={!saving}
        breakpoints={{ "960px": "75vw", "641px": "95vw" }}
        draggable={false}
        resizable={false}
        blockScroll={true}
        onKeyDown={(e) => {
          // Prevent closing on Enter key during save operation
          if (e.key === "Enter" && saving) {
            e.preventDefault();
          }
        }}
        footer={
          <div className="flex justify-end gap-2">
            <Button
              label="Cancel"
              icon="pi pi-times"
              className="p-button-text"
              onClick={handleCloseDialog}
              disabled={saving}
              aria-label={`Cancel ${title.toLowerCase()} configuration`}
            />
            <Button
              label="Save"
              icon="pi pi-check"
              className="p-button-primary"
              onClick={handleSave}
              loading={saving}
              disabled={saving}
              aria-label={`Save ${title.toLowerCase()} configuration`}
            />
          </div>
        }
      >
        <div className="p-4">
          {/* General Error Display */}
          {errors.general && (
            <div
              className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg"
              role="alert"
            >
              <div className="flex items-center gap-2 text-red-700 dark:text-red-300">
                <i className="pi pi-exclamation-triangle" aria-hidden="true"></i>
                <span className="text-sm font-medium">{errors.general}</span>
              </div>
            </div>
          )}

          {/* Loading Overlay */}
          {saving && (
            <div className="absolute inset-0 bg-white/80 dark:bg-gray-800/80 flex items-center justify-center z-10 rounded-lg">
              <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
                <i className="pi pi-spin pi-spinner" aria-hidden="true"></i>
                <span className="text-sm">Saving {title.toLowerCase()}...</span>
              </div>
            </div>
          )}

          {/* Form Content */}
          <div className={saving ? "pointer-events-none opacity-60" : ""}>
            {FormComponent && <FormComponent {...formProps} />}
          </div>
        </div>
      </Dialog>
    </>
  );

  // Return TabPanel wrapper
  if (renderAsTabPanel) {
    return (
      <TabPanel
        key={tabKey || `configure-${title.toLowerCase()}-tab`}
        header={headerTemplate || defaultHeaderTemplate}
        headerClassName={headerClassName || "gap-2 py-0 text-sm font-medium transition-all rounded-t-lg hover:bg-gray-50 dark:hover:bg-gray-700 active:bg-gray-100 dark:active:bg-gray-600 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 hover:border-gray-300 dark:hover:border-gray-600"}
      >
        {tabContent}
      </TabPanel>
    );
  } else {
    return tabContent;
  }
};

export default ConfigureTab;
