import React, { useState, useCallback } from "react";
import PropTypes from "prop-types";
import { TabView, TabPanel } from "primereact/tabview";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { Card } from "primereact/card";
import { Dropdown } from "primereact/dropdown";
import { Button } from "primereact/button";
import ErrorMessage from "../../../../ErrorMessage";
import FunnelChart from "../FunnelChart";
import FunnelStepIndicator from "../FunnelStepIndicator";

const FunnelPanel = ({
  funnelData = [],
  funnelChartData = {},
  funnelLoading = false,
  funnelError = null,
  transformFunnelData,
  getFunnelTableData,
}) => {
  const [activeTabIndex, setActiveTabIndex] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState("all"); // "all" or specific variant name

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

  // Transform funnel data for specific variant or all variants
  const getTransformedFunnelData = (funnel, chartData, variant = "all") => {
    if (!transformFunnelData) return [];

    if (variant === "all") {
      // Return data for all variants combined (use the main steps data)
      return transformFunnelData(funnel, chartData);
    } else {
      // Return data for specific variant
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
    }
  };

  // Get table data for specific variant or all variants
  const getTableDataForVariant = (funnel, chartData, variant = "all") => {
    if (!getFunnelTableData) return [];

    if (variant === "all") {
      return getFunnelTableData(funnel, chartData);
    } else {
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
    }
  };

  // Get funnel summary data
  const getFunnelSummary = (funnel, chartData) => {
    if (!chartData || !chartData.funnel_charts) return null;

    const funnelChart = chartData.funnel_charts.find((fc) => String(fc.funnel_id) === String(funnel.id));
    if (!funnelChart) return null;

    return {
      total_users: funnelChart.total_users || 0,
      conversion_rate: funnelChart.conversion_rate || 0,
      variants: funnelChart.variants || {},
    };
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
          setSelectedVariant("all"); // Reset variant selection when switching tabs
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
          const funnelSummary = getFunnelSummary(funnel, chartData);
          const transformedFunnelData = getTransformedFunnelData(funnel, chartData, selectedVariant);
          const tableData = getTableDataForVariant(funnel, chartData, selectedVariant);

          // Create variant options for dropdown
          const variantOptions = [
            { label: "All Variants", value: "all" },
            ...availableVariants.map((variant) => ({
              label: variant === "0" ? "Baseline" : `Variant ${variant}`,
              value: variant,
            })),
          ];

          // Custom header template for each funnel tab
          const headerTemplate = (
            <div className="flex items-center gap-2 rounded-lg hover:text-blue-400 hover:bg-gray-100 dark:bg-gray-800 dark:hover:text-blue-200">
              <span className="font-medium">{funnel.name || `Funnel ${funnel.index + 1}`}</span>
              {funnel.funnel_type === "direct" && (
                <span
                  className="bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded-full font-medium text-xs px-2 py-1"
                  aria-label="Direct funnel"
                >
                  Direct
                </span>
              )}
              {funnel.funnel_type === "indirect" && (
                <span
                  className="bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 rounded-full font-medium text-xs px-2 py-1"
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
              headerClassName="font-medium transition-all rounded-t-lg hover:bg-gray-300 dark:hover:bg-gray-700 active:bg-gray-100 dark:active:bg-gray-600 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 hover:border-gray-300 dark:hover:border-gray-600"
              className="p-2"
            >
              <div className="space-y-4">
                {/* Funnel Summary Card */}
                {funnelSummary && (
                  <Card className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                          {funnelSummary.total_users.toLocaleString()}
                        </div>
                        <div className="text-sm text-gray-600 dark:text-gray-400">Total Users</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                          {(funnelSummary.conversion_rate * 100).toFixed(2)}%
                        </div>
                        <div className="text-sm text-gray-600 dark:text-gray-400">Overall Conversion</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                          {Object.keys(funnelSummary.variants).length}
                        </div>
                        <div className="text-sm text-gray-600 dark:text-gray-400">Variants</div>
                      </div>
                    </div>
                  </Card>
                )}

                {/* Variant Selector */}
                {availableVariants.length > 0 && (
                  <Card className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">View Variant:</label>
                        <Dropdown
                          value={selectedVariant}
                          options={variantOptions}
                          onChange={(e) => setSelectedVariant(e.value)}
                          placeholder="Select variant"
                          className="w-48"
                        />
                      </div>
                      {selectedVariant !== "all" && (
                        <Button
                          label="Show All Variants"
                          icon="pi pi-eye"
                          size="small"
                          outlined
                          onClick={() => setSelectedVariant("all")}
                        />
                      )}
                    </div>
                  </Card>
                )}

                {/* Modern Funnel Chart */}
                {transformedFunnelData.length > 0 ? (
                  <FunnelChart
                    data={transformedFunnelData}
                    title={funnel.name || `Funnel ${funnel.index + 1}`}
                    subtitle={
                      selectedVariant === "all"
                        ? "User conversion flow (All Variants)"
                        : `User conversion flow (${
                            selectedVariant === "0" ? "Baseline" : `Variant ${selectedVariant}`
                          })`
                    }
                    height={400}
                    onItemClick={handleFunnelItemClick}
                    loading={funnelLoading}
                  />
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

                {/* Funnel Data Table */}
                {tableData.length > 0 && (
                  <Card className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
                    <div className="mb-4">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                        Funnel Metrics
                        {selectedVariant !== "all" && (
                          <span className="ml-2 text-sm font-normal text-gray-600 dark:text-gray-400">
                            ({selectedVariant === "0" ? "Baseline" : `Variant ${selectedVariant}`})
                          </span>
                        )}
                      </h3>
                    </div>

                    <DataTable
                      key={`funnel-${String(funnel.id)}-${index}-${selectedVariant}-table`}
                      value={tableData}
                      size="small"
                      className="w-full"
                      showGridlines={false}
                      rowHover
                      paginator={false}
                      rowKey="id"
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
                          <span className="font-medium text-gray-900 dark:text-white">{rowData.event_name}</span>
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
                      {selectedVariant === "all" && (
                        <Column
                          field="variant"
                          header="Variant"
                          body={(rowData) => (
                            <span className="flex justify-center">
                              <span
                                className={`px-2 py-1 rounded-full text-xs font-medium ${
                                  rowData.variant === "0"
                                    ? "bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200"
                                    : "bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200"
                                }`}
                              >
                                {rowData.variant === "0" ? "Baseline" : `Variant ${rowData.variant}`}
                              </span>
                            </span>
                          )}
                        />
                      )}
                    </DataTable>
                  </Card>
                )}

                {/* Variant Comparison Table (when viewing all variants) */}
                {selectedVariant === "all" && availableVariants.length > 1 && funnelSummary && (
                  <Card className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
                    <div className="mb-4">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Variant Comparison</h3>
                    </div>

                    <DataTable
                      value={Object.entries(funnelSummary.variants).map(([variant, data]) => ({
                        variant,
                        total_users: data.total_users,
                        conversion_rate: data.conversion_rate,
                        steps_count: data.steps?.length || 0,
                      }))}
                      size="small"
                      className="w-full"
                      showGridlines={false}
                      rowHover
                      paginator={false}
                    >
                      <Column
                        field="variant"
                        header="Variant"
                        body={(rowData) => (
                          <span className="flex justify-center">
                            <span
                              className={`px-2 py-1 rounded-full text-xs font-medium ${
                                rowData.variant === "0"
                                  ? "bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200"
                                  : "bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200"
                              }`}
                            >
                              {rowData.variant === "0" ? "Baseline" : `Variant ${rowData.variant}`}
                            </span>
                          </span>
                        )}
                      />
                      <Column
                        field="total_users"
                        header="Total Users"
                        body={(rowData) => (
                          <span className="flex justify-center font-semibold">
                            {rowData.total_users?.toLocaleString()}
                          </span>
                        )}
                      />
                      <Column
                        field="conversion_rate"
                        header="Conversion Rate"
                        body={(rowData) => (
                          <span className="flex justify-center font-semibold text-blue-600">
                            {(rowData.conversion_rate * 100).toFixed(2)}%
                          </span>
                        )}
                      />
                      <Column
                        field="steps_count"
                        header="Steps"
                        body={(rowData) => (
                          <span className="flex justify-center text-gray-600 dark:text-gray-400">
                            {rowData.steps_count}
                          </span>
                        )}
                      />
                    </DataTable>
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
