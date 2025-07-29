import React, { useState, useRef } from "react";
import { Button } from "primereact/button";
import CustomEventList from "../../components/CustomEvent/components/CustomEventList";
import CustomEventCreateForm from "../../components/CustomEvent/components/CustomEventCreateForm";

const CustomEventMngmtPage = () => {
  const [showCustomEventCreateForm, setShowCustomEventCreateForm] = useState(false);
  const customEventListRef = useRef(null);

  const toggleCustomEventCreateForm = () => {
    setShowCustomEventCreateForm(!showCustomEventCreateForm);
  };

  const handleEventCreated = (eventData) => {
    // Refresh the events list when a new event is created
    if (customEventListRef.current && customEventListRef.current.refreshEvents) {
      customEventListRef.current.refreshEvents();
    }
  };

  return (
    <div className="min-h-screen p-4 bg-gray-50 dark:bg-gray-950 flex flex-col items-center justify-start py-2">
      {showCustomEventCreateForm && (
        <CustomEventCreateForm
          visible={showCustomEventCreateForm}
          onClose={toggleCustomEventCreateForm}
          onSubmit={handleEventCreated}
        />
      )}

      <div className="w-full">
        {/* Header */}
        <div className="m-2 p-4 mb-2">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
            <div className="mb-2 sm:mb-0">
              <h1 className="text-xl font-bold text-gray-900 dark:text-white">Custom Events</h1>
              <p className="text-sm text-gray-600 dark:text-gray-400">Manage all created custom events</p>
            </div>
            <div className="flex gap-4">
              <Button
                label="Create Custom Event"
                onClick={toggleCustomEventCreateForm}
                className="dark:bg-blue-600 dark:border-blue-600 dark:text-white hover:dark:bg-blue-700"
              />
            </div>
          </div>
        </div>

        <CustomEventList ref={customEventListRef} />
      </div>
    </div>
  );
};

export default CustomEventMngmtPage;
