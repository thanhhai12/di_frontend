import React, { useEffect, useState } from 'react';
import { Button } from 'primereact/button';

const ErrorMessage = ({ message, onClose, duration = 5000 }) => {
  if (!message) return null;

  const messageObj = typeof message === 'string' ? {
    error: 'Error',
    message: message
  } : message;

  const errorTitle = messageObj.error || "Error"
  const errorBody = JSON.stringify(messageObj.message || messageObj.detail || message)

  useEffect(() => {
    if (duration) {
      const timer = setTimeout(() => {
        onClose();
      }, duration);
      return () => clearTimeout(timer);
    }
  }, [duration, onClose]);

  return (
    <div className="fixed bottom-0 left-0 right-0 flex justify-center items-center p-4 z-99999 animate-slide-up">
      <div className="bg-red-500 text-white px-6 py-4 rounded-lg shadow-lg flex items-center gap-x-4 max-w-2xl">
        <div>
          <span className="flex-1">{errorTitle}</span><br />
          <span className="flex-1">{errorBody}</span>
        </div>
        <Button
          text
          severity="secondary"
          className=""
          onClick={() => {
            onClose();
          }}
          label="╳"
        />
      </div>
    </div>
  );
};

export default ErrorMessage;