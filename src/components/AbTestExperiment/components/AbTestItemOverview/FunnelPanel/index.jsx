import React, { useState, useCallback } from "react";
import PropTypes from "prop-types";
import { TabView, TabPanel } from "primereact/tabview";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { Card } from "primereact/card";
import ErrorMessage from "../../../../ErrorMessage";
import FunnelChart from "../FunnelChart";

const FunnelPanel = ({
  funnelData = [],
  funnelChartData = {},
  funnelLoading = false,
  funnelError = null,
  transformFunnelData,
  getFunnelTableData,
}) => {
  const [activeTabIndex, setActiveTabIndex] = useState(0);

  // Handle funnel chart item click
  const handleFunnelItemClick = useCallback((data, index) => {
    console.log("Clicked funnel item:", data, "at index:", index);
    // Add any additional click handling logic here
  }, []);

  // Get available variants from funnel chart data
  const getAvailableVariants = (funnelId) => {
    const chartData = funnelChartData[funnelId];
    if (!chartData || !chartData.funnel_charts) return [];

    const funnelChart = chartData.funnel_charts.find((fc) => String(fc.funnel_id) === String(funnelId));
    if (!funnelChart || !funnelChart.variants) return [];

    return Object.keys(funnelChart.variants);
  };

  // Transform funnel data for specific variant
  const getTransformedFunnelData = (funnel, chartData, variant) => {
    if (!transformFunnelData) return [];

    if (!chartData || !chartData.funnel_charts) return [];

    const funnelChart = chartData.funnel_charts.find((fc) => String(fc.funnel_id) === String(funnel.id));
    if (!funnelChart || !funnelChart.variants || !funnelChart.variants[variant]) return [];

    const variantData = funnelChart.variants[variant];
    if (!variantData.steps) return [];

    return variantData.steps.map((step, index) => ({
      name: step.event_name,
      value: step.user_count,
      rate: step.user_rate,
      userCount: step.user_count,
      eventParams: (step.params || []).map((param, paramIndex) => ({
        ...param,
        id: `${funnel.id}-${variant}-${index}-${paramIndex}`,
        param: param.param || param.key || `param_${paramIndex}`,
        value: param.value || "",
        operator: param.operator || "=",
      })),
      stepIndex: index,
      variant: variant,
    }));
  };

  // Get table data for specific variant
  const getTableDataForVariant = (funnel, chartData, variant) => {
    if (!getFunnelTableData) return [];

    if (!chartData || !chartData.funnel_charts) return [];

    const funnelChart = chartData.funnel_charts.find((fc) => String(fc.funnel_id) === String(funnel.id));
    if (!funnelChart || !funnelChart.variants || !funnelChart.variants[variant]) return [];

    const variantData = funnelChart.variants[variant];
    if (!variantData.steps) return [];

    return variantData.steps.map((step, index) => ({
      id: `${funnel.id}-${variant}-step-${index}`,
      step_number: index + 1,
      event_name: step.event_name,
      user_count: step.user_count,
      user_rate: step.user_rate,
      params: step.params || [],
      variant: variant,
    }));
  };

  if (funnelLoading) {
    return (
      <div className="w-full bg-white dark:bg-gray-800 rounded-lg shadow border border-gray-200 dark:border-gray-700 p-6">
        <div className="text-center">
          <i className="pi pi-spin pi-spinner text-4xl text-gray-400 mb-3"></i>
          <p className="text-gray-500 dark:text-gray-400">Loading funnel data...</p>
        </div>
      </div>
    );
  }

  if (funnelError) {
    return (
      <div className="w-full">
        <ErrorMessage message={funnelError} onClose={() => {}} />
      </div>
    );
  }

  if (funnelData.length === 0) {
    return (
      <div className="w-full bg-white dark:bg-gray-800 rounded-lg shadow border border-gray-200 dark:border-gray-700 p-6">
        <div className="text-center">
          <i className="pi pi-chart-funnel text-4xl text-gray-400 mb-3"></i>
          <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-2">No Conversion Funnels</h3>
          <p className="text-gray-500 dark:text-gray-400">
            This experiment doesn't have any conversion funnels configured yet.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      <TabView
        activeIndex={activeTabIndex}
        onTabChange={(e) => {
          setActiveTabIndex(e.index);
        }}
        className="w-full"
        pt={{
          nav: {
            className: "border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 flex items-end",
          },
          navItem: {
            className: "flex-1 min-w-0",
          },
          navLink: {
            className:
              "px-3 py-2 text-sm font-medium transition-all duration-200 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-t-lg border border-transparent hover:border-gray-200 dark:hover:border-gray-600 w-full text-center",
            style: { minWidth: "100px" },
          },
          inkbar: {
            className: "bg-blue-500 h-0.5 rounded-full",
          },
        }}
        scrollable={true}
      >
        {funnelData.map((funnel, index) => {
          const chartData = funnelChartData[funnel.id];
          const availableVariants = getAvailableVariants(funnel.id);

          // Create variant list with baseline first, then other variants
          const variantList = ["0", ...availableVariants.filter((v) => v !== "0")];
          const gridCols = variantList.length;

          // Custom header template for each funnel tab
          const headerTemplate = (
            <div className="flex items-center gap-2 rounded-lg hover:text-blue-400 hover:bg-gray-100 dark:bg-gray-800 dark:hover:text-blue-200">
              <span className="font-medium">{funnel.name || `Funnel ${funnel.index + 1}`}</span>
              {funnel.funnel_type === "direct" && (
                <span
                  className="bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded-full font-medium"
                  aria-label="Direct funnel"
                >
                  Direct
                </span>
              )}
              {funnel.funnel_type === "indirect" && (
                <span
                  className="bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 rounded-full font-medium"
                  aria-label="Indirect funnel"
                >
                  Indirect
                </span>
              )}
            </div>
          );

          return (
            <TabPanel
              key={`funnel-${String(funnel.id)}-${index}-tab`}
              header={headerTemplate}
              headerClassName="font-medium transition-all rounded-t-lg hover:bg-gray-50 dark:hover:bg-gray-700 active:bg-gray-100 dark:active:bg-gray-600 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"
              className="p-2"
            >
              <div className="space-y-6">
                {/* Funnel Charts Grid */}
                {variantList.length > 0 ? (
                  <div
                    className={`grid grid-cols-1 md:grid-cols-${Math.min(gridCols, 3)} lg:grid-cols-${Math.min(
                      gridCols,
                      4
                    )} xl:grid-cols-${Math.min(gridCols, 5)} gap-6`}
                  >
                    {variantList.map((variant) => {
                      const transformedFunnelData = getTransformedFunnelData(funnel, chartData, variant);
                      const tableData = getTableDataForVariant(funnel, chartData, variant);
                      const variantLabel = variant === "0" ? "Baseline" : `Variant ${variant}`;

                      return (
                        <div key={`funnel-${funnel.id}-variant-${variant}`} className="space-y-4">
                          {/* Variant Header */}
                          <div className="text-center">
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{variantLabel}</h3>
                          </div>

                          {/* Funnel Chart */}
                          {transformedFunnelData.length > 0 ? (
                            <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                              <FunnelChart
                                data={transformedFunnelData}
                                title=""
                                subtitle=""
                                height={300}
                                onItemClick={handleFunnelItemClick}
                                loading={false}
                                showTitle={false}
                              />
                            </div>
                          ) : (
                            <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                              <div className="flex items-center justify-center h-60">
                                <div className="text-center">
                                  <i className="pi pi-chart-line text-2xl text-gray-400 mb-2"></i>
                                  <p className="text-sm text-gray-500 dark:text-gray-400">No data available</p>
                                </div>
                              </div>
                            </div>
                          )}

                          {/* Conversion Table for this Variant */}
                          {tableData.length > 0 && (
                            <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                              <div className="mb-3">
                                <h4 className="text-md font-semibold text-gray-900 dark:text-white text-center">
                                  Conversion Table
                                </h4>
                              </div>

                              <DataTable
                                value={tableData}
                                size="small"
                                className="w-full"
                                showGridlines={false}
                                rowHover
                                paginator={false}
                                dataKey="id"
                              >
                                <Column
                                  field="step_number"
                                  header="Step"
                                  body={(rowData) => (
                                    <span className="flex justify-center font-semibold">{rowData.step_number}</span>
                                  )}
                                />
                                <Column
                                  field="event_name"
                                  header="Event Name"
                                  body={(rowData) => (
                                    <span className="font-medium text-gray-900 dark:text-white">
                                      {rowData.event_name}
                                    </span>
                                  )}
                                />
                                <Column
                                  field="user_count"
                                  header="User Count"
                                  body={(rowData) => (
                                    <span className="flex justify-center font-semibold">
                                      {rowData.user_count?.toLocaleString()}
                                    </span>
                                  )}
                                />
                                <Column
                                  field="user_rate"
                                  header="Conversion Rate"
                                  body={(rowData) => (
                                    <span className="flex justify-center font-semibold text-blue-600">
                                      {(rowData.user_rate * 100).toFixed(2)}%
                                    </span>
                                  )}
                                />
                              </DataTable>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <Card className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
                    <div className="flex items-center justify-center h-80">
                      <div className="text-center">
                        <i className="pi pi-chart-line text-4xl text-gray-400 mb-3"></i>
                        <p className="text-gray-500 dark:text-gray-400 mb-2">No chart data available for this funnel</p>
                        <p className="text-sm text-gray-400">
                          Data will appear once the experiment starts collecting user interactions
                        </p>
                      </div>
                    </div>
                  </Card>
                )}
              </div>
            </TabPanel>
          );
        })}
      </TabView>
    </div>
  );
};

FunnelPanel.propTypes = {
  funnelData: PropTypes.array,
  funnelChartData: PropTypes.object,
  funnelLoading: PropTypes.bool,
  funnelError: PropTypes.string,
  transformFunnelData: PropTypes.func,
  getFunnelTableData: PropTypes.func,
};

FunnelPanel.defaultProps = {
  funnelData: [],
  funnelChartData: {},
  funnelLoading: false,
  funnelError: null,
};

export default FunnelPanel;
