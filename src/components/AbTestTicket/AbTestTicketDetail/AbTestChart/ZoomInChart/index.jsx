import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import ErrorMessage from '../../../../ErrorMessage';
import { useEffect, useState, useRef } from 'react';
import './zoom-in-chart.css';
import Plot from 'react-plotly.js';
import { InputNumber } from 'primereact/inputnumber';
import InsetSpinner from '../../../../InsetSpinner';

function ZoomInChart({ ticketInfo, rawChartData, metricType, metricId }) {
  // Early return: If required props are missing, render nothing (prevents blank page on close)
  if (!ticketInfo || !rawChartData || !metricType || !metricId) {
    return null;
  }

  const showPercentage = metricType === 'cvr_event_metric' || metricId === 'app_remove';

  const [error, setError] = useState(null);
  const [chartData, setChartData] = useState({});
  const [fetchingChartData, setFetchingChartData] = useState(false);
  const [fetchingDChartData, setFetchingDChartData] = useState(false);
  const [compareMode, setCompareMode] = useState(false);
  const [distributionInterval, setDistributionInterval] = useState(1.0)
  const [distributionChartDataRaw, setDistributionChartDataRaw] = useState(null)

  // AI Insights state
  const [insightDialogVisible, setInsightDialogVisible] = useState(false);
  const [insightLoading, setInsightLoading] = useState(false);
  const [insightText, setInsightText] = useState('');

  const formattedRawChartData = rawChartData?.variants

  const metricByDateChartDataByVariant = (chartData?.metric_by_date || []).reduce((o, item) => {
    const variant = item.variant;
    if (!o[variant]) {
      o[variant] = [item];
    } else {
      o[variant] = o[variant].concat(item);
    }
    return o;
  }, {});
  const metricByDateChartData = {
    data:
      Object.keys(metricByDateChartDataByVariant).map((key) => {
        return {
          x: metricByDateChartDataByVariant[key].map(item => item.event_date),
          y: compareMode ?
            metricByDateChartDataByVariant[key].map((item, index) => {
              let value = null
              try {
                value = item.chart_value / metricByDateChartDataByVariant[ticketInfo.baseline || '0'][index].chart_value - 1
              } catch { }
              return value
            })
            : metricByDateChartDataByVariant[key].map(item => item.chart_value),
          name: key,
          type: 'scatter',
          mode: 'lines+markers',
          marker: { size: 6 },
        }
      }),
    layout: {
      yaxis: {
        tickformat: compareMode || showPercentage ? '.0%' : null,
      },
      legend: {
        x: 0.5,
        xanchor: 'center',
        y: 1,
        orientation: "h"
      },
      margin: { l: 45, r: 0, t: 0, b: 35 }
    }
  }

  const metricByDateDiffChartDataByVariant = (chartData?.metrics_by_date_diff || []).reduce((o, item) => {
    const variant = item.variant;
    if (!o[variant]) {
      o[variant] = [item];
    } else {
      o[variant] = o[variant].concat(item);
    }
    return o;
  }, {});
  const metricByDateDiffChartData = {
    data:
      Object.keys(metricByDateDiffChartDataByVariant).map((key) => {
        return {
          x: metricByDateDiffChartDataByVariant[key].map(item => item.date_diff),
          y: compareMode ?
            metricByDateDiffChartDataByVariant[key].map((item, index) => {
              let value = null
              try {
                value = item.chart_value / metricByDateDiffChartDataByVariant[ticketInfo.baseline || '0'][index].chart_value - 1
              } catch { }
              return value
            })
            : metricByDateDiffChartDataByVariant[key].map(item => item.chart_value),
          name: key,
          type: 'scatter',
          mode: 'lines+markers',
          marker: { size: 6 },
        }
      }),
    layout: {
      yaxis: {
        tickformat: compareMode || showPercentage ? '.0%' : null,
      },
      legend: {
        x: 0.5,
        xanchor: 'center',
        y: 1,
        orientation: "h"
      },
      margin: { l: 45, r: 0, t: 0, b: 35 }
    }
  }


  const metricByDateDiffCumsumChartDataByVariant = (chartData?.metrics_by_date_diff_cumsum || []).reduce((o, item) => {
    const variant = item.variant;
    if (!o[variant]) {
      o[variant] = [item];
    } else {
      o[variant] = o[variant].concat(item);
    }
    return o;
  }, {});
  const metricByDateDiffCumsumChartData = {
    data:
      Object.keys(metricByDateDiffCumsumChartDataByVariant).map((key) => {
        return {
          x: metricByDateDiffCumsumChartDataByVariant[key].map(item => item.date_diff),
          y: compareMode ?
            metricByDateDiffCumsumChartDataByVariant[key].map((item, index) => {
              let value = null
              try {
                value = item.chart_value / metricByDateDiffCumsumChartDataByVariant[ticketInfo.baseline || '0'][index].chart_value - 1
              } catch { }
              return value
            })
            : metricByDateDiffCumsumChartDataByVariant[key].map(item => item.chart_value),
          name: key,
          type: 'scatter',
          mode: 'lines+markers',
          marker: { size: 6 },
        }
      }),
    layout: {
      yaxis: {
        tickformat: compareMode || showPercentage ? '.0%' : null,
      },
      legend: {
        x: 0.5,
        xanchor: 'center',
        y: 1,
        orientation: "h"
      },
      margin: { l: 45, r: 0, t: 0, b: 35 }
    }
  }


  const distributionChartDataByVariant = (distributionChartDataRaw || chartData?.distribution || []).reduce((o, item) => {
    const variant = item.variant;
    if (!o[variant]) {
      o[variant] = [item];
    } else {
      o[variant] = o[variant].concat(item);
    }
    return o;
  }, {});
  const distributionChartData = {
    data:
      Object.keys(distributionChartDataByVariant).map((key) => {
        return {
          x: distributionChartDataByVariant[key].map(item => item.floor_value),
          y: distributionChartDataByVariant[key].map(item => item.distribution),
          name: key,
          type: 'scatter',
          mode: 'lines+markers',
          marker: { size: 6 },
        }
      }),
    layout: {
      yaxis: {
        tickformat: showPercentage ? '.0%' : null,
      },
      legend: {
        x: 0.5,
        xanchor: 'center',
        y: 1,
        orientation: "h"
      },
      margin: { l: 45, r: 0, t: 0, b: 35 }
    }
  }
  const distributionAverage = Object.keys(distributionChartDataByVariant).map(key => {
    const value = distributionChartDataByVariant[key][0]
    return {
      variant: key,
      mean: value.mean.toFixed(4),
      median: (value.median || value.approximate_median).toFixed(4),
      // mode: value.mode.toFixed(4),
    }
  })

  useEffect(() => {
    const fetchChartData = async () => {
      setChartData([])
      try {
        if (!ticketInfo || !metricType || !metricId) {
          return
        }
        setFetchingChartData(true)
        const base_url = window.env.API_URL;
        let url_builder = `${base_url}/api/ab-test/custom-report/metrics-zoom-in`
        url_builder += `?id=${ticketInfo.id}`
        url_builder += `&metric_type=${metricType}`
        url_builder += `&metric_id=${metricId}`
        // url_builder += `&refresh=true`

        const response = await fetch(url_builder);
        const data = await response.json();
        if (!response.ok) {
          setError(data);
          setFetchingChartData(false)
          return;
        } else {
          setChartData(data);
          console.log(data.sql[0]);
        }
        setFetchingChartData(false)
      } catch (error) {
        console.error('Error fetching projects:', error);
      }
    };

    fetchChartData();
  }, [ticketInfo, metricType, metricId]);


  const getDistributionChartDataRaw = async () => {
    if (fetchingChartData) return
    setDistributionChartDataRaw([]);
    setFetchingDChartData(true)
    const base_url = window.env.API_URL;
    let url_builder = `${base_url}/api/ab-test/custom-report/distribution-chart`
    url_builder += `?id=${ticketInfo.id}`
    url_builder += `&metric_type=${metricType}`
    url_builder += `&metric_id=${metricId}`
    url_builder += `&interval=${distributionInterval}`

    const response = await fetch(url_builder);
    const data = await response.json();
    if (response.ok) {
      setDistributionChartDataRaw(data.data);
    } else {
      setError(data);
    }
    setFetchingDChartData(false)
  }


  // --- Helper: Color mapping for variants ---
  const variantColors = {
    0: "#2563eb", // blue-600
    1: "#10b981", // emerald-500
    2: "#f59e42", // orange-400
    default: "#64748b", // slate-500
  };
  const getVariantColor = (variant) =>
    variantColors[variant] || variantColors.default;

  // --- Helper: Find most impactful variant (highest |diff|, not baseline) ---
  const impactfulVariant =
    formattedRawChartData &&
    formattedRawChartData
      .filter((v) => v.variant !== (ticketInfo?.baseline || "0"))
      .sort((a, b) => Number(b.diff) - Number(a.diff))[0];

  // --- Metric Cards Data ---
  const baselineVariant =
    formattedRawChartData &&
    formattedRawChartData.find((v) => v.variant === (ticketInfo?.baseline || "0"));
  const metricCards = impactfulVariant
    ? [
      {
        label: "Mean",
        value: impactfulVariant.treatment_mean,
        color: getVariantColor(impactfulVariant.variant),
      },
      {
        label: "Diff vs Baseline",
        value: impactfulVariant.diff,
        color:
          impactfulVariant.diff > 0
            ? "text-green-600"
            : impactfulVariant.diff < 0
              ? "text-red-600"
              : "text-gray-600",
      },
      {
        label: "T-stat",
        value: impactfulVariant.t_stat,
      },
      {
        label: "CI 95%",
        value: impactfulVariant.ci_95_pct,
      },
      {
        label: "p-value",
        value: impactfulVariant.is_significant ? "Potential" : "Optimal",
        icon:
          impactfulVariant.is_significant ? (
            <span className="ml-1 text-green-600" title="Statistically Significant">
              ✔
            </span>
          ) : (
            <span className="ml-1 text-gray-400" title="Not Significant">
              ✖
            </span>
          ),
        color:
          impactfulVariant.is_significant
            ? "text-green-600"
            : "text-gray-600",
      },
    ]
    : [];

  // --- Chart Data: Add color and significance cues ---
  const addChartColors = (dataArr) =>
    dataArr.map((trace) => ({
      ...trace,
      line: {
        ...trace.line,
        color: getVariantColor(trace.name),
        width: 2,
        dash:
          formattedRawChartData?.find((v) => v.variant === trace.name)
            ?.is_significant
            ? "solid"
            : "dot",
      },
      marker: {
        ...trace.marker,
        color: getVariantColor(trace.name),
      },
      hovertemplate:
        "<b>Variant %{name}</b><br>Date: %{x}<br>Value: %{y:.4f}<extra></extra>",
    }));

  // --- Chart Layout: Responsive, unified style ---
  const unifiedLayout = {
    paper_bgcolor: "#f9fafb",
    plot_bgcolor: "#f9fafb",
    font: { family: "Inter, sans-serif", size: 13, color: "#374151" },
    hovermode: "x unified",
    legend: {
      x: 0.5,
      xanchor: "center",
      y: 1,
      orientation: "h",
      font: { size: 13 },
    },
    margin: { l: 45, r: 0, t: 0, b: 35 },
    autosize: true,
  };

  // --- Table: Significance badge ---
  const significanceBodyTemplate = (rowData) =>
    rowData.is_significant ? (
      <span className="inline-flex items-center px-2 py-0.5 rounded bg-green-100 text-green-700 text-xs font-semibold">
        ✔ Significant
      </span>
    ) : (
      <span className="inline-flex items-center px-2 py-0.5 rounded bg-gray-100 text-gray-600 text-xs font-semibold">
        ✖ Not Sig.
      </span>
    );

  // --- Table: Impact badge ---
  const impactBodyTemplate = (rowData) => {
    const diff = parseFloat(rowData.diff);
    if (diff > 0)
      return (
        <span className="inline-block px-2 py-0.5 rounded bg-green-100 text-green-700 text-xs">
          Positive
        </span>
      );
    if (diff < 0)
      return (
        <span className="inline-block px-2 py-0.5 rounded bg-red-100 text-red-700 text-xs">
          Negative
        </span>
      );
    return (
      <span className="inline-block px-2 py-0.5 rounded bg-gray-100 text-gray-700 text-xs">
        Neutral
      </span>
    );
  };

  // --- Table: Sortable, sticky header ---
  const tableCommonProps = {
    style: { fontSize: "13px" },
    className: "p-datatable-sm sticky-header",
    scrollable: true,
    scrollHeight: "220px",
    sortMode: "multiple",
    removableSort: true,
  };

  // --- Responsive grid classes ---
  const gridCol = "flex-1 min-w-[320px] max-w-[720px]";

  const [analysisResult, setAnalysisResult] = useState('');

  const getInsights = async () => {
    setInsightLoading(true);
    setAnalysisResult('');
    try {
      const prompt = `Analyze the following A/B test data for metric ${metricType} (ID: ${metricId}) from ticket ${ticketInfo.id}.  Provide a concise summary of key findings, focusing on statistically significant results and practical impact. Data includes:
      - Raw data: ${JSON.stringify(formattedRawChartData)}
      - Metric by Date data: ${JSON.stringify(metricByDateChartData)}
      - Metric Distribution data: ${JSON.stringify(distributionChartData)}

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
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [{
            parts: [{ text: prompt }]
          }],
          generationConfig: {
            temperature: 0.4,
            topK: 32,
            topP: 1,
            maxOutputTokens: 2048,
          },
          safetySettings: [
            {
              "category": "HARM_CATEGORY_HARASSMENT",
              "threshold": "BLOCK_MEDIUM_AND_ABOVE"
            },
            {
              "category": "HARM_CATEGORY_HATE_SPEECH",
              "threshold": "BLOCK_MEDIUM_AND_ABOVE"
            },
            {
              "category": "HARM_CATEGORY_SEXUALLY_EXPLICIT",
              "threshold": "BLOCK_MEDIUM_AND_ABOVE"
            },
            {
              "category": "HARM_CATEGORY_DANGEROUS_CONTENT",
              "threshold": "BLOCK_MEDIUM_AND_ABOVE"
            }
          ]
        }),
      });

      const data = await response.json();

      if (response.ok && data.candidates && data.candidates.length > 0) {
        setAnalysisResult(data.candidates[0].content.parts[0].text);
      } else {
        console.error('Gemini API Error:', data);
        setAnalysisResult(`Error fetching insights.  Check console for details. ${data.error?.message || 'Unknown error'}`);
      }
    } catch (err) {
      console.error('Error fetching Gemini insights:', err);
      setAnalysisResult(`Error fetching insights: ${err.message}`);
    } finally {
      setInsightLoading(false);
    }
  };

  // --- Helper: Download all data as CSV ---
  const downloadAllDataAsCSV = () => {
    // Helper to convert array of objects to CSV
    const toCSV = (arr) => {
      if (!arr || !arr.length) return '';
      const keys = Object.keys(arr[0]);
      const csvRows = [
        keys.join(','),
        ...arr.map(row =>
          keys.map(k => {
            const val = row[k];
            if (typeof val === 'string' && (val.includes(',') || val.includes('"'))) {
              return `"${val.replace(/"/g, '""')}"`;
            }
            return val;
          }).join(',')
        )
      ];
      return csvRows.join('\n');
    };

    // Prepare all data
    const allData = {
      'raw_chart_data': formattedRawChartData,
      'distribution_summary': distributionAverage,
      'metric_by_date': chartData?.metric_by_date || [],
      'metric_by_date_diff': chartData?.metrics_by_date_diff || [],
      'metric_by_date_diff_cumsum': chartData?.metrics_by_date_diff_cumsum || [],
      'distribution': (distributionChartDataRaw || chartData?.distribution || chartData?.metric_value || []),
    };

    // Create a single CSV string with section headers
    let csvContent = '';
    Object.entries(allData).forEach(([section, dataArr]) => {
      csvContent += `### ${section}\n`;
      csvContent += toCSV(dataArr) + '\n\n';
    });

    // Download as file
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ab_test_data_ticket_${ticketInfo?.id || 'unknown'}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="zoom-in-chart bg-white dark:bg-gray-900 rounded-2xl shadow-lg p-4 md:p-6 relative">
      <div className="flex justify-end gap-2">
        <button
          className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
          onClick={getInsights}
          disabled={insightLoading || fetchingChartData}
        >
          {insightLoading ? <i className="pi pi-spin pi-spinner"></i> : 'Get Insights'}
        </button>
        <button
          className="bg-green-500 hover:bg-green-700 text-white font-bold py-2 px-2 rounded flex items-center justify-center"
          onClick={downloadAllDataAsCSV}
          disabled={fetchingChartData}
          title="Download all data as CSV"
          style={{ width: 36, height: 36, minWidth: 0, padding: 0 }}
        >
          <i className="pi pi-download text-lg"></i>
        </button>
      </div>

      {insightLoading ? (
        <div className="mt-4 p-3 rounded-md bg-gray-100 dark:bg-gray-800">
          <h6 className="font-semibold text-gray-700 dark:text-gray-200">Analysis Result:</h6>
          <p className="text-sm text-gray-600 dark:text-gray-300">Loading...</p>
        </div>
      ) : analysisResult && (
        <div className="mt-4 p-3 rounded-md bg-gray-100 dark:bg-gray-800">
          <h6 className="font-semibold text-gray-700 dark:text-gray-200">Analysis Result:</h6>
          <p className="text-sm text-gray-600 dark:text-gray-300">{analysisResult}</p>
        </div>
      )}


      <div className='flex justify-center mb-2'>
        <div className="flex bg-gray-200 dark:bg-gray-700 rounded-lg overflow-hidden shadow">
          <button
            className={`px-2 py-0.5 text-xs font-medium transition ${!compareMode
              ? "bg-white dark:bg-gray-900 text-blue-600"
              : "text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
              }`}
            onClick={() => setCompareMode(false)}
            disabled={fetchingChartData}
          >
            Default
          </button>
          <button
            className={`px-2 py-0.5 text-xs font-medium transition ${compareMode
              ? "bg-white dark:bg-gray-900 text-blue-600"
              : "text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
              }`}
            onClick={() => setCompareMode(true)}
            disabled={fetchingChartData}
          >
            Compare
          </button>
        </div>
      </div>

      <div className={`grid grid-cols-1 md:grid-cols-2 gap-4`}>
        {/* Metric by Date */}
        <div className={`${gridCol} relative flex flex-col bg-gray-50 dark:bg-gray-800 rounded-xl p-2 shadow`}>
          <InsetSpinner loading={fetchingChartData} />
          <div className="flex items-center mb-1 w-full justify-between">


            <h4 className="text-base font-semibold text-gray-700 dark:text-gray-200">Metric by Date</h4>
          </div>
          <Plot
            data={addChartColors(metricByDateChartData.data)}
            layout={{
              ...unifiedLayout,
              ...metricByDateChartData.layout,
              yaxis: {
                ...metricByDateChartData.layout.yaxis,
                gridcolor: "#e5e7eb",
                zeroline: true,
                zerolinecolor: "#d1d5db",
              },
              height: 180,
            }}
            className="w-full"
            config={{
              displaylogo: false,
              responsive: true,
              toImageButtonOptions: { format: "png", filename: "metric_by_date" },
            }}
          />
        </div>
        {/* Metric by Date Diff */}
        <div className={`${gridCol} relative flex flex-col bg-gray-50 dark:bg-gray-800 rounded-xl p-2 shadow`}>
          <InsetSpinner loading={fetchingChartData} />
          <h4 className="text-base font-semibold text-gray-700 dark:text-gray-200 mb-1">Metric by Date Diff</h4>
          <Plot
            data={addChartColors(metricByDateDiffChartData.data)}
            layout={{
              ...unifiedLayout,
              ...metricByDateDiffChartData.layout,
              yaxis: {
                ...metricByDateDiffChartData.layout.yaxis,
                gridcolor: "#e5e7eb",
                zeroline: true,
                zerolinecolor: "#d1d5db",
              },
              height: 180,
            }}
            className="w-full"
            config={{
              displaylogo: false,
              responsive: true,
              toImageButtonOptions: { format: "png", filename: "metric_by_date_diff" },
            }}
          />
        </div>
        {/* Metric Distribution */}
        <div className={`${gridCol} relative flex flex-col bg-gray-50 dark:bg-gray-800 rounded-xl p-2 shadow`}>
          <InsetSpinner loading={fetchingDChartData || fetchingChartData} />
          <div className="flex items-center mb-1 w-full justify-between">
            <h4 className="text-base font-semibold text-gray-700 dark:text-gray-200">Metric Distribution</h4>
            <div className="flex items-center gap-1">
              <span className="text-xs text-gray-500 dark:text-gray-400">Interval</span>
              <InputNumber
                value={distributionInterval}
                min={0}
                max={100}
                onValueChange={(e) => setDistributionInterval(e.value)}
                inputStyle={{ width: "70px", padding: "2px" }}
                showButtons
                buttonLayout="horizontal"
                decrementButtonClassName="p-button-secondary"
                incrementButtonClassName="p-button-secondary"
                disabled={fetchingChartData}
              />
              <button
                className="ml-1 px-2 py-0.5 bg-blue-500 text-white rounded-lg shadow hover:bg-blue-600 transition text-xs"
                onClick={getDistributionChartDataRaw}
                title="Reload Distribution"
                disabled={fetchingChartData}
              >
                <i className="pi pi-refresh mr-1"></i>Reload
              </button>
            </div>
          </div>
          <Plot
            data={addChartColors(distributionChartData.data)}
            layout={{
              ...unifiedLayout,
              ...distributionChartData.layout,
              yaxis: {
                ...distributionChartData.layout.yaxis,
                gridcolor: "#e5e7eb",
                zeroline: true,
                zerolinecolor: "#d1d5db",
              },
              height: 180,
            }}
            className="w-full"
            config={{
              displaylogo: false,
              responsive: true,
              toImageButtonOptions: { format: "png", filename: "metric_distribution" },
            }}
          />
        </div>
        {/* Metric by Date Diff Cumsum */}
        <div className={`${gridCol} relative flex flex-col bg-gray-50 dark:bg-gray-800 rounded-xl p-2 shadow`}>
          <InsetSpinner loading={fetchingChartData} />
          <h4 className="text-base font-semibold text-gray-700 dark:text-gray-200 mb-1">Metric by Date Diff Cumsum</h4>
          <Plot
            data={addChartColors(metricByDateDiffCumsumChartData.data)}
            layout={{
              ...unifiedLayout,
              ...metricByDateDiffCumsumChartData.layout,
              yaxis: {
                ...metricByDateDiffCumsumChartData.layout.yaxis,
                gridcolor: "#e5e7eb",
                zeroline: true,
                zerolinecolor: "#d1d5db",
              },
              height: 180,
            }}
            className="w-full"
            config={{
              displaylogo: false,
              responsive: true,
              toImageButtonOptions: { format: "png", filename: "metric_by_date_diff_cumsum" },
            }}
          />
        </div>
      </div>

      {/* Metric Cards: Informative Display */}
      <div className="flex flex-col items-center mt-5 bg-blue-100 rounded-xl">
        <div className='font-bold text-xl'>
          Greatest diff variant
        </div>
        <div className='flex flex-wrap gap-4 mb-3 justify-center mt-3'>
          {metricCards.map((card) => (
            <div
              key={card.label}
              className={`flex flex-col items-start justify-center rounded-xl shadow bg-gray-50 dark:bg-gray-800 px-4 py-3 min-w-[140px] max-w-[200px] border-l-4`}
              style={{
                borderColor: card.color?.startsWith("text-")
                  ? "#e5e7eb"
                  : card.color || "#e5e7eb",
                opacity: fetchingChartData ? 0.7 : 1,
              }}
            >
              <span className="text-xs text-gray-500 dark:text-gray-400 font-medium mb-1">
                {card.label}
              </span>
              <div className="flex items-center gap-1">
                <span
                  className={`text-lg font-semibold ${card.color?.startsWith("text-") ? card.color : ""
                    }`}
                >
                  {card.value}
                </span>
                {card.icon}
              </div>
              {card.label === "Diff vs Baseline" && (
                <span
                  className={`mt-1 text-xs rounded px-2 py-0.5 ${parseFloat(card.value) > 0
                    ? "bg-green-100 text-green-700"
                    : parseFloat(card.value) < 0
                      ? "bg-red-100 text-red-700"
                      : "bg-gray-100 text-gray-700"
                    }`}
                >
                  {parseFloat(card.value) > 0
                    ? "Positive"
                    : parseFloat(card.value) < 0
                      ? "Negative"
                      : "Neutral"}
                </span>
              )}
              {card.label === "Impact" && (
                <span className={`mt-1 text-xs rounded px-2 py-0.5 ${card.color}`}>
                  {card.value}
                </span>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Tables: Fit in one row, no scroll */}
      <div className="flex flex-row gap-4 justify-between mt-4">
        {/* Distribution Table */}
        <div className="relative bg-gray-50 dark:bg-gray-800 rounded-xl p-2 shadow w-[260px] max-h-[180px] overflow-auto">
          <InsetSpinner loading={fetchingChartData} />
          <h5 className="text-sm font-semibold text-gray-700 dark:text-gray-200 mb-1">
            Distribution Summary
          </h5>
          <DataTable
            value={distributionAverage}
            {...tableCommonProps}
            scrollHeight="120px"
            rows={distributionAverage.length}
            paginator={false}
          >
            <Column field="variant" header="Variant" sortable />
            <Column field="mean" header="Mean" sortable />
            <Column field="median" header="Median" sortable />
            {/* <Column field="mode" header="Mode" sortable /> */}
          </DataTable>
        </div>
        {/* Raw Chart Data Table */}
        <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-2 shadow flex-1 min-w-[320px] max-h-[180px] overflow-auto">
          <h5 className="text-sm font-semibold text-gray-700 dark:text-gray-200 mb-1">
            Raw Chart Data
          </h5>
          <DataTable
            value={formattedRawChartData}
            {...tableCommonProps}
            scrollHeight="120px"
            rows={formattedRawChartData.length}
            paginator={false}
          >
            <Column field="variant" header="Variant" sortable />
            <Column field="treatment_mean" header="Treatment Mean" sortable />
            <Column field="baseline_mean" header="Baseline Mean" sortable />
            <Column field="diff" header="Diff" sortable body={impactBodyTemplate} />
            <Column field="t_stat" header="T Stat" sortable />
            <Column field="p_value" header="P Value" sortable />
            <Column field="ci_95_pct" header="CI 95%" />
            <Column field="ci_99_pct" header="CI 99%" />
            <Column
              field="is_significant"
              header="Significant"
              body={significanceBodyTemplate}
              sortable
            />
          </DataTable>
        </div>
      </div>
      {error && (
        <ErrorMessage
          message={error}
          onClose={() => setError(null)}
          duration={10000}
        />
      )}
    </div>
  );
}

export default ZoomInChart;