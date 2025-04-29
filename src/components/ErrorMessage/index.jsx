import React, { useEffect, useState } from 'react';
import { Button } from 'primereact/button';

const ErrorMessage = ({ message, onClose, duration = 5000 }) => {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    if (duration && isVisible) {
      const timer = setTimeout(() => {
        setIsVisible(false);
        onClose();
      }, duration);
      return () => clearTimeout(timer);
    }
  }, [duration, onClose, isVisible]);

  if (!isVisible) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 flex justify-center items-center p-4 z-99999 animate-slide-up">
      <div className="bg-red-500 text-white px-6 py-4 rounded-lg shadow-lg flex items-center gap-x-4 max-w-2xl">
        <span className="flex-1">{message}</span>
        <Button
          text
          severity="secondary"
          className=""
          onClick={() => {
            setIsVisible(false);
            onClose();
          }}
          label="Close"
        />
      </div>
    </div>
  );
};

export default ErrorMessage;