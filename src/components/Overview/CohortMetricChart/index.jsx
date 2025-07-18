import InsetSpinner from "../../InsetSpinner";
import { useState, useEffect, useMemo } from "react";
import Plot from "react-plotly.js";
import ErrorMessage from "../../ErrorMessage";
import { Dropdown } from "primereact/dropdown";
import { MultiSelect } from "primereact/multiselect";

const groupByOptions = [
  { label: "None", value: "''" },
  { label: "Project", value: "app_full_name" },
  { label: "Channel", value: "channel_id" },
  { label: "Campaign", value: "campaign_network" },
  { label: "Adgroup", value: "adgroup_network" },
  { label: "Creative", value: "creative_network" },
  { label: "Country", value: "country" },
]

const metricOptions = [
  { label: "LTV", value: "LTV" },
  { label: "Retention", value: "Retention" },
]

const formatOptions = [
  { label: "IAA", value: "IAA" },
  { label: "IAP", value: "IAP" },
]

const adFormatOptions = [
  { label: "inter", value: "inter" },
  { label: "reward", value: "reward" },
  { label: "banner", value: "banner" },
  { label: "app_open", value: "app_open" },
  { label: "native", value: "native" },
]

const dateDiffOptions = ["1", "2", "3", "4", "5", "6", "7", "8", "9"]

function getDefaultDateRange() {
  const today = new Date();
  const end = new Date(today);
  end.setDate(end.getDate() - 1); // hôm qua
  const start = new Date(end);
  start.setDate(start.getDate() - 6); // 7 ngày trước (bao gồm end)
  return { start, end };
}

