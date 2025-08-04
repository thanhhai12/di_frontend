import React, { useState, useCallback, useMemo } from "react";
import { TabView, TabPanel } from "primereact/tabview";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { Card } from "primereact/card";
import ErrorMessage from "../../../../../ErrorMessage";
import InsetSpinner from "../../../../../InsetSpinner";
import FunnelChart from "../FunnelChart";
import ConfigureTab from "../../ConfigureTab";
import AbTestFunnelForm from "../../../AbTestConfig/AbTestFunnelForm";
import TabHeaderTemplate from "../../shared/TabHeaderTemplate";

/**
 * @typedef {Object} FunnelStep
 * @property {string} event_name - The event name
 * @property {number} user_count - Number of users
 * @property {number} user_rate - User rate
 * @property {Array<{param?: string, key?: string, value?: string, operator?: string}>} [params] - Optional parameters
 */

/**
 * @typedef {Object} FunnelVariant
 * @property {FunnelStep[]} steps - Array of funnel steps
 */

/**
 * @typedef {Object} FunnelChartData
 * @property {string|number} funnel_id - Funnel ID
 * @property {Record<string, FunnelVariant>} variants - Variants data
 */

/**
 * @typedef {Object} FunnelChartResponse
 * @property {FunnelChartData[]} funnel_charts - Array of funnel chart data
 */

/**
 * @typedef {Object} FunnelData
 * @property {string|number} id - Funnel ID
 * @property {string} [name] - Optional funnel name
 * @property {number} index - Funnel index
 * @property {'S'|'NS'} funnel_type - Type of funnel
 */

/**
 * @typedef {Object} TransformedFunnelData
 * @property {string} name - Step name
 * @property {number} value - Step value
 * @property {number} rate - Step rate
 * @property {number} userCount - User count
 * @property {Array<{id: string, param: string, value: string|number|string[], operator: string}>} eventParams - Event parameters
 * @property {number} stepIndex - Step index
 * @property {string} variant - Variant identifier
 * @property {string} [color] - Optional color
 */

/**
 * @typedef {Object} TableData
 * @property {string} id - Unique identifier
 * @property {number} step_number - Step number
 * @property {string} event_name - Event name
 * @property {number} user_count - User count
 * @property {number} user_rate - User rate
 * @property {Array<any>} params - Parameters
 * @property {string} variant - Variant identifier
 */

/**
 * @typedef {Object} FunnelsTabViewProps
 * @property {FunnelData[]} [funnelData=[]] - Array of funnel data
 * @property {Record<string, FunnelChartResponse>} [funnelChartData={}] - Chart data for funnels
 * @property {boolean} [funnelLoading=false] - Loading state
 * @property {string|null} [funnelError=null] - Error message
 * @property {Function} [transformFunnelData] - Function to transform funnel data
 * @property {Function} [getFunnelTableData] - Function to get table data
 * @property {Object} [formData] - Form data for funnel configuration
 * @property {Function} [onFunnelsUpdated] - Callback when funnels are updated
 * @property {Function} [onSaveFunnels] - Function to save funnels
 * @property {boolean} [focusMode=false] - Focus mode state
 */

/**
 * @typedef {Object} FunnelTabsData
 * @property {FunnelData} funnel - Funnel data
 * @property {FunnelChartResponse|undefined} chartData - Chart data
 * @property {string[]} availableVariants - Available variants
 * @property {string[]} variantList - Variant list
 * @property {number} gridCols - Grid columns
 * @property {number} index - Index
 */

/**
 * FunnelsTabView component for displaying funnel data with charts and tables
 * @param {FunnelsTabViewProps} props - Component props
 * @returns {JSX.Element} FunnelsTabView component
 */
