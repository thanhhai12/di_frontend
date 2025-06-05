import React from "react";
import { Dialog } from "primereact/dialog";
import { Button } from "primereact/button";

const ConfirmDeletion = ({
  visible,
  onHide,
  onConfirm,
  title = "Confirm Deletion",
  message = "Are you sure you want to delete this item?",
}) => {
  const footer = (
    <div className="flex justify-end gap-x-3">
      <Button
        label="Cancel"
        icon={<i className="pi pi-times"></i>}
        className="p-button-text p-button-rounded"
        onClick={onHide}
      />
      <Button
        label="Delete"
        icon={<i className="pi pi-trash"></i>}
        className="p-button-danger p-button-rounded"
        onClick={onConfirm}
      />
    </div>
  );

  return (
    <Dialog
      visible={visible}
      onHide={onHide}
      header={title}
      footer={footer}
      className="w-full max-w-lg"
      modal
      dismissableMask
      breakpoints={{ "960px": "75vw", "641px": "90vw" }}
      style={{ width: "50vw" }}
      headerClassName="border-b border-gray-200 bg-white dark:bg-gray-800 dark:border-gray-700"
      contentClassName="bg-white dark:bg-gray-800"
      footerClassName="border-t border-gray-200 bg-white dark:bg-gray-800 dark:border-gray-700"
    >
      <div className="flex items-start gap-x-4 p-2">
        <div className="flex-shrink-0">
          <div className="p-3 bg-red-50 dark:bg-red-900/20 rounded-full">
            <svg
              className="w-6 h-6 text-red-500 dark:text-red-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
          </div>
        </div>
        <div className="flex-1">
          <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">{title}</h3>
          <p className="text-gray-600 dark:text-gray-300">{message}</p>
          <div className="mt-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-md p-3">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-yellow-400 dark:text-yellow-500" viewBox="0 0 20 20" fill="currentColor">
                  <path
                    fillRule="evenodd"
                    d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm text-yellow-700 dark:text-yellow-200">
                  This action cannot be undone. All associated data will be permanently deleted.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Dialog>
  );
};

export default ConfirmDeletion;
