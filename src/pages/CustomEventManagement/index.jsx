import React, { useState } from "react";
import { Button } from "primereact/button";
import CustomEventList from "../../components/CustomEvent/components/CustomEventList";
import CustomEventCreateForm from "../../components/CustomEvent/components/CustomEventCreateForm";

const CustomEventMngmtPage = () => {
  const [showCustomEventCreateForm, setShowCustomEventCreateForm] = useState(false);

  const toggleCustomEventCreateForm = () => {
    setShowCustomEventCreateForm(!showCustomEventCreateForm);
  };

  return (
    <div className="min-h-screen p-4 bg-gray-50 dark:bg-gray-950 flex flex-col items-center justify-start py-2">
      {showCustomEventCreateForm && (
        <CustomEventCreateForm visible={showCustomEventCreateForm} onClose={toggleCustomEventCreateForm} />
      )}

      <div className="w-full">
        {/* Header */}
        <div className="m-2 p-4 mb-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
            <div className="mb-4 sm:mb-0">
              <h1 className="text-xl font-bold text-gray-900 dark:text-white">Custom Events</h1>
              <p className="text-sm text-gray-600 dark:text-gray-400">Manage all created custom events</p>
            </div>
            <div className="flex gap-4">
              <Button label="Create Custom Event" onClick={toggleCustomEventCreateForm} />
            </div>
          </div>
        </div>

        <CustomEventList />
      </div>
    </div>
  );
};

export default CustomEventMngmtPage;