const FunnelsTabView = ({
  funnelData = [],
  funnelChartData = {},
  funnelLoading = false,
  funnelError = null,
  transformFunnelData,
  getFunnelTableData,
  formData,
  onFunnelsUpdated,
  onSaveFunnels,
  focusMode = false,
}) => {
  const [activeTabIndex, setActiveTabIndex] = useState(0);
  const [lastActiveTabIndex, setLastActiveTabIndex] = useState(0);
  const [funnelFormData, setFunnelFormData] = useState({
    funnels: funnelData || [],
    app: formData?.app,
  });
  const [funnelFormErrors, setFunnelFormErrors] = useState({});
  const [savingFunnels, setSavingFunnels] = useState(false);

  // Memoized function to get available variants
  const getAvailableVariants = useCallback(
    (funnelId) => {
      const chartData = funnelChartData[funnelId];
      if (!chartData || !chartData.funnel_charts) return [];

      const funnelChart = chartData.funnel_charts.find((fc) => String(fc.funnel_id) === String(funnelId));
      if (!funnelChart || !funnelChart.variants) return [];

      return Object.keys(funnelChart.variants);
    },
    [funnelChartData]
  );

  // Memoized function to transform funnel data
  const getTransformedFunnelData = useCallback(
    (funnel, chartData, variant) => {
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
    },
    [transformFunnelData]
  );

  // Memoized function to get table data
  const getTableDataForVariant = useCallback(
    (funnel, chartData, variant) => {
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
    },
    [getFunnelTableData]
  );

  // Memoized grid column calculation
  const getGridCols = useCallback(
    (variantCount) => {
      if (focusMode) {
        // In focus mode, show fewer columns for larger charts
        if (variantCount <= 2) return variantCount;
        return 2; // Maximum of 2 columns in focus mode
      }

      if (variantCount <= 1) return 1;
      if (variantCount <= 3) return variantCount;
      if (variantCount <= 4) return 4;
      return 5; // Maximum of 5 columns
    },
    [focusMode]
  );

  // Handle funnel form change
  const handleFunnelFormChange = useCallback(
    (field, value) => {
      setFunnelFormData((prev) => ({
        ...prev,
        [field]: value,
      }));

      // Clear error for this field
      if (funnelFormErrors[field]) {
        setFunnelFormErrors((prev) => ({
          ...prev,
          [field]: null,
        }));
      }
    },
    [funnelFormErrors]
  );

  // Transform experiment funnel data to form format
  const transformFunnelDataForForm = useCallback((experimentFunnels) => {
    console.log("transformFunnelDataForForm - input:", experimentFunnels);

    if (!experimentFunnels || !Array.isArray(experimentFunnels)) return [];

    // Since we're using API format as standard, just return as-is
    const transformed = experimentFunnels.map((funnel) => ({
      name: funnel.name || `Funnel ${funnel.index + 1}`,
      funnel_type: funnel.funnel_type || "S",
      steps: (funnel.steps || []).map((step) => ({
        event_name: step.event_name || "",
        step_index: step.step_index || 0,
        event_params: (step.event_params || []).map((param) => ({
          key: param.key || "",
          value: Array.isArray(param.value) ? param.value : [param.value].filter(Boolean),
          operator: param.operator || "=",
        })),
      })),
    }));

    console.log("transformFunnelDataForForm - output:", transformed);
    return transformed;
  }, []);

  // Handle add funnels click
  const handleAddFunnelsClick = useCallback(() => {
    console.log("handleAddFunnelsClick - funnelData:", funnelData);

    // Transform experiment funnel data to form format
    const transformedFunnels = transformFunnelDataForForm(funnelData);

    console.log("handleAddFunnelsClick - transformedFunnels:", transformedFunnels);

    // Initialize form data with transformed funnels
    setFunnelFormData({
      funnels: transformedFunnels,
      app: formData?.app,
    });
    setFunnelFormErrors({});
  }, [funnelData, formData?.app, transformFunnelDataForForm]);

  // Handle save funnels
  const handleSaveFunnels = useCallback(async () => {
    if (!onSaveFunnels) return;

    try {
      setSavingFunnels(true);
      setFunnelFormErrors({});

      await onSaveFunnels(funnelFormData);

      // Navigate back to the last active tab after successful save
      setActiveTabIndex(lastActiveTabIndex);

      // Trigger reload of experiment data
      if (onFunnelsUpdated) {
        onFunnelsUpdated();
      }
    } catch (error) {
      console.error("Error saving funnels:", error);
      throw error; // Re-throw to let ConfigureTab handle the error
    } finally {
      setSavingFunnels(false);
    }
  }, [onSaveFunnels, funnelFormData, onFunnelsUpdated, lastActiveTabIndex]);

  // Handle funnel dialog close
  const handleFunnelDialogClose = useCallback(() => {
    // Navigate back to the last active tab when dialog is closed
    setActiveTabIndex(lastActiveTabIndex);
  }, [lastActiveTabIndex]);

  // Memoized funnel tabs data
  const funnelTabsData = useMemo(() => {
    return funnelData.map((funnel, index) => {
      const chartData = funnelChartData[funnel.id];
      const availableVariants = getAvailableVariants(funnel.id);
      const variantList = ["0", ...availableVariants.filter((v) => v !== "0")];
      const gridCols = getGridCols(variantList.length);

      return {
        funnel,
        chartData,
        availableVariants,
        variantList,
        gridCols,
        index,
      };
    });
  }, [funnelData, funnelChartData, getAvailableVariants, getGridCols]);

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
          <ConfigureTab
            title="Funnels"
            icon="pi pi-chart-funnel"
            description="Configure experiment funnels"
            buttonLabel="Add Funnels"
            dialogTitle="Configure Conversion Funnels"
            onConfigure={handleAddFunnelsClick}
            formComponent={AbTestFunnelForm}
            formProps={{
              formData: funnelFormData,
              errors: funnelFormErrors,
              onInputChange: handleFunnelFormChange,
              loading: savingFunnels,
              funnels: funnelFormData.funnels,
              setFunnels: (funnels) => setFunnelFormData((prev) => ({ ...prev, funnels })),
            }}
            onSave={handleSaveFunnels}
            onClose={handleFunnelDialogClose}
            loading={funnelLoading}
            showTabContent={true}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      <TabView
        activeIndex={activeTabIndex}
        onTabChange={(e) => {
          const newIndex = e.index;
          const totalTabs = funnelData.length + 1;
          const isAddFunnelsTab = newIndex === totalTabs - 1;

          if (isAddFunnelsTab) {
            // Store the current active tab before switching to ConfigureTab
            setLastActiveTabIndex(activeTabIndex);
            setActiveTabIndex(newIndex);

            // Transform experiment funnel data to form format
            const transformedFunnels = transformFunnelDataForForm(funnelData);

            // Initialize form data with transformed funnels
            setFunnelFormData({
              funnels: transformedFunnels,
              app: formData?.app,
            });
            setFunnelFormErrors({});
          } else {
            // Regular tab change - update active tab
            setActiveTabIndex(newIndex);
          }
        }}
        className="w-full"
        scrollable={true}
      >
        {funnelTabsData.map(({ funnel, chartData, variantList, gridCols }, index) => {
          // Custom header template for each funnel tab
          const headerTemplate = (
            <TabHeaderTemplate
              title={funnel.name || `Funnel ${funnel.index + 1}`}
              badges={[
                ...(funnel.funnel_type === "S"
                  ? [
                      {
                        text: "Sequential",
                        color: "bg-indigo-100 dark:bg-indigo-900 text-indigo-800 dark:text-indigo-200",
                        ariaLabel: "Sequential funnel",
                      },
                    ]
                  : []),
                ...(funnel.funnel_type === "NS"
                  ? [
                      {
                        text: "Non-sequential",
                        color: "bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200",
                        ariaLabel: "Non-sequential funnel",
                      },
                    ]
                  : []),
              ]}
            />
          );

          return (
            <TabPanel key={`funnel-${String(funnel.id)}-${index}-tab`} header={headerTemplate}>
              <div className="space-y-6">
                {/* Funnel Charts Grid */}
                {variantList.length > 0 ? (
                  <div
                    className={`grid grid-cols-1 ${
                      focusMode
                        ? `md:grid-cols-${Math.min(gridCols, 2)} lg:grid-cols-${Math.min(
                            gridCols,
                            2
                          )} xl:grid-cols-${Math.min(gridCols, 2)} gap-8`
                        : `md:grid-cols-${Math.min(gridCols, 3)} lg:grid-cols-${Math.min(
                            gridCols,
                            4
                          )} xl:grid-cols-${Math.min(gridCols, 5)} gap-6`
                    }`}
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
                            <div
                              className={`bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg ${
                                focusMode ? "p-6" : "p-4"
                              }`}
                            >
                              <FunnelChart
                                data={transformedFunnelData}
                                title=""
                                subtitle=""
                                height={focusMode ? 585 : 390}
                                loading={funnelLoading}
                                showTitle={false}
                              />
                            </div>
                          ) : funnelLoading ? (
                            <div
                              className="relative dark:bg-gray-700 rounded-lg p-2"
                              style={{ height: focusMode ? "585px" : "390px" }}
                            >
                              <InsetSpinner loading={funnelLoading} />
                            </div>
                          ) : (
                            <div
                              className={`bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg ${
                                focusMode ? "p-6" : "p-4"
                              }`}
                            >
                              <div
                                className="flex items-center justify-center"
                                style={{ height: focusMode ? "585px" : "312px" }}
                              >
                                <div className="text-center">
                                  <i className="pi pi-chart-line text-2xl text-gray-400 mb-2"></i>
                                  <p className="text-sm text-gray-500 dark:text-gray-400">No data available</p>
                                </div>
                              </div>
                            </div>
                          )}

                          {/* Conversion Table for this Variant */}
                          {tableData.length > 0 ? (
                            <div
                              className={`bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg ${
                                focusMode ? "p-6" : "p-4"
                              }`}
                            >
                              <div className="mb-3">
                                <h4
                                  className={`font-semibold text-gray-900 dark:text-white text-center ${
                                    focusMode ? "text-lg" : "text-md"
                                  }`}
                                >
                                  Conversion Table
                                </h4>
                              </div>

                              <DataTable
                                value={tableData}
                                size={focusMode ? "normal" : "small"}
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
                                  field="params"
                                  header="Event Params"
                                  body={(rowData) => {
                                    const params = rowData.params || [];
                                    if (params.length === 0) {
                                      return <span className="text-gray-400 text-sm italic">No parameters</span>;
                                    }

                                    return (
                                      <div className="space-y-1">
                                        {params.map((param, index) => {
                                          const paramName = param.param || param.key || "Unknown";
                                          const operator = param.operator || "=";
                                          const value = Array.isArray(param.value)
                                            ? param.value.join(", ")
                                            : param.value;

                                          return (
                                            <div
                                              key={index}
                                              className="text-xs bg-gray-50 dark:bg-gray-700 rounded px-2 py-1"
                                            >
                                              <span className="font-medium text-gray-700 dark:text-gray-300">
                                                {paramName}
                                              </span>
                                              <span className="text-gray-500 dark:text-gray-400 mx-1">
                                                {operator === "=" ? "exactly matches" : operator}
                                              </span>
                                              <span className="text-green-600 dark:text-green-400 font-medium">
                                                {value}
                                              </span>
                                            </div>
                                          );
                                        })}
                                      </div>
                                    );
                                  }}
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
                                    <span className="flex justify-center font-semibold text-blue-600 dark:text-blue-400">
                                      {(rowData.user_rate * 100).toFixed(2)}%
                                    </span>
                                  )}
                                />
                              </DataTable>
                            </div>
                          ) : funnelLoading ? (
                            <div
                              className={`bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg ${
                                focusMode ? "p-6" : "p-4"
                              }`}
                            >
                              <div className="mb-3">
                                <h4
                                  className={`font-semibold text-gray-900 dark:text-white text-center ${
                                    focusMode ? "text-lg" : "text-md"
                                  }`}
                                >
                                  Conversion Table
                                </h4>
                              </div>
                              <div
                                className="relative dark:bg-gray-700 rounded-lg p-2"
                                style={{ height: focusMode ? "300px" : "200px" }}
                              >
                                <InsetSpinner loading={funnelLoading} />
                              </div>
                            </div>
                          ) : null}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <Card className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
                    {funnelLoading ? (
                      <div
                        className="relative dark:bg-gray-700 rounded-lg p-2"
                        style={{ height: focusMode ? "585px" : "416px" }}
                      >
                        <InsetSpinner loading={funnelLoading} />
                      </div>
                    ) : (
                      <div
                        className="flex items-center justify-center"
                        style={{ height: focusMode ? "585px" : "416px" }}
                      >
                        <div className="text-center">
                          <i
                            className={`pi pi-chart-line text-gray-400 mb-3 ${focusMode ? "text-5xl" : "text-4xl"}`}
                          ></i>
                          <p className={`text-gray-500 dark:text-gray-400 mb-2 ${focusMode ? "text-lg" : ""}`}>
                            No chart data available for this funnel
                          </p>
                          <p className={`text-gray-400 ${focusMode ? "text-base" : "text-sm"}`}>
                            Data will appear once the experiment starts collecting user interactions
                          </p>
                        </div>
                      </div>
                    )}
                  </Card>
                )}
              </div>
            </TabPanel>
          );
        })}

        {/* Add Funnels Tab */}
        <TabPanel
          key="add-funnels-tab"
          data-tab-type="add-funnels"
          header={
            <div className="flex items-center gap-2 cursor-pointer text-blue-800 dark:text-blue-400">
              <i className="pi pi-plus text-sm"></i>
              <span className="font-medium">Add Funnels</span>
            </div>
          }
          headerClassName="gap-2 py-0 text-sm font-medium transition-all rounded-t-lg hover:bg-gray-50 dark:hover:bg-gray-700 active:bg-gray-100 dark:active:bg-gray-600 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 hover:border-gray-300 dark:hover:border-gray-600"
        >
          <ConfigureTab
            title="Funnels"
            icon="pi pi-chart-funnel"
            description="Configure experiment funnels"
            buttonLabel="Configure Funnels"
            dialogTitle="Configure Conversion Funnels"
            onConfigure={handleAddFunnelsClick}
            formComponent={AbTestFunnelForm}
            formProps={{
              formData: funnelFormData,
              errors: funnelFormErrors,
              onInputChange: handleFunnelFormChange,
              loading: savingFunnels,
              funnels: funnelFormData.funnels,
              setFunnels: (funnels) => setFunnelFormData((prev) => ({ ...prev, funnels })),
            }}
            onSave={handleSaveFunnels}
            onClose={handleFunnelDialogClose}
            loading={funnelLoading}
            autoOpen={false}
            isActiveTab={activeTabIndex === funnelData.length}
            showTabContent={false}
            renderAsTabPanel={false}
          />
        </TabPanel>
      </TabView>
    </div>
  );
};

export default FunnelsTabView;
