import React, { useState } from "react";
import { TabView, TabPanel } from "primereact/tabview";
import MetricPanel from "../MetricPanel";

const MetricsList = ({
  experimentLoaded,
  sortedExperimentMetrics,
  getMetricActivityChartData,
  getMetricCohortChartData,
  getPvalueDataForMetric,
  getMetricFilterValues,
  loading = false,
  compareMode = false,
}) => {
  const [activeTabIndex, setActiveTabIndex] = useState(0);

  if (!experimentLoaded || !sortedExperimentMetrics || sortedExperimentMetrics.length === 0) {
    return (
      <div className="w-full p-8">
        <div className="text-center text-gray-400">
          <i className="pi pi-chart-line text-4xl mb-4"></i>
          <p className="text-lg">No metrics configured for this experiment.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      <TabView
        activeIndex={activeTabIndex}
        onTabChange={(e) => setActiveTabIndex(e.index)}
        className="w-full"
        scrollable={true}
        pt={{
          nav: {
            className: "bg-white dark:bg-gray-800 flex items-end -mt-2 border-none",
          },
          navItem: {
            className: "flex-1 min-w-0",
          },
          navLink: {
            className:
              "px-1.5 py-1 text-sm font-medium transition-all duration-200 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-t-lg border border-transparent hover:border-gray-200 dark:hover:border-gray-600 w-full text-center",
            style: { minWidth: "120px" },
          },
          inkbar: {
            className: "bg-blue-500 h-0.5 rounded-full",
          },
          content: {
            className: "border-none",
          },
        }}
      >
        {sortedExperimentMetrics.map((metric, idx) => {
          const metricActivityChartData = getMetricActivityChartData(metric.id);
          const metricCohortChartData = getMetricCohortChartData(metric.id);
          const pValueData = getPvalueDataForMetric(metric.id);
          const metricFilterValues = getMetricFilterValues(metric.id);

          // Determine if this is the primary metric
          const isPrimary = metric.role === "primary" || idx === 0;

          // Check if chart data is loading or empty for this specific metric
          const hasActivityData =
            metricActivityChartData?.data &&
            Array.isArray(metricActivityChartData.data) &&
            metricActivityChartData.data.length > 0;
          const hasCohortData =
            metricCohortChartData?.data &&
            Array.isArray(metricCohortChartData.data) &&
            metricCohortChartData.data.length > 0;
          const hasPValueData = pValueData && Array.isArray(pValueData) && pValueData.length > 0;

          const isActivityChartLoading = loading && !hasActivityData;
          const isCohortChartLoading = loading && !hasCohortData;
          const isPValueDataLoading = loading && !hasPValueData;

          // Create tab header with metric info
          const tabHeader = (
            <div className="flex items-center gap-2 min-w-0">
              <span className="font-medium">{metric.label || metric.id}</span>
              {isPrimary && (
                <span className="px-1.5 py-0.5 text-xs bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded-full flex-shrink-0">
                  Primary
                </span>
              )}
            </div>
          );

          return (
            <TabPanel key={`metric-${metric.id}-${idx}`} header={tabHeader}>
              <MetricPanel
                metric={metric}
                isPrimary={isPrimary}
                metricActivityChartData={metricActivityChartData}
                metricCohortChartData={metricCohortChartData}
                pValueData={pValueData}
                metricFilterValues={metricFilterValues}
                collapsed={false} // Always expanded in tab view
                activityChartLoading={isActivityChartLoading}
                cohortChartLoading={isCohortChartLoading}
                pValueDataLoading={isPValueDataLoading}
                compareMode={compareMode}
              />
            </TabPanel>
          );
        })}
      </TabView>
    </div>
  );
};

export default MetricsList;
