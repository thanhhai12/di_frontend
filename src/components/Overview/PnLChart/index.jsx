import InsetSpinner from "../../InsetSpinner";
import { useState, useEffect, useMemo } from "react";
import Plot from "react-plotly.js";
import ErrorMessage from "../../ErrorMessage";
import { Dropdown } from "primereact/dropdown";


function OverviewPnLChart({ refreshCount, filtersLoaded, localKey }) {
  const savedValues = JSON.parse(localStorage.getItem(localKey.filterValue))
  const [chartData, setChartData] = useState(null);
  const [fetchingChartData, setFetchingChartData] = useState(false);
  const [error, setError] = useState(null);
  const grouByDateOptions = [
    { label: "Day", value: "Day" },
    { label: "Week", value: "Week" },
    { label: "Month", value: "Month" },
    // { label: "Year", value: "Year" },
  ]
  const [selectedGroupBy, setSelectedGroupBy] = useState(grouByDateOptions[0].value);

  function getDefaultDateRange() {
    const today = new Date();
    const end = new Date(today);
    end.setDate(end.getDate() - 1); // hôm qua
    const start = new Date(end);
    start.setDate(start.getDate() - 6); // 7 ngày trước (bao gồm end)
    return { start, end };
  }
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

      country: (savedValues?.country || []).join(","),
      app_bundle_id: (savedValues?.appBundleIds || []).join(","),

      group_by_date: selectedGroupBy,
    };
    return values;
  };
  useEffect(() => {
    const fetchChartData = async () => {
      try {
        setFetchingChartData(true);
        const base_url = window.env.API_URL;
        let url_builder = `${base_url}/api/overview/pnl-chart`;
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
  }, [refreshCount, filtersLoaded, selectedGroupBy]);


  const chartDataFinal = useMemo(() => {
    const fields = ["profit", "cost", "total_rev"]
    return {
      data: fields.map(field => {
        const x = (chartData?.pnl_chart_data || []).map((item) => item["date"]);
        const y = (chartData?.pnl_chart_data || []).map((item) => item[field])
        return {
          x,
          y,
          name: field,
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
          text: x.map(() => (field)),
        };
      }),
      layout: {
        yaxis: {
          tickformat: null,
          title: "Metric Value",
          gridcolor: "#e5e7eb",
        },
        legend: {
          x: 0.5,
          xanchor: "center",
          y: -0.1,
          orientation: "h",
          font: { size: 14 },
        },
        margin: { l: 40, r: 20, t: 10, b: 1 },
        // plot_bgcolor: "#f9fafb",
        // paper_bgcolor: "#f9fafb",
        hovermode: "x unified",
      }
    }
  }, [chartData]);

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
    <div className="w-full flex flex-col">
      <div className="relative flex flex-col bg-white dark:bg-gray-800 rounded-sm p-2 sm:p-4 ring-2 ring-indigo-100 dark:ring-gray-700 shadow min-w-0 max-w-full">
        <InsetSpinner loading={fetchingChartData} />
        <div className="flex items-center justify-between mb-2">
          <div>
            <div className="font-semibold text-gray-700 dark:text-gray-200 mb-2 flex items-center gap-2 text-base text-sm">
              PnL
              <Tooltip text="Profit and Loss chart.">
                <i className="pi pi-info-circle text-gray-400" />
              </Tooltip>
            </div>
          </div>
          <div>
            Group by:
            <Dropdown
              value={selectedGroupBy}
              options={grouByDateOptions}
              onChange={(e) => setSelectedGroupBy(e.value)}
            />
          </div>
        </div>
        <Plot
          data={chartDataFinal.data}
          layout={chartDataFinal.layout}
          className="w-full h-[420px]"
          config={{ displaylogo: false, responsive: true }}
        />
      </div>
    </div>
  )

}

export default OverviewPnLChart;