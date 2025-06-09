import React from 'react';

const FormSection = ({ title, children, fullWidth = false }) => {
  return (
    <div className="mb-6">
      {title && (
        <h3 className="text-lg font-semibold mb-4 text-gray-700 dark:text-gray-200">
          {title}
        </h3>
      )}
      <div className={fullWidth ? "w-full" : "grid grid-cols-1 md:grid-cols-2 gap-4"}>
        {children}
      </div>
    </div>
  );
};

export default FormSection;
