import React from "react";
import { ConfirmDialog } from "primereact/confirmdialog";

const ConfirmDeletion = ({
  visible,
  onHide,
  onConfirm,
  title = "Confirm Deletion",
  message = "Are you sure you want to delete this item?",
  type = "delete", // "delete", "warning", "info", "danger"
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  confirmIcon = "pi pi-check",
  cancelIcon = "pi pi-times",
  confirmButtonClass = "p-button-danger",
  showWarning = true,
  warningMessage = "This action cannot be undone. All associated data will be permanently deleted.",
}) => {
  // Define icon based on type
  const getIcon = () => {
    switch (type) {
      case "warning":
        return "pi pi-exclamation-triangle";
      case "info":
        return "pi pi-info-circle";
      case "danger":
        return "pi pi-exclamation-triangle";
      default: // delete
        return "pi pi-trash";
    }
  };

  // Define accept class based on type
  const getAcceptClass = () => {
    switch (type) {
      case "warning":
        return "p-button-warning";
      case "info":
        return "p-button-info";
      case "danger":
        return "p-button-danger";
      default: // delete
        return "p-button-danger";
    }
  };

  // Create enhanced message with warning if needed
  const enhancedMessage = showWarning 
    ? `${message}\n\n${warningMessage}`
    : message;

  return (
    <ConfirmDialog
      visible={visible}
      onHide={onHide}
      message={enhancedMessage}
      header={title}
      icon={getIcon()}
      acceptLabel={confirmLabel}
      rejectLabel={cancelLabel}
      acceptClassName={getAcceptClass()}
      accept={onConfirm}
      reject={onHide}
      style={{ width: '50vw' }}
      breakpoints={{ '960px': '75vw', '641px': '90vw' }}
    />
  );
};

export default ConfirmDeletion;
