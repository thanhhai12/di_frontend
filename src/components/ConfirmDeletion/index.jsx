import React from 'react';
import { Dialog } from 'primereact/dialog';
import { Button } from 'primereact/button';

const ConfirmDeletion = ({
  visible,
  onHide,
  onConfirm,
  title = 'Confirm Deletion',
  message = 'Are you sure you want to delete this item?'
}) => {
  const footer = (
    <div className="flex justify-end gap-x-3">
      <Button
        label="Cancel"
        icon="pi pi-times"
        className="p-button-text"
        onClick={onHide}
      />
      <Button
        label="Delete"
        icon="pi pi-trash"
        className="p-button-danger"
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
    >
      <div className="flex items-center gap-x-3 p-4">
        <i className="pi pi-exclamation-triangle text-yellow-500 text-4xl" />
        <p className="text-gray-600 dark:text-gray-300">
          {message}
        </p>
      </div>
    </Dialog>
  );
};

export default ConfirmDeletion;