import React, { useState, useEffect, useCallback, useRef } from "react";
import PropTypes from "prop-types";
import { TabView, TabPanel } from "primereact/tabview";
import { Stepper } from "primereact/stepper";
import { StepperPanel } from "primereact/stepperpanel";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { Card } from "primereact/card";
import ErrorMessage from "../../../ErrorMessage";
import FunnelChart from "../FunnelChart";
import { getFunnelsByExperiment, getExperimentFunnelChart } from "../../api/abTestFunnelApi";
import { conditionOptions } from "../../constants/experimentConfigConstants";

const FunnelPanel = ({
  experimentId,
  filterData,
  chartId = "funnel-panel",
}) => {
  // Ensure chartId is a string
  const safeChartId = String(chartId || "funnel-panel");
  const safeExperimentId = experimentId ? String(experimentId) : null;
  const [funnels, setFunnels] = useState([]);
  const [funnelChartData, setFunnelChartData] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [activeTabIndex, setActiveTabIndex] = useState(0);
  const [refreshCount, setRefreshCount] = useState(0);
  // Create a ref for each funnel to avoid conflicts
  const stepperRefs = useRef({});

  // Generate unique instance ID to prevent conflicts during panel collapse/expand
  const instanceId = React.useMemo(
    () => `${safeChartId}-${safeExperimentId || 'no-exp'}-${Math.random().toString(36).substr(2, 9)}`,
    [safeChartId, safeExperimentId]
  );

  // Memoize funnel data to prevent unnecessary re-renders
  const memoizedFunnels = React.useMemo(() => funnels, [funnels]);
  const memoizedFunnelChartData = React.useMemo(() => funnelChartData, [funnelChartData]);

  // Cleanup effect to prevent memory leaks
  React.useEffect(() => {
    return () => {
      // Clean up stepper refs
      stepperRefs.current = {};
      // Reset fetch tracking
      hasFetchedRef.current = false;
      lastFilterDataRef.current = null;
    };
  }, [instanceId]);

  // Reset fetch tracking when experiment ID changes
  React.useEffect(() => {
    hasFetchedRef.current = false;
    lastFilterDataRef.current = null;
  }, [safeExperimentId]);

  // Track if data has been fetched to prevent unnecessary API calls
  const hasFetchedRef = useRef(false);
  const lastFilterDataRef = useRef(null);

  // Fetch funnels for the experiment
  const fetchFunnels = useCallback(async () => {
    if (!safeExperimentId || loading || !filterData) return;

    // Check if we've already fetched data with the same filter
    const filterDataString = JSON.stringify(filterData);
    if (hasFetchedRef.current && lastFilterDataRef.current === filterDataString) {
      return; // Already fetched with same data
    }

    try {
      setLoading(true);
      const response = await getFunnelsByExperiment(safeExperimentId);

      // Handle different response formats
      let funnelsData;
      if (Array.isArray(response)) {
        // Direct array response
        funnelsData = response;
      } else if (response && Array.isArray(response.results)) {
        // Paginated response
        funnelsData = response.results;
      } else if (response && Array.isArray(response.data)) {
        // Response with data field
        funnelsData = response.data;
      } else {
        // Fallback - try to use response as is
        funnelsData = response || [];
      }

      // Ensure funnelsData is an array
      if (!Array.isArray(funnelsData)) {
        console.error("Unexpected response format:", response);
        setError("Invalid response format from server");
        return;
      }

      setFunnels(funnelsData);

      // Fetch chart data for each funnel
      const chartDataPromises = funnelsData.map(async (funnel) => {
        try {
          const chartData = await getExperimentFunnelChart(safeExperimentId, filterData, funnel.id);
          return { funnelId: funnel.id, data: chartData };
        } catch (err) {
          console.error(`Error fetching chart data for funnel ${funnel.id}:`, err);
          return { funnelId: funnel.id, data: null };
        }
      });

      const chartResults = await Promise.all(chartDataPromises);
      const chartDataMap = {};
      chartResults.forEach((result) => {
        if (result.data) {
          chartDataMap[result.funnelId] = result.data;
        }
      });
      setFunnelChartData(chartDataMap);

      // Mark as fetched and store filter data
      hasFetchedRef.current = true;
      lastFilterDataRef.current = filterDataString;
    } catch (err) {
      setError(err.message);
      console.error("Error fetching funnels:", err);
    } finally {
      setLoading(false);
    }
  }, [safeExperimentId, filterData, loading]);

  useEffect(() => {
    // Only fetch if we have a valid experiment ID and filter data, and we're not already loading
    if (safeExperimentId && filterData && !loading && Object.keys(filterData).length > 0) {
      fetchFunnels();
    }
  }, [safeExperimentId, filterData, refreshCount, fetchFunnels]);

  const handleRefresh = () => {
    // Reset fetch tracking to force a new API call
    hasFetchedRef.current = false;
    lastFilterDataRef.current = null;
    setRefreshCount((c) => c + 1);
  };

  // Transform funnel data for the new FunnelChart component
  const transformFunnelData = useCallback((funnel, chartData) => {
    if (!chartData || !chartData.funnel_charts || chartData.funnel_charts.length === 0) {
      return [];
    }

    const funnelData = chartData.funnel_charts.find((fc) => String(fc.funnel_id) === String(funnel.id));
    if (!funnelData || !funnelData.steps) {
      return [];
    }

    return funnelData.steps.map((step, index) => ({
      name: step.event_name,
      value: step.user_count,
      rate: step.user_rate,
      userCount: step.user_count,
      eventParams: step.params || [],
      stepIndex: index,
    }));
  }, []);

  // Generate table data for a funnel
  const getTableData = useCallback((funnel, chartData) => {
    if (!chartData || !chartData.funnel_charts) return [];

    const funnelData = chartData.funnel_charts.find((fc) => String(fc.funnel_id) === String(funnel.id));
    if (!funnelData || !funnelData.steps) return [];

    return funnelData.steps.map((step, index) => ({
      step_number: index + 1,
      event_name: step.event_name,
      user_count: step.user_count,
      user_rate: step.user_rate,
      params: step.params || [],
    }));
  }, []);

  // Handle funnel chart item click
  const handleFunnelItemClick = useCallback((data, index) => {
    console.log("Clicked funnel item:", data, "at index:", index);
    // Add any additional click handling logic here
  }, []);

  if (loading) {
    return (
      <div className="w-full bg-white dark:bg-gray-800 rounded-lg shadow border border-gray-200 dark:border-gray-700 p-6">
        <div className="text-center">
          <i className="pi pi-spin pi-spinner text-4xl text-gray-400 mb-3"></i>
          <p className="text-gray-500 dark:text-gray-400">Loading funnel data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full">
        <ErrorMessage message={error} onClose={() => setError(null)} />
      </div>
    );
  }

  if (memoizedFunnels.length === 0) {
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
        onTabChange={(e) => setActiveTabIndex(e.index)}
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
            className: "bg-green-500 h-0.5 rounded-full",
          },
        }}
        scrollable={true}
      >
        {memoizedFunnels.map((funnel, index) => {
          const chartData = memoizedFunnelChartData[funnel.id];
          const funnelChartData = transformFunnelData(funnel, chartData);
          const tableData = getTableData(funnel, chartData);

          return (
            <TabPanel
              key={`funnel-${String(funnel.id)}-tab`}
              header={funnel.name || `Funnel ${funnel.index + 1}`}
              className="p-2"
            >
              <div className="space-y-4">
                {/* Funnel Steps Configuration Display using Stepper */}
                <div className="mb-3">
                  <Stepper
                    key={`funnel-${String(funnel.id)}-stepper`}
                    ref={(el) => {
                      stepperRefs.current[String(funnel.id)] = el;
                    }}
                    orientation="vertical"
                    className="w-full"
                  >
                    {funnel.steps.map((step, stepIndex) => {
                      // Build the header text with highlighted event and parameters
                      let headerText = (
                        <span>
                          <span className="text-gray-500 dark:text-gray-400">Event </span>
                          <span className="font-semibold text-blue-600 dark:text-blue-400">{String(step.event || 'Unknown Event')}</span>
                        </span>
                      );

                      if (step.params && step.params.length > 0) {
                        const paramElements = step.params.map((param, paramIndex) => {
                          const operatorLabel =
                            conditionOptions.find((opt) => opt.value === param.operator)?.label || param.operator;
                          const valueText = Array.isArray(param.value) ? param.value.join(", ") : param.value;
                          return (
                            <React.Fragment key={`funnel-${String(funnel.id)}-step-${stepIndex}-param-${paramIndex}`}>
                              <span className="font-medium text-blue-600 dark:text-blue-400">{String(param.param || 'Unknown Param')}</span>
                              <span className="text-gray-500 dark:text-gray-400 mx-1">{operatorLabel}</span>
                              <span className="font-medium text-blue-600 dark:text-blue-400">{valueText}</span>
                              {paramIndex < step.params.length - 1 && (
                                <span className="text-gray-500 dark:text-gray-400 mx-2">and</span>
                              )}
                            </React.Fragment>
                          );
                        });

                        headerText = (
                          <span>
                            <span className="text-gray-500 dark:text-gray-400">Event </span>
                            <span className="font-semibold text-blue-600 dark:text-blue-400">{String(step.event || 'Unknown Event')}</span>
                            <span className="text-gray-500 dark:text-gray-400 mx-2">where</span>
                            {paramElements}
                          </span>
                        );
                      }

                      return <StepperPanel key={`funnel-${String(funnel.id)}-step-${stepIndex}`} header={headerText} />;
                    })}
                  </Stepper>
                </div>

                {/* Modern Funnel Chart */}
                {funnelChartData.length > 0 ? (
                  <FunnelChart
                    data={funnelChartData}
                    title={funnel.name || `Funnel ${funnel.index + 1}`}
                    subtitle="User conversion flow"
                    height={400}
                    onItemClick={handleFunnelItemClick}
                    loading={loading}
                  />
                ) : (
                  <Card className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
                    <div className="flex items-center justify-center h-80">
                      <div className="text-center">
                        <i className="pi pi-chart-line text-4xl text-gray-400 mb-3"></i>
                        <p className="text-gray-500 dark:text-gray-400">No chart data available for this funnel</p>
                      </div>
                    </div>
                  </Card>
                )}

                {/* Funnel Data Table */}
                {tableData.length > 0 && (
                  <Card className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
                    <div className="mb-0">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Funnel Metrics</h3>
                    </div>

                    <DataTable
                      key={`funnel-${String(funnel.id)}-table`}
                      value={tableData}
                      size="small"
                      className="w-full"
                      showGridlines={false}
                      rowHover
                      paginator={false}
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
  experimentId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  filterData: PropTypes.shape({
    // Add specific filter data properties as needed
    // This is a generic shape since filterData structure may vary
  }),
  chartId: PropTypes.string,
};

FunnelPanel.defaultProps = {
  chartId: "funnel-panel",
};

export default FunnelPanel; 