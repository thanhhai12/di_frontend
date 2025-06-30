import React, { useState } from "react";
import { Button } from "primereact/button";
import CustomMetricList from "../../components/AbTestTicket/AbTestCustomMetricTicket/components/CustomMetricList";
import CustomMetricCreateForm from "../../components/AbTestTicket/AbTestCustomMetricTicket/components/CustomMetricCreateForm";

const CustomMetricMngmtPage = () => {
  const [showCustomMetricCreateForm, setShowCustomMetricCreateForm] = useState(false);

  const toggleCustomMetricCreateForm = () => {
    setShowCustomMetricCreateForm(!showCustomMetricCreateForm);
  };

  return (
    <div className="min-h-screen p-4 bg-gray-50 dark:bg-gray-950 flex flex-col items-center justify-start py-2">
      {showCustomMetricCreateForm && (
        <CustomMetricCreateForm visible={showCustomMetricCreateForm} onClose={toggleCustomMetricCreateForm} />
      )}

      <div className="w-full">
        {/* Header */}
        <div className="m-2 p-4 mb-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
            <div className="mb-4 sm:mb-0">
              <h1 className="text-xl font-bold text-gray-900 dark:text-white">Custom Metrics</h1>
              <p className="text-sm text-gray-600 dark:text-gray-400">Manage AB Test custom metrics</p>
            </div>
            <div className="flex gap-4">
              <Button label="Create Custom Metric" onClick={toggleCustomMetricCreateForm} outlined />
            </div>
          </div>
        </div>

        <CustomMetricList />
      </div>
    </div>
  );
};

export default CustomMetricMngmtPage;
