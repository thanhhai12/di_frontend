import React, { useState, useEffect, useCallback, useRef } from "react";
import { TabView, TabPanel } from "primereact/tabview";
import { Card } from "primereact/card";
import ReactECharts from "echarts-for-react";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { ColumnGroup } from "primereact/columngroup";
import { Row } from "primereact/row";
import { Stepper } from "primereact/stepper";
import { StepperPanel } from "primereact/stepperpanel";
import ErrorMessage from "../../../ErrorMessage";
import { getFunnelsByExperiment, getExperimentFunnelChart } from "../../api/abTestFunnelApi";
import { conditionOptions } from "../../constants/experimentConfigConstants";

const FunnelCharts = ({ experimentId, filterData, chartId = "funnel-charts" }) => {
  // Ensure chartId is a string
  const safeChartId = String(chartId || "funnel-charts");
  // Ensure experimentId is a number or string
  const safeExperimentId = experimentId ? String(experimentId) : null;
  // Generate unique instance ID to prevent conflicts during panel collapse/expand
  const instanceId = React.useMemo(
    () => `${safeChartId}-${safeExperimentId || 'no-exp'}-${Math.random().toString(36).substr(2, 9)}`,
    [safeChartId, safeExperimentId]
  );

  // Cleanup effect to prevent memory leaks
  React.useEffect(() => {
    return () => {
      // Clean up stepper refs
      stepperRefs.current = {};
    };
  }, [instanceId]);

  const [funnels, setFunnels] = useState([]);
  const [funnelChartData, setFunnelChartData] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [activeTabIndex, setActiveTabIndex] = useState(0);
  const [refreshCount, setRefreshCount] = useState(0);
  // Create a ref for each funnel to avoid conflicts
  const stepperRefs = useRef({});

  // Fetch funnels for the experiment
  const fetchFunnels = useCallback(async () => {
    if (!safeExperimentId) return;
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
    } catch (err) {
      setError(err.message);
      console.error("Error fetching funnels:", err);
    } finally {
      setLoading(false);
    }
  }, [safeExperimentId, filterData]);

  useEffect(() => {
    fetchFunnels();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [safeExperimentId, filterData, refreshCount]);

  const handleRefresh = () => {
    setRefreshCount((c) => c + 1);
  };

  // Calculate chart data for a specific funnel
  const calculateChartData = useCallback(
    (funnel, chartData) => {
      if (!chartData || !chartData.funnel_charts || chartData.funnel_charts.length === 0) {
        return null;
      }

      const funnelData = chartData.funnel_charts.find((fc) => String(fc.funnel_id) === String(funnel.id));
      if (!funnelData || !funnelData.steps) {
        return null;
      }

      const data = funnelData.steps.map((step, index) => ({
        value: step.user_count,
        name: step.event_name,
        rate: step.user_rate,
        eventParams: step.params || [],
        stepIndex: index,
      }));

             return {
         id: `${instanceId}-funnel-${String(funnel.id)}`,
        tooltip: {
          trigger: "item",
          backgroundColor: "#fff",
          borderColor: "#e0e7ef",
          borderWidth: 1,
          textStyle: {
            color: "#222",
            fontSize: 13,
          },
          extraCssText: "box-shadow: 0 2px 12px rgba(0,0,0,0.08); border-radius: 10px;",
          formatter: function (params) {
            const stepIndex = params.dataIndex;
            const prevCount = stepIndex > 0 && data[stepIndex - 1] ? data[stepIndex - 1].value : null;
            const currCount = params.value;
            let churnRate = null;
            if (prevCount && prevCount > 0) {
              churnRate = 1 - currCount / prevCount;
            }

            const ep = params.data.eventParams
              .filter((ep) => ep.param && ep.value)
              .map(
                (ep) =>
                  `<span style="color:#2563eb;font-weight:bold;">${ep.param}</span> 
              <span style="color:#64748b;">${conditionOptions.find((opt) => opt.value === ep.operator)?.label || ""
                  }</span> 
              <span style="color:#059669;">${Array.isArray(ep.value) ? ep.value.join(", ") : ep.value}</span>`
              )
              .join("<br/>");

            return `
            <div style="padding:8px 0;">
              <div style="font-size:16px;font-weight:bold;color:#2563eb;">${params.name}</div>
              <div style="margin:4px 0;">
                <span style="color:#64748b;">👤 Users:</span> <span style="font-weight:bold;">${params.value}</span>
              </div>
              <div style="margin:4px 0;">
                <span style="color:#64748b;">📊 Rate:</span> <span style="font-weight:bold;">${(
                params.data.rate * 100
              ).toFixed(2)}%</span>
              </div>
              ${churnRate !== null
                ? `
              <div style="margin:4px 0;">
                <span style="color:#64748b;">💔 Churn Rate:</span> <span style="font-weight:bold;color:#ef4444;">${(
                  churnRate * 100
                ).toFixed(2)}%</span>
              </div>
              `
                : ""
              }
              ${ep ? `<div style="margin-top:8px;"><span style="color:#64748b;">🔎 Params:</span><br/>${ep}</div>` : ""}
            </div>
          `;
          },
        },
        title: {
          text: funnelData.funnel_name || `Funnel ${funnel.index + 1}`,
          left: "center",
          textStyle: {
            color: "#333",
            fontSize: 15,
            fontWeight: "bold",
          },
        },
        series: [
          {
            type: "funnel",
            left: "39%",
            top: 40,
            bottom: 20,
            width: "60%",
            sort: "descending",
            funnelAlign: "right",
            gap: 6,
            label: {
              show: true,
              position: "left",
              fontSize: 14,
              color: "#fff",
              formatter: function (params) {
                const totalEp = params.data.eventParams.filter((ep) => ep.param && ep.value).length;
                return `{name|${params.name.length > 18 ? params.name.slice(0, 18) + "..." : params.name
                  }} {ep|+${totalEp} param${totalEp > 1 ? "s" : ""}}
{users|Users: }{users_v|${params.value}} {rate|| Rate: }{rate_v|${(params.data.rate * 100).toFixed(2)}%}`;
              },
              rich: {
                name: {
                  color: "#333",
                  fontSize: 12,
                  fontWeight: "bold",
                  lineHeight: 20,
                },
                users: {
                  color: "#666",
                  fontSize: 10,
                  lineHeight: 20,
                  padding: [0, 0, 0, 0],
                },
                users_v: {
                  color: "#666",
                  fontSize: 10,
                  fontWeight: "bold",
                },
                rate: {
                  color: "#666",
                  fontSize: 10,
                  padding: [0, 0, 0, 0],
                },
                rate_v: {
                  color: "#666",
                  fontSize: 10,
                  fontWeight: "bold",
                },
                ep: {
                  color: "#666",
                  fontSize: 10,
                  padding: [0, 0, 0, 0],
                  fontStyle: "italic",
                },
              },
            },
            itemStyle: {
              borderRadius: 8,
              borderColor: "#fff",
              borderWidth: 2,
              shadowColor: "rgba(0, 0, 0, 0.1)",
              shadowBlur: 5,
            },
            emphasis: {
              label: {
                fontSize: 16,
                fontWeight: "bold",
              },
            },
            data: data,
          },
        ],
      };
    },
    [instanceId]
  );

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

  if (error) {
    return (
      <div className="w-full">
        <ErrorMessage message={error} onClose={() => setError(null)} />
      </div>
    );
  }

  if (funnels.length === 0) {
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
        {funnels.map((funnel, index) => {
          const chartData = funnelChartData[funnel.id];
          const chartOption = calculateChartData(funnel, chartData);
          const tableData = getTableData(funnel, chartData);

                    // Generate unique chart option to prevent conflicts
          const uniqueChartOption = chartOption
            ? {
                ...chartOption,
                id: `${instanceId}-funnel-${String(funnel.id)}-chart-${index}`,
              }
            : null;

          return (
            <TabPanel
              key={`${instanceId}-funnel-${String(funnel.id)}-tab-${index}`}
              header={funnel.name || `Funnel ${funnel.index + 1}`}
              className="p-2"
            >
              <div className="space-y-4">
                {/* Funnel Steps Configuration Display using Stepper */}
                <div className="mb-3">
                                     <Stepper
                     key={`${instanceId}-funnel-${String(funnel.id)}-stepper`}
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
                             <React.Fragment key={`${instanceId}-funnel-${String(funnel.id)}-step-${stepIndex}-param-${paramIndex}`}>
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

                                             return <StepperPanel key={`${instanceId}-funnel-${String(funnel.id)}-step-${stepIndex}-${String(step.event || 'unknown')}`} header={headerText} />;
                    })}
                  </Stepper>
                </div>

                {/* Funnel Chart */}
                {uniqueChartOption ? (
                  <Card className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
                    <div className="flex items-center justify-center h-80">
                      <ReactECharts
                        key={`${instanceId}-funnel-${String(funnel.id)}-chart-${index}`}
                        option={uniqueChartOption}
                        style={{ height: "100%", width: "100%" }}
                      />
                    </div>
                  </Card>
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
                      key={`${instanceId}-funnel-${String(funnel.id)}-table`}
                      value={tableData}
                      size="small"
                      className="w-full"
                      headerColumnGroup={
                        <ColumnGroup>
                          <Row>
                            <Column header="Step" />
                            <Column header="Event Name" />
                            <Column header="User Count" />
                            <Column header="Conversion Rate" />
                          </Row>
                        </ColumnGroup>
                      }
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

export default FunnelCharts;
