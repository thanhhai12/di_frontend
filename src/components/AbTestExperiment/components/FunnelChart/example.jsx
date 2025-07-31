import React from "react";
import FunnelChart from "./index";

// Example usage of the FunnelChart component
const FunnelChartExample = () => {
  // Sample data based on the screenshot
  const sampleData = [
    {
      name: "Show",
      value: 10000,
      rate: 1.0,
      userCount: 10000,
      color: "#80CBC4",
      eventParams: [],
    },
    {
      name: "Click",
      value: 8000,
      rate: 0.8,
      userCount: 8000,
      color: "#FFAB91",
      eventParams: [
        { param: "button_type", operator: "equals", value: "cta" },
      ],
    },
    {
      name: "Access",
      value: 6000,
      rate: 0.6,
      userCount: 6000,
      color: "#E53935",
      eventParams: [
        { param: "page_type", operator: "equals", value: "landing" },
        { param: "user_type", operator: "in", value: ["new", "returning"] },
      ],
    },
    {
      name: "Advisory",
      value: 4000,
      rate: 0.4,
      userCount: 4000,
      color: "#37474F",
      eventParams: [
        { param: "session_duration", operator: "greater_than", value: 300 },
      ],
    },
    {
      name: "Order Form",
      value: 2000,
      rate: 0.2,
      userCount: 2000,
      color: "#4DD0E1",
      eventParams: [
        { param: "form_step", operator: "equals", value: "complete" },
        { param: "payment_method", operator: "not_empty", value: "" },
      ],
    },
  ];

  const handleItemClick = (data, index) => {
    console.log("Clicked funnel item:", data, "at index:", index);
  };

  return (
    <div className="space-y-6 p-6">
      <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
        Funnel Chart Examples
      </h2>
      
      {/* Basic Funnel Chart */}
      <div>
        <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-4">
          Basic Funnel Chart
        </h3>
        <FunnelChart
          data={sampleData}
          title="Conversion Funnel"
          subtitle="User journey from Show to Order Form"
          height={500}
        />
      </div>

      {/* Custom Colors Funnel Chart */}
      <div>
        <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-4">
          Custom Colors Funnel Chart
        </h3>
        <FunnelChart
          data={sampleData}
          title="Custom Funnel"
          subtitle="With custom color palette"
          height={500}
          colorPalette={[
            "#FF6B6B", // Red
            "#4ECDC4", // Teal
            "#45B7D1", // Blue
            "#96CEB4", // Green
            "#FFEAA7", // Yellow
          ]}
          onItemClick={handleItemClick}
        />
      </div>

      {/* Minimal Funnel Chart */}
      <div>
        <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-4">
          Minimal Funnel Chart (No Legend)
        </h3>
        <FunnelChart
          data={sampleData}
          title="Minimal Funnel"
          height={400}
          showLegend={false}
        />
      </div>

      {/* Loading State */}
      <div>
        <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-4">
          Loading State
        </h3>
        <FunnelChart
          data={[]}
          title="Loading Funnel"
          height={400}
          loading={true}
        />
      </div>

      {/* Empty State */}
      <div>
        <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-4">
          Empty State
        </h3>
        <FunnelChart
          data={[]}
          title="Empty Funnel"
          subtitle="No data available"
          height={400}
          emptyMessage="No funnel data to display"
        />
      </div>
    </div>
  );
};

export default FunnelChartExample; 