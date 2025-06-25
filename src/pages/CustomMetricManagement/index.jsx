import React from "react";
import CustomMetricList from "../../components/AbTestTicket/AbTestCustomMetricTicket/components/CustomMetricList";

const CustomMetricMngmtPage = () => {
  return (
    <div className="min-h-screen p-4 bg-gray-50 dark:bg-gray-950 flex flex-col items-center justify-start py-8">
      <CustomMetricList />
    </div>
  );
};

export default CustomMetricMngmtPage;
