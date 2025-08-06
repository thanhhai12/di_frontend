import React, { useState, useCallback, useMemo, useRef, useEffect } from "react";
import { TabView, TabPanel } from "primereact/tabview";
import { Card } from "primereact/card";
import { Toast } from "primereact/toast";
import ConfirmDialog from "../../../../../Common/ConfirmDialog";
import ErrorMessage from "../../../../../ErrorMessage";
import FunnelChart from "../FunnelChart";
import FunnelPivotedTable from "../FunnelPivotedTable";
import ConfigureTab from "../../ConfigureTab";
import AbTestFunnelForm from "../../../AbTestConfig/AbTestFunnelForm";
import TabHeaderTemplate from "../../shared/TabHeaderTemplate";
import { deleteFunnel } from "../../../../api/abTestFunnelApi";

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
 * @property {number} id - Funnel ID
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
  const [editingFunnel, setEditingFunnel] = useState(null);
  const [funnelFormData, setFunnelFormData] = useState({ funnels: [], app: null });
  const [funnelFormErrors, setFunnelFormErrors] = useState({});
  const [savingFunnels, setSavingFunnels] = useState(false);
  const [deletingFunnel, setDeletingFunnel] = useState(null);

  // Confirm dialog state
  const [confirmDialogVisible, setConfirmDialogVisible] = useState(false);
  const [confirmDialogConfig, setConfirmDialogConfig] = useState({
    title: "",
    message: "",
    onConfirm: () => {},
  });

  // Toast state
  const [toastVisible, setToastVisible] = useState(false);
  const [toastSeverity, setToastSeverity] = useState("success");
  const [toastSummary, setToastSummary] = useState("");
  const [toastDetail, setToastDetail] = useState("");

  // Toast ref
  const toast = useRef(null);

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
    if (!experimentFunnels || !Array.isArray(experimentFunnels)) return [];
    const transformed = experimentFunnels.map((funnel) => ({
      name: funnel.name || `Funnel ${funnel.id}`,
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

    return transformed;
  }, []);

  // Handle add funnels click
  const handleAddFunnelsClick = useCallback(() => {
    if (editingFunnel) {
      return;
    }

    // For Add Funnel mode, start with empty funnels (no existing funnels)
    setFunnelFormData({
      funnels: [], // Start with empty funnels for Add mode
      app: formData?.app,
    });
    setFunnelFormErrors({});
  }, [formData?.app, editingFunnel]);

  // Handle save funnels (updated to handle both create and edit)
  const handleSaveFunnels = useCallback(async () => {
    if (!onSaveFunnels) return;

    try {
      setSavingFunnels(true);
      setFunnelFormErrors({});

      if (editingFunnel) {
        // Edit mode: merge the edited funnel with existing funnels
        const existingFunnels = funnelData.filter((f) => f.id !== editingFunnel.id);
        const updatedFunnels = [
          ...existingFunnels,
          {
            id: editingFunnel.id,
            name: funnelFormData.funnels[0]?.name || editingFunnel.name,
            funnel_type: funnelFormData.funnels[0]?.funnel_type || editingFunnel.funnel_type,
            steps: funnelFormData.funnels[0]?.steps || editingFunnel.steps,
          },
        ];

        // Transform to API format
        const transformedFunnels = updatedFunnels.map((f) => ({
          id: f.id,
          name: f.name || `Funnel ${f.id}`,
          funnel_type: f.funnel_type || "S",
          steps: (f.steps || []).map((step) => ({
            event_name: step.event_name || "",
            step_index: step.step_index || 0,
            event_params: (step.event_params || []).map((param) => ({
              key: param.key || "",
              value: Array.isArray(param.value) ? param.value : [param.value].filter(Boolean),
              operator: param.operator || "em",
            })),
          })),
        }));

        await onSaveFunnels({
          funnels: transformedFunnels,
          app: formData?.app,
        });
      } else {
        // Create mode: filter only new funnels (those without id) and use CREATE endpoint
        const newFunnels = funnelFormData.funnels.filter(funnel => !funnel.id);
        
        if (newFunnels.length === 0) {
          throw new Error("No new funnels to create");
        }
        
        // Transform new funnels to API format
        const transformedNewFunnels = newFunnels.map((funnel, index) => ({
          name: funnel.name || `Funnel ${index + 1}`,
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
        
        await onSaveFunnels({
          funnels: transformedNewFunnels,
          app: formData?.app,
          isAddMode: true, // Flag to indicate this is for CREATE endpoint
        });
      }

      // Clear editing state
      setEditingFunnel(null);

      // Show success toast
      toast.current?.show({
        severity: "success",
        summary: editingFunnel ? "Funnel Updated" : "Funnels Saved",
        detail: editingFunnel
          ? `"${editingFunnel.name || `Funnel ${editingFunnel.id}`}" has been successfully updated.`
          : "Funnels have been successfully saved.",
        life: 3000,
      });

      // Navigate back to the last active tab after successful save
      setActiveTabIndex(lastActiveTabIndex);

      // Trigger reload of experiment data
      if (onFunnelsUpdated) {
        await onFunnelsUpdated();
      } else {
        console.warn("onFunnelsUpdated callback is not provided");
      }
    } catch (error) {
      console.error("Error saving funnels:", error);

      // Show error toast
      toast.current?.show({
        severity: "error",
        summary: "Save Failed",
        detail: "Failed to save funnels. Please try again.",
        life: 5000,
      });

      throw error; // Re-throw to let ConfigureTab handle the error
    } finally {
      setSavingFunnels(false);
    }
  }, [onSaveFunnels, funnelFormData, onFunnelsUpdated, lastActiveTabIndex, editingFunnel, funnelData, formData?.app]);

  // Handle funnel dialog close (updated to clear editing state)
  const handleFunnelDialogClose = useCallback(() => {
    // Clear editing state
    setEditingFunnel(null);

    // Navigate back to the last active tab when dialog is closed
    setActiveTabIndex(lastActiveTabIndex);
  }, [lastActiveTabIndex]);

  // Handle edit funnel
  const handleEditFunnel = useCallback(
    (funnel) => {
      // Store the current active tab before switching to edit mode
      setLastActiveTabIndex(activeTabIndex);

      // Set the funnel being edited
      setEditingFunnel(funnel);

      // Transform the specific funnel to form format
      const transformedFunnel = {
        name: funnel.name || `Funnel ${funnel.id}`,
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
      };

      // Initialize form data with the single funnel being edited
      setFunnelFormData({
        funnels: [transformedFunnel],
        app: formData?.app,
      });
      setFunnelFormErrors({});

      // Switch to the "Add Funnels" tab (which will show the edit form)
      setActiveTabIndex(funnelData.length);
    },
    [activeTabIndex, funnelData.length, formData?.app]
  );

  // Handle delete funnel
  const handleDeleteFunnel = useCallback(
    async (funnel) => {
      try {
        setDeletingFunnel(funnel.id);

        // Call the deleteFunnel API
        await deleteFunnel(funnel.id);

        // Show success toast
        toast.current?.show({
          severity: "success",
          summary: "Funnel Deleted",
          detail: `"${funnel.name || `Funnel ${funnel.id}`}" has been successfully deleted.`,
          life: 3000,
        });

        // Clear editing state if the deleted funnel was being edited
        if (editingFunnel && editingFunnel.id === funnel.id) {
          setEditingFunnel(null);
          setActiveTabIndex(0); // Reset to first tab
          setLastActiveTabIndex(0);
        }

        // Trigger reload of experiment data
        if (onFunnelsUpdated) {
          await onFunnelsUpdated();
        }

        // After deletion, ensure we stay on a valid funnel tab (not Add Funnels tab)
        const remainingFunnels = funnelData.length - 1; // -1 because we just deleted one
        const newTotalTabs = remainingFunnels + 1; // +1 for Add Funnels tab
        
        if (activeTabIndex >= newTotalTabs) {
          // If current tab index is invalid, go to the last remaining funnel tab
          const lastFunnelTabIndex = Math.max(0, remainingFunnels - 1);
          setActiveTabIndex(lastFunnelTabIndex);
          setLastActiveTabIndex(lastFunnelTabIndex);
        } else if (activeTabIndex === remainingFunnels) {
          // If we're on the Add Funnels tab, go to the last funnel tab
          const lastFunnelTabIndex = Math.max(0, remainingFunnels - 1);
          setActiveTabIndex(lastFunnelTabIndex);
          setLastActiveTabIndex(lastFunnelTabIndex);
        }
      } catch (error) {
        console.error("Error deleting funnel:", error);

        // Show error toast
        toast.current?.show({
          severity: "error",
          summary: "Delete Failed",
          detail: "Failed to delete funnel. Please try again.",
          life: 5000,
        });

        throw error;
      } finally {
        setDeletingFunnel(null);
      }
    },
    [onFunnelsUpdated, editingFunnel]
  );

  // Handle delete button click
  const handleDeleteClick = useCallback(
    (funnel) => {
      setConfirmDialogConfig({
        title: "Delete Funnel",
        message: `Are you sure you want to delete "${
          funnel.name || `Funnel ${funnel.id}`
        }"? This action cannot be undone.`,
        onConfirm: () => {
          setConfirmDialogVisible(false);
          handleDeleteFunnel(funnel);
        },
      });
      setConfirmDialogVisible(true);
    },
    [handleDeleteFunnel]
  );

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

  // Reset active tab index when funnels change to prevent invalid indices
  useEffect(() => {
    const totalTabs = funnelData.length + 1;
    if (activeTabIndex >= totalTabs) {
      // If current active tab index is invalid, go to the last funnel tab (not Add Funnels tab)
      const lastFunnelTabIndex = Math.max(0, funnelData.length - 1);
      setActiveTabIndex(lastFunnelTabIndex);
      setLastActiveTabIndex(lastFunnelTabIndex);
    }
  }, [funnelData.length, activeTabIndex]);

  if (funnelError) {
    return (
      <div className="w-full">
        <ErrorMessage message={funnelError} onClose={() => {}} />
      </div>
    );
  }

  if (funnelData.length === 0) {
    return (
      <ConfigureTab
        title="Funnels"
        icon="pi pi-filter-fill"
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
        renderAsTabPanel={false}
      />
    );
  }

  return (
    <div className="w-full">
      <Toast ref={toast} />
      <ConfirmDialog
        visible={confirmDialogVisible}
        onHide={() => setConfirmDialogVisible(false)}
        onConfirm={confirmDialogConfig.onConfirm}
        title={confirmDialogConfig.title}
        message={confirmDialogConfig.message}
        type="danger"
        confirmLabel="Yes"
        cancelLabel="No"
      />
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

            if (!editingFunnel) {
              // For Add Funnel mode, start with an empty funnel (no existing funnels)
              setFunnelFormData({
                funnels: [], // Start with empty funnels for Add mode
                app: formData?.app,
              });
              setFunnelFormErrors({});
            }
          } else {
            // Regular tab change - update active tab
            setActiveTabIndex(newIndex);
          }
        }}
        className="w-full"
        scrollable={true}
      >
        {funnelTabsData.map(({ funnel, chartData, variantList, gridCols }, index) => {
          // Use standardized TabHeaderTemplate for funnel tabs
          const headerTemplate = (
            <TabHeaderTemplate
              title={funnel.name || `Funnel ${funnel.id}`}
              onEdit={() => handleEditFunnel(funnel)}
              onDelete={() => handleDeleteClick(funnel)}
              loading={deletingFunnel === funnel.id}
              showActions={true}
            />
          );

          return (
            <TabPanel
              key={`funnel-${String(funnel.id)}-${index}-tab`}
              header={headerTemplate}
              headerClassName="p-0 border-none"
            >
              <div className="space-y-6">
                {/* Funnel Type */}
                <div className="p-0 text-left">
                  <h3 className="text-sm text-gray-600 dark:text-gray-400">
                    Funnel Type: {funnel.funnel_type === "S" ? "Sequential" : "Non-sequential"}
                  </h3>
                </div>

                {/* Funnel Charts Grid */}
                {variantList.length > 0 ? (
                  <>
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
                        const variantLabel = variant === "0" ? "Baseline" : `Variant ${variant}`;

                        return (
                          <div key={`funnel-${funnel.id}-variant-${variant}`} className="space-y-4">
                            {/* Variant Header */}
                            <div className="text-center">
                              <h3 className="text-md font-semibold text-gray-800 dark:text-gray-200">{variantLabel}</h3>
                            </div>

                            {/* Funnel Chart */}
                            {funnelLoading ? (
                              <div
                                className={`bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg ${
                                  focusMode ? "p-6" : "p-4"
                                }`}
                              >
                                <div
                                  className="relative dark:bg-gray-700 rounded-lg p-2"
                                  style={{ height: focusMode ? "585px" : "390px" }}
                                >
                                  <div className="flex items-center justify-center">
                                    <div className="text-center">
                                      <i className="pi pi-chart-line text-2xl text-gray-400 mb-2"></i>
                                      <p className="text-sm text-gray-500 dark:text-gray-400">Loading data...</p>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            ) : transformedFunnelData.length > 0 ? (
                              <div
                                className={`bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg ${
                                  focusMode ? "p-6" : "p-4"
                                }`}
                              >
                                <FunnelChart
                                  data={transformedFunnelData}
                                  showTitle={false}
                                  subtitle=""
                                  height={focusMode ? 585 : 390}
                                  loading={false}
                                />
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
                          </div>
                        );
                      })}
                    </div>

                    {/* Funnel Comparison Table */}
                    <FunnelPivotedTable
                      funnel={funnel}
                      chartData={chartData}
                      variantList={variantList}
                      loading={funnelLoading}
                      focusMode={focusMode}
                    />
                  </>
                ) : (
                  <Card className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
                    {funnelLoading ? (
                      <div
                        className="relative dark:bg-gray-700 rounded-lg p-2"
                        style={{ height: focusMode ? "585px" : "416px" }}
                      >
                        <div className="flex items-center justify-center">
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
            <TabHeaderTemplate
              title={
                editingFunnel ? `Edit ${editingFunnel.name || `Funnel ${editingFunnel.id}`}` : "Add Funnels"
              }
              icon="pi pi-plus"
              iconPosition="left"
              showActions={false}
              className="text-blue-800 dark:text-blue-400"
            />
          }
          headerClassName="p-0 border-none"
        >
          <ConfigureTab
            title={editingFunnel ? "Edit Funnel" : "Funnels"}
            icon="pi pi-filter-fill"
            description={
              editingFunnel
                ? `Edit the configuration for ${editingFunnel.name || `Funnel ${editingFunnel.id}`}`
                : "Configure experiment funnels"
            }
            buttonLabel={editingFunnel ? "Update Funnel" : "Configure Funnels"}
            dialogTitle={
              editingFunnel
                ? `Edit ${editingFunnel.name || `Funnel ${editingFunnel.id}`}`
                : "Configure Conversion Funnels"
            }
            onConfigure={handleAddFunnelsClick}
            formComponent={AbTestFunnelForm}
            formProps={{
              formData: funnelFormData,
              errors: funnelFormErrors,
              onInputChange: handleFunnelFormChange,
              loading: savingFunnels,
              funnels: funnelFormData.funnels,
              setFunnels: (funnels) => setFunnelFormData((prev) => ({ ...prev, funnels })),
              isEditing: !!editingFunnel,
              isAddMode: !editingFunnel, // true when not editing (i.e., from Add Funnel tab)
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