function CohortMetricChart({ refreshCount, filtersLoaded, localKey }) {
  const savedValues = JSON.parse(localStorage.getItem(localKey.filterValue))
  const [chartData, setChartData] = useState(null);
  const [fetchingChartData, setFetchingChartData] = useState(false);
  const [error, setError] = useState(null);
  const [selectedGroupBy, setSelectedGroupBy] = useState(groupByOptions[0].value);
  const [selectedMetric, setSelectedMetric] = useState(metricOptions[0].value);
  const [selectedFormat, setSelectedFormat] = useState(formatOptions.map(item => item.value));
  const [selectedAdFormat, setSelectedAdFormat] = useState(adFormatOptions.map(item => item.value));
  const [selectedDateDiff, setSelectedDateDiff] = useState(dateDiffOptions[0]);
  const [refreshCount2, setRefreshCount2] = useState(0);
  const [dropdownChanged, setDropdownChanged] = useState(false);

  const getFilterValues = () => {
    const formatLocalDate = (date) => {
      const d = new Date(date);
      return d.getFullYear() + '-' +
        String(d.getMonth() + 1).padStart(2, '0') + '-' +
        String(d.getDate()).padStart(2, '0');
    };
    const defaultRange = getDefaultDateRange();

    const values = {
      start_date: formatLocalDate(savedValues?.startDate || defaultRange.start),
      end_date: formatLocalDate(savedValues?.endDate || defaultRange.end),

      channel: (savedValues?.channel || []).join(","),
      campaign: (savedValues?.campaign || []).join(","),
      adgroup: (savedValues?.adgroup || []).join(","),
      creative: (savedValues?.creative || []).join(","),

      country: (savedValues?.country || []).join(","),
      app_bundle_id: (savedValues?.appBundleIds || []).join(","),

      group_by: selectedGroupBy,
      metric: selectedMetric,
      format: selectedFormat.join(","),
      ad_format: selectedAdFormat.join(","),
      date_diff: selectedDateDiff,
    };
    return values;
  };
  useEffect(() => {
    const fetchChartData = async () => {
      try {
        setFetchingChartData(true);
        const base_url = window.env.API_URL;
        let url_builder = `${base_url}/api/overview/cohort-chart`;
        const payload = getFilterValues();
        const token = localStorage.getItem("userToken");
        const response = await fetch(url_builder, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Token ${token}`,
          },
          body: JSON.stringify(payload),
        });
        const data = await response.json();
        if (response.ok) {
          setChartData(data);
        } else {
          setError(data);
        }
      } catch (error) {
        setError(error);
        console.error("Error fetching projects:", error);
      } finally {
        setFetchingChartData(false);
      }
    };

    if (filtersLoaded) {
      fetchChartData();
    }
  }, [refreshCount, filtersLoaded, selectedGroupBy, refreshCount2, selectedMetric, selectedDateDiff]);


  const chartDataFinal = useMemo(() => {
    const groupedByChart = (chartData?.cohort_chart_data || []).reduce((acc, item) => {
      if (!acc[item.dimension]) {
        acc[item.dimension] = [item];
      } else {
        acc[item.dimension].push(item);
      }
      return acc;
    }, {});
    return {
      data: Object.keys(groupedByChart).map(key => {
        const x = groupedByChart[key].map((item) => item["date"]);
        const y = groupedByChart[key].map((item) => item[selectedMetric])
        return {
          x,
          y,
          name: key.length > 10 ? key.slice(0, 10) + '...' : key,
          type: "scatter",
          mode: "lines+markers",
          marker: { size: 7, symbol: "circle" },
          line: {
            dash: "solid",
            width: 2,
            shape: "spline",
            color: undefined,
          },
          hovertemplate: `<b>%{text}</b><br>Date: %{x}<br>Value: %{y:.3f}<extra></extra>`,
          text: x.map(() => (key.length > 10 ? key.slice(0, 10) + '...' : key)),
        };
      }),
      layout:
      {
        yaxis: {
          tickformat: selectedMetric == "pay_rate" ? ".0%" : null,
          title: "Metric Value",
          gridcolor: "#e5e7eb",
        },
        legend: {
          orientation: 'v',        // Vertical legend
          // x: -0.3,                 // Shift legend to the left
          y: 1,                    // Align top of legend with top of plot
          yanchor: 'top',
          xanchor: 'left',
          itemwidth: 5,
          font: { size: 11 },         // Max width for each legend item before wrapping
        },
        margin: { l: 40, r: 20, t: 10, b: 40 },
        // plot_bgcolor: "#f9fafb",
        // paper_bgcolor: "#f9fafb",
        hovermode: "x unified",
      }
    }
  }, [chartData, selectedMetric]);

  // Helper: Tooltip component
  const Tooltip = ({ text, children }) => (
    <span className="relative group cursor-help">
      {children}
      <span className="absolute z-50 left-1/2 -translate-x-1/2 mt-2 w-max min-w-[180px] bg-gray-900 text-white text-xs rounded px-2 py-1 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity">
        {text}
      </span>
    </span>
  );

  return (
    <div className="w-full lg:w-1/2 flex flex-col">
      <div className="relative flex flex-col bg-white dark:bg-gray-800 rounded-sm p-2 sm:p-4 ring-2 ring-indigo-100 dark:ring-gray-700 shadow min-w-0 max-w-full">
        <InsetSpinner loading={fetchingChartData} />
        <div className="flex items-center mb-2 justify-between h-[50px]">
          <div>
            <div className="font-semibold text-gray-700 dark:text-gray-200 flex items-center gap-2 text-base text-sm">
              Cohort metrics
              <Tooltip text="Cohort metrics chart.">
                <i className="pi pi-info-circle text-gray-400" />
              </Tooltip>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-end gap-0 w-[500px]">
            <div>
              Group by:
              <Dropdown
                value={selectedGroupBy}
                options={groupByOptions}
                onChange={(e) => setSelectedGroupBy(e.value)}
              />
            </div>
            <div>
              Metric:
              <Dropdown
                value={selectedMetric}
                options={metricOptions}
                onChange={(e) => setSelectedMetric(e.value)}
              />
            </div>
            <div>
              Date diff:
              <Dropdown
                value={selectedDateDiff}
                options={dateDiffOptions}
                onChange={(e) => setSelectedDateDiff(e.value)}
              />
            </div>
            {
              selectedMetric === "LTV" && (
                <>
                  <div>
                    Ad type:
                    <MultiSelect
                      value={selectedFormat}
                      options={formatOptions}
                      onChange={(e) => { setSelectedFormat(e.value); setDropdownChanged(true) }}
                      maxSelectedLabels={2}
                      onHide={() => {
                        if (dropdownChanged) {
                          setRefreshCount2((prev) => prev + 1);
                          setDropdownChanged(false);
                        }
                      }}

                    />
                  </div>
                  {
                    selectedFormat.includes("IAA") && (
                      <div>
                        Ad format:
                        <MultiSelect
                          value={selectedAdFormat}
                          options={adFormatOptions}
                          onChange={(e) => { setSelectedAdFormat(e.value); setDropdownChanged(true) }}
                          maxSelectedLabels={1}
                          onHide={() => {
                            if (dropdownChanged) {
                              setRefreshCount2((prev) => prev + 1);
                              setDropdownChanged(false);
                            }
                          }}
                        />
                      </div>
                    )
                  }
                </>
              )
            }
          </div>
        </div>
        <Plot
          data={chartDataFinal.data}
          layout={chartDataFinal.layout}
          className="w-full h-[420px] activity-metric-chart"
          config={{ displaylogo: false, responsive: true }}
        />
      </div>
    </div>
  )

}

export default CohortMetricChart;