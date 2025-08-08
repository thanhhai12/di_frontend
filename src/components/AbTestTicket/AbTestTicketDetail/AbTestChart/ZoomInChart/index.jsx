import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import ErrorMessage from "../../../../ErrorMessage";
import { useEffect, useState, useMemo } from "react";
import { InputNumber } from "primereact/inputnumber";
import InsetSpinner from "../../../../InsetSpinner";
import { Button } from "primereact/button";
import { InputSwitch } from "primereact/inputswitch";
import LineChartTemplate from "../../../../Common/Charts/LineChartTemplate";
import { DATE_FORMATS } from "@/utils/dateUtils";
import "./zoom-in-chart.css";

function ZoomInChart({ ticketInfo, rawChartData, metricType, metricId }) {
  // Early return: If required props are missing, render nothing (prevents blank page on close)
  if (!ticketInfo || !rawChartData || !metricType || !metricId) {
    return null;
  }

  const showPercentage = metricType === "cvr_event_metric" || metricId === "app_remove";

  const [error, setError] = useState(null);
  const [chartData, setChartData] = useState({});
  const [fetchingChartData, setFetchingChartData] = useState(false);
  const [fetchingDChartData, setFetchingDChartData] = useState(false);
  const [compareMode, setCompareMode] = useState(false);
  const [distributionInterval, setDistributionInterval] = useState(1.0);

  // Dynamic step calculation based on metric value range
  const getDynamicStep = (currentValue) => {
    // Get the metric mean values to determine appropriate scale
    const metricMeans = formattedRawChartData?.map((variant) => parseFloat(variant.treatment_mean) || 0) || [];

    // Find the maximum mean to determine the data scale
    const maxMean = Math.max(...metricMeans, 0);

    // If we have no data, fall back to current value-based logic
    if (maxMean === 0) {
      if (currentValue > 0 && currentValue <= 1) return 0.1;
      if (currentValue <= 10) return 1;
      if (currentValue <= 100) return 10;
      if (currentValue <= 1000) return 100;
      return 1000;
    }

    // Base step size on the scale of the metric data
    if (maxMean <= 1) return 0.1;
    if (maxMean <= 100) return 1;
    if (maxMean > 100) return 10;
    return Math.pow(10, Math.floor(Math.log10(maxMean)) - 1); // Dynamic for larger values
  };
  // Distribution chart data state
  const [distributionChartDataRaw, setDistributionChartDataRaw] = useState(null);

  // AI Insights state
  const [insightDialogVisible, setInsightDialogVisible] = useState(false);
  const [insightLoading, setInsightLoading] = useState(false);
  const [insightText, setInsightText] = useState("");

  const formattedRawChartData = rawChartData?.variants;

  // Helper function to extract and normalize X values
  const extractXValues = (items) => {
    return items.map((item) => {
      const rawX = item.event_date || item.date_diff || item.floor_value;
      // Convert floor_value to number for proper sorting
      return item.floor_value !== undefined ? parseFloat(rawX) : rawX;
    });
  };

  // Helper function to determine if data should preserve original order
  const shouldPreserveOrder = (items, yValues) => {
    // Check for cumulative data pattern (increasing values over time)
    return (
      items.some((item) => item.date_diff !== undefined) &&
      yValues.some((val, idx) => idx > 0 && val >= yValues[idx - 1])
    );
  };

  // Helper function to sort data points
  const sortDataPoints = (xValues, yValues, preserveOrder = false) => {
    if (preserveOrder) {
      return xValues.map((x, index) => ({ x, y: yValues[index] }));
    }

    return xValues
      .map((x, index) => ({ x, y: yValues[index] }))
      .sort((a, b) => {
        const aNum = parseFloat(a.x);
        const bNum = parseFloat(b.x);
        if (!isNaN(aNum) && !isNaN(bNum)) {
          return aNum - bNum;
        }
        return String(a.x).localeCompare(String(b.x));
      });
  };

  // Helper function to normalize distribution data by filling gaps
  const normalizeDistributionData = (dataByVariant, interval) => {
    // Check if this is distribution data
    const isDistribution = Object.values(dataByVariant).some(items => 
      items && items.length > 0 && items[0].floor_value !== undefined
    );

    if (!isDistribution) {
      return dataByVariant; // Return as-is for non-distribution data
    }

    // Extract min and max floor_value across all variants
    let minFloorValue = Infinity;
    let maxFloorValue = -Infinity;

    Object.values(dataByVariant).forEach(items => {
      items.forEach(item => {
        if (item.floor_value !== undefined) {
          const floorValue = parseFloat(item.floor_value);
          minFloorValue = Math.min(minFloorValue, floorValue);
          maxFloorValue = Math.max(maxFloorValue, floorValue);
        }
      });
    });

    // If no valid floor_values found, return original data
    if (minFloorValue === Infinity || maxFloorValue === -Infinity) {
      return dataByVariant;
    }

    // Generate complete X-axis range based on interval
    const completeXValues = [];
    for (let x = minFloorValue; x <= maxFloorValue; x += interval) {
      completeXValues.push(parseFloat(x.toFixed(10))); // Handle floating point precision
    }

    // Normalize each variant's data
    const normalizedData = {};
    Object.keys(dataByVariant).forEach(variant => {
      const items = dataByVariant[variant];
      const itemsByFloorValue = {};
      
      // Create lookup map for existing data points
      items.forEach(item => {
        if (item.floor_value !== undefined) {
          const floorValue = parseFloat(item.floor_value);
          itemsByFloorValue[floorValue] = item;
        }
      });

      // Create complete dataset with gaps filled
      normalizedData[variant] = completeXValues.map(x => {
        const existingItem = itemsByFloorValue[x];
        if (existingItem) {
          return existingItem;
        } else {
          // Create placeholder item for missing data points
          return {
            variant: variant,
            floor_value: x,
            distribution: 0,
            chart_value: 0
          };
        }
      });
    });

    return normalizedData;
  };

  // Transform data for LineChartTemplate format
  const transformChartData = (rawData, compareMode, baseline) => {
    if (!rawData || !rawData.length) return { data: [] };

    // Group data by variant
    const dataByVariant = rawData.reduce((o, item) => {
      const variant = item.variant;
      if (!o[variant]) {
        o[variant] = [item];
      } else {
        o[variant] = o[variant].concat(item);
      }
      return o;
    }, {});

    // Normalize distribution data to fill gaps
    const normalizedDataByVariant = normalizeDistributionData(dataByVariant, distributionInterval);

    return {
      data: Object.keys(normalizedDataByVariant).map((key) => {
        const items = normalizedDataByVariant[key];

        // Format legend name based on variant number
        let legendName = key;
        const variantNumber = parseInt(key);
        if (!isNaN(variantNumber)) {
          legendName = variantNumber === 0 ? "Baseline" : `Variant ${variantNumber}`;
        }

        // Extract X and Y values
        const xValues = extractXValues(items);
        const yValues = items.map((item) => item.chart_value || item.distribution);

        // Determine sorting strategy and sort data
        const preserveOrder = shouldPreserveOrder(items, yValues);
        const sortedData = sortDataPoints(xValues, yValues, preserveOrder);

        const sortedX = sortedData.map((item) => item.x);
        const sortedY = sortedData.map((item) => item.y);

        return {
          x: sortedX,
          y:
            compareMode && baseline
              ? sortedY.map((value, index) => {
                  try {
                    const baselineItems = normalizedDataByVariant[baseline] || [];
                    
                    // Since data is now normalized and properly sorted, we can use index-based matching
                    if (baselineItems[index]) {
                      const baselineValue = baselineItems[index].chart_value || baselineItems[index].distribution;
                      return baselineValue !== 0 ? value / baselineValue - 1 : 0;
                    }
                    return 0;
                  } catch {
                    return 0;
                  }
                })
              : sortedY,
          name: legendName,
        };
      }),
    };
  };

  // Custom tooltip formatter for percentage values
  const createPercentageTooltipFormatter = (compareMode, showPercentage) => {
    return (params) => {
      if (!params || params.length === 0) return "";

      let result = `<div style="font-weight: 600; margin-bottom: 8px;">${params[0].axisValue}</div>`;

      params.forEach((param) => {
        let value;
        if (compareMode || showPercentage) {
          const numValue = parseFloat(param.value[1]);
          if (isNaN(numValue)) {
            value = "N/A";
          } else {
            value = `${(numValue * 100).toFixed(2)}%`;
          }
        } else {
          const numValue = parseFloat(param.value[1]);
          if (isNaN(numValue)) {
            value = "N/A";
          } else {
            value = numValue.toFixed(4);
          }
        }

        result += `
          <div style="display: flex; align-items: center; margin: 4px 0;">
            <span style="display: inline-block; width: 12px; height: 12px; border-radius: 50%; background-color: ${param.color}; margin-right: 8px;"></span>
            <span style="font-weight: 500; color: #e5e7eb;">${param.seriesName}:</span>
            <span style="margin-left: 8px; font-weight: 600;">${value}</span>
          </div>
        `;
      });

      return result;
    };
  };

  // Custom Y-axis config for percentage formatting
  const createPercentageYAxisConfig = (compareMode, showPercentage) => {
    // Only apply percentage formatting when explicitly requested
    if (!compareMode && !showPercentage) return {};

    const config = {
      axisLabel: {
        formatter: (value) => {
          const numValue = parseFloat(value);
          if (isNaN(numValue)) return "0%";
          return `${(numValue * 100).toFixed(0)}%`;
        },
        margin: 10,
        color: "#6b7280",
        fontWeight: 500,
        fontSize: 12,
      },
    };

    return config;
  };

  // Chart data transformations - Made reactive to compareMode changes
  const chartDataConfigs = useMemo(() => {
    // Common chart configuration - moved inside useMemo to be reactive
    const createChartConfig = (title, isDistribution = false, xAxisLabel, yAxisLabel = "Value") => ({
      title,
      loading: isDistribution ? fetchingDChartData || fetchingChartData : fetchingChartData,
      height: 250,
      xAxisLabel,
      yAxisLabel: String(yAxisLabel),
      showToolbox: true,
      customTooltipFormatter: isDistribution
        ? createPercentageTooltipFormatter(false, false)
        : compareMode
        ? createPercentageTooltipFormatter(true, true)
        : undefined, // Use default formatter in LineChartTemplate
      yAxisConfig: isDistribution
        ? {}
        : compareMode
        ? createPercentageYAxisConfig(true, true)
        : {
            axisLabel: {
              formatter: (value) => {
                const numValue = parseFloat(value);
                if (isNaN(numValue)) return "0";

                // Dynamic rounding based on value range
                const absValue = Math.abs(numValue);
                if (absValue <= 1) {
                  return numValue.toFixed(2); // 2 decimals for values <= 1
                } else if (absValue <= 100) {
                  return numValue.toFixed(1); // 1 decimal for values <= 100
                } else {
                  return Math.round(numValue).toString(); // Integer for values > 100
                }
              },
              margin: 10,
              color: "#6b7280",
              fontWeight: 500,
              fontSize: 12,
            },
            axisLine: {
              show: true,
              lineStyle: {
                color: "#adb5bd", // Matches LineChartTemplate light theme
                width: 1,
              },
            },
            axisTick: {
              show: true,
              lineStyle: {
                color: "#adb5bd", // Matches LineChartTemplate light theme
                width: 1,
              },
              length: 6,
            },
            splitLine: {
              lineStyle: {
                color: "#e9ecef", // Matches LineChartTemplate light theme
                type: "dotted",
                width: 1,
                opacity: 0.6,
              },
            },
          },
    });

    return {
      metricByDate: {
        data: transformChartData(chartData?.metric_by_date || [], compareMode, ticketInfo.baseline || "0"),
        config: {
          ...createChartConfig("Metrics by Date", false, "Date"),
          formatDates: true,
          dateFormat: DATE_FORMATS.DD_MM_YY,
        },
      },
      metricByDateDiff: {
        data: transformChartData(chartData?.metrics_by_date_diff || [], compareMode, ticketInfo.baseline || "0"),
        config: createChartConfig("Metrics by Date Diff", false, "Days Since Entry"),
      },
      metricByDateDiffCumsum: {
        data: transformChartData(chartData?.metrics_by_date_diff_cumsum || [], compareMode, ticketInfo.baseline || "0"),
        config: createChartConfig("Metric Cumsum", false, "Days Since Entry"),
      },
      distribution: {
        data: transformChartData(
          distributionChartDataRaw || chartData?.distribution || [],
          compareMode,
          ticketInfo.baseline || "0"
        ),
        config: {
          ...createChartConfig(
            "Metric Distribution",
            true,
            "Value Range",
          ),
          // Override distribution chart config for compare mode
          customTooltipFormatter: compareMode 
            ? createPercentageTooltipFormatter(true, true)
            : createPercentageTooltipFormatter(false, false),
          yAxisConfig: compareMode 
            ? createPercentageYAxisConfig(true, true)
            : {},
        },
      },
    };
  }, [
    chartData,
    compareMode,
    distributionChartDataRaw,
    ticketInfo.baseline,
    showPercentage,
    fetchingChartData,
    fetchingDChartData,
  ]);

  // Extract distribution summary data for the table
  const getDistributionAverage = () => {
    const rawDistributionData = distributionChartDataRaw || chartData?.distribution || [];
    if (!rawDistributionData || !rawDistributionData.length) return [];

    const dataByVariant = rawDistributionData.reduce((o, item) => {
      const variant = item.variant;
      if (!o[variant]) {
        o[variant] = [item];
      } else {
        o[variant] = o[variant].concat(item);
      }
      return o;
    }, {});

    return Object.keys(dataByVariant)
      .map((key) => {
        const items = dataByVariant[key];
        if (!items || items.length === 0) return null;

        const firstItem = items[0];
        return {
          variant: key,
          mean: firstItem.mean?.toFixed(4) || "0.0000",
          median: (firstItem.median || firstItem.approximate_median)?.toFixed(4) || "0.0000",
        };
      })
      .filter(Boolean);
  };

  const distributionAverage = useMemo(
    () => getDistributionAverage(),
    [distributionChartDataRaw, chartData?.distribution]
  );

  useEffect(() => {
    const fetchChartData = async () => {
      setChartData([]);
      try {
        if (!ticketInfo || !metricType || !metricId) {
          return;
        }
        setFetchingChartData(true);
        const base_url = window.env.API_URL;
        let url_builder = `${base_url}/api/ab-test/custom-report/metrics-zoom-in`;
        url_builder += `?id=${ticketInfo.id}`;
        url_builder += `&metric_type=${metricType}`;
        url_builder += `&metric_id=${metricId}`;

        const response = await fetch(url_builder);
        const data = await response.json();
        if (!response.ok) {
          setError(data);
          setFetchingChartData(false);
          return;
        } else {
          setChartData(data);
          console.log(data.sql[0]);
        }
        setFetchingChartData(false);
      } catch (error) {
        console.error("Error fetching projects:", error);
      }
    };

    fetchChartData();
  }, [ticketInfo, metricType, metricId]);

  const getDistributionChartDataRaw = async () => {
    if (fetchingChartData) return;
    setDistributionChartDataRaw([]);
    setFetchingDChartData(true);
    const base_url = window.env.API_URL;
    let url_builder = `${base_url}/api/ab-test/custom-report/distribution-chart`;
    url_builder += `?id=${ticketInfo.id}`;
    url_builder += `&metric_type=${metricType}`;
    url_builder += `&metric_id=${metricId}`;
    url_builder += `&interval=${distributionInterval}`;

    const response = await fetch(url_builder);
    const data = await response.json();
    if (response.ok) {
      setDistributionChartDataRaw(data.data);
    } else {
      setError(data);
    }
    setFetchingDChartData(false);
  };

  // --- Helper: Color mapping for variants ---
  const variantColors = {
    0: "#2563eb", // blue-600
    1: "#10b981", // emerald-500
    2: "#f59e42", // orange-400
    default: "#64748b", // slate-500
  };
  const getVariantColor = (variant) => variantColors[variant] || variantColors.default;

  // --- Helper: Find most impactful variant (highest |diff|, not baseline) ---
  const impactfulVariant =
    formattedRawChartData &&
    formattedRawChartData
      .filter((v) => v.variant !== (ticketInfo?.baseline || "0"))
      .sort((a, b) => Math.abs(Number(b.diff)) - Math.abs(Number(a.diff)))[0];

  // --- Metric Cards Data ---
  const baselineVariant =
    formattedRawChartData && formattedRawChartData.find((v) => v.variant === (ticketInfo?.baseline || "0"));

  // Metric card configuration
  const createMetricCard = (label, value, color, icon = null, visualization = null) => ({
    label,
    value,
    color,
    icon,
    visualization,
  });

  const metricCards = impactfulVariant
    ? [
        createMetricCard("Mean", impactfulVariant.treatment_mean, getVariantColor(impactfulVariant.variant)),
        createMetricCard(
          "Diff vs Baseline",
          `${(impactfulVariant.diff * 100).toFixed(2)}%`,
          impactfulVariant.diff > 0 ? "text-green-600" : impactfulVariant.diff < 0 ? "text-red-600" : "text-gray-600"
        ),
        createMetricCard(
          "p-value",
          impactfulVariant.p_value,
          impactfulVariant.is_significant ? "text-green-600" : "text-gray-600"
        ),
        createMetricCard("T-stat", impactfulVariant.t_stat),
        createMetricCard(
          "CI 95%",
          null,
          null,
          null,
          <div className="mt-2">
            <div className="relative w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-1 h-2 bg-blue-500 rounded-full"></div>
              </div>
              <div className="absolute inset-0 flex items-center">
                <div className="w-full h-1 bg-blue-400/30 rounded-full"></div>
              </div>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-2 h-2 bg-blue-600 rounded-full shadow-sm"></div>
              </div>
            </div>
            <div className="flex justify-between text-xs text-gray-600 dark:text-gray-300 mt-1">
              {(() => {
                let ci95 = impactfulVariant.ci_95_pct;
                let lower = "N/A";
                let upper = "N/A";
                if (Array.isArray(ci95) && ci95.length >= 2) {
                  lower = `${(ci95[0] * 100).toFixed(2)}%`;
                  upper = `${(ci95[1] * 100).toFixed(2)}%`;
                } else if (typeof ci95 === "string" && ci95.includes(",")) {
                  const parts = ci95.split(",");
                  const lowerNum = parseFloat(parts[0]);
                  const upperNum = parseFloat(parts[1]);
                  if (!isNaN(lowerNum) && !isNaN(upperNum)) {
                    lower = `${(lowerNum * 100).toFixed(2)}%`;
                    upper = `${(upperNum * 100).toFixed(2)}%`;
                  }
                }
                return (
                  <>
                    <span>{lower}</span>
                    <span>{upper}</span>
                  </>
                );
              })()}
            </div>
          </div>
        ),
        createMetricCard(
          "CI 99%",
          null,
          null,
          null,
          <div className="mt-2">
            <div className="relative w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-1 h-2 bg-green-500 rounded-full"></div>
              </div>
              <div className="absolute inset-0 flex items-center">
                <div className="w-full h-1 bg-green-400/30 rounded-full"></div>
              </div>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-2 h-2 bg-green-600 rounded-full shadow-sm"></div>
              </div>
            </div>
            <div className="flex justify-between text-xs text-gray-600 dark:text-gray-300 mt-1">
              {(() => {
                let ci99 = impactfulVariant.ci_99_pct;
                let lower = "N/A";
                let upper = "N/A";
                if (Array.isArray(ci99) && ci99.length >= 2) {
                  lower = `${(ci99[0] * 100).toFixed(2)}%`;
                  upper = `${(ci99[1] * 100).toFixed(2)}%`;
                } else if (typeof ci99 === "string" && ci99.includes(",")) {
                  const parts = ci99.split(",");
                  const lowerNum = parseFloat(parts[0]);
                  const upperNum = parseFloat(parts[1]);
                  if (!isNaN(lowerNum) && !isNaN(upperNum)) {
                    lower = `${(lowerNum * 100).toFixed(2)}%`;
                    upper = `${(upperNum * 100).toFixed(2)}%`;
                  }
                }
                return (
                  <>
                    <span>{lower}</span>
                    <span>{upper}</span>
                  </>
                );
              })()}
            </div>
          </div>
        ),
      ]
    : [];

  // Table common props
  const tableCommonProps = {
    style: { fontSize: "12px" },
    className: "p-datatable-sm sticky-header",
    scrollable: true,
    scrollHeight: "220px",
    sortMode: "multiple",
    removableSort: true,
  };

  // Significance badge template
  const significanceBodyTemplate = (rowData) =>
    rowData.is_significant ? (
      <span className="inline-flex items-center px-2 py-0.5 rounded bg-green-100 text-green-700 text-xs">
        ✔ Significant
      </span>
    ) : (
      <span className="inline-flex items-center px-2 py-0.5 rounded bg-red-100 text-red-700 text-xs">
        ✖ Not Significant
      </span>
    );

  // CI formatter
  const formatCI = (ciValue) => {
    if (typeof ciValue === "string" && ciValue.includes(",")) {
      const parts = ciValue.split(",");
      const lower = parseFloat(parts[0]);
      const upper = parseFloat(parts[1]);
      if (!isNaN(lower) && !isNaN(upper)) {
        return `[${(lower * 100).toFixed(2)}%, ${(upper * 100).toFixed(2)}%]`;
      }
    } else if (Array.isArray(ciValue) && ciValue.length >= 2) {
      const lower = parseFloat(ciValue[0]);
      const upper = parseFloat(ciValue[1]);
      if (!isNaN(lower) && !isNaN(upper)) {
        return `[${(lower * 100).toFixed(2)}%, ${(upper * 100).toFixed(2)}%]`;
      }
    }
    return ciValue || "N/A";
  };

  const [analysisResult, setAnalysisResult] = useState("");

  const getInsights = async () => {
    setInsightLoading(true);
    setAnalysisResult("");
    try {
      const prompt = `Analyze the following A/B test data for metric ${metricType} (ID: ${metricId}) from ticket ${
        ticketInfo.id
      }.  Provide a concise summary of key findings, focusing on statistically significant results and practical impact. Data includes:
      - Raw data: ${JSON.stringify(formattedRawChartData)}
      - Metric by Date data: ${JSON.stringify(chartDataConfigs.metricByDate.data)}
      - Metric Distribution data: ${JSON.stringify(chartDataConfigs.distribution.data)}

      Focus on:
      - Which variant(s) performed significantly better or worse than the baseline?
      - What is the practical impact of the changes (positive or negative)?
      - Are there any trends or patterns evident in the time series data?
      - Any caveats or limitations to the analysis?

      Provide the analysis in a paragraph.`;

      // Replace 'YOUR_GEMINI_API_KEY' with your actual Gemini API key
      const geminiApiKey = env.GEMINI_API_KEY;
      const geminiApiUrl = `https://generativelanguage.googleapis.com/v1/models/gemini-2.0-flash:generateContent?key=${geminiApiKey}`;

      const response = await fetch(geminiApiUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [{ text: prompt }],
            },
          ],
          generationConfig: {
            temperature: 0.4,
            topK: 32,
            topP: 1,
            maxOutputTokens: 2048,
          },
          safetySettings: [
            {
              category: "HARM_CATEGORY_HARASSMENT",
              threshold: "BLOCK_MEDIUM_AND_ABOVE",
            },
            {
              category: "HARM_CATEGORY_HATE_SPEECH",
              threshold: "BLOCK_MEDIUM_AND_ABOVE",
            },
            {
              category: "HARM_CATEGORY_SEXUALLY_EXPLICIT",
              threshold: "BLOCK_MEDIUM_AND_ABOVE",
            },
            {
              category: "HARM_CATEGORY_DANGEROUS_CONTENT",
              threshold: "BLOCK_MEDIUM_AND_ABOVE",
            },
          ],
        }),
      });

      const data = await response.json();

      if (response.ok && data.candidates && data.candidates.length > 0) {
        setAnalysisResult(data.candidates[0].content.parts[0].text);
      } else {
        console.error("Gemini API Error:", data);
        setAnalysisResult(
          `Error fetching insights.  Check console for details. ${data.error?.message || "Unknown error"}`
        );
      }
    } catch (err) {
      console.error("Error fetching Gemini insights:", err);
      setAnalysisResult(`Error fetching insights: ${err.message}`);
    } finally {
      setInsightLoading(false);
    }
  };

  // --- Helper: Download all data as CSV ---
  const downloadAllDataAsCSV = () => {
    // Helper to convert array of objects to CSV
    const toCSV = (arr) => {
      if (!arr || !arr.length) return "";
      const keys = Object.keys(arr[0]);
      const csvRows = [
        keys.join(","),
        ...arr.map((row) =>
          keys
            .map((k) => {
              const val = row[k];
              if (typeof val === "string" && (val.includes(",") || val.includes('"'))) {
                return `"${val.replace(/"/g, '""')}"`;
              }
              return val;
            })
            .join(",")
        ),
      ];
      return csvRows.join("\n");
    };

    // Prepare all data
    const allData = {
      raw_chart_data: formattedRawChartData,
      distribution_summary: distributionAverage,
      metric_by_date: chartData?.metric_by_date || [],
      metric_by_date_diff: chartData?.metrics_by_date_diff || [],
      metric_by_date_diff_cumsum: chartData?.metrics_by_date_diff_cumsum || [],
      distribution: distributionChartDataRaw || chartData?.distribution || chartData?.metric_value || [],
    };

    // Create a single CSV string with section headers
    let csvContent = "";
    Object.entries(allData).forEach(([section, dataArr]) => {
      csvContent += `### ${section}\n`;
      csvContent += toCSV(dataArr) + "\n\n";
    });

    // Download as file
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ab_test_data_ticket_${ticketInfo?.id || "unknown"}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Render metric card
  const renderMetricCard = (card) => (
    <div
      key={card.label}
      className="flex flex-col p-4 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-md transition-shadow duration-200"
    >
      <span className="text-xs text-gray-500 dark:text-gray-400 font-medium mb-2 uppercase tracking-wide">
        {card.label}
      </span>
      <div className="flex items-center gap-4">
        <span className={`text-xl font-bold ${card.color?.startsWith("text-") ? card.color : ""}`}>{card.value}</span>
        {card.icon}
        {card.label === "Diff vs Baseline" && (
          <span
            className={`text-lg ${
              impactfulVariant.diff > 0
                ? "text-green-600 dark:text-green-400"
                : impactfulVariant.diff < 0
                ? "text-red-600 dark:text-red-400"
                : "text-gray-500 dark:text-gray-400"
            }`}
          >
            {impactfulVariant.diff > 0 ? "↗" : impactfulVariant.diff < 0 ? "↘" : "→"}
          </span>
        )}
      </div>
      {card.label === "p-value" && (
        <span
          className={`mt-2 text-xs rounded-full px-3 py-1 font-medium ${
            impactfulVariant?.is_significant
              ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300"
              : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300"
          }`}
        >
          {impactfulVariant?.is_significant ? "✔ Significant" : "✖ Not Significant"}
        </span>
      )}
      {card.visualization && card.visualization}
    </div>
  );

  // Render chart with built-in card layout
  const renderChart = (chartKey, title) => {
    const config = chartDataConfigs[chartKey];
    
    // Create card actions for distribution chart
    const cardActions = chartKey === "distribution" ? (
      <div className="flex items-center gap-1 bg-white dark:bg-blue-800 rounded-xl pl-1 pr-1 border border-gray-200/50 dark:border-gray-600/50">
        <span className="text-xs text-gray-600 dark:text-gray-300 font-sm">Interval:</span>
        <InputNumber
          value={distributionInterval}
          min={0.01}
          step={getDynamicStep(distributionInterval)}
          onValueChange={(e) => setDistributionInterval(e.value)}
          mode="decimal"
          showButtons
          buttonLayout="horizontal"
          decrementButtonClassName="p-button-text p-button-sm hover:bg-gray-100 dark:hover:bg-gray-700"
          incrementButtonClassName="p-button-text p-button-sm hover:bg-gray-100 dark:hover:bg-gray-700"
          inputStyle={{
            width: "80px",
            padding: "2px 4px",
            fontSize: "12px",
            border: "1px solid #e5e7eb",
            backgroundColor: "transparent",
          }}
          disabled={fetchingChartData}
          placeholder="0.01"
          aria-label="Distribution Interval"
        />
        <Button
          icon="pi pi-refresh"
          className="p-button-text p-button-sm hover:bg-gray-100 dark:hover:bg-gray-700"
          onClick={getDistributionChartDataRaw}
          disabled={fetchingChartData}
          tooltip="Reload Distribution"
          tooltipOptions={{ position: "top" }}
        />
      </div>
    ) : null;

    return (
      <LineChartTemplate 
        {...config.config} 
        chartData={config.data}
        title={title}
        showHeader={true}
        headerActions={cardActions}
      />
    );
  };

  return (
    <div className="zoom-in-chart relative">
      {/* Modern Header with Actions */}
      <div className="flex flex-col p-2 lg:flex-row lg:items-center lg:justify-end gap-4">
        {/* Action Bar */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
          {/* Compare Mode Toggle */}
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Default</span>
            <InputSwitch
              checked={compareMode}
              onChange={(e) => setCompareMode(e.value)}
              disabled={fetchingChartData}
              className="scale-90 p-0"
            />
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Compare</span>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2">
            <Button
              icon="pi pi-lightbulb"
              label="Get Insights"
              className="p-button-primary p-button-sm"
              onClick={getInsights}
              disabled={insightLoading || fetchingChartData}
              loading={insightLoading}
            />
            <Button
              icon="pi pi-download"
              className="p-button-outlined p-button-sm"
              onClick={downloadAllDataAsCSV}
              disabled={fetchingChartData}
              tooltip="Download all data as CSV"
              tooltipOptions={{ position: "top" }}
            />
          </div>
        </div>
      </div>

      {/* AI Insights Section with Improved Styling */}
      {insightLoading ? (
        <div className="mb-6 p-4 rounded-xl bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border border-blue-200 dark:border-blue-800 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-2 h-6 bg-blue-500 rounded-full"></div>
            <h6 className="font-semibold text-blue-700 dark:text-blue-300">AI Analysis</h6>
            <div className="flex-1"></div>
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-500"></div>
          </div>
          <p className="text-sm text-blue-600 dark:text-blue-400 ml-5">Analyzing your data...</p>
        </div>
      ) : (
        analysisResult && (
          <div className="mb-6 p-4 rounded-xl bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 border border-green-200 dark:border-green-800 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="w-2 h-6 bg-green-500 rounded-full"></div>
              <h6 className="font-semibold text-green-700 dark:text-green-300">AI Insights</h6>
              <div className="flex-1"></div>
              <i className="pi pi-check-circle text-green-500"></i>
            </div>
            <p className="text-sm text-green-600 dark:text-green-400 ml-5 leading-relaxed">{analysisResult}</p>
          </div>
        )
      )}

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-7 gap-2">
        {/* Left Column: Metric Cards */}
        <div className="lg:col-span-1 p-2">
          {/* Header */}
          <div className="flex items-center gap-3 mb-4">
            <div className="w-1 h-6 bg-gradient-to-b from-blue-500 to-blue-600 rounded-full"></div>
            <h3 className="text-base font-bold text-gray-900 dark:text-gray-100">Winner Stats</h3>
          </div>
          <div className="flex flex-col h-full">
            <div className="flex flex-col gap-3 flex-1">{metricCards.map(renderMetricCard)}</div>
          </div>
        </div>

        {/* Right Column: Charts and Tables */}
        <div className="lg:col-span-6 p-2">
          {/* Charts Grid with Card Layout */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            {renderChart("metricByDate", "Metric by Date")}
            {renderChart("metricByDateDiff", "Metric by Date Diff")}
            {renderChart("metricByDateDiffCumsum", "Cummulative Metric by Date Diff")}
            {renderChart("distribution", "Metric Distribution")}
          </div>

          {/* Tables Section with Card Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
            {/* Raw Chart Data Table */}
            <div className="lg:col-span-3">
              <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-md transition-shadow duration-200 p-4">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-1 h-5 bg-purple-500 rounded-full"></div>
                  <h5 className="text-sm font-semibold text-gray-700 dark:text-gray-200">Raw Chart Data</h5>
                </div>
                <DataTable
                  value={formattedRawChartData}
                  {...tableCommonProps}
                  scrollHeight="200px"
                  rows={formattedRawChartData?.length || 0}
                  paginator={false}
                  className="border-0"
                >
                  <Column field="variant" header="Variant" style={{ width: "80px" }} />
                  <Column field="treatment_mean" header="Treatment Mean" sortable />
                  <Column field="baseline_mean" header="Baseline Mean" />
                  <Column
                    field="diff"
                    header="Diff"
                    sortable
                    body={(rowData) => `${(rowData.diff * 100).toFixed(2)}%`}
                  />
                  <Column field="t_stat" header="T Stat" sortable />
                  <Column field="p_value" header="P Value" sortable />
                  <Column field="ci_95_pct" header="CI 95%" body={(rowData) => formatCI(rowData.ci_95_pct)} />
                  <Column field="ci_99_pct" header="CI 99%" body={(rowData) => formatCI(rowData.ci_99_pct)} />
                  <Column field="is_significant" header="Significant" body={significanceBodyTemplate} />
                </DataTable>
              </div>
            </div>

            {/* Distribution Summary Table */}
            <div className="lg:col-span-1">
              <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-md transition-shadow duration-200 p-4 relative">
                <InsetSpinner loading={fetchingDChartData || fetchingChartData} />
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-1 h-5 bg-emerald-500 rounded-full"></div>
                  <h5 className="text-sm font-semibold text-gray-700 dark:text-gray-200">Distribution Summary</h5>
                </div>
                <DataTable
                  value={distributionAverage}
                  {...tableCommonProps}
                  scrollHeight="200px"
                  rows={distributionAverage.length}
                  paginator={false}
                  className="border-0"
                >
                  <Column field="variant" header="Variant" style={{ width: "80px" }} />
                  <Column field="mean" header="Mean" sortable />
                  <Column field="median" header="Median" sortable />
                </DataTable>
              </div>
            </div>
          </div>
        </div>
      </div>

      {error && <ErrorMessage message={error} onClose={() => setError(null)} duration={10000} />}
    </div>
  );
}

export default ZoomInChart;
