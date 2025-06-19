import React from 'react';

const FormSection = ({ title, children, fullWidth = false, className = "" }) => {
  return (
    <div className={`mb-8 ${className}`}>
      {title && (
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 border-b border-gray-200 dark:border-gray-700 pb-2">
            {title}
          </h3>
        </div>
      )}
      <div className={fullWidth ? "w-full space-y-4" : "grid grid-cols-1 md:grid-cols-2 gap-6"}>
        {children}
      </div>
    </div>
  );
};

export default FormSection;
